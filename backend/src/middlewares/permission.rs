use axum::Json;
use axum::http::HeaderMap;
use axum::http::StatusCode;
use serde_json::Value;
use serde_json::json;

use std::collections::HashMap;
use std::sync::LazyLock;

static PERMISSIONS: LazyLock<HashMap<&str, &[&str]>> = LazyLock::new(|| {
    HashMap::from([
        ("head_maintainer", &["*"][..]),
        (
            "maintainer",
            &["maintainer", "contribute", "discussion", "report"][..],
        ),
        (
            "data_collector",
            &["contribute", "discussion", "report"][..],
        ),
        (
            "data_collaborator",
            &["contribute", "discussion", "report"][..],
        ),
        (
            "data_controller",
            &["contribute", "discussion", "report", "validate"][..],
        ),
        ("data_validator", &["discussion", "report", "validate"][..]),
        (
            "tester",
            &["contribute", "discussion", "report", "validate"][..],
        ),
    ])
});

fn parse_cookie_header(cookie_header: &str) -> HashMap<String, String> {
    cookie_header
        .split(';')
        .filter_map(|part| {
            let mut kv = part.trim().splitn(2, '=');
            let name = kv.next()?.trim();
            let value = kv.next()?.trim();
            if name.is_empty() {
                return None;
            }
            Some((name.to_string(), value.to_string()))
        })
        .collect()
}

fn extract_supabase_token_from_cookies(cookies: &HashMap<String, String>) -> Option<String> {
    // Direct token cookie (if frontend/backend sets one explicitly).
    for key in ["access_token", "sb-access-token", "supabase-access-token"] {
        if let Some(value) = cookies.get(key) {
            if !value.is_empty() {
                return Some(value.clone());
            }
        }
    }

    // Supabase SSR cookies: sb-<ref>-auth-token or chunked sb-<ref>-auth-token.0 ...
    let mut auth_cookies: Vec<(String, String)> = cookies
        .iter()
        .filter(|(name, _)| name.starts_with("sb-") && name.contains("-auth-token"))
        .map(|(name, value)| (name.clone(), value.clone()))
        .collect();

    if auth_cookies.is_empty() {
        return None;
    }

    auth_cookies.sort_by_key(|(name, _)| {
        name.rsplit('.')
            .next()
            .and_then(|n| n.parse::<i32>().ok())
            .unwrap_or(-1)
    });

    let raw = auth_cookies
        .into_iter()
        .map(|(_, value)| value)
        .collect::<String>();
    let decoded = urlencoding_decode(&raw);

    // Supabase SSR cookie may be base64-<json>
    let json_str = if let Some(encoded) = decoded.strip_prefix("base64-") {
        StandardBase64
            .decode(encoded)
            .ok()
            .and_then(|bytes| String::from_utf8(bytes).ok())?
    } else {
        decoded
    };

    let session: Value = serde_json::from_str(&json_str).ok()?;
    session
        .get("access_token")
        .and_then(|v| v.as_str())
        .or_else(|| {
            session
                .get("currentSession")
                .and_then(|s| s.get("access_token"))
                .and_then(|v| v.as_str())
        })
        .map(|s| s.to_string())
}

fn urlencoding_decode(input: &str) -> String {
    let mut bytes = Vec::with_capacity(input.len());
    let mut chars = input.as_bytes().iter().copied();
    while let Some(b) = chars.next() {
        match b {
            b'%' => {
                let hi = chars.next();
                let lo = chars.next();
                if let (Some(hi), Some(lo)) = (hi, lo) {
                    if let (Some(hi), Some(lo)) = (from_hex(hi), from_hex(lo)) {
                        bytes.push((hi << 4) | lo);
                        continue;
                    }
                    bytes.push(b'%');
                    bytes.push(hi);
                    bytes.push(lo);
                } else {
                    bytes.push(b'%');
                    if let Some(hi) = hi {
                        bytes.push(hi);
                    }
                    if let Some(lo) = lo {
                        bytes.push(lo);
                    }
                }
            }
            b'+' => bytes.push(b' '),
            _ => bytes.push(b),
        }
    }
    String::from_utf8(bytes).unwrap_or_else(|_| input.to_string())
}

fn from_hex(b: u8) -> Option<u8> {
    match b {
        b'0'..=b'9' => Some(b - b'0'),
        b'a'..=b'f' => Some(b - b'a' + 10),
        b'A'..=b'F' => Some(b - b'A' + 10),
        _ => None,
    }
}

struct StandardBase64;

impl StandardBase64 {
    fn decode(&self, input: &str) -> Result<Vec<u8>, ()> {
        // Minimal base64 decoder (standard alphabet) to avoid adding a dependency.
        const ALPHABET: &[u8; 64] =
            b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
        let mut vals = [None::<u8>; 256];
        let mut i = 0u8;
        while (i as usize) < ALPHABET.len() {
            vals[ALPHABET[i as usize] as usize] = Some(i);
            i += 1;
        }

        let bytes: Vec<u8> = input.bytes().filter(|b| !b" \n\r\t".contains(b)).collect();
        let mut out = Vec::with_capacity(bytes.len() * 3 / 4);
        let mut buf: u32 = 0;
        let mut bits: u32 = 0;

        for b in bytes {
            if b == b'=' {
                break;
            }
            let val = vals.get(b as usize).and_then(|v| *v).ok_or(())? as u32;
            buf = (buf << 6) | val;
            bits += 6;
            if bits >= 8 {
                bits -= 8;
                out.push(((buf >> bits) & 0xFF) as u8);
                buf &= (1 << bits) - 1;
            }
        }
        Ok(out)
    }
}

pub fn extract_token(headers: &HeaderMap) -> Option<String> {
    // Prefer Authorization header (explicit API clients).
    if let Some(token) = headers
        .get("authorization")
        .and_then(|h| h.to_str().ok())
        .and_then(|h| h.strip_prefix("Bearer "))
        .map(str::trim)
        .filter(|t| !t.is_empty())
    {
        return Some(token.to_string());
    }

    // Fallback to cookies (browser requests with credentials).
    let cookie_header = headers.get("cookie").and_then(|h| h.to_str().ok())?;
    let cookies = parse_cookie_header(cookie_header);
    extract_supabase_token_from_cookies(&cookies)
}

// Accept either a function returning Json<Value> directly,
// or a function returning Result<Json<Value>, String>
// This wrapper adapts the latter case for use with Axum routes
pub async fn auth_with_endpoint<F, Fut>(
    headers: HeaderMap,
    perm: &str,
    make: F,
) -> Result<Json<Value>, (StatusCode, Json<Value>)>
where
    F: FnOnce(Value) -> Fut,
    Fut: std::future::Future<Output = Result<Json<Value>, String>>,
{
    let token = extract_token(&headers).ok_or_else(|| {
        (
            StatusCode::UNAUTHORIZED,
            Json(json!({"error": "Missing authentication token (Authorization header or auth cookie)"})),
        )
    })?;

    // Verify user with Supabase
    let db = super::database::Database::new().map_err(|err| {
        (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(json!({"error": format!("Database initialization error: {}", err)})),
        )
    })?;

    let user = db.verify_user(&token).await.map_err(|err| {
        (
            StatusCode::UNAUTHORIZED,
            Json(json!({"error": format!("Invalid token: {}", err)})),
        )
    })?;

    // Extract role from user metadata
    let role = user
        .get("user_metadata")
        .and_then(|m| m.get("role"))
        .and_then(|r| r.as_str())
        .unwrap_or("");

    // Check permissions
    let allowed = PERMISSIONS
        .get(role)
        .map_or(false, |perms| perms.contains(&"*") || perms.contains(&perm));

    if allowed {
        // Carry the verified token so endpoints can insert with the user's JWT
        // and satisfy Supabase RLS policies that check auth.uid().
        let mut user = user;
        user["access_token"] = json!(token);
        let result = make(user).await;
        match result {
            Ok(json) => Ok(json),
            Err(err) => Err((
                StatusCode::INTERNAL_SERVER_ERROR,
                Json(json!({"error": err})),
            )),
        }
    } else {
        Err((
            StatusCode::FORBIDDEN,
            Json(json!({"error": "Insufficient permissions"})),
        ))
    }
}

pub async fn auth_with_endpoint_no_user<F>(
    headers: HeaderMap,
    perm: &str,
    func: F,
) -> Result<Json<Value>, (StatusCode, Json<Value>)>
where
    F: std::future::Future<Output = Result<Json<Value>, String>>,
{
    auth_with_endpoint(headers, perm, |_| async move { func.await }).await
}

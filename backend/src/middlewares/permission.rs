use axum::Json;
use axum::http::HeaderMap;
use axum::http::StatusCode;
use serde_json::Value;
use serde_json::json;

use super::database::Database;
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

// Accept either a function returning Json<Value> directly,
// or a function returning Result<Json<Value>, String>
// This wrapper adapts the latter case for use with Axum routes
pub async fn auth_with_endpoint<F>(
    headers: HeaderMap,
    perm: &str,
    func: F,
) -> Result<Json<Value>, (StatusCode, Json<Value>)>
where
    F: std::future::Future<Output = Result<Json<Value>, String>>,
{
    // Extract Bearer token from Authorization header
    let auth_header = headers
        .get("authorization")
        .and_then(|h| h.to_str().ok())
        .filter(|h| h.starts_with("Bearer "))
        .ok_or_else(|| {
            (
                StatusCode::UNAUTHORIZED,
                Json(json!({"error": "Missing or invalid Authorization header"})),
            )
        })?;

    let token = auth_header
        .strip_prefix("Bearer ")
        .unwrap_or(auth_header)
        .trim();

    // Verify user with Supabase
    let db = super::database::Database::new().map_err(|err| {
        (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(json!({"error": format!("Database initialization error: {}", err)})),
        )
    })?;

    let user = db.verify_user(token).await.map_err(|err| {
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
        // Execute the endpoint function and unwrap the Result
        let result = func.await;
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


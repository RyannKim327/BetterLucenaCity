use axum::{Json, http::HeaderMap, http::StatusCode};
use serde_json::{Value, json};

use crate::middlewares::database::{Database, new_uuid};
use crate::middlewares::extract_token;

// Report types mirror betterlucenacity/src/lib/report-types.ts.
// All report types are open to everyone (including guests) - reports are public.
const REPORT_TYPES: &[(&str, &str)] = &[
    ("datamisinfo", "Data Misinformation"),
    ("security", "Security Concerns"),
    ("sysvuln", "System Vulnerability"),
    ("racist", "Racism"),
    ("bias", "Personal Bias"),
];

fn err(status: StatusCode, message: impl Into<String>) -> (StatusCode, Json<Value>) {
    (status, Json(json!({ "error": message.into() })))
}

fn s(body: &Value, key: &str) -> String {
    body.get(key)
        .and_then(|v| v.as_str())
        .map(str::trim)
        .unwrap_or("")
        .to_string()
}

/// Public feed. Reports are visible to everyone - that is why submission is open too.
pub async fn get_reports() -> Result<Json<Value>, (StatusCode, Json<Value>)> {
    let db = Database::new().map_err(|e| err(StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;
    let rows = db
        .select(
            "report",
            &["id", "title", "content", "type", "report_source", "done", "date_added"],
            &[],
            "date_added.desc.nullslast",
            &[],
        )
        .await
        .map_err(|e| err(StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;
    Ok(Json(rows))
}

/// Anyone can submit a report. Signed-in users are linked to their account;
/// guests must provide a valid email so maintainers can follow up.
pub async fn post_report(
    headers: HeaderMap,
    Json(body): Json<Value>,
) -> Result<Json<Value>, (StatusCode, Json<Value>)> {
    let db = Database::new().map_err(|e| err(StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

    // Optional auth: attach a real user id when a valid token is present.
    let token = extract_token(&headers);
    let user = match &token {
        Some(value) => db.verify_user(value).await.ok(),
        None => None,
    };
    let report_type = s(&body, "type");
    let title = s(&body, "title");
    let content = s(&body, "content");
    let unauth_email = s(&body, "unauth_email");
    let report_source = s(&body, "report_source");

    if report_type.is_empty() || title.is_empty() || content.is_empty() {
        return Err(err(
            StatusCode::BAD_REQUEST,
            "type, title, and content are required.",
        ));
    }
    if !REPORT_TYPES.iter().any(|(key, _)| *key == report_type) {
        return Err(err(StatusCode::BAD_REQUEST, "Invalid report type."));
    }
    if title.len() > 200 {
        return Err(err(
            StatusCode::BAD_REQUEST,
            "Title too long (max 200 chars).",
        ));
    }
    if report_source.len() > 2000 {
        return Err(err(
            StatusCode::BAD_REQUEST,
            "Source link too long (max 2000 chars).",
        ));
    }
    if report_source.starts_with("http://") && report_source.len() <= 8 {
        return Err(err(StatusCode::BAD_REQUEST, "Invalid source URL."));
    }
    if report_source.starts_with("https://") && report_source.len() <= 9 {
        return Err(err(StatusCode::BAD_REQUEST, "Invalid source URL."));
    }

    let mut row = json!({
        "id": new_uuid(),
        "title": title,
        "content": content,
        "type": report_type,
        "report_source": if report_source.is_empty() { Value::Null } else { json!({ "url": report_source }) },
        "done": false,
    });

    if let Some(user) = user {
        if let Some(id) = user.get("id").and_then(|v| v.as_str()) {
            row["user_id"] = json!(id);
        }
        row["unauth_email"] = Value::Null;
    } else {
        if unauth_email.is_empty() {
            return Err(err(
                StatusCode::BAD_REQUEST,
                "Email is required for guest reports.",
            ));
        }
        if !unauth_email.contains('@') || !unauth_email.contains('.') {
            return Err(err(StatusCode::BAD_REQUEST, "Invalid email."));
        }
        row["user_id"] = Value::Null;
        row["unauth_email"] = json!(unauth_email);
    }

    let inserted = db
        .insert_with_auth("report", &row, token.as_deref())
        .await
        .map_err(|e| err(StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

    let id = inserted
        .get(0)
        .and_then(|r| r.get("id"))
        .and_then(|v| v.as_str())
        .map(|s| s.to_string())
        .unwrap_or_else(|| row["id"].as_str().unwrap_or("").to_string());

    Ok(Json(json!({
        "ok": true,
        "id": id,
        "public": true,
        "message": "Report submitted. It is public and will be reviewed by maintainers."
    })))
}

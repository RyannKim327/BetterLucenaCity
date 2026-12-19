use axum::Json;
use serde_json::{Value, json};

use crate::middlewares::database::{Database, new_uuid};

fn parse_data_source(input: Option<&Value>) -> Result<Vec<String>, String> {
    let Some(input) = input else {
        return Ok(vec![]);
    };
    let arr: Vec<String> = match input {
        Value::Array(items) => items
            .iter()
            .filter_map(|v| v.as_str().map(|s| s.trim().to_string()))
            .filter(|s| !s.is_empty())
            .collect(),
        Value::String(s) => s
            .split(',')
            .map(|s| s.trim().to_string())
            .filter(|s| !s.is_empty())
            .collect(),
        Value::Null => vec![],
        _ => return Err("Invalid data_source format".to_string()),
    };

    let mut deduped: Vec<String> = vec![];
    for u in arr {
        if !deduped.iter().any(|x| x == &u) {
            deduped.push(u);
        }
    }

    for u in &deduped {
        let ok = (u.starts_with("https://") || u.starts_with("http://")) && u.len() > 10;
        if !ok {
            return Err(format!("Invalid URL: {} (must be a valid http/https URL)", u));
        }
    }
    Ok(deduped)
}

pub async fn get_news() -> Result<Json<Value>, String> {
    let db = Database::new().map_err(|_| "Database unavailable".to_string())?;

    // Public feed: only approved announcements are visible.
    let result = db
        .select(
            "announcements",
            &["*"],
            &[("approved_by", "not.is", "null")],
            "date_added.desc",
            &[],
        )
        .await
        .map_err(|_| "Failed to fetch announcements".to_string())?;

    Ok(Json(json!(result)))
}

pub async fn post_news(user: Value, body: Value) -> Result<Json<Value>, String> {
    let user_id = user
        .get("id")
        .and_then(|v| v.as_str())
        .ok_or_else(|| "Unable to resolve user id".to_string())?
        .to_string();

    let token = user
        .get("access_token")
        .and_then(|v| v.as_str());

    let title = body
        .get("title")
        .and_then(|v| v.as_str())
        .map(str::trim)
        .unwrap_or("");
    let content = body
        .get("content")
        .and_then(|v| v.as_str())
        .map(str::trim)
        .unwrap_or("");

    if title.is_empty() {
        return Err("title is required".to_string());
    }
    if content.is_empty() {
        return Err("content is required".to_string());
    }

    let date_added = body
        .get("date_added")
        .and_then(|v| v.as_str())
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(|s| s.to_string());

    let source_input = body.get("data_source").or_else(|| body.get("dataSource")).or_else(|| body.get("source"));
    let mut data_source = parse_data_source(source_input)?;
    if data_source.is_empty() {
        if let Some(src) = body.get("source").and_then(|v| v.as_str()).map(str::trim).filter(|s| !s.is_empty()) {
            data_source = parse_data_source(Some(&Value::String(src.to_string())))?;
        }
    }

    let mut announcement_payload = json!({
        "title": title,
        "content": content,
        "data_source": data_source,
        // NOTE: no approved_by -> stays hidden/pending until discussion approval
    });
    if let Some(date) = date_added {
        announcement_payload["date_added"] = json!(date);
    }

    let db = Database::new().map_err(|_| "Database unavailable".to_string())?;

    // 1) Create the announcement as PENDING (hidden from public GET because approved_by is null)
    let inserted = db
        .insert_with_auth("announcements", &announcement_payload, token)
        .await
        .map_err(|_| "Failed to submit announcement".to_string())?;

    let announcement_id = inserted
        .get(0)
        .and_then(|v| v.get("id"))
        .and_then(|v| v.as_i64())
        .or_else(|| inserted.get("id").and_then(|v| v.as_i64()));

    // 2) Open a discussion thread for validation/approval (required before it becomes public)
    let discussion_payload = json!({
        "id": new_uuid(),
        "user_id": user_id,
        "title": title,
        "content": content,
        "data_source": data_source,
        "reference_id": announcement_id,
        "type": "announcements"
    });

    let discussion = db
        .insert_with_auth("discussion", &discussion_payload, token)
        .await
        .map_err(|_| "Announcement saved as pending, but failed to create discussion thread".to_string())?;

    let discussion_id = discussion
        .get(0)
        .and_then(|v| v.get("id"))
        .and_then(|v| v.as_str())
        .map(|s| s.to_string())
        .or_else(|| discussion.get("id").and_then(|v| v.as_str()).map(|s| s.to_string()));

    Ok(Json(json!({
        "message": "Announcement submitted for validation. It will be public after discussion approval.",
        "id": announcement_id,
        "discussionId": discussion_id,
        "status": "pending"
    })))
}

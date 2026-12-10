use axum::Json;
use serde_json::{Value, json};

use crate::middlewares::database::Database;

pub async fn get_news() -> Result<Json<Value>, String> {
    let db = Database::new().map_err(|err| err.to_string());

    let result = db?
        .select("announcements", &["*"], &[], "date_added.desc", &[])
        .await
        .map_err(|err| err.to_string());

    Ok(Json(json!(result.ok())))
}

pub async fn post_news() -> Json<serde_json::Value> {
    Json(json!({
        "post": "Method"
    }))
}

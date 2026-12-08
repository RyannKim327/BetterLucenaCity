use axum::Json;
use serde_json::json;

pub async fn get_news() -> Json<serde_json::Value> {
    Json(json!({
        "test": "test"
    }))
}

pub async fn post_news() -> Json<serde_json::Value> {
    Json(json!({
        "post": "Metthod"
    }))
}

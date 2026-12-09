use axum::Json;
use serde_json::{Value, json};

use crate::middlewares::database::Database;

pub async fn post_content() -> Result<Json<Value>, String> {
    let _db = Database::new().map_err(|err| err.to_string())?;

    Ok(Json(json!({
        "message": "Test"
    })))
}

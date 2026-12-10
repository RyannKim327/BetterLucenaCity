use axum::Json;
use serde_json::{Value, json};

use crate::middlewares::database::Database;

pub async fn get_discussions() -> Result<Json<Value>, String> {
    // INFO: To get all the discussions
    let db = Database::new().map_err(|err| err.to_string());

    let result = db?
        .select("discussion", &["*"], &[], "id.desc", &[])
        .await
        .map_err(|err| err.to_string());

    Ok(Json(json!(result.ok())))
}

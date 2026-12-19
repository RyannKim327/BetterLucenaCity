use axum::Json;
use serde_json::{Value, json};

use crate::middlewares::database::Database;

pub async fn get_reports() -> Result<Json<Value>, String> {
    let db = Database::new().map_err(|err| err.to_string())?;

    let result = db
        .select("report", &["*"], &[], "id.desc", &[])
        .await
        .map_err(|err| err.to_string());

    Ok(Json(json!(result.ok())))
}

use axum::Json;
use serde_json::{Value, json};

use crate::middlewares::database::Database;

pub async fn admin_get_contributors() -> Result<Json<Value>, String> {
    // NOTE: This function is dedicated for the administrators (head maintainers)
    let db = Database::new().map_err(|err| err.to_string())?;

    let users = db
        .select("users", &["*"], &[], "id.desc", &[])
        .await
        .map_err(|_| {
            json!({
                "error": "The system found an error"
            })
        });

    Ok(Json(json!(users.ok())))
}

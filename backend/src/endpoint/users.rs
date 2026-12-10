use axum::Json;
use serde_json::{Value, json};

use crate::middlewares::database::Database;

pub async fn get_contributors() -> Result<Json<Value>, String> {
    // INFO: This function calls for public access
    let db = Database::new().map_err(|err| err.to_string())?;

    let mut users = db
        .select(
            "users",
            &["username", "show_picture", "avatar_url"],
            &[("show_contributor", "eq", "true")],
            "id.desc",
            &[],
        )
        .await
        .map_err(|err| err.to_string())?;

    if let Some(users) = users.as_array_mut() {
        for user in users {
            if user["show_picture"] == false {
                user["avatar_url"] = serde_json::Value::Null;
            }
        }
    }

    Ok(Json(json!(users)))
}

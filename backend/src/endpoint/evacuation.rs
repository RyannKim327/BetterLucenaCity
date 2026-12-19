use axum::Json;
use serde_json::{Value, json};

use crate::middlewares::database::Database;

pub async fn get_evacuations() -> Result<Json<Value>, String> {
    let db = Database::new().map_err(|err| err.to_string())?;

    // TODO: This will gather all the evacuation centers
    // It requires the longitude and latitude for the mapping
    let result = db
        .select(
            "evacuation_centers",
            &["name", "barangay", "longitude", "latitude"],
            &[],
            "",
            &[],
        )
        .await
        .map_err(|_| {
            json!({
                "error": "Something has problem with the server"
            })
        });

    Ok(Json(json!(result.ok())))
}

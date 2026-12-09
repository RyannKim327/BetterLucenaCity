use axum::Json;
use serde_json::{Value, json};

use crate::middlewares::database::Database;

pub async fn get_evacuations() -> Result<Json<Value>, String>{
    let db = Database::new().map_err(|err| err.to_string())?;
    
    let result = db
        .select("evacuation_centers",
            &[
                "name",
                "barangay",
                "longitude",
                "latitude"
            ], &[], "")
        .await
        .map_err(|err| err.to_string());

    Ok(Json(json!(result)))
}

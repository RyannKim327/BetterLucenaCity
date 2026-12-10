use axum::Json;
use serde_json::{Value, json};

use crate::middlewares::database::Database;

pub async fn get_fares() -> Result<Json<Value>, String> {
    let db = Database::new().map_err(|err| err.to_string())?;

    let result = db
        .select(
            "transport_fares",
            &[
                "base_fare",
                "base_km",
                "data_source",
                "date_added",
                "discounted_base_fare",
                "discounted_per_km",
                "effective_month",
                "locality",
                "notes",
                "ordinance",
                "per_km",
                "variant",
                "vehicle_type",
            ],
            &[],
            "",
            &[],
        )
        .await
        .map_err(|_| {
            json!({
                "error": "Something happened to backend"
            })
        });

    Ok(Json(json!(result.ok())))
}

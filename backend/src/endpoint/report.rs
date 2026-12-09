use axum::Json;
use serde_json::{Value, json};

use crate::middlewares::database::Database;

pub async fn post_report() -> Result<Json<Value>, String> {
    let db = Database::new().map_err(|err| err.to_string())?;

    // TODO: Must change the err.to_string to prevent the database link leakage
    let _result = db
        .insert(
            "",
            &json!({
                "": ""
            }),
        )
        .await
        .map_err(|err| err.to_string());

    Ok(Json(json!({
        "message": "Sige, kunware nag add sya",
    })))
}

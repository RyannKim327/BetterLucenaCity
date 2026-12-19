use axum::Json;
use axum::extract::Query;
use serde::Deserialize;
use serde_json::{Value, json};

use crate::middlewares::database::Database;

#[derive(Deserialize)]
pub struct Params {
    name: Option<String>,
}

pub async fn get_population(Query(params): Query<Params>) -> Result<Json<Value>, String> {
    let db = Database::new().map_err(|e| e.to_string())?;
    let brgy = params.name.as_deref().unwrap_or("");

    let filter = if !brgy.is_empty() {
        ("name", "eq", brgy)
    } else {
        ("", "", "")
    };

    let result = db
        .select("barangay_information", &["*"], &[filter], "id.desc", &[])
        .await
        .map_err(|_| {
            json!({
                "error": "Query Error",
            })
        });

    Ok(Json(json!(result.ok())))
}

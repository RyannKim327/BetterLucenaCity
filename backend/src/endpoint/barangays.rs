use axum::Json;
use serde::{Deserialize, Serialize};
use serde_json::{Value, from_str, json, to_value};

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Barangay {
    pub name: String,
    pub display_name: String,
    pub osm_relation_id: u64,
    pub osm_place_id: u64,
    pub latitude: f64,
    pub longitude: f64,
    pub center: Coordinates,
    pub bounds: Bounds,
    pub boundary: Value,
    pub border: Value,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
pub struct Coordinates {
    pub latitude: f64,
    pub longitude: f64,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
pub struct Bounds {
    pub south: f64,
    pub north: f64,
    pub west: f64,
    pub east: f64,
}

pub async fn get_barangay() -> Result<Json<Value>, String> {
    let raw: Vec<Barangay> = from_str(include_str!("data/barangays.json"))
        .map_err(|e| format!("Failed to parse barangays: {}", e))?;

    let result = to_value(raw).map_err(|_| {
        json!({
            "error": "There's a problem with the backend"
        })
    });

    Ok(Json(json!(result.ok())))
}

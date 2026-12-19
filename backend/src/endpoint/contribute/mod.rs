use axum::Json;
use serde_json::{Value, json};

use crate::middlewares::database::{Database, new_uuid};

fn parse_data_source(input: Option<&Value>) -> Result<Vec<String>, String> {
    let Some(input) = input else { return Ok(vec![]); };
    let arr: Vec<String> = match input {
        Value::Array(items) => items.iter().filter_map(|v| v.as_str().map(|s| s.trim().to_string())).filter(|s| !s.is_empty()).collect(),
        Value::String(s) => s.split(',').map(|s| s.trim().to_string()).filter(|s| !s.is_empty()).collect(),
        Value::Null => vec![],
        _ => return Err("Invalid data_source format".to_string()),
    };
    let mut deduped: Vec<String> = vec![];
    for u in arr { if !deduped.iter().any(|x| x == &u) { deduped.push(u); } }
    for u in &deduped {
        if !((u.starts_with("https://") || u.starts_with("http://")) && u.len() > 10) {
            return Err(format!("Invalid URL: {} (must be a valid http/https URL)", u));
        }
    }
    Ok(deduped)
}

fn s(body: &Value, key: &str) -> String {
    body.get(key).and_then(|v| v.as_str()).map(str::trim).unwrap_or("").to_string()
}
fn opt_s(body: &Value, key: &str) -> Option<String> {
    let v = s(body, key);
    if v.is_empty() { None } else { Some(v) }
}
fn num(body: &Value, key: &str) -> Option<f64> {
    body.get(key).and_then(|v| v.as_f64().or_else(|| v.as_str().and_then(|x| x.parse().ok())))
}

fn user_id(user: &Value) -> Option<&str> {
    user.get("id").and_then(|v| v.as_str())
}
fn user_token(user: &Value) -> Option<&str> {
    user.get("access_token").and_then(|v| v.as_str())
}

async fn insert_pending_and_discuss(
    table: &str,
    discussion_type: &str,
    title: &str,
    content: &str,
    data_source: Vec<String>,
    user: &Value,
    record: Value,
    reference_uuid: bool,
) -> Result<Json<Value>, String> {
    let db = Database::new().map_err(|_| "Database unavailable".to_string())?;
    let token = user_token(user);
    let inserted = db.insert_with_auth(table, &record, token).await.map_err(|_| format!("Failed to submit {}", discussion_type))?;
    let first = inserted.get(0).cloned().unwrap_or(inserted.clone());
    let ref_id_i64 = first.get("id").and_then(|v| v.as_i64());
    let ref_id_str = first.get("id").and_then(|v| v.as_str()).map(|x| x.to_string());

    let mut discussion_payload = json!({
        "id": new_uuid(),
        "user_id": user_id(user),
        "title": title,
        "content": content,
        "data_source": data_source,
        "type": discussion_type
    });
    if reference_uuid {
        if let Some(id) = ref_id_str.clone() { discussion_payload["reference_uuid"] = json!(id); }
    } else if let Some(id) = ref_id_i64 { discussion_payload["reference_id"] = json!(id); }

    let discussion = db.insert_with_auth("discussion", &discussion_payload, token).await
        .map_err(|_| "Saved as pending, but failed to create discussion thread".to_string())?;
    let discussion_id = discussion.get(0).and_then(|v| v.get("id")).and_then(|v| v.as_str()).map(|s| s.to_string())
        .or_else(|| discussion.get("id").and_then(|v| v.as_str()).map(|s| s.to_string()));

    Ok(Json(json!({
        "message": "Submitted for validation. It will be public after discussion approval.",
        "id": ref_id_i64.map(Value::from).or_else(|| ref_id_str.map(Value::from)),
        "discussionId": discussion_id,
        "status": "pending"
    })))
}

pub async fn post_contribute(user: Option<Value>, body: Value) -> Result<Json<Value>, String> {
    let category = s(&body, "category");
    let title = s(&body, "title");
    let details = s(&body, "details");
    let source = s(&body, "source");
    let supporting = body.get("supportingDocument").or_else(|| body.get("supporting_document")).and_then(|v| v.as_str()).map(str::trim).unwrap_or("");
    if category.is_empty() || title.is_empty() || details.is_empty() { return Err("category, title, and details are required".to_string()); }
    if !source.is_empty() && !(source.starts_with("https://") || source.starts_with("http://")) { return Err("source must be a valid URL".to_string()); }
    if !supporting.is_empty() && !(supporting.starts_with("https://") || supporting.starts_with("http://")) { return Err("supportingDocument must be a valid URL".to_string()); }
    let user_id = user.as_ref().and_then(|u| u.get("id")).and_then(|v| v.as_str()).map(|s| s.to_string());
    let token = user.as_ref().and_then(|u| u.get("access_token")).and_then(|v| v.as_str());
    let mut data_source: Vec<String> = vec![];
    if !source.is_empty() { data_source.push(source.to_string()); }
    if !supporting.is_empty() && !data_source.iter().any(|x| x == supporting) { data_source.push(supporting.to_string()); }
    let content = format!("Category: {}\n\n{}\n\nSource: {}\nSupporting document: {}", category, details, if source.is_empty() { "(none)" } else { &source }, if supporting.is_empty() { "(none)" } else { supporting });
    let db = Database::new().map_err(|_| "Database unavailable".to_string())?;
    let discussion_payload = json!({
        "id": new_uuid(),
        "user_id": user_id,
        "title": format!("[{}] {}", category, title),
        "content": content,
        "data_source": data_source,
        "type": "contributions"
    });
    let discussion = db.insert_with_auth("discussion", &discussion_payload, token).await.map_err(|_| "Failed to submit contribution".to_string())?;
    let discussion_id = discussion.get(0).and_then(|v| v.get("id")).and_then(|v| v.as_str()).map(|s| s.to_string())
        .or_else(|| discussion.get("id").and_then(|v| v.as_str()).map(|s| s.to_string()));
    Ok(Json(json!({"message":"Contribution submitted for review/discussion.", "discussionId": discussion_id, "status":"pending"})))
}

pub async fn post_legal(user: Value, body: Value) -> Result<Json<Value>, String> {
    user_id(&user).ok_or("Unable to resolve user id")?;
    let title = s(&body, "title");
    let ordinance_type = s(&body, "ordinance_type");
    let summary = s(&body, "summary");
    let content = s(&body, "content");
    if title.is_empty() { return Err("title is required".to_string()); }
    if ordinance_type.is_empty() { return Err("ordinance_type is required".to_string()); }
    if summary.is_empty() { return Err("summary is required".to_string()); }
    let allowed = ["national_law","city_ordinance","city_resolution","executive_order","memorandum"];
    if !allowed.contains(&ordinance_type.as_str()) { return Err("Invalid ordinance_type".to_string()); }
    let data_source = parse_data_source(body.get("data_source").or_else(|| body.get("dataSource")).or_else(|| body.get("source_url")))?;
    let source_url = data_source.get(0).cloned().or_else(|| opt_s(&body, "source_url"));
    let mut record = json!({
        "title": title,
        "ordinance_type": ordinance_type,
        "reference": opt_s(&body, "reference"),
        "summary": summary,
        "content": content,
        "source_url": source_url,
        "source_name": opt_s(&body, "source_name"),
        "data_source": data_source,
    });
    if let Some(date) = opt_s(&body, "proclamation_date") { record["proclamation_date"] = json!(date); }
    let discuss_content = if content.is_empty() { summary.clone() } else { content.clone() };
    insert_pending_and_discuss("legals","legals",&title,&discuss_content, record.get("data_source").and_then(|v| serde_json::from_value::<Vec<String>>(v.clone()).ok()).unwrap_or_default(), &user, record, false).await
}

pub async fn post_evacuation(user: Value, body: Value) -> Result<Json<Value>, String> {
    let user_id = user.get("id").and_then(|v| v.as_str()).ok_or("Unable to resolve user id")?;
    let name = s(&body, "name");
    let barangay = s(&body, "barangay");
    let lat = num(&body, "latitude").ok_or("Valid latitude is required")?;
    let lng = num(&body, "longitude").ok_or("Valid longitude is required")?;
    if name.is_empty() { return Err("name is required".to_string()); }
    if barangay.is_empty() { return Err("barangay is required".to_string()); }
    if !(-90.0..=90.0).contains(&lat) { return Err("Valid latitude is required".to_string()); }
    if !(-180.0..=180.0).contains(&lng) { return Err("Valid longitude is required".to_string()); }
    let data_source = parse_data_source(body.get("data_source").or_else(|| body.get("dataSource")))?;
    let record = json!({
        "name": name,
        "barangay": barangay,
        "latitude": lat,
        "longitude": lng,
        "submitted_by": user_id,
        "data_source": data_source,
    });
    let title = format!("Evacuation center: {} ({})", record["name"].as_str().unwrap_or(""), record["barangay"].as_str().unwrap_or(""));
    let content = format!("Bagong evacuation center submission:\n\n- Name: {}\n- Barangay: {}\n- Latitude: {:.6}\n- Longitude: {:.6}\n\nPaki-validate ang lokasyon at impormasyon bago i-approve.", name, barangay, lat, lng);
    insert_pending_and_discuss("evacuation_centers","evacuation_centers",&title,&content, record.get("data_source").and_then(|v| serde_json::from_value::<Vec<String>>(v.clone()).ok()).unwrap_or_default(), &user, record, true).await
}

pub async fn post_local_budget(user: Value, body: Value) -> Result<Json<Value>, String> {
    user_id(&user).ok_or("Unable to resolve user id")?;
    let title = s(&body, "title");
    let department = s(&body, "department");
    let year = body.get("year").and_then(|v| v.as_i64().or_else(|| v.as_str().and_then(|x| x.parse().ok()))).ok_or("valid year is required")?;
    let data = body.get("data").cloned().unwrap_or(Value::Null);
    if title.is_empty() { return Err("title is required".to_string()); }
    if department.is_empty() { return Err("department is required".to_string()); }
    if data.is_null() || (data.as_array().map(|a| a.is_empty()).unwrap_or(false)) { return Err("data (extracted rows) is required".to_string()); }
    let data_source = parse_data_source(body.get("data_source").or_else(|| body.get("dataSource")))?;
    let record = json!({
        "data": data,
        "department": department,
        "year": year,
        "data_source": data_source,
    });
    let content = s(&body, "content");
    let rows = record.get("data").and_then(|v| v.as_array()).map(|a| a.len()).unwrap_or(1);
    let discuss_content = if content.is_empty() { format!("Budget dataset: {} ({}, {}) — {} rows", title, department, year, rows) } else { content };
    insert_pending_and_discuss("local_budget","local_budget",&title,&discuss_content, record.get("data_source").and_then(|v| serde_json::from_value::<Vec<String>>(v.clone()).ok()).unwrap_or_default(), &user, record, false).await
}

pub async fn post_transport_fare(user: Value, body: Value) -> Result<Json<Value>, String> {
    let user_id = user.get("id").and_then(|v| v.as_str()).ok_or("Unable to resolve user id")?;
    let vehicle_type = s(&body, "vehicle_type");
    let variant = s(&body, "variant");
    let locality = opt_s(&body, "locality").unwrap_or_else(|| "Lucena City".to_string());
    if vehicle_type.is_empty() { return Err("vehicle_type is required".to_string()); }
    if variant.is_empty() { return Err("variant is required".to_string()); }
    let allowed = ["tricycle","jeepney","bus","uv_express","taxi","tnvs"];
    if !allowed.contains(&vehicle_type.as_str()) { return Err("Invalid vehicle_type".to_string()); }
    let base_fare = num(&body, "base_fare").unwrap_or(0.0);
    let base_km = num(&body, "base_km").unwrap_or(0.0);
    let per_km = num(&body, "per_km").unwrap_or(0.0);
    let discounted_base_fare = num(&body, "discounted_base_fare").unwrap_or(0.0);
    let discounted_per_km = num(&body, "discounted_per_km").unwrap_or(0.0);
    if base_fare == 0.0 && per_km == 0.0 { return Err("Provide a base fare, a per-kilometer rate, or both".to_string()); }
    let effective_month = s(&body, "effective_month");
    if effective_month.len() < 7 { return Err("effective_month is required (YYYY-MM)".to_string()); }
    let effective_month = if effective_month.len() == 7 { format!("{}-01", effective_month) } else { effective_month };
    let data_source = parse_data_source(body.get("data_source").or_else(|| body.get("dataSource")))?;
    let record = json!({
        "vehicle_type": vehicle_type,
        "variant": variant,
        "locality": locality,
        "base_fare": base_fare,
        "base_km": base_km,
        "per_km": per_km,
        "discounted_base_fare": discounted_base_fare,
        "discounted_per_km": discounted_per_km,
        "effective_month": effective_month,
        "ordinance": opt_s(&body, "ordinance"),
        "notes": opt_s(&body, "notes"),
        "submitted_by": user_id,
        "data_source": data_source,
    });
    let title = format!("Transport fare: {} — {} ({})", vehicle_type, variant, &record["effective_month"].as_str().unwrap_or("")[..7.min(record["effective_month"].as_str().unwrap_or("").len())]);
    let content = format!("Bagong fare rate submission:\n\n- Vehicle type: {}\n- Variant: {}\n- Locality: {}\n- Base fare: ₱{:.2}\n- Per kilometer: ₱{:.2}\n- Discounted base fare: ₱{:.2}\n- Discounted per kilometer: ₱{:.2}\n- Effective: {}\n- Ordinance / basis: {}\n\nPaki-validate ang rate bago i-approve.", vehicle_type, variant, record["locality"].as_str().unwrap_or(""), base_fare, per_km, discounted_base_fare, discounted_per_km, record["effective_month"].as_str().unwrap_or(""), record["ordinance"].as_str().unwrap_or("not stated"));
    insert_pending_and_discuss("transport_fares","transport_fares",&title,&content, record.get("data_source").and_then(|v| serde_json::from_value::<Vec<String>>(v.clone()).ok()).unwrap_or_default(), &user, record, true).await
}

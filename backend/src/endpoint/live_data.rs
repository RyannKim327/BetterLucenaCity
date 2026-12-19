use axum::{
    Json,
    extract::Query,
    http::{HeaderMap, StatusCode},
};
use reqwest::Client;
use serde::Deserialize;
use serde_json::{Value, json};
use std::{sync::LazyLock, time::Duration};

use crate::middlewares::cache::{cache_headers, cached_json};

static CLIENT: LazyLock<Client> = LazyLock::new(|| {
    Client::builder()
        .timeout(Duration::from_secs(15))
        .build()
        .expect("HTTP client")
});

const EARTHQUAKE_URL: &str =
    "https://earthquakeapi.forestparty223.workers.dev/api/earthquakes";
const DPWH_URL: &str = "https://api.dpwh.bettergov.ph/projects";
const WEATHER_URL: &str = "https://api.open-meteo.com/v1/forecast";
const BUDGET_V2_URL: &str = "https://ph-budget-api-v2.bettergov.ph";
const BUDGET_V1_URL: &str = "https://budget.bettergov.ph/api/v1";
const LUCENA: &str = "Lucena City, Quezon";

const CACHE_10M: Duration = Duration::from_secs(600);
const CACHE_15M: Duration = Duration::from_secs(900);
const CACHE_1H: Duration = Duration::from_secs(3600);
const STALE_30M: Duration = Duration::from_secs(1800);
const STALE_1H: Duration = Duration::from_secs(3600);
const STALE_24H: Duration = Duration::from_secs(86_400);

type ApiResult = Result<(HeaderMap, Json<Value>), (StatusCode, Json<Value>)>;

fn error(status: StatusCode, message: impl Into<String>) -> (StatusCode, Json<Value>) {
    (status, Json(json!({ "error": message.into() })))
}

fn ok(max_age: u64, stale: u64, value: Value) -> ApiResult {
    Ok((cache_headers(max_age, stale), Json(value)))
}

async fn fetch_json(url: String) -> Result<Value, String> {
    let response = CLIENT
        .get(&url)
        .header("Accept", "application/json")
        .send()
        .await
        .map_err(|e| format!("Upstream request failed: {}", e))?;

    if !response.status().is_success() {
        return Err(format!("Upstream returned {}", response.status()));
    }

    response
        .json::<Value>()
        .await
        .map_err(|e| format!("Upstream response invalid: {}", e))
}

#[derive(Deserialize)]
pub struct EarthquakeParams {
    radius: Option<i32>,
}

/// PHIVOLCS earthquake feed (cached 10 min, stale up to 30 min).
pub async fn get_earthquakes(Query(params): Query<EarthquakeParams>) -> ApiResult {
    let radius = params.radius.unwrap_or(200);
    if !(10..=500).contains(&radius) {
        return Err(error(
            StatusCode::BAD_REQUEST,
            "Radius must be a number between 10 and 500 kilometers.",
        ));
    }

    let result = cached_json("earthquakes", CACHE_10M, STALE_30M, move || async move {
        let data = fetch_json(EARTHQUAKE_URL.to_string()).await?;
        Ok(json!({
            "source": "PHIVOLCS LATEST EARTHQUAKE INFORMATION",
            "attributionUrl": EARTHQUAKE_URL,
            "location": format!("Within {} km of Lucena City", radius),
            "earthquakes": data.get("features").cloned().unwrap_or_else(|| json!([])),
        }))
    })
    .await;

    match result {
        Ok(value) => ok(600, 1800, value),
        Err(e) => Err(error(StatusCode::BAD_GATEWAY, e)),
    }
}

#[derive(Deserialize)]
pub struct WeatherParams {
    latitude: Option<f64>,
    longitude: Option<f64>,
}

/// Open-Meteo forecast (cached 10 min, stale up to 30 min).
pub async fn get_weather(Query(params): Query<WeatherParams>) -> ApiResult {
    let lat = params.latitude.unwrap_or(13.9417);
    let lon = params.longitude.unwrap_or(121.6233);
    let key = format!("weather:{}:{}", lat, lon);

    let result = cached_json(&key, CACHE_10M, STALE_30M, move || async move {
        let url = format!(
            "{}?latitude={}&longitude={}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FManila&forecast_days=4",
            WEATHER_URL, lat, lon
        );
        fetch_json(url).await
    })
    .await;

    match result {
        Ok(value) => ok(600, 1800, value),
        Err(e) => Err(error(StatusCode::BAD_GATEWAY, e)),
    }
}

#[derive(Deserialize)]
pub struct DpwhParams {
    search: Option<String>,
    status: Option<String>,
    year: Option<String>,
    page: Option<u32>,
    limit: Option<u32>,
    scope: Option<String>,
}

/// DPWH infrastructure projects (cached 15 min, stale up to 1 hour).
pub async fn get_dpwh_projects(Query(params): Query<DpwhParams>) -> ApiResult {
    if let Some(status) = &params.status {
        const ALLOWED: &[&str] = &[
            "Completed",
            "On-Going",
            "Not-Started",
            "For-Procurement",
            "Terminated",
        ];
        if !ALLOWED.contains(&status.as_str()) {
            return Err((
                StatusCode::BAD_REQUEST,
                Json(json!({ "error": "Invalid status filter", "allowed": ALLOWED })),
            ));
        }
    }

    let page = params.page.unwrap_or(1);
    let limit = params.limit.unwrap_or(50).min(50);
    let scope = params.scope.clone().unwrap_or_default();
    let key = format!(
        "dpwh:{}:{}:{}:{}:{}:{}",
        params.search.as_deref().unwrap_or(""),
        params.status.as_deref().unwrap_or(""),
        params.year.as_deref().unwrap_or(""),
        page,
        limit,
        scope
    );
    let search = params.search.clone().unwrap_or_default();
    let status = params.status.clone();
    let year = params.year.clone();

    let result = cached_json(&key, CACHE_15M, STALE_1H, move || async move {
        let mut query: Vec<(&str, String)> = Vec::new();
        if !search.is_empty() {
            query.push(("search", search));
        }
        if let Some(status) = status {
            query.push(("status", status));
        }
        if let Some(year) = year {
            query.push(("infra_year", year));
        }
        query.push(("page", page.to_string()));
        query.push(("limit", limit.to_string()));

        let url = format!("{}?{}", DPWH_URL, encode_query(&query));
        let upstream = fetch_json(url).await?;
        let data = upstream.get("data").cloned().unwrap_or(Value::Null);

        Ok(json!({
            "source": "DPWH Infrastructure Transparency Portal",
            "attributionUrl": "https://transparency.dpwh.gov.ph/",
            "scope": if scope == "national" { "national" } else { "Quezon province" },
            "projects": data.get("data").cloned().unwrap_or_else(|| json!([])),
            "summary": data.get("summary").cloned().unwrap_or(Value::Null),
            "pagination": data.get("pagination").cloned().unwrap_or(Value::Null),
        }))
    })
    .await;

    match result {
        Ok(value) => ok(900, 3600, value),
        Err(e) => Err(error(StatusCode::BAD_GATEWAY, e)),
    }
}

/// Local budget dataset from the BetterGov.ph v2 API (cached 1 hour).
pub async fn get_local_budget() -> ApiResult {
    let result = cached_json("budget-local", CACHE_1H, STALE_24H, || async move {
        let lgu = url_encode(LUCENA);
        let totals_url = format!("{}/api/v2/budget/totals?lgu={}", BUDGET_V2_URL, lgu);
        let gaa_url = format!("{}/api/v2/budget/gaa-totals?lgu={}", BUDGET_V2_URL, lgu);
        let regions_url = format!("{}/api/v2/budget/regions?lgu={}", BUDGET_V2_URL, lgu);

        let (totals, gaa_totals, regions) = tokio::join!(
            fetch_json(totals_url),
            fetch_json(gaa_url),
            fetch_json(regions_url)
        );

        Ok(json!({
            "totals": totals.unwrap_or(Value::Null),
            "gaaTotals": gaa_totals.unwrap_or(Value::Null),
            "regions": regions.unwrap_or(Value::Null),
        }))
    })
    .await;

    match result {
        Ok(value) => ok(3600, 86_400, value),
        Err(e) => Err(error(StatusCode::BAD_GATEWAY, e)),
    }
}

#[derive(Deserialize)]
pub struct NationalBudgetParams {
    year: Option<i32>,
}

/// National budget totals plus Lucena matches (cached 1 hour).
pub async fn get_national_budget(
    Query(params): Query<NationalBudgetParams>,
) -> ApiResult {
    let year = params.year.unwrap_or_else(|| {
        // No chrono dependency; the frontend supplies the year. Fall back to a
        // stable value so the cache key stays deterministic.
        2026
    });
    let key = format!("budget-national:{}", year);

    let result = cached_json(&key, CACHE_1H, STALE_24H, move || async move {
        let totals_url = format!("{}/gaa", BUDGET_V1_URL);
        let search_url = format!(
            "{}/gaa/search?q={}&year={}&limit=100",
            BUDGET_V1_URL,
            url_encode("Lucena City"),
            year
        );

        let (totals, search) = tokio::join!(fetch_json(totals_url), fetch_json(search_url));

        Ok(json!({
            "totals": totals.map_err(|e| e)?,
            "search": search.map_err(|e| e)?,
        }))
    })
    .await;

    match result {
        Ok(value) => ok(3600, 86_400, value),
        Err(e) => Err(error(StatusCode::BAD_GATEWAY, e)),
    }
}

fn url_encode(input: &str) -> String {
    let mut out = String::new();
    for byte in input.bytes() {
        match byte {
            b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'-' | b'_' | b'.' | b'~' => {
                out.push(byte as char)
            }
            b' ' => out.push_str("%20"),
            _ => out.push_str(&format!("%{:02X}", byte)),
        }
    }
    out
}

fn encode_query(query: &[(&str, String)]) -> String {
    query
        .iter()
        .map(|(key, value)| format!("{}={}", url_encode(key), url_encode(value)))
        .collect::<Vec<_>>()
        .join("&")
}

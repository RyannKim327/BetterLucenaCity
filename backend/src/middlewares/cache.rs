use axum::http::{HeaderMap, HeaderValue, header::CACHE_CONTROL};
use serde_json::Value;
use std::{
    collections::HashMap,
    future::Future,
    sync::{Arc, LazyLock},
    time::Duration,
};
use tokio::{
    sync::{Mutex, OnceCell, RwLock},
    time::Instant,
};

struct Entry {
    value: Value,
    stored_at: Instant,
    max_stale: Duration,
}

static STORE: LazyLock<RwLock<HashMap<String, Entry>>> =
    LazyLock::new(|| RwLock::new(HashMap::new()));
static INFLIGHT: LazyLock<Mutex<HashMap<String, Arc<OnceCell<Value>>>>> =
    LazyLock::new(|| Mutex::new(HashMap::new()));

/// Build a `Cache-Control` header so browsers/proxies cache the response too.
pub fn cache_headers(max_age: u64, stale_while_revalidate: u64) -> HeaderMap {
    let mut headers = HeaderMap::new();
    if let Ok(value) = HeaderValue::from_str(&format!(
        "public, max-age={}, stale-while-revalidate={}",
        max_age, stale_while_revalidate
    )) {
        headers.insert(CACHE_CONTROL, value);
    }
    headers
}

/// Return a cached JSON value, refreshing it in the background once stale.
///
/// - Fresh entry (`age < ttl`): returned immediately, no upstream call.
/// - Stale entry (`ttl <= age < max_stale`): returned immediately, refresh
///   spawned in the background.
/// - No entry: waits for the fetch; concurrent callers share one upstream call.
/// - Upstream failure while a stale entry exists: the stale value is served.
pub async fn cached_json<F, Fut>(
    key: &str,
    ttl: Duration,
    max_stale: Duration,
    fetcher: F,
) -> Result<Value, String>
where
    F: FnOnce() -> Fut + Send + 'static,
    Fut: Future<Output = Result<Value, String>> + Send + 'static,
{
    let key = key.to_string();

    {
        let store = STORE.read().await;
        if let Some(entry) = store.get(&key) {
            if entry.stored_at.elapsed() < ttl {
                return Ok(entry.value.clone());
            }
        }
    }

    {
        let store = STORE.read().await;
        if let Some(entry) = store.get(&key) {
            if entry.stored_at.elapsed() < max_stale {
                let stale = entry.value.clone();
                drop(store);
                let refresh_key = key.clone();
                tokio::spawn(async move {
                    let _ = refresh(refresh_key, ttl, max_stale, fetcher).await;
                });
                return Ok(stale);
            }
        }
    }

    refresh(key, ttl, max_stale, fetcher).await
}

async fn refresh<F, Fut>(
    key: String,
    _ttl: Duration,
    max_stale: Duration,
    fetcher: F,
) -> Result<Value, String>
where
    F: FnOnce() -> Fut + Send + 'static,
    Fut: Future<Output = Result<Value, String>> + Send + 'static,
{
    // Share one upstream call per key while it is in flight.
    let cell = {
        let mut inflight = INFLIGHT.lock().await;
        inflight
            .entry(key.clone())
            .or_insert_with(|| Arc::new(OnceCell::new()))
            .clone()
    };

    let value = match cell.get_or_try_init(fetcher).await {
        Ok(value) => value.clone(),
        Err(error) => {
            // Prefer a slightly stale copy over an outage.
            let store = STORE.read().await;
            if let Some(entry) = store.get(&key) {
                return Ok(entry.value.clone());
            }
            return Err(error);
        }
    };

    {
        let mut store = STORE.write().await;
        store.insert(
            key.clone(),
            Entry {
                value: value.clone(),
                stored_at: Instant::now(),
                max_stale,
            },
        );
    }
    INFLIGHT.lock().await.remove(&key);
    Ok(value)
}

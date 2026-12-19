use reqwest::Client;
use serde_json::Value;
use std::time::{SystemTime, UNIX_EPOCH};

/// Generate a UUID-v4-shaped id without adding a dependency.
/// Tables like `discussion` and `report` use `uuid PRIMARY KEY` with no default,
/// so inserts must supply one explicitly.
pub fn new_uuid() -> String {
    use std::sync::atomic::{AtomicU64, Ordering};
    static COUNTER: AtomicU64 = AtomicU64::new(0);

    let nanos = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_nanos() as u64;
    let count = COUNTER.fetch_add(1, Ordering::Relaxed);
    let pid = std::process::id() as u64;

    let a = nanos ^ (count << 32) ^ pid;
    let b = nanos.rotate_left(17) ^ (count << 7);
    let c = nanos.rotate_left(41) ^ (count << 19);
    let d = nanos.rotate_left(9) ^ count;

    format!(
        "{:08x}-{:04x}-4{:03x}-{:04x}-{:012x}",
        a as u32,
        (b >> 16) as u16,
        (b & 0x0fff) as u16,
        ((c & 0xffff) | 0x8000) as u16,
        d & 0x0fff_ffff_ffff
    )
}

pub struct Database {
    client: Client,
    url: String,
    key: String,
}

impl Database {
    pub fn new() -> Result<Self, Box<dyn std::error::Error>> {
        let env_path = dotenvy::dotenv()?;

        println!("Loaded env from: {:?}", env_path);

        let url = std::env::var("SUPABASE_PROJECT_URL")?;
        let key = std::env::var("SUPABASE_PUBLISHABLE_KEY")?;

        Ok(Self {
            client: Client::new(),
            url,
            key,
        })
    }

    pub async fn verify_user(&self, token: &str) -> Result<Value, Box<dyn std::error::Error>> {
        let response = self
            .client
            .get(format!("{}/auth/v1/user", self.url))
            .header("apikey", &self.key)
            .bearer_auth(token)
            .send()
            .await?
            .error_for_status()?;

        let user = response.json().await?;

        Ok(user)
    }

    pub async fn select(
        &self,
        table: &str,
        columns: &[&str],
        filters: &[(&str, &str, &str)],
        order_by: &str,
        pagination: &[i64],
    ) -> Result<Value, Box<dyn std::error::Error>> {
        let mut query = vec![("select", columns.join(","))];
        let mut page = [-1, -1];

        if order_by != "" {
            query.push(("order", order_by.to_string()));
        }

        let mut query = self
            .client
            .get(format!("{}/rest/v1/{}", self.url, table))
            .query(&query);

        for (column, operator, value) in filters {
            if value.to_string() != "" {
                query = query.query(&[(*column, format!("{}.{}", operator, value))]);
            }
        }

        if pagination.len() > 0 && pagination.len() == 2 {
            page = [pagination[0], pagination[1]];
        }

        // TODO: Pagination format must like this
        // [0]: limit (-1 for default)
        // [1]: page number  (-1 for default)

        // TODO: Limit
        if page[0] != -1 {
            query = query.query(&[("limit", page[0].to_string())])
        }

        // TODO: Page number
        if page[1] != -1 {
            query = query.query(&[("offset", page[1].to_string())])
        }

        let response = query
            .header("apikey", &self.key)
            .header("Authorization", format!("Bearer {}", self.key))
            .send()
            .await?
            .error_for_status()?;

        let data = response.json().await?;

        Ok(data)
    }

    #[allow(dead_code)]
    pub async fn insert(
        &self,
        table: &str,
        values: &Value,
    ) -> Result<Value, Box<dyn std::error::Error>> {
        self.insert_with_auth(table, values, None).await
    }

    /// Insert with the verified user's JWT so RLS policies that require
    /// `auth.uid()` (e.g. "authenticated can insert") are satisfied.
    pub async fn insert_with_auth(
        &self,
        table: &str,
        values: &Value,
        access_token: Option<&str>,
    ) -> Result<Value, Box<dyn std::error::Error>> {
        let auth_value = access_token
            .map(|token| format!("Bearer {}", token))
            .unwrap_or_else(|| format!("Bearer {}", self.key));

        let response = self
            .client
            .post(format!("{}/rest/v1/{}", self.url, table))
            .header("apikey", &self.key)
            .header("Authorization", auth_value)
            .header("Prefer", "return=representation")
            .json(values)
            .send()
            .await?
            .error_for_status()?;

        let data = response.json().await?;
        Ok(data)
    }

    /*
    pub async fn update(
        &self,
        table: &str,
        filters: &[(&str, &str, &str)],
        values: &Value,
    ) -> Result<Value, Box<dyn std::error::Error>> {
        let mut query = self.client.patch(format!("{}/rest/v1/{}", self.url, table));

        // WHERE conditions
        for (column, operator, value) in filters {
            query = query.query(&[(*column, format!("{}.{}", operator, value))]);
        }
        let response = query
            .header("apikey", &self.key)
            .header("Authorization", format!("Bearer {}", self.key))
            .header("Prefer", "return=representation")
            .json(values)
            .send()
            .await?
            .error_for_status()?;

        let data = response.json().await?;
        Ok(data)
    }*/
}

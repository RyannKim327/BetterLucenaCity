use reqwest::Client;
use serde_json::Value;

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
    ) -> Result<Value, Box<dyn std::error::Error>> {
        let mut query = self
            .client
            .get(format!("{}/rest/v1/{}", self.url, table))
            .query(&[("select", columns.join(","))]);

        for (column, operator, value) in filters {
            query = query.query(&[(*column, format!("{}.{}", operator, value))]);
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
    /*
    pub async fn insert(
        &self,
        table: &str,
        values: &Value,
    ) -> Result<Value, Box<dyn std::error::Error>> {
        let response = self
            .client
            .post(format!("{}/rest/v1/{}", self.url, table))
            .header("apikey", &self.key)
            .header("Authorization", format!("Bearer {}", self.key))
            .json(values)
            .send()
            .await?
            .error_for_status()?;

        let data = response.json().await?;
        Ok(data)
    }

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

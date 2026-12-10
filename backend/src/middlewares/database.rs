use std::ops::Neg;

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

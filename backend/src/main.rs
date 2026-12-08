mod endpoint;
mod middlewares;

use axum::Router;

#[tokio::main]
async fn main() {
    dotenvy::dotenv().ok();

    let host = std::env::var("HOST").unwrap_or("127.0.0.1".to_string());

    let port = std::env::var("PORT").unwrap_or("3000".to_string());

    let app = endpoint::endpoint(Router::new());

    let listener = tokio::net::TcpListener::bind(format!("{}:{}", host, port))
        .await
        .unwrap();

    println!("Listening through {}:{}", host, port);

    axum::serve(listener, app).await.unwrap();
}

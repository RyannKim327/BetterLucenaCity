// TODO: Dependencies import
use crate::middlewares::auth_with_endpoint;
use axum::{
    Router,
    http::HeaderMap,
    routing::{get, post},
};

// TODO: mod for endpoints
mod admin;
mod contributors;
mod news;

// TODO: use for endpoints

use self::admin::contributors::admin_get_contributors;

// Auth middleware for Axum routes - wraps the auth check
// The auth_with_endpoint middleware handles endpoint functions that return Result<Json<Value>, String>
pub fn endpoint(app: Router) -> Router {
    app
        // Public endpoint - no authentication required
        .route("/api/news", get(news::get_news))
        .route("/api/news", post(news::post_news))
        .route("/api/contributors", get(contributors::get_contributors))
        // Admin endpoint - requires authentication and head_maintainer role
        .route(
            "/api/admin/contributors",
            get(|headers: HeaderMap| async move {
                auth_with_endpoint(headers, admin_get_contributors()).await
            }),
        )
}


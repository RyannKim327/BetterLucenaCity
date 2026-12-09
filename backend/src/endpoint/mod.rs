// TODO: Dependencies import
use crate::middlewares::auth_with_endpoint;
use axum::{
    Router,
    http::HeaderMap,
    routing::{get, post},
};

// TODO: mod for endpoints
mod admin;
mod contribute;
mod discussion;
mod evacuation;
mod fares;
mod news;
mod report;
mod users;

// TODO: use for endpoints

use self::admin::contributors::admin_get_contributors;

// Auth middleware for Axum routes - wraps the auth check
// The auth_with_endpoint middleware handles endpoint functions that return Result<Json<Value>, String>
pub fn endpoint(app: Router) -> Router {
    app
        // Public endpoint - no authentication required
        .route("/api/news", get(news::get_news))
        .route("/api/contributors", get(users::get_contributors))
        .route("/api/report/submit", post(report::post_report))
        .route("/api/evacuation", get(evacuation::get_evacuations))
        .route("/api/fares", get(fares::get_fares))
        // Admin endpoint - requires authentication and head_maintainer role
        .route(
            "/api/admin/contributors",
            get(|headers: HeaderMap| async move {
                auth_with_endpoint(headers, "admin", admin_get_contributors()).await
            }),
        )
        .route(
            "/api/admin/report",
            get(|headers: HeaderMap| async move {
                auth_with_endpoint(headers, "admin", admin::report::get_reports()).await
            }),
        )
        // Contribute
        .route("/api/contribute/news/submit", post(news::post_news))
        // Discussion endpoint - requires authorization for members
        .route("/api/discussions", get(discussion::get_discussions))
}

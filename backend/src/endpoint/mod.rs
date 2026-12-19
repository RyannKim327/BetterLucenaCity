// TODO: Dependencies import
use crate::middlewares::{auth_with_endpoint, auth_with_endpoint_no_user};
use axum::{
    Json,
    Router,
    http::HeaderMap,
    routing::{get, post},
};

// TODO: mod for endpoints
mod admin;
mod barangays;
mod contribute;
mod discussion;
mod evacuation;
mod fares;
mod live_data;
mod news;
mod population;
mod report;
mod users;

// TODO: use for endpoints

use self::admin::contributors::admin_get_contributors;

// Auth middleware for Axum routes - wraps the auth check
// The auth_with_endpoint middleware handles endpoint functions that return Result<Json<Value>, String>
pub fn endpoint(app: Router) -> Router {
    app
        // Public endpoint - no authentication required
        .route("/api/barangay", get(barangays::get_barangay))
        .route("/api/contributors", get(users::get_contributors))
        .route("/api/evacuation", get(evacuation::get_evacuations))
        .route("/api/fares", get(fares::get_fares))
        .route("/api/news", get(news::get_news))
        .route("/api/population", get(population::get_population))
        // Live third-party data, cached server-side (see live_data.rs / cache.rs).
        .route("/api/earthquakes", get(live_data::get_earthquakes))
        .route("/api/weather", get(live_data::get_weather))
        .route("/api/dpwh/projects", get(live_data::get_dpwh_projects))
        .route("/api/budget/local", get(live_data::get_local_budget))
        .route("/api/budget/national", get(live_data::get_national_budget))
        // Reports are public: anyone can read them and anyone can submit one.
        .route("/api/report", get(report::get_reports))
        .route("/api/report/submit", post(report::post_report))
        // Admin endpoint - requires authentication and head_maintainer role
        .route(
            "/api/admin/contributors",
            get(|headers: HeaderMap| async move {
                auth_with_endpoint_no_user(headers, "admin", admin_get_contributors()).await
            }),
        )
        .route(
            "/api/admin/report",
            get(|headers: HeaderMap| async move {
                auth_with_endpoint_no_user(headers, "admin", admin::report::get_reports()).await
            }),
        )
        // Contribute (requires signed-in user with contribute permission)
        .route(
            "/api/contribute/news/submit",
            post(|headers: HeaderMap, body: Json<serde_json::Value>| async move {
                auth_with_endpoint(headers, "contribute", |user| async move {
                    news::post_news(user, body.0).await
                })
                .await
            }),
        )
        // Generic contribute inbox (web form) - requires sign-in + contribute permission
        .route(
            "/api/contribute",
            post(|headers: HeaderMap, body: Json<serde_json::Value>| async move {
                auth_with_endpoint(headers, "contribute", |user| async move {
                    contribute::post_contribute(Some(user), body.0).await
                })
                .await
            }),
        )
        .route(
            "/api/contribute/legals",
            post(|headers: HeaderMap, body: Json<serde_json::Value>| async move {
                auth_with_endpoint(headers, "contribute", |user| async move {
                    contribute::post_legal(user, body.0).await
                }).await
            }),
        )
        .route(
            "/api/contribute/evacuation",
            post(|headers: HeaderMap, body: Json<serde_json::Value>| async move {
                auth_with_endpoint(headers, "contribute", |user| async move {
                    contribute::post_evacuation(user, body.0).await
                }).await
            }),
        )
        .route(
            "/api/contribute/transparency/local-budget",
            post(|headers: HeaderMap, body: Json<serde_json::Value>| async move {
                auth_with_endpoint(headers, "contribute", |user| async move {
                    contribute::post_local_budget(user, body.0).await
                }).await
            }),
        )
        .route(
            "/api/contribute/fares",
            post(|headers: HeaderMap, body: Json<serde_json::Value>| async move {
                auth_with_endpoint(headers, "contribute", |user| async move {
                    contribute::post_transport_fare(user, body.0).await
                }).await
            }),
        )
        // Discussion endpoint - requires authorization for members
        .route("/api/discussions", get(discussion::get_discussions))
}

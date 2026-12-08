// TODO: Dependencies import
use axum::{Router, routing::get, routing::post};

// TODO: mod for endpoints
mod admin;
mod contributors;
mod news;

// TODO: use for endpoints

use crate::middlewares::auth;

use self::admin::contributors::admin_get_contributors;

pub fn endpoint(app: Router) -> Router {
    const token: &str = "";

    app
        // TODO: Public available access
        .route("/api/news", get(news::get_news))
        .route("/api/news", post(news::post_news))
        .route("/api/contributors", get(contributors::get_contributors))
        .route("/api/admin/contributors", get(admin_get_contributors))
}

use axum::http::HeaderMap;

use super::database::Database;
use std::collections::HashMap;
use std::sync::LazyLock;

static PERMISSIONS: LazyLock<HashMap<&str, &[&str]>> = LazyLock::new(|| {
    HashMap::from([
        ("head_maintainer", &["*"][..]),
        (
            "maintainer",
            &["maintainer", "contribute", "discussion", "report"][..],
        ),
        (
            "data_collector",
            &["contribute", "discussion", "report"][..],
        ),
        (
            "data_controller",
            &["contribute", "discussion", "report", "validate"][..],
        ),
        ("data_validator", &["discussion", "report", "validate"][..]),
        (
            "tester",
            &["contribute", "discussion", "report", "validate"][..],
        ),
    ])
});

pub async fn auth(func: F) {
    let mytoken = headers
}

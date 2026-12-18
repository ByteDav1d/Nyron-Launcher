//! Application information (About page, title bar version).

use serde::Serialize;
use tauri::{AppHandle, State};
use time::OffsetDateTime;
use time::format_description::well_known::Rfc3339;
use ts_rs::TS;

use crate::state::AppState;

/// Real, build-derived information about the running launcher.
#[derive(Debug, Clone, Serialize, TS)]
pub struct AppInfo {
    pub name: String,
    pub version: String,
    /// RFC 3339 build timestamp (UTC).
    pub build_date: Option<String>,
    pub debug_build: bool,
    pub identifier: String,
    pub os: String,
    pub arch: String,
    pub webview_version: Option<String>,
    pub data_dir: String,
    pub logs_dir: String,
    /// Whether a contact for the HTTP User-Agent was configured at build time.
    pub user_agent_contact_configured: bool,
    /// Whether this build has a Microsoft client id (`NYRON_MSA_CLIENT_ID`), i.e. can sign in.
    pub sign_in_configured: bool,
}

#[tauri::command]
pub fn app_info(app: AppHandle, state: State<'_, AppState>) -> AppInfo {
    let package = app.package_info();
    let config = app.config();
    AppInfo {
        name: package.name.clone(),
        version: package.version.to_string(),
        build_date: build_date(),
        debug_build: cfg!(debug_assertions),
        identifier: config.identifier.clone(),
        os: std::env::consts::OS.to_owned(),
        arch: std::env::consts::ARCH.to_owned(),
        webview_version: tauri::webview_version().ok(),
        data_dir: state.dirs.root().display().to_string(),
        logs_dir: state.dirs.logs_dir().display().to_string(),
        user_agent_contact_configured: !env!("NYRON_CONTACT").trim().is_empty(),
        sign_in_configured: state.auth.is_some(),
    }
}

fn build_date() -> Option<String> {
    let seconds: i64 = env!("NYRON_BUILD_UNIX").parse().ok()?;
    OffsetDateTime::from_unix_timestamp(seconds)
        .ok()?
        .format(&Rfc3339)
        .ok()
}

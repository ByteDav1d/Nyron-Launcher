//! Opening folders and links with the operating system.
//!
//! The frontend never passes arbitrary paths: it names a well-known [`OpenTarget`]. URLs are
//! restricted to plain `https` links.

use nyron_core::fs::ensure_dir;
use serde::Deserialize;
use tauri::{AppHandle, State, Url};
use tauri_plugin_opener::OpenerExt;
use ts_rs::TS;

use crate::error::{AppError, ErrorCode};
use crate::state::AppState;

/// Folders the UI may ask the OS to open.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Deserialize, TS)]
#[serde(rename_all = "snake_case")]
pub enum OpenTarget {
    DataDir,
    LogsDir,
}

#[tauri::command]
pub fn system_open_path(
    app: AppHandle,
    state: State<'_, AppState>,
    target: OpenTarget,
) -> Result<(), AppError> {
    let path = match target {
        OpenTarget::DataDir => state.dirs.root().to_path_buf(),
        OpenTarget::LogsDir => state.dirs.logs_dir(),
    };
    ensure_dir(&path)?;
    app.opener()
        .open_path(path.to_string_lossy(), None::<&str>)
        .map_err(|err| AppError::new(ErrorCode::OpenFailed, err.to_string()))
}

#[tauri::command]
pub fn system_open_url(app: AppHandle, url: String) -> Result<(), AppError> {
    let url = validate_external_url(&url)?;
    app.opener()
        .open_url(url.as_str(), None::<&str>)
        .map_err(|err| AppError::new(ErrorCode::OpenFailed, err.to_string()))
}

/// Accepts only absolute `https` URLs with a host and without embedded credentials.
pub fn validate_external_url(input: &str) -> Result<Url, AppError> {
    let url = Url::parse(input.trim())
        .map_err(|err| AppError::new(ErrorCode::InvalidInput, format!("invalid URL: {err}")))?;
    if url.scheme() != "https" {
        return Err(AppError::new(
            ErrorCode::NotAllowed,
            format!("URL scheme {:?} is not allowed", url.scheme()),
        ));
    }
    if url.host_str().is_none_or(str::is_empty) {
        return Err(AppError::new(ErrorCode::InvalidInput, "URL has no host"));
    }
    if !url.username().is_empty() || url.password().is_some() {
        return Err(AppError::new(
            ErrorCode::NotAllowed,
            "URLs with credentials are not allowed",
        ));
    }
    Ok(url)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn accepts_https_links() {
        assert!(validate_external_url("https://www.minecraft.net/").is_ok());
        assert!(validate_external_url("  https://modrinth.com/mod/x?y=1  ").is_ok());
    }

    #[test]
    fn rejects_other_schemes_and_credentials() {
        for input in [
            "http://example.org",
            "file:///C:/Windows/System32/cmd.exe",
            "javascript:alert(1)",
            "ms-settings:display",
            "https://user:pass@example.org",
            "not a url",
            "",
        ] {
            assert!(validate_external_url(input).is_err(), "{input} accepted");
        }
    }
}

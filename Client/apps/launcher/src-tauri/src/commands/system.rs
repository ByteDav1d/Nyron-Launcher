//! Opening folders and links with the operating system.
//!
//! The frontend never passes arbitrary paths: it names a well-known [`OpenTarget`]. URLs are
//! restricted to plain `https` links.

use std::path::Path;

use nyron_core::fs::ensure_dir;
use serde::{Deserialize, Serialize};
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

/// Hardware and OS facts of this PC (for RAM recommendations and the storage overview).
#[derive(Debug, Clone, Serialize, TS)]
pub struct SystemInfo {
    pub os_name: Option<String>,
    pub os_version: Option<String>,
    pub cpu_name: Option<String>,
    pub cpu_threads: u32,
    pub cpu_cores: Option<u32>,
    /// Bytes.
    pub memory_total: u64,
    /// Bytes.
    pub memory_available: u64,
    /// Drive that holds the data folder, e.g. `C:\`.
    pub data_drive: Option<String>,
    /// Bytes.
    pub data_drive_total: Option<u64>,
    /// Bytes.
    pub data_drive_available: Option<u64>,
}

#[tauri::command]
pub async fn system_info(state: State<'_, AppState>) -> Result<SystemInfo, AppError> {
    let data_dir = state.dirs.root().to_path_buf();
    tokio::task::spawn_blocking(move || collect_system_info(&data_dir))
        .await
        .map_err(|err| AppError::new(ErrorCode::Internal, err.to_string()))?
}

fn collect_system_info(data_dir: &Path) -> Result<SystemInfo, AppError> {
    use sysinfo::{Disks, System};

    let mut system = System::new()
        .map_err(|err| AppError::new(ErrorCode::Internal, format!("system info: {err}")))?;
    system.refresh_memory();
    system.refresh_cpu_all();
    let cpu_name = system
        .cpus()
        .first()
        .map(|cpu| cpu.brand().trim().to_owned())
        .filter(|name| !name.is_empty());
    let disks = Disks::new_with_refreshed_list().ok();
    let disk = disks.as_ref().and_then(|disks| {
        disks
            .iter()
            .filter(|disk| data_dir.starts_with(disk.mount_point()))
            .max_by_key(|disk| disk.mount_point().as_os_str().len())
    });
    Ok(SystemInfo {
        os_name: System::long_os_version().or_else(|_| System::name()).ok(),
        os_version: System::os_version().ok(),
        cpu_name,
        cpu_threads: u32::try_from(system.cpus().len()).unwrap_or(u32::MAX),
        cpu_cores: System::physical_core_count()
            .ok()
            .and_then(|n| u32::try_from(n).ok()),
        memory_total: system.total_memory(),
        memory_available: system.available_memory(),
        data_drive: disk.map(|d| d.mount_point().display().to_string()),
        data_drive_total: disk.map(sysinfo::Disk::total_space),
        data_drive_available: disk.map(sysinfo::Disk::available_space),
    })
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

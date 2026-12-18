//! Build script: injects build-time configuration and generates Tauri's context.
//!
//! Configuration values (`NYRON_*`) are taken from the process environment first and from the
//! repository's `.env` file second. They are compiled in via `cargo:rustc-env`.

use std::collections::HashMap;
use std::path::PathBuf;
use std::time::{SystemTime, UNIX_EPOCH};

/// Variables forwarded into the binary. The `CurseForge` key is a secret: it is only compiled in
/// and never logged or sent to the UI (`PROJECT_BRIEF` 3.5).
const FORWARDED: &[&str] = &[
    "NYRON_CONTACT",
    "NYRON_MSA_CLIENT_ID",
    "NYRON_CURSEFORGE_API_KEY",
];

/// App commands callable from the frontend. Each gets an `allow-<name>` permission that
/// `capabilities/default.json` must grant explicitly.
const COMMANDS: &[&str] = &[
    "account_browser_login_start",
    "account_login_cancel",
    "account_login_finish",
    "account_login_start",
    "account_remove",
    "account_reorder",
    "account_set_active",
    "account_skin_texture",
    "accounts_list",
    "app_info",
    "appearance_background_path",
    "appearance_set_background",
    "content_categories",
    "content_install",
    "content_installed",
    "content_search",
    "instance_kill",
    "instance_log",
    "instances_clear",
    "instances_list",
    "loader_versions",
    "minecraft_versions",
    "profile_content",
    "profile_content_add_files",
    "profile_content_classify",
    "profile_content_import",
    "profile_content_remove",
    "profile_content_toggle",
    "profile_create",
    "profile_delete",
    "profile_duplicate",
    "profile_get",
    "profile_group_create",
    "profile_group_delete",
    "profile_group_rename",
    "profile_groups",
    "profile_install",
    "profile_install_status",
    "profile_launch",
    "profile_log_read",
    "profile_logs",
    "profile_open_folder",
    "profile_screenshots",
    "profile_screenshot_open",
    "profile_set_icon",
    "profile_update",
    "profile_worlds",
    "profiles_list",
    "settings_get",
    "settings_update",
    "system_open_path",
    "system_info",
    "system_open_url",
    "task_cancel",
    "tasks_list",
];

fn main() {
    let manifest_dir = PathBuf::from(std::env::var("CARGO_MANIFEST_DIR").unwrap_or_default());
    let env_file = manifest_dir.join("../../../.env");
    println!("cargo:rerun-if-changed={}", env_file.display());
    let from_file = read_env_file(&env_file);

    for name in FORWARDED {
        println!("cargo:rerun-if-env-changed={name}");
        let value = std::env::var(name)
            .ok()
            .or_else(|| from_file.get(*name).cloned())
            .unwrap_or_default();
        println!("cargo:rustc-env={name}={value}");
    }

    let build_unix = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or_default();
    println!("cargo:rustc-env=NYRON_BUILD_UNIX={build_unix}");

    let attributes = tauri_build::Attributes::new()
        .app_manifest(tauri_build::AppManifest::new().commands(COMMANDS));
    if let Err(err) = tauri_build::try_build(attributes) {
        println!("cargo:warning=tauri-build failed: {err}");
        std::process::exit(1);
    }
}

/// Minimal `.env` parser: `KEY=VALUE` lines, `#` comments, optional surrounding quotes.
fn read_env_file(path: &PathBuf) -> HashMap<String, String> {
    let Ok(content) = std::fs::read_to_string(path) else {
        return HashMap::new();
    };
    content
        .lines()
        .map(str::trim)
        .filter(|line| !line.is_empty() && !line.starts_with('#'))
        .filter_map(|line| line.split_once('='))
        .map(|(key, value)| {
            let value = value.trim().trim_matches('"').trim_matches('\'');
            (key.trim().to_owned(), value.to_owned())
        })
        .collect()
}

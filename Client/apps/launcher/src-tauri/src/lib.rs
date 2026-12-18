//! Tauri application layer of Nyron Client.
//!
//! Only this crate knows Tauri. Commands are thin adapters: validate input, call a core crate,
//! map the result. All business logic lives in `crates/`.

pub mod bindings;
mod commands;
pub mod error;
mod events;
pub mod features;
mod sign_in_page;
mod state;
mod tray;

use std::sync::Arc;

use nyron_core::http::{HttpTimeouts, UserAgent, build_client};
use nyron_core::logging::{LogGuard, init_logging};
use nyron_core::paths::DataDirs;
use nyron_core::settings::{CloseBehavior, SettingsStore};
use tauri::{Manager, WindowEvent};
use tauri_plugin_window_state::StateFlags;

use crate::events::TauriEventSink;
use crate::state::AppState;

/// Label of the single main window (see `tauri.conf.json`).
pub const MAIN_WINDOW: &str = "main";

/// Builds the shared HTTP client; the flag tells whether a User-Agent contact is configured.
fn http_client() -> (reqwest::Client, bool) {
    let user_agent = UserAgent::new(env!("CARGO_PKG_VERSION"), Some(env!("NYRON_CONTACT")));
    let contact_configured = user_agent.has_contact();
    if !contact_configured {
        tracing::warn!("NYRON_CONTACT is not set; Modrinth browsing is disabled");
    }
    match build_client(&user_agent, HttpTimeouts::default()) {
        Ok(client) => (client, contact_configured),
        Err(err) => {
            tracing::error!("cannot create HTTP client: {err}");
            eprintln!("Nyron Client cannot start its network client: {err}");
            std::process::exit(1);
        }
    }
}

/// Resolves the data folder, starts logging and loads the settings. Exits on fatal errors.
fn prepare() -> (DataDirs, Option<LogGuard>, SettingsStore) {
    let dirs = match DataDirs::resolve() {
        Ok(dirs) => dirs,
        Err(err) => {
            eprintln!("Nyron Client cannot start: {err}");
            std::process::exit(1);
        }
    };
    if let Err(err) = dirs.ensure_base_dirs() {
        eprintln!("Nyron Client cannot create its data folder: {err}");
        std::process::exit(1);
    }
    let log_guard = match init_logging(&dirs.logs_dir(), cfg!(debug_assertions)) {
        Ok(guard) => Some(guard),
        Err(err) => {
            eprintln!("file logging disabled: {err}");
            None
        }
    };
    tracing::info!(
        "starting Nyron Client {} (data: {})",
        env!("CARGO_PKG_VERSION"),
        dirs.root().display()
    );
    match dirs.clean_tmp() {
        Ok(0) => {}
        Ok(count) => tracing::debug!("removed {count} leftover temporary entries"),
        Err(err) => tracing::warn!("could not clean tmp folder: {err}"),
    }

    let loaded = match SettingsStore::load(dirs.settings_file()) {
        Ok(loaded) => loaded,
        Err(err) => {
            tracing::error!("cannot load settings: {err}");
            eprintln!("Nyron Client cannot load its settings: {err}");
            std::process::exit(1);
        }
    };
    if let Some(backup) = &loaded.recovered_from {
        // VERIFY: surface this as a notification once the notification centre exists (Phase 6).
        tracing::warn!(
            "settings were damaged and reset; original kept at {}",
            backup.display()
        );
    }
    let settings = loaded.store;
    (dirs, log_guard, settings)
}

/// Closing the main window hides it to the tray when the settings ask for that.
fn on_window_event(window: &tauri::Window, event: &WindowEvent) {
    if window.label() != MAIN_WINDOW {
        return;
    }
    if let WindowEvent::CloseRequested { api, .. } = event {
        let state = window.state::<AppState>();
        if state.settings.get().close_behavior == CloseBehavior::MinimizeToTray {
            api.prevent_close();
            tray::hide_to_tray(window.app_handle());
        }
    }
}

/// Starts the launcher.
/// Every IPC command (also listed in `build.rs` and `capabilities/default.json`).
fn handler() -> impl Fn(tauri::ipc::Invoke) -> bool + Send + Sync + 'static {
    tauri::generate_handler![
        commands::accounts::account_browser_login_start,
        commands::accounts::account_login_cancel,
        commands::accounts::account_login_finish,
        commands::accounts::account_login_start,
        commands::accounts::account_remove,
        commands::accounts::account_reorder,
        commands::accounts::account_set_active,
        commands::accounts::account_skin_texture,
        commands::accounts::accounts_list,
        commands::app::app_info,
        commands::content::content_categories,
        commands::content::content_search,
        commands::game::minecraft_versions,
        commands::loaders::loader_versions,
        commands::play::instance_kill,
        commands::play::instance_log,
        commands::play::instances_clear,
        commands::play::instances_list,
        commands::play::profile_install,
        commands::play::profile_install_status,
        commands::play::profile_launch,
        commands::play::task_cancel,
        commands::play::tasks_list,
        commands::content_install::content_install,
        commands::content_install::content_installed,
        commands::profiles::profile_content,
        commands::profiles::profile_content_add_files,
        commands::profiles::profile_content_classify,
        commands::profiles::profile_content_import,
        commands::profiles::profile_content_remove,
        commands::profiles::profile_content_toggle,
        commands::profiles::profile_create,
        commands::profiles::profile_delete,
        commands::profiles::profile_duplicate,
        commands::profiles::profile_get,
        commands::profiles::profile_group_create,
        commands::profiles::profile_group_delete,
        commands::profiles::profile_group_rename,
        commands::profiles::profile_groups,
        commands::profiles::profile_log_read,
        commands::profiles::profile_logs,
        commands::profiles::profile_open_folder,
        commands::profiles::profile_screenshots,
        commands::profiles::profile_screenshot_open,
        commands::profiles::profile_set_icon,
        commands::profiles::profile_update,
        commands::profiles::profile_worlds,
        commands::profiles::profiles_list,
        commands::settings::appearance_background_path,
        commands::settings::appearance_set_background,
        commands::settings::settings_get,
        commands::settings::settings_update,
        commands::system::system_info,
        commands::system::system_open_path,
        commands::system::system_open_url,
    ]
}

pub fn run() {
    let (dirs, log_guard, settings) = prepare();
    let (http, contact_configured) = http_client();

    let result = tauri::Builder::default()
        // Must be registered first so a second start only focuses the running window.
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            tray::show_main_window(app);
        }))
        .plugin(
            tauri_plugin_window_state::Builder::default()
                .with_state_flags(
                    StateFlags::all() & !StateFlags::DECORATIONS & !StateFlags::VISIBLE,
                )
                .build(),
        )
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .setup(move |app| {
            // Images of profiles (screenshots, world and profile icons) are shown through the
            // asset protocol; the scope is limited to the profiles folder.
            if let Err(err) = app
                .asset_protocol_scope()
                .allow_directory(dirs.profiles_dir(), true)
            {
                tracing::warn!("cannot allow profile images: {err}");
            }
            // The own background image lives in `backgrounds`; nothing else of the data folder.
            if let Err(err) = app
                .asset_protocol_scope()
                .allow_directory(dirs.backgrounds_dir(), false)
            {
                tracing::warn!("cannot allow background images: {err}");
            }
            let sink = Arc::new(TauriEventSink::new(app.handle().clone()));
            app.manage(AppState::new(
                dirs,
                settings,
                sink,
                http,
                contact_configured,
                log_guard,
            ));
            tauri::async_runtime::spawn(commands::accounts::refresh_all(app.handle().clone()));
            Ok(())
        })
        .on_window_event(on_window_event)
        .invoke_handler(handler())
        .run(tauri::generate_context!());

    if let Err(err) = result {
        tracing::error!("launcher terminated with an error: {err}");
    }
}

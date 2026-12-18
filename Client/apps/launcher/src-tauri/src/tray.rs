//! Notification-area (tray) icon used when "close" is set to minimise to the tray.
//!
//! The icon only exists while the window is hidden; showing the window removes it again.

use nyron_core::settings::Language;
use tauri::menu::{Menu, MenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Manager};

use crate::MAIN_WINDOW;
use crate::state::AppState;

const TRAY_ID: &str = "nyron-tray";
const MENU_OPEN: &str = "open";
const MENU_QUIT: &str = "quit";

/// Shows, restores and focuses the main window and removes the tray icon.
pub fn show_main_window(app: &AppHandle) {
    if let Some(window) = app.get_webview_window(MAIN_WINDOW) {
        let _ = window.unminimize();
        let _ = window.show();
        let _ = window.set_focus();
    }
    let _ = app.remove_tray_by_id(TRAY_ID);
}

/// Hides the main window into the notification area. If the tray icon cannot be created the
/// window is minimised instead, so it never becomes unreachable.
pub fn hide_to_tray(app: &AppHandle) {
    let Some(window) = app.get_webview_window(MAIN_WINDOW) else {
        return;
    };
    match ensure_tray(app) {
        Ok(()) => {
            let _ = window.hide();
        }
        Err(err) => {
            tracing::warn!("tray icon unavailable, minimising instead: {err}");
            let _ = window.minimize();
        }
    }
}

fn ensure_tray(app: &AppHandle) -> tauri::Result<()> {
    if app.tray_by_id(TRAY_ID).is_some() {
        return Ok(());
    }
    let labels = TrayLabels::for_language(effective_language(app));
    let open = MenuItem::with_id(app, MENU_OPEN, labels.open, true, None::<&str>)?;
    let quit = MenuItem::with_id(app, MENU_QUIT, labels.quit, true, None::<&str>)?;
    let menu = Menu::with_items(app, &[&open, &quit])?;

    let mut builder = TrayIconBuilder::with_id(TRAY_ID)
        .tooltip("Nyron Client")
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_menu_event(|app, event| match event.id().as_ref() {
            MENU_OPEN => show_main_window(app),
            MENU_QUIT => app.exit(0),
            _ => {}
        })
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = event
            {
                show_main_window(tray.app_handle());
            }
        });
    if let Some(icon) = app.default_window_icon() {
        builder = builder.icon(icon.clone());
    }
    builder.build(app)?;
    Ok(())
}

fn effective_language(app: &AppHandle) -> Language {
    let configured = app
        .try_state::<AppState>()
        .map_or(Language::System, |state| state.settings.get().language);
    match configured {
        Language::System => {
            let locale = sys_locale::get_locale().unwrap_or_default();
            if locale.to_ascii_lowercase().starts_with("de") {
                Language::De
            } else {
                Language::En
            }
        }
        other => other,
    }
}

/// The tray menu is native UI and cannot use the frontend's i18n files.
struct TrayLabels {
    open: &'static str,
    quit: &'static str,
}

impl TrayLabels {
    fn for_language(language: Language) -> Self {
        match language {
            Language::De => Self {
                open: "Nyron Client öffnen",
                quit: "Beenden",
            },
            Language::En | Language::System => Self {
                open: "Open Nyron Client",
                quit: "Quit",
            },
        }
    }
}

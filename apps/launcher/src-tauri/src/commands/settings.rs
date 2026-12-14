//! Reading and changing settings.

use nyron_core::event::{emit, names};
use nyron_core::settings::Settings;
use tauri::State;

use crate::error::AppError;
use crate::features;
use crate::state::AppState;

#[tauri::command]
pub fn settings_get(state: State<'_, AppState>) -> Settings {
    state.settings.get()
}

/// Validates and persists the complete settings object, then broadcasts `settings://changed`.
#[tauri::command]
pub fn settings_update(
    state: State<'_, AppState>,
    settings: Settings,
) -> Result<Settings, AppError> {
    reject_unavailable(&state.settings.get(), &settings)?;
    let saved = state.settings.update(settings)?;
    tracing::info!("settings updated");
    emit(state.events.as_ref(), names::SETTINGS_CHANGED, &saved);
    Ok(saved)
}

/// Refuses values that would switch on behaviour that is not implemented yet.
fn reject_unavailable(current: &Settings, next: &Settings) -> Result<(), AppError> {
    use nyron_core::settings::CloseBehavior;
    if next.close_behavior == CloseBehavior::MinimizeToTray
        && current.close_behavior != CloseBehavior::MinimizeToTray
        && !features::is_enabled("tray")
    {
        return Err(AppError::new(
            crate::error::ErrorCode::NotAllowed,
            "minimise to tray is not available in this build",
        ));
    }
    Ok(())
}

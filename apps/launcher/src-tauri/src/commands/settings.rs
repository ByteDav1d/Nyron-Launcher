//! Reading and changing settings.

use nyron_core::event::{emit, names};
use std::path::PathBuf;
use std::time::{SystemTime, UNIX_EPOCH};

use nyron_core::CoreError;
use nyron_core::settings::{
    MAX_BACKGROUND_BYTES, Settings, background_path, import_background, remove_backgrounds_except,
};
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

/// Imports the image at `path` as the own background, or removes it with `None`, and saves
/// `appearance.custom_background`. The file is copied into the launcher's `backgrounds` folder,
/// so moving or deleting the original later changes nothing.
#[tauri::command]
pub async fn appearance_set_background(
    state: State<'_, AppState>,
    path: Option<String>,
) -> Result<Settings, AppError> {
    let dir = state.dirs.backgrounds_dir();
    let name = tauri::async_runtime::spawn_blocking(move || -> Result<Option<String>, AppError> {
        let Some(path) = path.map(PathBuf::from) else {
            remove_backgrounds_except(&dir, None)?;
            return Ok(None);
        };
        let len = std::fs::metadata(&path)
            .map_err(|err| CoreError::io(&path, err))?
            .len();
        if len > MAX_BACKGROUND_BYTES as u64 {
            return Err(AppError::new(
                crate::error::ErrorCode::InvalidInput,
                "background image too large",
            ));
        }
        let bytes = std::fs::read(&path).map_err(|err| CoreError::io(&path, err))?;
        let stamp = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map(|elapsed| u64::try_from(elapsed.as_millis()).unwrap_or(u64::MAX))
            .unwrap_or_default();
        Ok(Some(import_background(&dir, &bytes, stamp)?))
    })
    .await
    .map_err(|err| AppError::new(crate::error::ErrorCode::Internal, err.to_string()))??;

    let mut next = state.settings.get();
    next.appearance.custom_background.file = name;
    let saved = state.settings.update(next)?;
    tracing::info!("custom background updated");
    emit(state.events.as_ref(), names::SETTINGS_CHANGED, &saved);
    Ok(saved)
}

/// Absolute path of the own background image for the asset protocol, if one is set.
#[tauri::command]
pub fn appearance_background_path(state: State<'_, AppState>) -> Option<String> {
    let settings = state.settings.get();
    let name = settings.appearance.custom_background.file?;
    background_path(&state.dirs.backgrounds_dir(), &name)
        .map(|path| path.to_string_lossy().into_owned())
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

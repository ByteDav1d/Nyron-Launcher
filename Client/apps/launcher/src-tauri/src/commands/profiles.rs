//! Profile commands: CRUD, groups and the content of a profile's game folder.
//!
//! File system work runs in `spawn_blocking`; every change emits `profiles://changed`.

use std::path::PathBuf;

use nyron_core::event::{emit, names};
use nyron_core::fs::ensure_dir;
use nyron_profiles::content::{
    self, ContentFile, ContentKind, ImportedFile, LogFile, LogKind, Screenshot, World,
};
use nyron_profiles::groups::Group;
use nyron_profiles::model::{NewProfile, ProfilePatch};
use nyron_profiles::{Profile, ProfileStore};
use serde::{Deserialize, Serialize};
use tauri::{AppHandle, State};
use tauri_plugin_opener::OpenerExt;
use ts_rs::TS;
use uuid::Uuid;

use crate::error::{AppError, ErrorCode};
use crate::state::AppState;

/// Longest log text sent to the UI (the tail of bigger files).
const MAX_LOG_BYTES: u64 = 2 * 1024 * 1024;
/// Most files accepted in one drop or file dialog pick.
const MAX_DROPPED_FILES: usize = 200;

/// A profile plus the paths the UI needs.
#[derive(Debug, Clone, Serialize, TS)]
pub struct ProfileEntry {
    #[serde(flatten)]
    pub profile: Profile,
    /// Custom image, if any (shown via the asset protocol).
    pub icon_path: Option<String>,
    pub game_dir: String,
}

/// Payload of `profiles://changed`.
#[derive(Debug, Clone, Serialize, TS)]
pub struct ProfilesChanged {
    pub profile_id: Option<String>,
}

/// Well-known folders of a profile that can be opened in Explorer.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Deserialize, TS)]
#[serde(rename_all = "snake_case")]
pub enum ProfileFolder {
    Game,
    Mods,
    ResourcePacks,
    ShaderPacks,
    Saves,
    Screenshots,
    Logs,
}

fn entry(store: &ProfileStore, profile: Profile) -> ProfileEntry {
    let icon = store.icon_path(profile.id);
    ProfileEntry {
        icon_path: (profile.custom_icon && icon.is_file())
            .then(|| icon.to_string_lossy().into_owned()),
        game_dir: store.game_dir(&profile).to_string_lossy().into_owned(),
        profile,
    }
}

pub(crate) fn parse_id(id: &str) -> Result<Uuid, AppError> {
    Uuid::parse_str(id).map_err(|_| AppError::new(ErrorCode::InvalidInput, "invalid profile id"))
}

pub(crate) async fn blocking<T: Send + 'static>(
    work: impl FnOnce() -> Result<T, AppError> + Send + 'static,
) -> Result<T, AppError> {
    tokio::task::spawn_blocking(work)
        .await
        .map_err(|err| AppError::new(ErrorCode::Internal, err.to_string()))?
}

pub(crate) fn changed(state: &AppState, id: Option<Uuid>) {
    emit(
        state.events.as_ref(),
        names::PROFILES_CHANGED,
        &ProfilesChanged {
            profile_id: id.map(|id| id.to_string()),
        },
    );
}

#[tauri::command]
pub async fn profiles_list(state: State<'_, AppState>) -> Result<Vec<ProfileEntry>, AppError> {
    let store = state.profiles.clone();
    blocking(move || {
        Ok(store
            .list()?
            .into_iter()
            .map(|p| entry(&store, p))
            .collect())
    })
    .await
}

#[tauri::command]
pub async fn profile_get(state: State<'_, AppState>, id: String) -> Result<ProfileEntry, AppError> {
    let id = parse_id(&id)?;
    let store = state.profiles.clone();
    blocking(move || {
        let profile = store.get(id)?;
        // Profiles from older versions get their folder tree the first time they are opened.
        store.ensure_game_dirs(&profile)?;
        Ok(entry(&store, profile))
    })
    .await
}

/// Creates a profile. `group_name` (free text in the wizard) is found or created first.
#[tauri::command]
pub async fn profile_create(
    state: State<'_, AppState>,
    profile: NewProfile,
    group_name: Option<String>,
) -> Result<ProfileEntry, AppError> {
    let store = state.profiles.clone();
    let created = blocking(move || {
        let mut profile = profile;
        if let Some(name) = group_name.filter(|n| !n.trim().is_empty()) {
            profile.group_id = Some(store.find_or_create_group(&name)?.id);
        }
        Ok(entry(&store, store.create(profile)?))
    })
    .await?;
    changed(&state, Some(created.profile.id));
    Ok(created)
}

#[tauri::command]
pub async fn profile_update(
    state: State<'_, AppState>,
    id: String,
    patch: ProfilePatch,
) -> Result<ProfileEntry, AppError> {
    let id = parse_id(&id)?;
    let store = state.profiles.clone();
    let updated = blocking(move || Ok(entry(&store, store.update(id, patch)?))).await?;
    changed(&state, Some(id));
    Ok(updated)
}

#[tauri::command]
pub async fn profile_duplicate(
    state: State<'_, AppState>,
    id: String,
    name: String,
) -> Result<ProfileEntry, AppError> {
    let id = parse_id(&id)?;
    let store = state.profiles.clone();
    let copy = blocking(move || Ok(entry(&store, store.duplicate(id, &name)?))).await?;
    changed(&state, Some(copy.profile.id));
    Ok(copy)
}

#[tauri::command]
pub async fn profile_delete(state: State<'_, AppState>, id: String) -> Result<(), AppError> {
    let id = parse_id(&id)?;
    let store = state.profiles.clone();
    blocking(move || Ok(store.delete(id)?)).await?;
    changed(&state, Some(id));
    Ok(())
}

/// Sets the profile image from a PNG file chosen in the file dialog (`None` removes it).
#[tauri::command]
pub async fn profile_set_icon(
    state: State<'_, AppState>,
    id: String,
    path: Option<String>,
) -> Result<ProfileEntry, AppError> {
    let id = parse_id(&id)?;
    let store = state.profiles.clone();
    let updated = blocking(move || {
        let bytes = match path {
            Some(path) => {
                let path = PathBuf::from(path);
                let len = std::fs::metadata(&path)
                    .map_err(|err| nyron_core::CoreError::io(&path, err))?
                    .len();
                if len > nyron_profiles::store::MAX_ICON_BYTES as u64 {
                    return Err(AppError::new(ErrorCode::InvalidInput, "image too large"));
                }
                Some(std::fs::read(&path).map_err(|err| nyron_core::CoreError::io(&path, err))?)
            }
            None => None,
        };
        Ok(entry(&store, store.set_icon(id, bytes.as_deref())?))
    })
    .await?;
    changed(&state, Some(id));
    Ok(updated)
}

#[tauri::command]
pub async fn profile_groups(state: State<'_, AppState>) -> Result<Vec<Group>, AppError> {
    let store = state.profiles.clone();
    blocking(move || Ok(store.groups()?)).await
}

#[tauri::command]
pub async fn profile_group_create(
    state: State<'_, AppState>,
    name: String,
) -> Result<Group, AppError> {
    let store = state.profiles.clone();
    let group = blocking(move || Ok(store.create_group(&name)?)).await?;
    changed(&state, None);
    Ok(group)
}

#[tauri::command]
pub async fn profile_group_rename(
    state: State<'_, AppState>,
    id: String,
    name: String,
) -> Result<Group, AppError> {
    let id = parse_id(&id)?;
    let store = state.profiles.clone();
    let group = blocking(move || Ok(store.rename_group(id, &name)?)).await?;
    changed(&state, None);
    Ok(group)
}

#[tauri::command]
pub async fn profile_group_delete(state: State<'_, AppState>, id: String) -> Result<(), AppError> {
    let id = parse_id(&id)?;
    let store = state.profiles.clone();
    blocking(move || Ok(store.delete_group(id)?)).await?;
    changed(&state, None);
    Ok(())
}

#[tauri::command]
pub async fn profile_open_folder(
    app: AppHandle,
    state: State<'_, AppState>,
    id: String,
    folder: ProfileFolder,
) -> Result<(), AppError> {
    let id = parse_id(&id)?;
    let store = state.profiles.clone();
    let path = blocking(move || {
        let game = store.game_dir(&store.get(id)?);
        let path = match folder {
            ProfileFolder::Game => game,
            ProfileFolder::Mods => game.join("mods"),
            ProfileFolder::ResourcePacks => game.join("resourcepacks"),
            ProfileFolder::ShaderPacks => game.join("shaderpacks"),
            ProfileFolder::Saves => game.join("saves"),
            ProfileFolder::Screenshots => game.join("screenshots"),
            ProfileFolder::Logs => game.join("logs"),
        };
        ensure_dir(&path)?;
        Ok(path)
    })
    .await?;
    app.opener()
        .open_path(path.to_string_lossy(), None::<&str>)
        .map_err(|err| AppError::new(ErrorCode::OpenFailed, err.to_string()))
}

/// Opens one screenshot in the default image viewer.
#[tauri::command]
pub async fn profile_screenshot_open(
    app: AppHandle,
    state: State<'_, AppState>,
    id: String,
    file_name: String,
) -> Result<(), AppError> {
    let path = with_game_dir(&state, &id, move |game| {
        Ok(content::screenshot_path(&game, &file_name)?)
    })
    .await?;
    app.opener()
        .open_path(path.to_string_lossy(), None::<&str>)
        .map_err(|err| AppError::new(ErrorCode::OpenFailed, err.to_string()))
}

async fn with_game_dir<T: Send + 'static>(
    state: &AppState,
    id: &str,
    work: impl FnOnce(PathBuf) -> Result<T, AppError> + Send + 'static,
) -> Result<T, AppError> {
    let id = parse_id(id)?;
    let store = state.profiles.clone();
    blocking(move || {
        let game = store.game_dir(&store.get(id)?);
        work(game)
    })
    .await
}

#[tauri::command]
pub async fn profile_content(
    state: State<'_, AppState>,
    id: String,
    kind: ContentKind,
) -> Result<Vec<ContentFile>, AppError> {
    with_game_dir(&state, &id, move |game| {
        Ok(content::list_content(&game, kind)?)
    })
    .await
}

#[tauri::command]
pub async fn profile_content_toggle(
    state: State<'_, AppState>,
    id: String,
    kind: ContentKind,
    world: Option<String>,
    file_name: String,
    enabled: bool,
) -> Result<String, AppError> {
    with_game_dir(&state, &id, move |game| {
        Ok(content::set_enabled(
            &game,
            kind,
            world.as_deref(),
            &file_name,
            enabled,
        )?)
    })
    .await
}

#[tauri::command]
pub async fn profile_content_remove(
    state: State<'_, AppState>,
    id: String,
    kind: ContentKind,
    world: Option<String>,
    file_name: String,
) -> Result<(), AppError> {
    with_game_dir(&state, &id, move |game| {
        Ok(content::remove_content(
            &game,
            kind,
            world.as_deref(),
            &file_name,
        )?)
    })
    .await
}

/// Copies files chosen in the file dialog into the profile. Returns the stored names.
#[tauri::command]
pub async fn profile_content_add_files(
    state: State<'_, AppState>,
    id: String,
    kind: ContentKind,
    world: Option<String>,
    paths: Vec<String>,
) -> Result<Vec<String>, AppError> {
    if paths.len() > 200 {
        return Err(AppError::new(ErrorCode::InvalidInput, "too many files"));
    }
    with_game_dir(&state, &id, move |game| {
        paths
            .iter()
            .map(|path| {
                Ok(content::add_local_file(
                    &game,
                    kind,
                    world.as_deref(),
                    &PathBuf::from(path),
                )?)
            })
            .collect()
    })
    .await
}

/// What each dropped file is (`null` = neither mod nor pack). Used for the preview while files
/// are dragged over a profile.
#[tauri::command]
pub async fn profile_content_classify(
    paths: Vec<String>,
) -> Result<Vec<Option<ContentKind>>, AppError> {
    if paths.len() > MAX_DROPPED_FILES {
        return Err(AppError::new(ErrorCode::InvalidInput, "too many files"));
    }
    blocking(move || {
        Ok(paths
            .iter()
            .map(|path| content::classify(&PathBuf::from(path)))
            .collect())
    })
    .await
}

/// Adds dropped files to the folders they belong in; one result per file.
#[tauri::command]
pub async fn profile_content_import(
    state: State<'_, AppState>,
    id: String,
    paths: Vec<String>,
    world: Option<String>,
) -> Result<Vec<ImportedFile>, AppError> {
    if paths.len() > MAX_DROPPED_FILES {
        return Err(AppError::new(ErrorCode::InvalidInput, "too many files"));
    }
    with_game_dir(&state, &id, move |game| {
        let sources: Vec<PathBuf> = paths.iter().map(PathBuf::from).collect();
        Ok(content::import_files(&game, &sources, world.as_deref()))
    })
    .await
}

#[tauri::command]
pub async fn profile_worlds(
    state: State<'_, AppState>,
    id: String,
) -> Result<Vec<World>, AppError> {
    with_game_dir(&state, &id, move |game| Ok(content::list_worlds(&game)?)).await
}

#[tauri::command]
pub async fn profile_screenshots(
    state: State<'_, AppState>,
    id: String,
) -> Result<Vec<Screenshot>, AppError> {
    with_game_dir(&state, &id, move |game| {
        Ok(content::list_screenshots(&game)?)
    })
    .await
}

#[tauri::command]
pub async fn profile_logs(
    state: State<'_, AppState>,
    id: String,
) -> Result<Vec<LogFile>, AppError> {
    with_game_dir(&state, &id, move |game| Ok(content::list_logs(&game)?)).await
}

#[tauri::command]
pub async fn profile_log_read(
    state: State<'_, AppState>,
    id: String,
    kind: LogKind,
    file_name: String,
) -> Result<String, AppError> {
    with_game_dir(&state, &id, move |game| {
        Ok(content::read_log(&game, kind, &file_name, MAX_LOG_BYTES)?)
    })
    .await
}

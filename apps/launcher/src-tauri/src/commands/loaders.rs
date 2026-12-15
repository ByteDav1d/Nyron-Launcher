//! Loader version lists for the profile wizard (cached for [`crate::state::MANIFEST_TTL`]).

use std::sync::Arc;
use std::time::Instant;

use nyron_loaders::LoaderVersion;
use nyron_loaders::meta::LoaderFamily;
use nyron_profiles::LoaderKind;
use tauri::State;

use crate::error::AppError;
use crate::state::{AppState, MANIFEST_TTL};

/// Versions of `loader` for `minecraft_version`, newest first; empty = not supported.
#[tauri::command]
pub async fn loader_versions(
    state: State<'_, AppState>,
    loader: LoaderKind,
    minecraft_version: String,
) -> Result<Vec<LoaderVersion>, AppError> {
    let family = match loader {
        LoaderKind::Vanilla => return Ok(Vec::new()),
        LoaderKind::Fabric => LoaderFamily::Fabric,
        LoaderKind::Quilt => LoaderFamily::Quilt,
        LoaderKind::NeoForge => LoaderFamily::NeoForge,
        LoaderKind::Forge => LoaderFamily::Forge,
    };
    let key = (family, minecraft_version);
    if let Some((at, list)) = state.caches.loaders.lock().await.get(&key)
        && at.elapsed() < MANIFEST_TTL
    {
        return Ok(list.as_ref().clone());
    }
    let list = Arc::new(state.loader_meta.versions(family, &key.1).await?);
    let mut cache = state.caches.loaders.lock().await;
    if cache.len() > 64 {
        cache.clear();
    }
    cache.insert(key, (Instant::now(), Arc::clone(&list)));
    Ok(list.as_ref().clone())
}

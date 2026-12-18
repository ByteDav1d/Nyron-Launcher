//! Minecraft versions from Mojang's manifest (real data for the play and profiles pages).

use std::sync::Arc;
use std::time::Instant;

use nyron_core::http::RetryPolicy;
use nyron_game::manifest::{LoadedManifest, VersionKind, load_manifest};
use serde::Serialize;
use tauri::State;
use ts_rs::TS;

use crate::error::AppError;
use crate::state::{AppState, MANIFEST_TTL};

/// Release channel of a Minecraft version.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, TS)]
#[serde(rename_all = "snake_case")]
pub enum MinecraftVersionKind {
    Release,
    Snapshot,
    OldBeta,
    OldAlpha,
    Unknown,
}

impl From<VersionKind> for MinecraftVersionKind {
    fn from(kind: VersionKind) -> Self {
        match kind {
            VersionKind::Release => Self::Release,
            VersionKind::Snapshot => Self::Snapshot,
            VersionKind::OldBeta => Self::OldBeta,
            VersionKind::OldAlpha => Self::OldAlpha,
            VersionKind::Unknown => Self::Unknown,
        }
    }
}

/// One Minecraft version.
#[derive(Debug, Clone, Serialize, TS)]
pub struct MinecraftVersion {
    pub id: String,
    pub kind: MinecraftVersionKind,
    /// RFC 3339 release timestamp.
    pub release_time: String,
}

/// All Minecraft versions, newest first, as published by Mojang.
#[derive(Debug, Clone, Serialize, TS)]
pub struct MinecraftVersions {
    pub latest_release: String,
    pub latest_snapshot: String,
    pub versions: Vec<MinecraftVersion>,
    /// Unix seconds of the last successful contact with Mojang.
    pub fetched_at: i64,
    /// `true` when Mojang was unreachable and a cached list is shown.
    pub stale: bool,
}

impl From<&LoadedManifest> for MinecraftVersions {
    fn from(loaded: &LoadedManifest) -> Self {
        Self {
            latest_release: loaded.manifest.latest.release.clone(),
            latest_snapshot: loaded.manifest.latest.snapshot.clone(),
            versions: loaded
                .manifest
                .versions
                .iter()
                .map(|v| MinecraftVersion {
                    id: v.id.clone(),
                    kind: v.kind.into(),
                    release_time: v.release_time.clone(),
                })
                .collect(),
            fetched_at: loaded.fetched_at,
            stale: loaded.stale,
        }
    }
}

/// Returns the version list; cached in memory for [`MANIFEST_TTL`] unless `refresh` is set.
#[tauri::command]
pub async fn minecraft_versions(
    state: State<'_, AppState>,
    refresh: bool,
) -> Result<MinecraftVersions, AppError> {
    let loaded = cached_manifest(&state, refresh).await?;
    Ok(MinecraftVersions::from(loaded.as_ref()))
}

/// The version manifest, cached in memory for [`MANIFEST_TTL`] unless `refresh` is set.
pub async fn cached_manifest(
    state: &AppState,
    refresh: bool,
) -> Result<Arc<LoadedManifest>, AppError> {
    let mut cache = state.caches.manifest.lock().await;
    if !refresh
        && let Some((at, loaded)) = cache.as_ref()
        && at.elapsed() < MANIFEST_TTL
        && !loaded.stale
    {
        return Ok(Arc::clone(loaded));
    }
    let loaded = Arc::new(
        load_manifest(
            &state.http,
            &RetryPolicy::default(),
            &state.dirs.version_manifest_cache_file(),
        )
        .await?,
    );
    *cache = Some((Instant::now(), Arc::clone(&loaded)));
    Ok(loaded)
}

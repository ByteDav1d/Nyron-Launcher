//! Installing content from Modrinth or `CurseForge` into a profile (`PROJECT_BRIEF` 10.6).
//!
//! The file is picked for the profile's exact Minecraft version and loader; required
//! dependencies come along, projects already installed are skipped. Downloads run as a visible
//! task, are checked against the provider's SHA-1 and land directly in the content folder.
//! Files whose author forbids third-party downloads are never fetched (`DistributionBlocked`).

use std::collections::{BTreeMap, HashSet};
use std::path::PathBuf;

use nyron_content::resolve::{self, Planned, ResolveError, Target};
use nyron_core::download::{DownloadError, DownloadItem, DownloadOptions, download_all};
use nyron_core::task::{Progress, TaskKind, TaskSpec};
use nyron_profiles::content::{ContentKind, content_file_path, list_worlds};
use nyron_profiles::installed::{InstalledContent, read_installed, record_installed};
use nyron_profiles::model::{LoaderKind, Profile};
use serde::{Deserialize, Serialize};
use tauri::State;
use ts_rs::TS;

use super::content::{ContentProvider, ContentType, client, curseforge_client};
use super::play::load_profile;
use super::profiles::{blocking, changed};
use crate::error::{AppError, ErrorCode};
use crate::state::AppState;

/// What to install where.
#[derive(Debug, Clone, Deserialize, TS)]
pub struct ContentInstallRequest {
    pub profile_id: String,
    pub provider: ContentProvider,
    pub project_id: String,
    pub content_type: ContentType,
    /// Shown in the task list.
    pub title: String,
    /// World folder for data packs; `None` picks the only world.
    pub world: Option<String>,
}

/// Result of an install.
#[derive(Debug, Clone, Serialize, TS)]
pub struct ContentInstallResult {
    /// File names written (the project first, then its dependencies).
    pub files: Vec<String>,
    /// How many of them are dependencies.
    pub dependencies: u32,
}

fn kind_of(content_type: ContentType) -> Result<ContentKind, AppError> {
    match content_type {
        ContentType::Mod => Ok(ContentKind::Mod),
        ContentType::Resourcepack => Ok(ContentKind::ResourcePack),
        ContentType::Shader => Ok(ContentKind::ShaderPack),
        ContentType::Datapack => Ok(ContentKind::DataPack),
        ContentType::Modpack => Err(AppError::new(
            ErrorCode::Unsupported,
            "modpacks are installed as new profiles",
        )),
    }
}

/// Loaders a mod file may be built for, best first. Quilt also loads Fabric mods.
fn mod_loaders(profile: &Profile) -> Result<Vec<String>, AppError> {
    let loaders: &[&str] = match profile.loader.kind {
        LoaderKind::Vanilla => {
            return Err(AppError::new(
                ErrorCode::NeedsModLoader,
                "vanilla profiles cannot load mods",
            ));
        }
        LoaderKind::Fabric => &["fabric"],
        LoaderKind::Quilt => &["quilt", "fabric"],
        LoaderKind::NeoForge => &["neoforge"],
        LoaderKind::Forge => &["forge"],
    };
    Ok(loaders.iter().map(|l| (*l).to_owned()).collect())
}

/// What the file must fit. Modrinth tags packs with pseudo loaders; `CurseForge` does not.
fn target_for(
    profile: &Profile,
    provider: ContentProvider,
    kind: ContentKind,
) -> Result<Target, AppError> {
    let loaders = match (kind, provider) {
        (ContentKind::Mod, _) => mod_loaders(profile)?,
        (ContentKind::ResourcePack, ContentProvider::Modrinth) => vec!["minecraft".to_owned()],
        (ContentKind::DataPack, ContentProvider::Modrinth) => vec!["datapack".to_owned()],
        _ => Vec::new(),
    };
    Ok(Target {
        game_version: profile.minecraft_version.clone(),
        loaders,
    })
}

fn pick_world(game_dir: &std::path::Path, wanted: Option<String>) -> Result<String, AppError> {
    let worlds = list_worlds(game_dir)?;
    if let Some(wanted) = wanted {
        return worlds
            .iter()
            .any(|w| w.folder == wanted)
            .then_some(wanted)
            .ok_or_else(|| AppError::new(ErrorCode::NotFound, "world not found"));
    }
    match worlds.as_slice() {
        [only] => Ok(only.folder.clone()),
        _ => Err(
            AppError::new(ErrorCode::NeedsWorld, "choose a world for the data pack")
                .with_details(worlds.len().to_string()),
        ),
    }
}

impl From<ResolveError> for AppError {
    fn from(err: ResolveError) -> Self {
        match err {
            ResolveError::Content(err) => err.into(),
            ResolveError::NoCompatibleVersion(project) => {
                Self::new(ErrorCode::NoCompatibleVersion, "no compatible version")
                    .with_details(project)
            }
            ResolveError::DistributionBlocked { page, .. } => {
                let err = Self::new(
                    ErrorCode::DistributionBlocked,
                    "the author allows downloads only on the website",
                );
                match page {
                    Some(page) => err.with_details(page),
                    None => err,
                }
            }
            ResolveError::TooManyDependencies => {
                Self::new(ErrorCode::InvalidInput, "too many dependencies")
            }
        }
    }
}

fn download_failed(err: DownloadError) -> AppError {
    match err {
        DownloadError::Cancelled => AppError::new(ErrorCode::Cancelled, "cancelled"),
        DownloadError::Core(core) => core.into(),
        other => AppError::new(ErrorCode::Network, other.to_string()).retryable(),
    }
}

async fn resolve_files(
    state: &AppState,
    provider: ContentProvider,
    project_id: &str,
    target: &Target,
    skip: &HashSet<String>,
) -> Result<Vec<Planned>, AppError> {
    Ok(match provider {
        ContentProvider::Modrinth => {
            resolve::resolve_modrinth(client(state)?, project_id, target, skip).await?
        }
        ContentProvider::Curseforge => {
            let id = project_id
                .parse::<u64>()
                .map_err(|_| AppError::new(ErrorCode::InvalidInput, "invalid project id"))?;
            resolve::resolve_curseforge(curseforge_client(state)?, id, target, skip).await?
        }
    })
}

/// Download items and index entries for resolved files.
fn plan_downloads(
    planned: &[Planned],
    game_dir: &std::path::Path,
    kind: ContentKind,
    world: Option<&str>,
    provider: &str,
) -> Result<(Vec<DownloadItem>, Vec<InstalledContent>), AppError> {
    let mut items = Vec::with_capacity(planned.len());
    let mut entries = Vec::with_capacity(planned.len());
    for file in planned {
        if !file.url.starts_with("https://") {
            return Err(AppError::new(
                ErrorCode::NotAllowed,
                "insecure download URL",
            ));
        }
        // Dependencies are always mods, also for a shader or pack.
        let file_kind = if file.dependency {
            ContentKind::Mod
        } else {
            kind
        };
        let file_world = if file.dependency { None } else { world };
        let path: PathBuf = content_file_path(game_dir, file_kind, file_world, &file.file_name)?;
        items.push(DownloadItem {
            url: file.url.clone(),
            path,
            sha1: file.sha1.clone(),
            size: file.size,
        });
        entries.push(InstalledContent {
            provider: provider.to_owned(),
            project_id: file.project_id.clone(),
            version_id: file.version_id.clone(),
            kind: file_kind,
            world: file_world.map(str::to_owned),
            file_name: file.file_name.clone(),
        });
    }
    Ok((items, entries))
}

/// Installs a project (and its required dependencies) into a profile.
#[tauri::command]
pub async fn content_install(
    state: State<'_, AppState>,
    request: ContentInstallRequest,
) -> Result<ContentInstallResult, AppError> {
    let profile = load_profile(&state, &request.profile_id).await?;
    let kind = kind_of(request.content_type)?;
    let target = target_for(&profile, request.provider, kind)?;
    let game_dir = state.profiles.game_dir(&profile);
    let world = if kind == ContentKind::DataPack {
        let dir = game_dir.clone();
        let wanted = request.world.clone();
        Some(blocking(move || pick_world(&dir, wanted)).await?)
    } else {
        None
    };

    let provider = request.provider.as_str();
    let index_dir = game_dir.clone();
    let installed = blocking(move || Ok(read_installed(&index_dir))).await?;
    let skip: HashSet<String> = installed
        .iter()
        .filter(|entry| entry.provider == provider)
        .map(|entry| entry.project_id.clone())
        .collect();

    let task = state.tasks.create(TaskSpec {
        kind: TaskKind::InstallContent,
        title_key: "tasks.title.content".to_owned(),
        title_args: BTreeMap::from([
            ("profile".to_owned(), profile.id.to_string()),
            ("name".to_owned(), request.title.chars().take(80).collect()),
            ("project".to_owned(), request.project_id.clone()),
        ]),
        cancellable: true,
    });
    task.start();

    let result: Result<ContentInstallResult, AppError> = async {
        let planned = resolve_files(
            &state,
            request.provider,
            &request.project_id,
            &target,
            &skip,
        )
        .await?;
        let (items, entries) =
            plan_downloads(&planned, &game_dir, kind, world.as_deref(), provider)?;
        let reporter = task.reporter();
        download_all(
            &state.http,
            items,
            DownloadOptions::default(),
            &task.cancellation_token(),
            move |progress| {
                reporter.set_progress(Progress {
                    stage: Some("tasks.stage.files".to_owned()),
                    current: progress.files_done,
                    total: Some(progress.files_total),
                    bytes_done: progress.bytes_done,
                    bytes_total: (progress.bytes_total > 0).then_some(progress.bytes_total),
                });
            },
        )
        .await
        .map_err(download_failed)?;
        let record_dir = game_dir.clone();
        let record = entries.clone();
        blocking(move || Ok(record_installed(&record_dir, &record)?)).await?;
        let dependencies =
            u32::try_from(planned.iter().filter(|f| f.dependency).count()).unwrap_or(u32::MAX);
        Ok(ContentInstallResult {
            files: entries.into_iter().map(|e| e.file_name).collect(),
            dependencies,
        })
    }
    .await;

    match &result {
        Ok(_) => {
            task.complete();
            changed(&state, Some(profile.id));
        }
        Err(err) if err.code == ErrorCode::Cancelled => task.cancelled(),
        Err(err) => task.fail(err.message.clone()),
    }
    result
}

/// Content of a profile that came from a provider (for the "installed" marks).
#[tauri::command]
pub async fn content_installed(
    state: State<'_, AppState>,
    profile_id: String,
) -> Result<Vec<InstalledContent>, AppError> {
    let profile = load_profile(&state, &profile_id).await?;
    let game_dir = state.profiles.game_dir(&profile);
    blocking(move || Ok(read_installed(&game_dir))).await
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn modpacks_are_not_installed_into_profiles() {
        assert!(kind_of(ContentType::Modpack).is_err());
        assert_eq!(
            kind_of(ContentType::Shader).ok(),
            Some(ContentKind::ShaderPack)
        );
    }
}

//! Installing and starting profiles, background tasks and running instances
//! (`PROJECT_BRIEF` 10.4).

use std::collections::BTreeMap;
use std::path::{Path, PathBuf};
use std::sync::Arc;

use nyron_auth::{AccountStatus, AuthError};
use nyron_core::download::{DownloadOptions, DownloadProgress};
use nyron_core::event::{emit, names};
use nyron_core::task::{Progress, TaskInfo, TaskKind, TaskSpec};
use nyron_game::install::{
    self, GameDirs, InstallError, InstallStage, InstallTarget, Installed, Installer,
    expected_launch_id, java_component, load_installed,
};
use nyron_game::launch::{LaunchAuth, LaunchContext, LaunchOptions, QuickPlay, build_command};
use nyron_game::process::{InstanceInfo, InstanceMeta, InstanceState, LogLine};
use nyron_game::version::VersionJson;
use nyron_loaders::meta::LoaderFamily;
use nyron_profiles::model::{JavaSetting, LoaderKind, Profile};
use serde::Serialize;
use tauri::{AppHandle, Manager, State};
use ts_rs::TS;
use uuid::Uuid;

use super::game::cached_manifest;
use super::profiles::{ProfilesChanged, blocking, parse_id};
use crate::error::{AppError, ErrorCode};
use crate::state::AppState;

/// Whether a profile's game files are present.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
pub struct InstallStatus {
    /// `false` when the profile's loader cannot be installed (e.g. missing loader version).
    pub supported: bool,
    pub installed: bool,
}

fn unsupported() -> AppError {
    AppError::new(
        ErrorCode::Unsupported,
        "this loader cannot be installed yet",
    )
}

/// What has to be installed for a profile.
fn target_of(profile: &Profile) -> Result<InstallTarget, AppError> {
    let family = match profile.loader.kind {
        LoaderKind::Vanilla => {
            return Ok(InstallTarget {
                minecraft_version: profile.minecraft_version.clone(),
                loader: None,
            });
        }
        LoaderKind::Fabric => LoaderFamily::Fabric,
        LoaderKind::Quilt => LoaderFamily::Quilt,
        LoaderKind::NeoForge => LoaderFamily::NeoForge,
        LoaderKind::Forge => LoaderFamily::Forge,
    };
    let version = profile
        .loader
        .version
        .clone()
        .ok_or_else(|| AppError::new(ErrorCode::InvalidInput, "loader version missing"))?;
    Ok(InstallTarget {
        minecraft_version: profile.minecraft_version.clone(),
        loader: Some((family, version)),
    })
}

/// The installed version JSON, if the version and its Java runtime are complete.
fn installed_version(
    dirs: &GameDirs,
    target: &InstallTarget,
) -> Result<Option<VersionJson>, AppError> {
    let id = expected_launch_id(target).ok_or_else(unsupported)?;
    let Some(version) = load_installed(dirs, &id)? else {
        return Ok(None);
    };
    let java_ready = nyron_java::is_installed(&dirs.runtimes_dir(), java_component(&version));
    Ok(java_ready.then_some(version))
}

pub(crate) async fn load_profile(state: &AppState, id: &str) -> Result<Profile, AppError> {
    let id = parse_id(id)?;
    let store = state.profiles.clone();
    blocking(move || Ok(store.get(id)?)).await
}

fn version_label(profile: &Profile) -> String {
    match (&profile.loader.kind, &profile.loader.version) {
        (LoaderKind::Vanilla, _) | (_, None) => profile.minecraft_version.clone(),
        (kind, Some(loader)) => format!("{} {} {loader}", profile.minecraft_version, kind.as_str()),
    }
}

#[tauri::command]
pub async fn profile_install_status(
    state: State<'_, AppState>,
    id: String,
) -> Result<InstallStatus, AppError> {
    let profile = load_profile(&state, &id).await?;
    let Ok(target) = target_of(&profile) else {
        return Ok(InstallStatus {
            supported: false,
            installed: false,
        });
    };
    let dirs = GameDirs::new(&state.dirs);
    blocking(move || {
        Ok(InstallStatus {
            supported: true,
            installed: installed_version(&dirs, &target)?.is_some(),
        })
    })
    .await
}

fn task_progress(stage: InstallStage, progress: DownloadProgress) -> Progress {
    Progress {
        stage: Some(stage.key().to_owned()),
        current: progress.files_done,
        total: (progress.files_total > 0).then_some(progress.files_total),
        bytes_done: progress.bytes_done,
        bytes_total: (progress.bytes_total > 0).then_some(progress.bytes_total),
    }
}

/// Installs (or repairs) a profile's version as a visible, cancellable task.
async fn run_install(
    app: &AppHandle,
    profile: &Profile,
    repair: bool,
) -> Result<Installed, AppError> {
    let state = app.state::<AppState>();
    let target = target_of(profile)?;
    let key = expected_launch_id(&target).ok_or_else(unsupported)?;
    let lock = state.install_lock(&key);
    let _guard = lock.lock().await;

    let task = state.tasks.create(TaskSpec {
        kind: if repair {
            TaskKind::Repair
        } else {
            TaskKind::InstallVersion
        },
        title_key: if repair {
            "tasks.title.repair"
        } else {
            "tasks.title.install"
        }
        .to_owned(),
        title_args: BTreeMap::from([
            ("profile".to_owned(), profile.id.to_string()),
            ("name".to_owned(), profile.name.clone()),
            ("version".to_owned(), version_label(profile)),
        ]),
        cancellable: true,
    });
    task.start();
    let manifest = match cached_manifest(&state, false).await {
        Ok(manifest) => manifest,
        Err(err) => {
            task.fail(err.message.clone());
            return Err(err);
        }
    };
    let dirs = GameDirs::new(&state.dirs);
    let reporter = task.reporter();
    let result = install::install(
        Installer {
            http: &state.http,
            loaders: &state.loader_meta,
            dirs: &dirs,
        },
        &manifest.manifest,
        &target,
        DownloadOptions {
            verify_existing: repair,
            ..DownloadOptions::default()
        },
        &task.cancellation_token(),
        Arc::new(move |stage, progress| reporter.set_progress(task_progress(stage, progress))),
    )
    .await;
    match result {
        Ok(installed) => {
            task.complete();
            Ok(installed)
        }
        Err(err) if err.is_cancelled() => {
            task.cancelled();
            Err(AppError::new(
                ErrorCode::Cancelled,
                "installation cancelled",
            ))
        }
        Err(err) => {
            tracing::warn!("installing {key} failed: {err}");
            task.fail(err.to_string());
            Err(err.into())
        }
    }
}

/// Starts installing (or repairing) a profile in the background; progress arrives as task events.
#[tauri::command]
pub async fn profile_install(
    app: AppHandle,
    state: State<'_, AppState>,
    id: String,
    repair: bool,
) -> Result<(), AppError> {
    let profile = load_profile(&state, &id).await?;
    target_of(&profile)?;
    tauri::async_runtime::spawn(async move {
        if let Err(err) = run_install(&app, &profile, repair).await {
            tracing::debug!("background install ended: {err}");
        }
    });
    Ok(())
}

/// The active account's launch identity with a Minecraft token that stays valid for the session
/// (`PROJECT_BRIEF` 10.1.3): the token is renewed first when it expires soon. Without a usable
/// account every start is refused (no offline mode, `PROJECT_BRIEF` 3.6).
async fn launch_auth(state: &AppState) -> Result<LaunchAuth, AppError> {
    let not_signed_in =
        || AppError::new(ErrorCode::NotSignedIn, "no Microsoft account is signed in");
    let snapshot = state.accounts.snapshot();
    let uuid = snapshot.active.ok_or_else(not_signed_in)?;
    let Some((account, Some(secrets))) = state.accounts.get(&uuid) else {
        return Err(not_signed_in());
    };
    if account.status != AccountStatus::Ready {
        return Err(AppError::new(
            ErrorCode::ReauthRequired,
            "the account has to sign in again",
        ));
    }
    let client = state.auth.as_ref().ok_or_else(|| {
        AppError::new(
            ErrorCode::NotConfigured,
            "Microsoft sign-in is not configured",
        )
    })?;
    let signed_in = match client.refresh_account(&account, &secrets).await {
        Ok(signed_in) => signed_in,
        Err(AuthError::ReauthRequired) => {
            if let Ok(snapshot) = state.accounts.mark_reauth_required(&account.uuid) {
                super::accounts::changed(state, &snapshot);
            }
            return Err(AuthError::ReauthRequired.into());
        }
        Err(err) => return Err(err.into()),
    };
    let snapshot = state.accounts.update(signed_in.clone())?;
    super::accounts::changed(state, &snapshot);
    Ok(LaunchAuth {
        player_name: signed_in.account.name,
        uuid: signed_in.account.uuid,
        access_token: signed_in.secrets.minecraft_token.expose().to_owned(),
        xuid: String::new(),
        client_id: env!("NYRON_MSA_CLIENT_ID").trim().to_owned(),
    })
}

/// Major version from a Java installation's `release` file (`JAVA_VERSION="21.0.5"`).
fn java_major_of(javaw: &Path) -> Option<u32> {
    let home = javaw.parent()?.parent()?;
    let text = std::fs::read_to_string(home.join("release")).ok()?;
    let value = text
        .lines()
        .find_map(|line| line.strip_prefix("JAVA_VERSION="))?
        .trim_matches('"');
    let mut parts = value.split(['.', '_', '+', '-']);
    let first: u32 = parts.next()?.parse().ok()?;
    if first == 1 {
        parts.next()?.parse().ok()
    } else {
        Some(first)
    }
}

/// `javaw.exe` and its major version for a profile.
fn resolve_java(
    profile: &Profile,
    version: &VersionJson,
    dirs: &GameDirs,
) -> Result<(PathBuf, u32), AppError> {
    match &profile.java {
        JavaSetting::Auto => {
            let component = java_component(version);
            let java = nyron_java::javaw_path(&dirs.runtimes_dir(), component)
                .map_err(|err| AppError::new(ErrorCode::Internal, err.to_string()))?;
            let major = version.java_version.as_ref().map_or(8, |j| j.major_version);
            Ok((java, major))
        }
        JavaSetting::Custom { path } => {
            if !path.is_file() {
                return Err(AppError::new(ErrorCode::NotFound, "java not found")
                    .with_details(path.display().to_string()));
            }
            // Unknown versions are started without an argfile, which every Java understands.
            Ok((path.clone(), java_major_of(path).unwrap_or(8)))
        }
    }
}

/// Heap for profiles without an own value: a quarter of the RAM, 2–8 GiB (as in the wizard).
fn recommended_memory_mb() -> u32 {
    const MIB: u64 = 1024 * 1024;
    let total = sysinfo::System::new()
        .ok()
        .map_or(8 * 1024 * MIB, |mut system| {
            system.refresh_memory();
            system.total_memory()
        });
    let quarter_gib = total / (1024 * MIB) / 4;
    let recommended = u32::try_from(quarter_gib.clamp(2, 8) * 1024).unwrap_or(2048);
    let max = u32::try_from(total / MIB / 256 * 256).unwrap_or(u32::MAX);
    recommended.min(max.max(1024))
}

/// Owned inputs of [`build_command`] for a blocking thread.
struct CommandInput {
    version: VersionJson,
    dirs: GameDirs,
    game_version: String,
    launch_id: String,
    game_dir: PathBuf,
    java: PathBuf,
    java_major: u32,
    tmp_dir: PathBuf,
    auth: LaunchAuth,
    options: LaunchOptions,
}

/// Starts a profile: installs it first if needed, then runs the game.
#[tauri::command]
pub async fn profile_launch(
    app: AppHandle,
    state: State<'_, AppState>,
    id: String,
    server: Option<String>,
) -> Result<InstanceInfo, AppError> {
    let profile = load_profile(&state, &id).await?;
    if state
        .instances
        .running_for(&profile.id.to_string())
        .is_some()
    {
        return Err(AppError::new(
            ErrorCode::AlreadyRunning,
            "profile is already running",
        ));
    }
    let auth = launch_auth(&state).await?;
    let target = target_of(&profile)?;
    let dirs = GameDirs::new(&state.dirs);
    let check_dirs = dirs.clone();
    let check_target = target.clone();
    let version = match blocking(move || installed_version(&check_dirs, &check_target)).await? {
        Some(version) => version,
        None => run_install(&app, &profile, false).await?.version,
    };
    let (java, java_major) = resolve_java(&profile, &version, &dirs)?;
    let input = CommandInput {
        launch_id: version.id.clone(),
        version,
        dirs,
        game_version: target.minecraft_version.clone(),
        game_dir: state.profiles.game_dir(&profile),
        java,
        java_major,
        tmp_dir: state.dirs.tmp_dir(),
        auth,
        options: LaunchOptions {
            memory_mb: profile.memory_mb.unwrap_or_else(recommended_memory_mb),
            jvm_args: profile.jvm_args.clone(),
            resolution: profile.resolution.map(|r| (r.width, r.height)),
            fullscreen: profile.resolution.is_some_and(|r| r.fullscreen),
            quick_play: server
                .map(|s| s.trim().to_owned())
                .filter(|s| !s.is_empty())
                .map(QuickPlay::Multiplayer),
            launcher_version: env!("CARGO_PKG_VERSION").to_owned(),
        },
    };
    let command = blocking(move || {
        let ctx = LaunchContext {
            dirs: &input.dirs,
            game_version: &input.game_version,
            launch_id: &input.launch_id,
            game_dir: &input.game_dir,
            java: input.java.clone(),
            java_major: input.java_major,
            tmp_dir: &input.tmp_dir,
        };
        Ok(build_command(
            &input.version,
            &ctx,
            &input.auth,
            &input.options,
        )?)
    })
    .await?;
    tracing::info!("launching {}: {:?}", profile.name, command);

    let store = state.profiles.clone();
    let events = Arc::clone(&state.events);
    let profile_id = profile.id;
    let info = state.instances.spawn(
        &command,
        InstanceMeta {
            profile_id: profile.id.to_string(),
            profile_name: profile.name.clone(),
            version: version_label(&profile),
        },
        move |exit| {
            if exit.info.state == InstanceState::Crashed {
                tracing::warn!(
                    "{} ended with exit code {:?}",
                    exit.info.profile_name,
                    exit.info.exit_code
                );
            }
            let seconds = u64::try_from((exit.ended_at - exit.info.started_at).whole_seconds())
                .unwrap_or_default();
            match store.record_session(profile_id, exit.ended_at, seconds) {
                Ok(_) => emit(
                    events.as_ref(),
                    names::PROFILES_CHANGED,
                    &ProfilesChanged {
                        profile_id: Some(profile_id.to_string()),
                    },
                ),
                Err(err) => tracing::warn!("could not record play time: {err}"),
            }
        },
    )?;
    Ok(info)
}

impl From<InstallError> for AppError {
    fn from(err: InstallError) -> Self {
        match err {
            InstallError::Core(core) => core.into(),
            InstallError::Cancelled => Self::new(ErrorCode::Cancelled, "cancelled"),
            InstallError::UnknownVersion(version) => {
                Self::new(ErrorCode::NotFound, "unknown version").with_details(version)
            }
            InstallError::Loader(nyron_loaders::LoaderError::Unsupported(_)) => unsupported(),
            other => Self::new(ErrorCode::Network, other.to_string()).retryable(),
        }
    }
}

#[tauri::command]
pub fn tasks_list(state: State<'_, AppState>) -> Vec<TaskInfo> {
    state.tasks.list()
}

#[tauri::command]
pub fn task_cancel(state: State<'_, AppState>, id: String) -> Result<bool, AppError> {
    let id = Uuid::parse_str(&id)
        .map_err(|_| AppError::new(ErrorCode::InvalidInput, "invalid task id"))?;
    Ok(state.tasks.cancel(id))
}

#[tauri::command]
pub fn instances_list(state: State<'_, AppState>) -> Vec<InstanceInfo> {
    state.instances.list()
}

fn parse_instance(id: &str) -> Result<Uuid, AppError> {
    Uuid::parse_str(id).map_err(|_| AppError::new(ErrorCode::InvalidInput, "invalid instance id"))
}

#[tauri::command]
pub fn instance_log(state: State<'_, AppState>, id: String) -> Result<Vec<LogLine>, AppError> {
    state
        .instances
        .log(parse_instance(&id)?)
        .ok_or_else(|| AppError::new(ErrorCode::NotFound, "instance not found"))
}

#[tauri::command]
pub async fn instance_kill(state: State<'_, AppState>, id: String) -> Result<bool, AppError> {
    let id = parse_instance(&id)?;
    let instances = state.instances.clone();
    blocking(move || Ok(instances.kill(id)?)).await
}

#[tauri::command]
pub fn instances_clear(state: State<'_, AppState>) {
    state.instances.clear_finished();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reads_java_major_from_release_file() {
        let dir = tempfile::tempdir().unwrap();
        let bin = dir.path().join("bin");
        std::fs::create_dir_all(&bin).unwrap();
        let javaw = bin.join("javaw.exe");
        std::fs::write(
            dir.path().join("release"),
            "IMPLEMENTOR=\"x\"\nJAVA_VERSION=\"21.0.5\"\n",
        )
        .unwrap();
        assert_eq!(java_major_of(&javaw), Some(21));
        std::fs::write(dir.path().join("release"), "JAVA_VERSION=\"1.8.0_402\"\n").unwrap();
        assert_eq!(java_major_of(&javaw), Some(8));
        std::fs::remove_file(dir.path().join("release")).unwrap();
        assert_eq!(java_major_of(&javaw), None);
    }

    #[test]
    fn recommended_memory_is_bounded() {
        let mb = recommended_memory_mb();
        assert!((1024..=8192).contains(&mb));
    }
}

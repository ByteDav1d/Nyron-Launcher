//! Installation pipeline (`PROJECT_BRIEF` 10.4.1).
//!
//! Layout below `meta\`:
//! - `versions\<id>\<id>.json` (+ `<id>.jar` for game versions, `.nyron-installed.json` marker)
//! - `libraries\<maven path>`
//! - `assets\indexes\<id>.json`, `assets\objects\<xx>\<hash>`, `assets\virtual\legacy\…`,
//!   `assets\log_configs\<file>`
//! - `natives\<version id>\` (extracted old-style natives; LWJGL 3 extracts itself below it)
//! - `runtimes\<component>\` (see `nyron-java`)

use std::collections::{BTreeMap, HashSet};
use std::io::Read;
use std::path::{Path, PathBuf};
use std::sync::Arc;

use nyron_core::CoreError;
use nyron_core::download::{
    DownloadError, DownloadItem, DownloadOptions, DownloadProgress, download_all, sha1_hex,
};
use nyron_core::fs::{atomic_write, atomic_write_json, ensure_dir, safe_join};
use nyron_core::http::RetryPolicy;
use nyron_core::paths::DataDirs;
use nyron_java::{JavaError, LEGACY_COMPONENT};
use nyron_loaders::LoaderError;
use nyron_loaders::forge;
use nyron_loaders::meta::{LoaderFamily, LoaderMeta};
use serde::{Deserialize, Serialize};
use tokio_util::sync::CancellationToken;

use crate::manifest::VersionManifest;
use crate::version::{
    Arch, AssetIndexRef, Library, Maven, RuleContext, VersionJson, merge, rules_allow,
};

/// Default Maven repository for libraries without download information.
const MOJANG_LIBRARIES: &str = "https://libraries.minecraft.net/";
const RESOURCES_URL: &str = "https://resources.download.minecraft.net";
const MARKER: &str = ".nyron-installed.json";
const MARKER_FORMAT: u32 = 1;

/// Everything that can fail during install.
#[derive(Debug, thiserror::Error)]
pub enum InstallError {
    #[error(transparent)]
    Core(#[from] CoreError),
    #[error(transparent)]
    Download(#[from] DownloadError),
    #[error(transparent)]
    Java(#[from] JavaError),
    #[error(transparent)]
    Loader(#[from] LoaderError),
    #[error("Minecraft {0} is not in Mojang's version list")]
    UnknownVersion(String),
    #[error("invalid version data: {0}")]
    Invalid(String),
    #[error("installation cancelled")]
    Cancelled,
}

impl InstallError {
    /// Whether the user cancelled (directly or through the download engine).
    pub fn is_cancelled(&self) -> bool {
        matches!(
            self,
            Self::Cancelled
                | Self::Download(DownloadError::Cancelled)
                | Self::Java(JavaError::Download(DownloadError::Cancelled))
                | Self::Loader(LoaderError::Cancelled)
        )
    }
}

/// Locations below `meta\`.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct GameDirs {
    meta: PathBuf,
}

impl GameDirs {
    pub fn new(dirs: &DataDirs) -> Self {
        Self {
            meta: dirs.meta_dir(),
        }
    }

    pub fn from_meta(meta: impl Into<PathBuf>) -> Self {
        Self { meta: meta.into() }
    }

    pub fn versions_dir(&self) -> PathBuf {
        self.meta.join("versions")
    }

    pub fn version_dir(&self, id: &str) -> Result<PathBuf, InstallError> {
        Ok(safe_join(&self.versions_dir(), id).map_err(CoreError::from)?)
    }

    pub fn version_json(&self, id: &str) -> Result<PathBuf, InstallError> {
        Ok(self.version_dir(id)?.join(format!("{id}.json")))
    }

    pub fn client_jar(&self, id: &str) -> Result<PathBuf, InstallError> {
        Ok(self.version_dir(id)?.join(format!("{id}.jar")))
    }

    pub fn libraries_dir(&self) -> PathBuf {
        self.meta.join("libraries")
    }

    pub fn assets_dir(&self) -> PathBuf {
        self.meta.join("assets")
    }

    pub fn natives_dir(&self, id: &str) -> Result<PathBuf, InstallError> {
        Ok(safe_join(&self.meta.join("natives"), id).map_err(CoreError::from)?)
    }

    pub fn runtimes_dir(&self) -> PathBuf {
        self.meta.join("runtimes")
    }

    pub fn log_config(&self, file_id: &str) -> Result<PathBuf, InstallError> {
        Ok(safe_join(&self.assets_dir().join("log_configs"), file_id).map_err(CoreError::from)?)
    }
}

/// What to install: a game version plus an optional Fabric/Quilt loader.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct InstallTarget {
    pub minecraft_version: String,
    pub loader: Option<(LoaderFamily, String)>,
}

/// Phases reported to the UI.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum InstallStage {
    Metadata,
    Java,
    Files,
    /// Forge/NeoForge processors patching the client.
    Processors,
    Natives,
}

impl InstallStage {
    /// i18n key used by the task UI.
    pub const fn key(self) -> &'static str {
        match self {
            Self::Metadata => "tasks.stage.metadata",
            Self::Java => "tasks.stage.java",
            Self::Files => "tasks.stage.files",
            Self::Processors => "tasks.stage.processors",
            Self::Natives => "tasks.stage.natives",
        }
    }
}

/// Progress callback (stage + counters of the current batch).
pub type ProgressFn = Arc<dyn Fn(InstallStage, DownloadProgress) + Send + Sync>;

#[derive(Debug, Serialize, Deserialize)]
struct Marker {
    format: u32,
    id: String,
}

/// The library set of a version, resolved for this platform.
#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct LibraryPlan {
    /// Every file to download (class path and natives jars).
    pub downloads: Vec<DownloadItem>,
    /// Class path entries in order (client jar not included).
    pub classpath: Vec<PathBuf>,
    /// Old-style natives jars with their extraction excludes.
    pub natives: Vec<(PathBuf, Vec<String>)>,
}

/// Whether a library with an LWJGL-3 style natives classifier fits the architecture. Windows
/// rules only check `os.name`, so arm64 and x86 natives would otherwise all be fetched.
fn native_classifier_fits(classifier: Option<&str>, arch: Arch) -> bool {
    match classifier {
        Some("natives-windows-arm64") => arch == Arch::Arm64,
        Some("natives-windows-x86") => arch == Arch::X86,
        Some("natives-windows") => arch == Arch::X64,
        _ => true,
    }
}

fn library_item(
    libraries_dir: &Path,
    relative: &str,
    url: String,
    sha1: Option<String>,
    size: Option<u64>,
) -> Result<DownloadItem, InstallError> {
    Ok(DownloadItem {
        url,
        path: safe_join(libraries_dir, relative).map_err(CoreError::from)?,
        sha1,
        size,
    })
}

fn join_url(base: &str, path: &str) -> String {
    format!("{}/{path}", base.trim_end_matches('/'))
}

/// Resolves the libraries of a merged version for Windows on `arch`.
pub fn plan_libraries(
    version: &VersionJson,
    libraries_dir: &Path,
    arch: Arch,
) -> Result<LibraryPlan, InstallError> {
    let ctx = RuleContext::default();
    let mut plan = LibraryPlan::default();
    let mut seen = HashSet::new();
    for library in &version.libraries {
        if !rules_allow(&library.rules, &ctx, arch) {
            continue;
        }
        let Some(maven) = Maven::parse(&library.name) else {
            tracing::warn!("skipping library with invalid name {}", library.name);
            continue;
        };
        if !native_classifier_fits(maven.classifier, arch) {
            continue;
        }
        if let Some(native) = old_style_native(library, libraries_dir, arch)? {
            plan.natives.push((
                native.path.clone(),
                library
                    .extract
                    .as_ref()
                    .map(|e| e.exclude.clone())
                    .unwrap_or_default(),
            ));
            plan.downloads.push(native);
        }
        let artifact = match &library.downloads {
            Some(downloads) => downloads.artifact.as_ref().map(|artifact| {
                let relative = artifact.path.clone().unwrap_or_else(|| maven.path());
                library_item(
                    libraries_dir,
                    &relative,
                    artifact.url.clone(),
                    artifact.sha1.clone(),
                    artifact.size,
                )
            }),
            // Old natives-only entries have no class path artifact.
            None if library.natives.is_some() => None,
            None => {
                let base = library.url.as_deref().unwrap_or(MOJANG_LIBRARIES);
                Some(library_item(
                    libraries_dir,
                    &maven.path(),
                    join_url(base, &maven.path()),
                    library.sha1.clone(),
                    library.size,
                ))
            }
        };
        if let Some(item) = artifact.transpose()? {
            if !seen.insert(item.path.clone()) {
                continue;
            }
            plan.classpath.push(item.path.clone());
            // Empty URLs mark files that come from a loader installer or its processors
            // (Forge/NeoForge): on the class path, but nothing to download.
            if !item.url.is_empty() {
                plan.downloads.push(item);
            }
        }
    }
    Ok(plan)
}

fn old_style_native(
    library: &Library,
    libraries_dir: &Path,
    arch: Arch,
) -> Result<Option<DownloadItem>, InstallError> {
    let Some(classifier) = library.natives.as_ref().and_then(|n| n.get("windows")) else {
        return Ok(None);
    };
    let classifier = classifier.replace("${arch}", arch.bits());
    let artifact = library
        .downloads
        .as_ref()
        .and_then(|d| d.classifiers.as_ref())
        .and_then(|c| c.get(&classifier));
    match artifact {
        Some(artifact) => {
            let relative = artifact.path.clone().unwrap_or_else(|| {
                Maven::parse(&library.name)
                    .map(|m| {
                        Maven {
                            classifier: Some(&classifier),
                            ..m
                        }
                        .path()
                    })
                    .unwrap_or_default()
            });
            library_item(
                libraries_dir,
                &relative,
                artifact.url.clone(),
                artifact.sha1.clone(),
                artifact.size,
            )
            .map(Some)
        }
        None => Ok(None),
    }
}

/// Parsed asset index.
#[derive(Debug, Clone, Deserialize)]
pub struct AssetIndex {
    pub objects: BTreeMap<String, AssetObject>,
    #[serde(default, rename = "virtual")]
    pub is_virtual: bool,
    #[serde(default)]
    pub map_to_resources: bool,
}

#[derive(Debug, Clone, Deserialize)]
pub struct AssetObject {
    pub hash: String,
    pub size: u64,
}

impl AssetObject {
    fn relative(&self) -> Option<String> {
        let prefix = self.hash.get(..2)?;
        self.hash
            .chars()
            .all(|c| c.is_ascii_hexdigit())
            .then(|| format!("{prefix}/{}", self.hash))
    }
}

/// Download items for all objects of an index (deduplicated by hash).
pub fn asset_items(
    index: &AssetIndex,
    assets_dir: &Path,
) -> Result<Vec<DownloadItem>, InstallError> {
    let objects = assets_dir.join("objects");
    let mut seen = HashSet::new();
    let mut items = Vec::new();
    for object in index.objects.values() {
        let Some(relative) = object.relative() else {
            return Err(InstallError::Invalid(format!(
                "bad asset hash {}",
                object.hash
            )));
        };
        if !seen.insert(object.hash.clone()) {
            continue;
        }
        items.push(DownloadItem {
            url: format!("{RESOURCES_URL}/{relative}"),
            path: safe_join(&objects, &relative).map_err(CoreError::from)?,
            sha1: Some(object.hash.clone()),
            size: Some(object.size),
        });
    }
    Ok(items)
}

/// Copies objects to `<target>/<name>` (legacy `virtual` and `map_to_resources` layouts).
pub fn copy_assets_to(
    index: &AssetIndex,
    assets_dir: &Path,
    target: &Path,
) -> Result<(), InstallError> {
    for (name, object) in &index.objects {
        let Some(relative) = object.relative() else {
            continue;
        };
        let source = assets_dir.join("objects").join(relative);
        let destination = safe_join(target, name).map_err(CoreError::from)?;
        let current = std::fs::metadata(&destination).map(|m| m.len()).ok();
        if current == Some(object.size) {
            continue;
        }
        if let Some(parent) = destination.parent() {
            ensure_dir(parent)?;
        }
        std::fs::copy(&source, &destination).map_err(|e| CoreError::io(&destination, e))?;
    }
    Ok(())
}

/// Extracts old-style natives jars, skipping excluded prefixes (e.g. `META-INF/`).
pub fn extract_natives(jars: &[(PathBuf, Vec<String>)], target: &Path) -> Result<(), InstallError> {
    ensure_dir(target)?;
    for (jar, excludes) in jars {
        let file = std::fs::File::open(jar).map_err(|e| CoreError::io(jar, e))?;
        let mut archive =
            zip::ZipArchive::new(file).map_err(|e| InstallError::Invalid(e.to_string()))?;
        for index in 0..archive.len() {
            let mut entry = archive
                .by_index(index)
                .map_err(|e| InstallError::Invalid(e.to_string()))?;
            let name = entry
                .name()
                .map_err(|e| InstallError::Invalid(e.to_string()))?
                .into_owned();
            if entry.is_dir() || excludes.iter().any(|prefix| name.starts_with(prefix)) {
                continue;
            }
            let destination = safe_join(target, &name).map_err(CoreError::from)?;
            if let Some(parent) = destination.parent() {
                ensure_dir(parent)?;
            }
            let mut bytes = Vec::new();
            entry
                .read_to_end(&mut bytes)
                .map_err(|e| CoreError::io(jar, e))?;
            atomic_write(&destination, &bytes)?;
        }
    }
    Ok(())
}

/// Fetches JSON from `url`, verifying the SHA-1 when given.
async fn fetch_verified(
    http: &reqwest::Client,
    url: &str,
    sha1: Option<&str>,
) -> Result<Vec<u8>, InstallError> {
    let response = RetryPolicy::default().send(|| http.get(url)).await?;
    if !response.status().is_success() {
        return Err(DownloadError::Status {
            url: url.to_owned(),
            status: response.status().as_u16(),
        }
        .into());
    }
    let bytes = response.bytes().await.map_err(CoreError::from)?.to_vec();
    if let Some(expected) = sha1
        && !sha1_hex(&bytes).eq_ignore_ascii_case(expected)
    {
        return Err(DownloadError::Integrity {
            url: url.to_owned(),
        }
        .into());
    }
    Ok(bytes)
}

fn parse_version(bytes: &[u8], what: &str) -> Result<VersionJson, InstallError> {
    serde_json::from_slice(bytes).map_err(|e| InstallError::Invalid(format!("{what}: {e}")))
}

fn read_version(path: &Path) -> Result<Option<VersionJson>, InstallError> {
    match std::fs::read(path) {
        Ok(bytes) => parse_version(&bytes, &path.display().to_string()).map(Some),
        Err(err) if err.kind() == std::io::ErrorKind::NotFound => Ok(None),
        Err(err) => Err(CoreError::io(path, err).into()),
    }
}

/// Game version JSON: from disk when its hash matches the manifest, otherwise from Mojang.
async fn game_version_json(
    http: &reqwest::Client,
    dirs: &GameDirs,
    manifest: &VersionManifest,
    id: &str,
) -> Result<VersionJson, InstallError> {
    let entry = manifest
        .versions
        .iter()
        .find(|v| v.id == id)
        .ok_or_else(|| InstallError::UnknownVersion(id.to_owned()))?;
    let path = dirs.version_json(id)?;
    if let Ok(bytes) = std::fs::read(&path)
        && sha1_hex(&bytes).eq_ignore_ascii_case(&entry.sha1)
    {
        return parse_version(&bytes, id);
    }
    let bytes = fetch_verified(http, &entry.url, Some(&entry.sha1)).await?;
    let version = parse_version(&bytes, id)?;
    ensure_dir(&dirs.version_dir(id)?)?;
    atomic_write(&path, &bytes)?;
    Ok(version)
}

/// Loader profile JSON (cached on disk; a published loader profile does not change).
async fn loader_version_json(
    loaders: &LoaderMeta,
    dirs: &GameDirs,
    family: LoaderFamily,
    minecraft: &str,
    loader: &str,
) -> Result<VersionJson, InstallError> {
    let text = loaders.profile_json(family, minecraft, loader).await?;
    let version = parse_version(text.as_bytes(), "loader profile")?;
    if version.inherits_from.as_deref() != Some(minecraft) {
        return Err(InstallError::Invalid(format!(
            "loader profile {} does not belong to {minecraft}",
            version.id
        )));
    }
    ensure_dir(&dirs.version_dir(&version.id)?)?;
    atomic_write(&dirs.version_json(&version.id)?, text.as_bytes())?;
    Ok(version)
}

/// Asset index from disk when its hash matches, otherwise from Mojang.
async fn asset_index(
    http: &reqwest::Client,
    dirs: &GameDirs,
    index_ref: &AssetIndexRef,
) -> Result<AssetIndex, InstallError> {
    let index_path = safe_join(
        &dirs.assets_dir().join("indexes"),
        &format!("{}.json", index_ref.id),
    )
    .map_err(CoreError::from)?;
    let index_bytes = match std::fs::read(&index_path) {
        Ok(bytes) if sha1_hex(&bytes).eq_ignore_ascii_case(&index_ref.sha1) => bytes,
        _ => {
            let bytes = fetch_verified(http, &index_ref.url, Some(&index_ref.sha1)).await?;
            ensure_dir(&dirs.assets_dir().join("indexes"))?;
            atomic_write(&index_path, &bytes)?;
            bytes
        }
    };
    serde_json::from_slice(&index_bytes)
        .map_err(|e| InstallError::Invalid(format!("asset index: {e}")))
}

/// Forge/NeoForge: installer download, extraction and the stored version JSON.
async fn installer_version_json(
    http: &reqwest::Client,
    dirs: &GameDirs,
    family: LoaderFamily,
    minecraft: &str,
    loader: &str,
    options: DownloadOptions,
    cancel: &CancellationToken,
) -> Result<(VersionJson, forge::Prepared), InstallError> {
    let relative = forge::installer_path(family, loader)?;
    let installer = safe_join(&dirs.libraries_dir(), &relative).map_err(CoreError::from)?;
    let item = DownloadItem {
        url: forge::installer_url(family, loader)?,
        path: installer.clone(),
        sha1: None,
        size: None,
    };
    download_all(http, vec![item], options, cancel, |_| {}).await?;
    let libraries = dirs.libraries_dir();
    let versions = dirs.versions_dir();
    let minecraft_owned = minecraft.to_owned();
    let loader_owned = loader.to_owned();
    let prepared = tokio::task::spawn_blocking(move || {
        forge::prepare(
            &installer,
            forge::InstallerDirs {
                libraries: &libraries,
                versions: &versions,
            },
            family,
            &minecraft_owned,
            &loader_owned,
        )
    })
    .await
    .map_err(|e| InstallError::Invalid(format!("installer task: {e}")))??;
    let version = parse_version(&prepared.version_json, "loader installer")?;
    Ok((version, prepared))
}

/// Downloads of the libraries Forge/NeoForge processors need.
fn processor_downloads(
    profile: &forge::InstallProfile,
    libraries_dir: &Path,
    arch: Arch,
) -> Result<Vec<DownloadItem>, InstallError> {
    if profile.processors.is_empty() {
        return Ok(Vec::new());
    }
    let holder: VersionJson = serde_json::from_value(serde_json::json!({
        "id": "processors",
        "libraries": profile.libraries,
    }))
    .map_err(|e| InstallError::Invalid(format!("processor libraries: {e}")))?;
    Ok(plan_libraries(&holder, libraries_dir, arch)?.downloads)
}

/// `java.exe` next to `javaw.exe`, so processor output can be captured.
fn console_java(javaw: &Path) -> PathBuf {
    let java = javaw.with_file_name("java.exe");
    if java.is_file() {
        java
    } else {
        javaw.to_path_buf()
    }
}

/// Drops repeated targets (the download engine must not write one file twice at once).
fn dedupe(items: Vec<DownloadItem>) -> Vec<DownloadItem> {
    let mut seen = HashSet::new();
    items
        .into_iter()
        .filter(|item| seen.insert(item.path.clone()))
        .collect()
}

/// Launch id a target will have once installed, without network access. Fabric and Quilt name
/// their profiles `<family>-loader-<loader>-<minecraft>`; Forge and NeoForge are stored as
/// `forge-<version>` / `neoforge-<version>`.
pub fn expected_launch_id(target: &InstallTarget) -> Option<String> {
    match &target.loader {
        None => Some(target.minecraft_version.clone()),
        Some((LoaderFamily::Fabric, loader)) => Some(format!(
            "fabric-loader-{loader}-{}",
            target.minecraft_version
        )),
        Some((LoaderFamily::Quilt, loader)) => Some(format!(
            "quilt-loader-{loader}-{}",
            target.minecraft_version
        )),
        Some((family @ (LoaderFamily::NeoForge | LoaderFamily::Forge), loader)) => {
            forge::launch_id(*family, loader).ok()
        }
    }
}

/// Id of the launchable version (loader profile id or the game version).
pub fn launch_id(game: &VersionJson, loader: Option<&VersionJson>) -> String {
    loader.map_or_else(|| game.id.clone(), |l| l.id.clone())
}

/// Reads an installed version (merging its parent) without any network access. `None` when it
/// was never completely installed.
pub fn load_installed(dirs: &GameDirs, id: &str) -> Result<Option<VersionJson>, InstallError> {
    let marker = dirs.version_dir(id)?.join(MARKER);
    let Ok(bytes) = std::fs::read(&marker) else {
        return Ok(None);
    };
    let marker: Marker = serde_json::from_slice(&bytes)
        .map_err(|e| InstallError::Invalid(format!("install marker: {e}")))?;
    if marker.format != MARKER_FORMAT || marker.id != id {
        return Ok(None);
    }
    let Some(version) = read_version(&dirs.version_json(id)?)? else {
        return Ok(None);
    };
    match version.inherits_from.clone() {
        Some(parent_id) => match read_version(&dirs.version_json(&parent_id)?)? {
            Some(parent) => Ok(Some(merge(version, parent))),
            None => Ok(None),
        },
        None => Ok(Some(version)),
    }
}

/// Java component a version needs (`jre-legacy` when the JSON has none).
pub fn java_component(version: &VersionJson) -> &str {
    version
        .java_version
        .as_ref()
        .map_or(LEGACY_COMPONENT, |java| java.component.as_str())
}

/// Result of a successful install.
#[derive(Debug, Clone)]
pub struct Installed {
    pub version: VersionJson,
    /// `javaw.exe` of the Mojang runtime the version asks for.
    pub java: PathBuf,
}

/// Shared services of the installer.
#[derive(Debug, Clone, Copy)]
pub struct Installer<'a> {
    pub http: &'a reqwest::Client,
    pub loaders: &'a LoaderMeta,
    pub dirs: &'a GameDirs,
}

/// The loader's version JSON (Fabric/Quilt profile or Forge/NeoForge installer), if any.
async fn loader_version(
    installer: Installer<'_>,
    target: &InstallTarget,
    options: DownloadOptions,
    cancel: &CancellationToken,
) -> Result<(Option<VersionJson>, Option<forge::Prepared>), InstallError> {
    let minecraft = &target.minecraft_version;
    match &target.loader {
        Some((family, loader)) if forge::uses_installer(*family) => {
            let (version, prepared) = installer_version_json(
                installer.http,
                installer.dirs,
                *family,
                minecraft,
                loader,
                options,
                cancel,
            )
            .await?;
            Ok((Some(version), Some(prepared)))
        }
        Some((family, loader)) => {
            let version = loader_version_json(
                installer.loaders,
                installer.dirs,
                *family,
                minecraft,
                loader,
            )
            .await?;
            Ok((Some(version), None))
        }
        None => Ok((None, None)),
    }
}

/// Runs the Forge/NeoForge processors once the client jar and their libraries are present.
async fn run_processors(
    prepared: &forge::Prepared,
    dirs: &GameDirs,
    javaw: &Path,
    game_id: &str,
    cancel: &CancellationToken,
    progress: &ProgressFn,
) -> Result<(), InstallError> {
    let Some(profile) = &prepared.profile else {
        return Ok(());
    };
    let context = forge::processors::ProcessorContext {
        java: console_java(javaw),
        libraries: dirs.libraries_dir(),
        minecraft_jar: dirs.client_jar(game_id)?,
        minecraft_version: game_id.to_owned(),
        root: dirs.meta.clone(),
        installer: prepared.installer.clone(),
        data_root: prepared.data_root.clone(),
    };
    let step_progress = Arc::clone(progress);
    forge::processors::run(profile, &context, cancel, move |done, total| {
        step_progress(
            InstallStage::Processors,
            DownloadProgress {
                files_done: done,
                files_total: total,
                ..DownloadProgress::default()
            },
        );
    })
    .await?;
    Ok(())
}

/// Installs (or repairs, with `options.verify_existing`) a version and its Java runtime.
pub async fn install(
    installer: Installer<'_>,
    manifest: &VersionManifest,
    target: &InstallTarget,
    options: DownloadOptions,
    cancel: &CancellationToken,
    progress: ProgressFn,
) -> Result<Installed, InstallError> {
    let Installer {
        http,
        loaders: _,
        dirs,
    } = installer;
    let arch = Arch::current();
    progress(InstallStage::Metadata, DownloadProgress::default());
    let game = game_version_json(http, dirs, manifest, &target.minecraft_version).await?;
    let (loader, prepared_installer) = loader_version(installer, target, options, cancel).await?;
    let id = launch_id(&game, loader.as_ref());
    let version = match loader {
        Some(child) => merge(child, game.clone()),
        None => game.clone(),
    };
    if cancel.is_cancelled() {
        return Err(InstallError::Cancelled);
    }

    let component = java_component(&version).to_owned();
    let java_progress = Arc::clone(&progress);
    let java = nyron_java::ensure_runtime(
        http,
        &dirs.runtimes_dir(),
        &component,
        options,
        cancel,
        move |p| java_progress(InstallStage::Java, p),
    )
    .await?;

    let mut items = Vec::new();
    let client = game
        .downloads
        .as_ref()
        .and_then(|d| d.client.as_ref())
        .ok_or_else(|| InstallError::Invalid(format!("{} has no client download", game.id)))?;
    items.push(DownloadItem {
        url: client.url.clone(),
        path: dirs.client_jar(&game.id)?,
        sha1: client.sha1.clone(),
        size: client.size,
    });
    let libraries = plan_libraries(&version, &dirs.libraries_dir(), arch)?;
    items.extend(libraries.downloads.iter().cloned());
    if let Some(profile) = prepared_installer
        .as_ref()
        .and_then(|prepared| prepared.profile.as_ref())
    {
        items.extend(processor_downloads(profile, &dirs.libraries_dir(), arch)?);
    }
    if let Some(file) = version.logging.as_ref().and_then(|l| l.client.as_ref()) {
        items.push(DownloadItem {
            url: file.file.url.clone(),
            path: dirs.log_config(&file.file.id)?,
            sha1: Some(file.file.sha1.clone()),
            size: Some(file.file.size),
        });
    }
    let index_ref = version
        .asset_index
        .as_ref()
        .ok_or_else(|| InstallError::Invalid(format!("{id} has no asset index")))?;
    let index = asset_index(http, dirs, index_ref).await?;
    items.extend(asset_items(&index, &dirs.assets_dir())?);

    let files_progress = Arc::clone(&progress);
    download_all(http, dedupe(items), options, cancel, move |p| {
        files_progress(InstallStage::Files, p);
    })
    .await?;

    if let Some(prepared) = &prepared_installer {
        run_processors(prepared, dirs, &java, &game.id, cancel, &progress).await?;
    }
    // Java ignores missing class path entries silently; a library that neither a download nor
    // the installer provided must fail here instead of in a broken game start.
    if let Some(missing) = libraries.classpath.iter().find(|path| !path.is_file()) {
        return Err(InstallError::Invalid(format!(
            "library missing after install: {}",
            missing.display()
        )));
    }

    progress(InstallStage::Natives, DownloadProgress::default());
    extract_natives(&libraries.natives, &dirs.natives_dir(&id)?)?;
    if index.is_virtual {
        copy_assets_to(
            &index,
            &dirs.assets_dir(),
            &dirs.assets_dir().join("virtual").join("legacy"),
        )?;
    }

    for written in [&game.id, &id] {
        atomic_write_json(
            &dirs.version_dir(written)?.join(MARKER),
            &Marker {
                format: MARKER_FORMAT,
                id: written.clone(),
            },
        )?;
    }
    tracing::info!("installed {id}");
    Ok(Installed { version, java })
}

#[cfg(test)]
mod tests {
    use pretty_assertions::assert_eq;

    use super::*;

    fn version(json: &str) -> VersionJson {
        serde_json::from_str(json).unwrap()
    }

    #[test]
    fn plans_libraries_for_windows_x64() {
        let v = version(
            r#"{"id":"t","libraries":[
              {"name":"a:mac:1","rules":[{"action":"allow","os":{"name":"osx"}}],
               "downloads":{"artifact":{"path":"a/mac/1/mac-1.jar","url":"https://l/m","sha1":"1","size":1}}},
              {"name":"org.lwjgl:lwjgl:3:natives-windows","rules":[{"action":"allow","os":{"name":"windows"}}],
               "downloads":{"artifact":{"path":"org/lwjgl/lwjgl/3/lwjgl-3-natives-windows.jar","url":"https://l/w","sha1":"2","size":2}}},
              {"name":"org.lwjgl:lwjgl:3:natives-windows-arm64","rules":[{"action":"allow","os":{"name":"windows"}}],
               "downloads":{"artifact":{"path":"org/lwjgl/lwjgl/3/lwjgl-3-natives-windows-arm64.jar","url":"https://l/a","sha1":"3","size":3}}},
              {"name":"net.fabricmc:fabric-loader:0.20.1","url":"https://maven.fabricmc.net/","sha1":"4","size":4},
              {"name":"old:platform:2","natives":{"windows":"natives-windows-${arch}"},"extract":{"exclude":["META-INF/"]},
               "downloads":{"classifiers":{"natives-windows-64":{"path":"old/platform/2/platform-2-natives-windows-64.jar","url":"https://l/n","sha1":"5","size":5}}}}
            ]}"#,
        );
        let libs = Path::new("C:/meta/libraries");
        let plan = plan_libraries(&v, libs, Arch::X64).unwrap();
        let urls: Vec<&str> = plan.downloads.iter().map(|d| d.url.as_str()).collect();
        assert_eq!(
            urls,
            vec![
                "https://l/w",
                "https://maven.fabricmc.net/net/fabricmc/fabric-loader/0.20.1/fabric-loader-0.20.1.jar",
                "https://l/n"
            ]
        );
        assert_eq!(plan.classpath.len(), 2);
        assert_eq!(plan.natives.len(), 1);
        assert_eq!(plan.natives[0].1, vec!["META-INF/".to_owned()]);
        assert!(
            plan.natives[0]
                .0
                .ends_with("platform-2-natives-windows-64.jar")
        );
        let arm = plan_libraries(&v, libs, Arch::Arm64).unwrap();
        assert!(arm.downloads.iter().any(|d| d.url == "https://l/a"));
        assert!(!arm.downloads.iter().any(|d| d.url == "https://l/w"));
    }

    #[test]
    fn local_loader_libraries_join_the_class_path_without_download() {
        let v = version(
            r#"{"id":"forge-1.20.1-47.2.0","libraries":[
              {"name":"net.minecraftforge:forge:1.20.1-47.2.0:client",
               "downloads":{"artifact":{"path":"net/minecraftforge/forge/1.20.1-47.2.0/forge-1.20.1-47.2.0-client.jar","url":""}}},
              {"name":"a:b:1","downloads":{"artifact":{"path":"a/b/1/b-1.jar","url":"https://l/b"}}},
              {"name":"a:b:1","downloads":{"artifact":{"path":"a/b/1/b-1.jar","url":"https://l/b"}}}
            ]}"#,
        );
        let plan = plan_libraries(&v, Path::new("C:/meta/libraries"), Arch::X64).unwrap();
        assert_eq!(plan.classpath.len(), 2);
        assert_eq!(plan.downloads.len(), 1);
        assert_eq!(plan.downloads[0].url, "https://l/b");
    }

    #[test]
    fn forge_launch_ids_are_known_offline() {
        let target = |family, loader: &str| InstallTarget {
            minecraft_version: "1.21.1".into(),
            loader: Some((family, loader.into())),
        };
        assert_eq!(
            expected_launch_id(&target(LoaderFamily::NeoForge, "21.1.77")).as_deref(),
            Some("neoforge-21.1.77")
        );
        assert_eq!(
            expected_launch_id(&target(LoaderFamily::Forge, "1.21.1-52.0.40")).as_deref(),
            Some("forge-1.21.1-52.0.40")
        );
        assert_eq!(
            expected_launch_id(&target(LoaderFamily::Forge, "../evil")),
            None
        );
    }

    #[test]
    fn duplicate_targets_are_downloaded_once() {
        let item = |url: &str| DownloadItem {
            url: url.into(),
            path: PathBuf::from("C:/x.jar"),
            sha1: None,
            size: None,
        };
        assert_eq!(dedupe(vec![item("a"), item("b")]), vec![item("a")]);
    }

    #[test]
    fn asset_items_are_deduplicated_and_validated() {
        let index: AssetIndex = serde_json::from_str(
            r#"{"objects":{
              "a.png":{"hash":"b62ca8ec10d07e6bf5ac8dae0c8c1d2e6a1e3356","size":9101},
              "b.png":{"hash":"b62ca8ec10d07e6bf5ac8dae0c8c1d2e6a1e3356","size":9101}}}"#,
        )
        .unwrap();
        let items = asset_items(&index, Path::new("C:/meta/assets")).unwrap();
        assert_eq!(items.len(), 1);
        assert_eq!(
            items[0].url,
            "https://resources.download.minecraft.net/b6/b62ca8ec10d07e6bf5ac8dae0c8c1d2e6a1e3356"
        );
        let bad: AssetIndex =
            serde_json::from_str(r#"{"objects":{"x":{"hash":"../../evil","size":1}}}"#).unwrap();
        assert!(asset_items(&bad, Path::new("C:/meta/assets")).is_err());
    }

    #[test]
    fn installed_versions_need_a_marker_and_their_parent() {
        let dir = tempfile::tempdir().unwrap();
        let dirs = GameDirs::from_meta(dir.path());
        assert!(load_installed(&dirs, "26.4").unwrap().is_none());
        let child = r#"{"id":"fabric-loader-0.20.1-26.4","inheritsFrom":"26.4","mainClass":"K"}"#;
        let parent = r#"{"id":"26.4","mainClass":"M","assets":"36"}"#;
        for (id, json) in [("fabric-loader-0.20.1-26.4", child), ("26.4", parent)] {
            ensure_dir(&dirs.version_dir(id).unwrap()).unwrap();
            std::fs::write(dirs.version_json(id).unwrap(), json).unwrap();
        }
        assert!(
            load_installed(&dirs, "fabric-loader-0.20.1-26.4")
                .unwrap()
                .is_none()
        );
        atomic_write_json(
            &dirs
                .version_dir("fabric-loader-0.20.1-26.4")
                .unwrap()
                .join(MARKER),
            &Marker {
                format: MARKER_FORMAT,
                id: "fabric-loader-0.20.1-26.4".into(),
            },
        )
        .unwrap();
        let merged = load_installed(&dirs, "fabric-loader-0.20.1-26.4")
            .unwrap()
            .unwrap();
        assert_eq!(merged.main_class.as_deref(), Some("K"));
        assert_eq!(merged.assets.as_deref(), Some("36"));
        assert_eq!(java_component(&merged), LEGACY_COMPONENT);
        assert!(dirs.version_dir("../x").is_err());
    }
}

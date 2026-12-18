//! Java runtimes from Mojang (`PROJECT_BRIEF` 10.3).
//!
//! The version JSON names a runtime component (`javaVersion.component`, e.g.
//! `java-runtime-epsilon` for Java 25). The runtime index lists every component per platform;
//! each component has a file manifest with raw downloads and SHA-1 hashes. Runtimes are installed
//! to `meta/runtimes/<component>/` and started via `bin\javaw.exe`.

use std::collections::BTreeMap;
use std::path::{Path, PathBuf};

use nyron_core::CoreError;
use nyron_core::download::{
    DownloadError, DownloadItem, DownloadOptions, DownloadProgress, download_all, sha1_hex,
};
use nyron_core::fs::{atomic_write_json, ensure_dir, safe_join};
use nyron_core::http::RetryPolicy;
use serde::{Deserialize, Serialize};
use tokio_util::sync::CancellationToken;

/// Index of all runtimes (stable URL used by Mojang's launcher).
pub const RUNTIME_INDEX_URL: &str = "https://launchermeta.mojang.com/v1/products/java-runtime/2ec0cc96c44e5a76b9c8b7c39df7210883d12871/all.json";

/// Component for versions without `javaVersion` (very old releases).
pub const LEGACY_COMPONENT: &str = "jre-legacy";

const MARKER: &str = ".nyron-runtime.json";

/// Everything that can go wrong while preparing a runtime.
#[derive(Debug, thiserror::Error)]
pub enum JavaError {
    #[error(transparent)]
    Core(#[from] CoreError),
    #[error(transparent)]
    Download(#[from] DownloadError),
    #[error("runtime index answered with status {0}")]
    Status(u16),
    #[error("Mojang offers no runtime {component} for {platform}")]
    Unavailable { component: String, platform: String },
    #[error("invalid runtime metadata: {0}")]
    Parse(String),
}

/// Platform key in the runtime index for this build.
pub const fn platform() -> &'static str {
    if cfg!(target_arch = "aarch64") {
        "windows-arm64"
    } else if cfg!(target_arch = "x86") {
        "windows-x86"
    } else {
        "windows-x64"
    }
}

#[derive(Debug, Deserialize)]
struct IndexEntry {
    manifest: ManifestRef,
    version: VersionInfo,
}

#[derive(Debug, Deserialize)]
struct ManifestRef {
    sha1: String,
    size: u64,
    url: String,
}

#[derive(Debug, Deserialize)]
struct VersionInfo {
    name: String,
}

type RuntimeIndex = BTreeMap<String, BTreeMap<String, Vec<IndexEntry>>>;

#[derive(Debug, Deserialize)]
struct FileManifest {
    files: BTreeMap<String, ManifestFile>,
}

#[derive(Debug, Deserialize)]
#[serde(tag = "type", rename_all = "lowercase")]
enum ManifestFile {
    Directory,
    File { downloads: FileDownloads },
    Link,
}

#[derive(Debug, Deserialize)]
struct FileDownloads {
    raw: RawDownload,
}

#[derive(Debug, Deserialize)]
struct RawDownload {
    sha1: String,
    size: u64,
    url: String,
}

#[derive(Debug, Serialize, Deserialize)]
struct Marker {
    component: String,
    version: String,
}

/// Directory of an installed (or to-be-installed) component.
pub fn runtime_dir(runtimes_dir: &Path, component: &str) -> Result<PathBuf, JavaError> {
    Ok(safe_join(runtimes_dir, component).map_err(CoreError::from)?)
}

/// `bin\javaw.exe` of a component.
pub fn javaw_path(runtimes_dir: &Path, component: &str) -> Result<PathBuf, JavaError> {
    Ok(runtime_dir(runtimes_dir, component)?
        .join("bin")
        .join("javaw.exe"))
}

/// Whether the component was installed completely before (marker + `javaw.exe` present).
pub fn is_installed(runtimes_dir: &Path, component: &str) -> bool {
    runtime_dir(runtimes_dir, component)
        .is_ok_and(|dir| dir.join(MARKER).is_file() && dir.join("bin").join("javaw.exe").is_file())
}

async fn get_json<T: serde::de::DeserializeOwned>(
    http: &reqwest::Client,
    url: &str,
) -> Result<(T, Vec<u8>), JavaError> {
    let response = RetryPolicy::default().send(|| http.get(url)).await?;
    if !response.status().is_success() {
        return Err(JavaError::Status(response.status().as_u16()));
    }
    let bytes = response.bytes().await.map_err(CoreError::from)?.to_vec();
    let value = serde_json::from_slice(&bytes).map_err(|e| JavaError::Parse(e.to_string()))?;
    Ok((value, bytes))
}

/// Ensures `component` is installed and returns the path of `javaw.exe`. `verify` re-hashes every
/// file (repair). Progress reports the files of the runtime.
pub async fn ensure_runtime(
    http: &reqwest::Client,
    runtimes_dir: &Path,
    component: &str,
    options: DownloadOptions,
    cancel: &CancellationToken,
    on_progress: impl Fn(DownloadProgress) + Send + Sync + 'static,
) -> Result<PathBuf, JavaError> {
    let dir = runtime_dir(runtimes_dir, component)?;
    if is_installed(runtimes_dir, component) && !options.verify_existing {
        return javaw_path(runtimes_dir, component);
    }
    let (index, _) = get_json::<RuntimeIndex>(http, RUNTIME_INDEX_URL).await?;
    let entry = index
        .get(platform())
        .and_then(|components| components.get(component))
        .and_then(|entries| entries.first())
        .ok_or_else(|| JavaError::Unavailable {
            component: component.to_owned(),
            platform: platform().to_owned(),
        })?;
    let (manifest, raw) = get_json::<FileManifest>(http, &entry.manifest.url).await?;
    let actual = sha1_hex(&raw);
    if raw.len() as u64 != entry.manifest.size || !actual.eq_ignore_ascii_case(&entry.manifest.sha1)
    {
        return Err(JavaError::Parse(
            "runtime manifest checksum mismatch".into(),
        ));
    }

    ensure_dir(&dir)?;
    let mut items = Vec::new();
    for (relative, file) in manifest.files {
        let target = safe_join(&dir, &relative).map_err(CoreError::from)?;
        match file {
            ManifestFile::Directory => ensure_dir(&target)?,
            ManifestFile::File { downloads } => items.push(DownloadItem {
                url: downloads.raw.url,
                path: target,
                sha1: Some(downloads.raw.sha1),
                size: Some(downloads.raw.size),
            }),
            // Symbolic links only occur in the macOS/Linux runtimes.
            ManifestFile::Link => {}
        }
    }
    download_all(http, items, options, cancel, on_progress).await?;
    atomic_write_json(
        &dir.join(MARKER),
        &Marker {
            component: component.to_owned(),
            version: entry.version.name.clone(),
        },
    )?;
    tracing::info!("Java runtime {component} {} ready", entry.version.name);
    javaw_path(runtimes_dir, component)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_runtime_file_manifests() {
        let manifest: FileManifest = serde_json::from_str(
            r#"{"files":{"bin":{"type":"directory"},
                "bin/javaw.exe":{"type":"file","executable":true,"downloads":{
                  "lzma":{"sha1":"a","size":1,"url":"https://x/l"},
                  "raw":{"sha1":"b","size":2,"url":"https://x/r"}}},
                "lib/link":{"type":"link","target":"../x"}}}"#,
        )
        .unwrap();
        assert_eq!(manifest.files.len(), 3);
        assert!(matches!(
            manifest.files.get("bin/javaw.exe"),
            Some(ManifestFile::File { downloads }) if downloads.raw.url == "https://x/r"
        ));
    }

    #[test]
    fn paths_stay_inside_the_runtime_folder() {
        let dir = tempfile::tempdir().unwrap();
        assert!(runtime_dir(dir.path(), "java-runtime-epsilon").is_ok());
        assert!(runtime_dir(dir.path(), "../escape").is_err());
        assert!(!is_installed(dir.path(), "java-runtime-epsilon"));
        assert_eq!(sha1_hex(b"abc"), "a9993e364706816aba3e25717850c26c9cd0d89d");
    }
}

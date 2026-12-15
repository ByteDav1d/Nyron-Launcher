//! Forge and `NeoForge`: installer download, installer extraction and version JSON preparation.
//!
//! Portions of this module are adapted from the `NoRisk` Client launcher
//! (<https://github.com/NoRiskClient/noriskclient-launcher>, GPL-3.0): installer entry
//! routing, legacy `versionInfo` fallback and processor token handling (see [`processors`]).
//!
//! Both loaders ship an installer jar that contains
//! - `version.json`: a launcher profile with `inheritsFrom` (legacy installers instead embed it as
//!   `install_profile.json` → `versionInfo`),
//! - `install_profile.json`: processor steps that patch the client and the libraries they need,
//! - `maven/…`: libraries delivered inside the installer, `data/…`: processor inputs.
//!
//! The prepared version JSON is stored under a launcher-chosen id
//! (`forge-<version>` / `neoforge-<version>`) so the id is known without network access.

pub mod processors;

use std::collections::HashMap;
use std::io::Read;
use std::path::{Component, Path, PathBuf};

use nyron_core::CoreError;
use nyron_core::fs::{atomic_write, ensure_dir};
use serde::Deserialize;
use serde_json::Value;

use crate::LoaderError;
use crate::meta::LoaderFamily;

const FORGE_MAVEN: &str = "https://maven.minecraftforge.net";
const NEOFORGE_MAVEN: &str = "https://maven.neoforged.net/releases";
/// Dead repository of very old Forge versions and its current location.
const LEGACY_FORGE_MAVEN: &str = "http://files.minecraftforge.net/maven/";

/// Where a family's installer lives.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
struct Source {
    repository: &'static str,
    group_path: &'static str,
    artifact: &'static str,
    id_prefix: &'static str,
}

fn source(family: LoaderFamily) -> Result<Source, LoaderError> {
    match family {
        LoaderFamily::Forge => Ok(Source {
            repository: FORGE_MAVEN,
            group_path: "net/minecraftforge/forge",
            artifact: "forge",
            id_prefix: "forge",
        }),
        LoaderFamily::NeoForge => Ok(Source {
            repository: NEOFORGE_MAVEN,
            group_path: "net/neoforged/neoforge",
            artifact: "neoforge",
            id_prefix: "neoforge",
        }),
        LoaderFamily::Fabric | LoaderFamily::Quilt => Err(LoaderError::Unsupported(family)),
    }
}

/// Whether `family` is installed through an installer jar.
pub const fn uses_installer(family: LoaderFamily) -> bool {
    matches!(family, LoaderFamily::Forge | LoaderFamily::NeoForge)
}

fn check_version(loader: &str) -> Result<(), LoaderError> {
    let valid = !loader.is_empty()
        && loader
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '-' | '_' | '+'));
    if valid {
        Ok(())
    } else {
        Err(LoaderError::Parse(format!(
            "invalid loader version {loader}"
        )))
    }
}

/// Launch id of an installed Forge/`NeoForge` version (`forge-1.20.1-47.2.0`, `neoforge-21.1.77`).
pub fn launch_id(family: LoaderFamily, loader: &str) -> Result<String, LoaderError> {
    check_version(loader)?;
    Ok(format!("{}-{loader}", source(family)?.id_prefix))
}

/// Maven path of the installer jar below the libraries folder.
pub fn installer_path(family: LoaderFamily, loader: &str) -> Result<String, LoaderError> {
    check_version(loader)?;
    let src = source(family)?;
    Ok(format!(
        "{}/{loader}/{}-{loader}-installer.jar",
        src.group_path, src.artifact
    ))
}

/// Download URL of the installer jar.
pub fn installer_url(family: LoaderFamily, loader: &str) -> Result<String, LoaderError> {
    Ok(format!(
        "{}/{}",
        source(family)?.repository,
        installer_path(family, loader)?
    ))
}

/// Relative Maven path of `group:artifact:version[:classifier][@extension]`.
pub fn maven_path(coordinate: &str) -> Option<String> {
    let (coordinate, extension) = coordinate.split_once('@').unwrap_or((coordinate, "jar"));
    let mut parts = coordinate.split(':');
    let group = parts.next()?;
    let artifact = parts.next()?;
    let version = parts.next()?;
    let classifier = parts.next();
    if parts.next().is_some() || [group, artifact, version].iter().any(|p| p.is_empty()) {
        return None;
    }
    let file = match classifier {
        Some(classifier) => format!("{artifact}-{version}-{classifier}.{extension}"),
        None => format!("{artifact}-{version}.{extension}"),
    };
    Some(format!(
        "{}/{artifact}/{version}/{file}",
        group.replace('.', "/")
    ))
}

/// One `data` entry of an install profile (values for client and server).
#[derive(Debug, Clone, PartialEq, Eq, Deserialize)]
pub struct SidedValue {
    pub client: String,
    #[serde(default)]
    pub server: String,
}

/// One processor step.
#[derive(Debug, Clone, PartialEq, Eq, Deserialize)]
pub struct Processor {
    #[serde(default)]
    pub sides: Option<Vec<String>>,
    pub jar: String,
    #[serde(default)]
    pub classpath: Vec<String>,
    #[serde(default)]
    pub args: Vec<String>,
    #[serde(default)]
    pub outputs: HashMap<String, String>,
}

impl Processor {
    /// Processors without `sides` run for both sides.
    pub fn runs_on_client(&self) -> bool {
        self.sides
            .as_ref()
            .is_none_or(|sides| sides.iter().any(|s| s == "client"))
    }
}

/// Modern `install_profile.json` (spec 0 and 1).
#[derive(Debug, Clone, Default, PartialEq, Deserialize)]
pub struct InstallProfile {
    #[serde(default)]
    pub data: HashMap<String, SidedValue>,
    #[serde(default)]
    pub processors: Vec<Processor>,
    /// Libraries the processors need (raw version-JSON library objects).
    #[serde(default)]
    pub libraries: Vec<Value>,
}

/// Result of reading an installer.
#[derive(Debug, Clone, PartialEq)]
pub struct Prepared {
    /// Launch id the version JSON was stored under.
    pub id: String,
    /// Normalized version JSON (already written to `versions\<id>\<id>.json`).
    pub version_json: Vec<u8>,
    /// Processor steps; `None` for legacy installers.
    pub profile: Option<InstallProfile>,
    /// Folder the installer's `data/` entries were extracted to.
    pub data_root: PathBuf,
    /// The installer jar itself (`{INSTALLER}` for processors).
    pub installer: PathBuf,
}

/// Paths an installer is unpacked into.
#[derive(Debug, Clone, Copy)]
pub struct InstallerDirs<'a> {
    pub libraries: &'a Path,
    pub versions: &'a Path,
}

/// Entry names must stay below their target folder.
fn stays_inside(name: &str) -> bool {
    !name.contains('\\')
        && !name.contains(':')
        && Path::new(name)
            .components()
            .all(|c| matches!(c, Component::Normal(_)))
}

/// Target of an installer entry: `maven/…` → libraries, `data/…` → data root.
fn entry_target(name: &str, data_root: &Path, libraries: &Path) -> Option<PathBuf> {
    if name.ends_with('/') || !stays_inside(name) {
        return None;
    }
    if let Some(relative) = name.strip_prefix("maven/") {
        return Some(libraries.join(relative));
    }
    name.starts_with("data/").then(|| data_root.join(name))
}

fn invalid(err: impl std::fmt::Display) -> LoaderError {
    LoaderError::Installer(err.to_string())
}

/// Writes `bytes` unless a file with the same size is already there.
fn write_if_changed(path: &Path, bytes: &[u8]) -> Result<(), LoaderError> {
    let current = std::fs::metadata(path).map(|m| m.len()).ok();
    if current == Some(bytes.len() as u64) {
        return Ok(());
    }
    if let Some(parent) = path.parent() {
        ensure_dir(parent)?;
    }
    atomic_write(path, bytes)?;
    Ok(())
}

/// Legacy `install` block (Forge up to 1.12.2): where the universal jar goes.
#[derive(Debug, Deserialize)]
struct LegacyInstall {
    path: String,
    #[serde(rename = "filePath")]
    file_path: String,
}

/// Reads the installer jar, extracts bundled libraries and data, and stores the normalized
/// version JSON.
pub fn prepare(
    installer: &Path,
    dirs: InstallerDirs<'_>,
    family: LoaderFamily,
    minecraft: &str,
    loader: &str,
) -> Result<Prepared, LoaderError> {
    let id = launch_id(family, loader)?;
    let data_root = installer
        .parent()
        .ok_or_else(|| invalid("installer has no folder"))?
        .to_path_buf();
    let file = std::fs::File::open(installer).map_err(|e| CoreError::io(installer, e))?;
    let mut archive = zip::ZipArchive::new(file).map_err(invalid)?;

    let mut version_json = None;
    let mut profile_json = None;
    let mut root_jars: HashMap<String, Vec<u8>> = HashMap::new();
    for index in 0..archive.len() {
        let mut entry = archive.by_index(index).map_err(invalid)?;
        let name = entry.name().map_err(invalid)?.into_owned();
        let target = entry_target(&name, &data_root, dirs.libraries);
        let is_json = name == "version.json" || name == "install_profile.json";
        let is_root_jar = !name.contains('/')
            && Path::new(&name)
                .extension()
                .is_some_and(|ext| ext.eq_ignore_ascii_case("jar"));
        if target.is_none() && !is_json && !is_root_jar {
            continue;
        }
        if let Some(path) = &target
            && std::fs::metadata(path).map(|m| m.len()).ok() == Some(entry.size())
        {
            continue;
        }
        let mut bytes = Vec::new();
        entry
            .read_to_end(&mut bytes)
            .map_err(|e| CoreError::io(installer, e))?;
        match (name.as_str(), target) {
            ("version.json", _) => version_json = Some(bytes),
            ("install_profile.json", _) => profile_json = Some(bytes),
            (_, Some(path)) => write_if_changed(&path, &bytes)?,
            (_, None) => {
                root_jars.insert(name, bytes);
            }
        }
    }

    let profile_value: Option<Value> = profile_json
        .as_deref()
        .map(serde_json::from_slice)
        .transpose()
        .map_err(|e| invalid(format!("install_profile.json: {e}")))?;

    let (raw_version, legacy_universal) = match (version_json, &profile_value) {
        (Some(bytes), _) => (
            serde_json::from_slice::<Value>(&bytes)
                .map_err(|e| invalid(format!("version.json: {e}")))?,
            None,
        ),
        (None, Some(profile)) => {
            let info = profile
                .get("versionInfo")
                .cloned()
                .ok_or_else(|| invalid("installer has neither version.json nor versionInfo"))?;
            let universal = match profile.get("install").cloned() {
                Some(install) => {
                    let install: LegacyInstall = serde_json::from_value(install)
                        .map_err(|e| invalid(format!("install block: {e}")))?;
                    let relative = maven_path(&install.path)
                        .ok_or_else(|| invalid(format!("bad coordinate {}", install.path)))?;
                    let bytes = root_jars.remove(&install.file_path).ok_or_else(|| {
                        invalid(format!("{} missing in installer", install.file_path))
                    })?;
                    let target = dirs.libraries.join(&relative);
                    write_if_changed(&target, &bytes)?;
                    Some((install.path, relative))
                }
                None => None,
            };
            (info, universal)
        }
        (None, None) => return Err(invalid("installer has no version information")),
    };

    let normalized = normalize_version(raw_version, &id, minecraft, legacy_universal.as_ref())?;
    let version_json = serde_json::to_vec_pretty(&normalized).map_err(invalid)?;
    let version_dir = dirs.versions.join(&id);
    ensure_dir(&version_dir)?;
    atomic_write(&version_dir.join(format!("{id}.json")), &version_json)?;

    let profile = match profile_value {
        Some(value) if value.get("versionInfo").is_none() => Some(
            serde_json::from_value::<InstallProfile>(value)
                .map_err(|e| invalid(format!("install_profile.json: {e}")))?,
        ),
        _ => None,
    };

    Ok(Prepared {
        id,
        version_json,
        profile,
        data_root,
        installer: installer.to_path_buf(),
    })
}

/// Rewrites the installer's version JSON for this launcher:
/// - stores it under `id` and checks `inheritsFrom`,
/// - drops legacy server-only libraries (`"clientreq": false`) and fixes dead repository URLs,
/// - points the legacy universal library at the jar extracted from the installer,
/// - makes `-DignoreList` name the vanilla jar the launcher actually puts on the class path
///   (`<minecraft>.jar` instead of `${version_name}.jar`).
pub fn normalize_version(
    mut version: Value,
    id: &str,
    minecraft: &str,
    legacy_universal: Option<&(String, String)>,
) -> Result<Value, LoaderError> {
    let object = version
        .as_object_mut()
        .ok_or_else(|| invalid("version JSON is not an object"))?;
    match object.get("inheritsFrom").and_then(Value::as_str) {
        Some(parent) if parent != minecraft => {
            return Err(invalid(format!(
                "loader belongs to Minecraft {parent}, not {minecraft}"
            )));
        }
        Some(_) => {}
        None => {
            object.insert("inheritsFrom".into(), Value::String(minecraft.to_owned()));
        }
    }
    object.insert("id".into(), Value::String(id.to_owned()));
    object.remove("jar");

    if let Some(Value::Array(libraries)) = object.get_mut("libraries") {
        libraries.retain(|lib| lib.get("clientreq").and_then(Value::as_bool) != Some(false));
        for library in libraries.iter_mut() {
            fix_library(library, legacy_universal);
        }
    }

    if let Some(Value::Array(jvm)) = object.get_mut("arguments").and_then(|a| a.get_mut("jvm")) {
        let jar = format!("{minecraft}.jar");
        for arg in jvm.iter_mut() {
            if let Value::String(text) = arg
                && text.contains("${version_name}.jar")
            {
                *text = text.replace("${version_name}.jar", &jar);
            }
        }
    }
    Ok(version)
}

fn fix_library(library: &mut Value, legacy_universal: Option<&(String, String)>) {
    let Some(object) = library.as_object_mut() else {
        return;
    };
    let name = object
        .get("name")
        .and_then(Value::as_str)
        .map(str::to_owned);
    if let (Some(name), Some((coordinate, relative))) = (&name, legacy_universal)
        && name == coordinate
    {
        object.remove("url");
        object.insert(
            "downloads".into(),
            serde_json::json!({ "artifact": { "path": relative, "url": "" } }),
        );
        return;
    }
    if let Some(Value::String(url)) = object.get_mut("url") {
        if url.starts_with(LEGACY_FORGE_MAVEN)
            || url.starts_with("https://files.minecraftforge.net/maven/")
        {
            *url = format!("{FORGE_MAVEN}/");
        } else if let Some(rest) = url.strip_prefix("http://") {
            *url = format!("https://{rest}");
        }
    }
    // Old entries carry `checksums` for `.pack.xz` variants; the plain jars are fetched instead.
    object.remove("checksums");
    object.remove("serverreq");
    object.remove("clientreq");
}

#[cfg(test)]
mod tests {
    use pretty_assertions::assert_eq;
    use serde_json::json;

    use super::*;

    #[test]
    fn builds_installer_locations() {
        assert_eq!(
            installer_url(LoaderFamily::Forge, "1.20.1-47.2.0").unwrap(),
            "https://maven.minecraftforge.net/net/minecraftforge/forge/1.20.1-47.2.0/forge-1.20.1-47.2.0-installer.jar"
        );
        assert_eq!(
            installer_url(LoaderFamily::NeoForge, "21.1.77").unwrap(),
            "https://maven.neoforged.net/releases/net/neoforged/neoforge/21.1.77/neoforge-21.1.77-installer.jar"
        );
        assert_eq!(
            launch_id(LoaderFamily::NeoForge, "21.1.77").unwrap(),
            "neoforge-21.1.77"
        );
        assert!(launch_id(LoaderFamily::Forge, "../x").is_err());
        assert!(launch_id(LoaderFamily::Fabric, "0.16.0").is_err());
    }

    #[test]
    fn maven_paths() {
        assert_eq!(
            maven_path("net.minecraft:client:1.20.1-20230612.114412:slim").as_deref(),
            Some(
                "net/minecraft/client/1.20.1-20230612.114412/client-1.20.1-20230612.114412-slim.jar"
            )
        );
        assert_eq!(
            maven_path("net.minecraft:client:1.20.1:mappings@txt").as_deref(),
            Some("net/minecraft/client/1.20.1/client-1.20.1-mappings.txt")
        );
        assert_eq!(
            maven_path("de.oceanlabs.mcp:mcp_config:1.20.1@zip").as_deref(),
            Some("de/oceanlabs/mcp/mcp_config/1.20.1/mcp_config-1.20.1.zip")
        );
        assert_eq!(maven_path("broken"), None);
    }

    #[test]
    fn routes_installer_entries() {
        let data = Path::new("C:/d");
        let libs = Path::new("C:/l");
        assert_eq!(
            entry_target("maven/a/b/1/b-1.jar", data, libs),
            Some(libs.join("a/b/1/b-1.jar"))
        );
        assert_eq!(
            entry_target("data/client.lzma", data, libs),
            Some(data.join("data/client.lzma"))
        );
        assert_eq!(entry_target("maven/../../evil.jar", data, libs), None);
        assert_eq!(entry_target("data/C:/evil", data, libs), None);
        assert_eq!(entry_target("data/", data, libs), None);
        assert_eq!(entry_target("big_logo.png", data, libs), None);
    }

    #[test]
    fn normalizes_modern_version_json() {
        let raw = json!({
            "id": "1.20.1-forge-47.2.0",
            "inheritsFrom": "1.20.1",
            "mainClass": "cpw.mods.bootstraplauncher.BootstrapLauncher",
            "arguments": {"jvm": [
                "-DignoreList=bootstraplauncher,securejarhandler,${version_name}.jar",
                {"rules": [], "value": "x"}
            ]},
            "libraries": [{"name": "a:b:1", "downloads": {"artifact": {"path": "a/b/1/b-1.jar", "url": ""}}}]
        });
        let out = normalize_version(raw, "forge-1.20.1-47.2.0", "1.20.1", None).unwrap();
        assert_eq!(out["id"], "forge-1.20.1-47.2.0");
        assert_eq!(
            out["arguments"]["jvm"][0],
            "-DignoreList=bootstraplauncher,securejarhandler,1.20.1.jar"
        );
        assert_eq!(out["libraries"][0]["downloads"]["artifact"]["url"], "");
        let other = json!({"id": "x", "inheritsFrom": "1.19.2"});
        assert!(normalize_version(other, "forge-x", "1.20.1", None).is_err());
    }

    #[test]
    fn normalizes_legacy_version_info() {
        let raw = json!({
            "id": "1.7.10-Forge10.13.4.1614-1.7.10",
            "jar": "1.7.10",
            "minecraftArguments": "--tweakClass cpw.mods.fml.common.launcher.FMLTweaker",
            "libraries": [
                {"name": "net.minecraftforge:forge:1.7.10-10.13.4.1614-1.7.10", "url": "http://files.minecraftforge.net/maven/"},
                {"name": "org.scala-lang:scala-library:2.11.1", "url": "http://files.minecraftforge.net/maven/",
                 "checksums": ["x"], "serverreq": true, "clientreq": true},
                {"name": "server:only:1", "clientreq": false},
                {"name": "net.minecraft:launchwrapper:1.12"}
            ]
        });
        let universal = (
            "net.minecraftforge:forge:1.7.10-10.13.4.1614-1.7.10".to_owned(),
            "net/minecraftforge/forge/1.7.10-10.13.4.1614-1.7.10/forge-1.7.10-10.13.4.1614-1.7.10.jar"
                .to_owned(),
        );
        let out = normalize_version(
            raw,
            "forge-1.7.10-10.13.4.1614-1.7.10",
            "1.7.10",
            Some(&universal),
        )
        .unwrap();
        assert_eq!(out["inheritsFrom"], "1.7.10");
        assert!(out.get("jar").is_none());
        let libs = out["libraries"].as_array().unwrap();
        assert_eq!(libs.len(), 3);
        assert_eq!(libs[0]["downloads"]["artifact"]["path"], universal.1);
        assert_eq!(libs[0]["downloads"]["artifact"]["url"], "");
        assert_eq!(libs[1]["url"], "https://maven.minecraftforge.net/");
        assert!(libs[1].get("checksums").is_none());
    }

    #[test]
    fn prepares_a_modern_installer() {
        use std::io::Write;
        let dir = tempfile::tempdir().unwrap();
        let libs = dir.path().join("libraries");
        let versions = dir.path().join("versions");
        let installer = libs.join(installer_path(LoaderFamily::NeoForge, "21.1.77").unwrap());
        std::fs::create_dir_all(installer.parent().unwrap()).unwrap();
        let mut zip = zip::ZipWriter::new(std::fs::File::create(&installer).unwrap());
        let options = zip::write::SimpleFileOptions::default();
        for (name, body) in [
            (
                "version.json",
                r#"{"id":"neoforge-21.1.77","inheritsFrom":"1.21.1","mainClass":"M","libraries":[]}"#,
            ),
            (
                "install_profile.json",
                r#"{"spec":1,"data":{"BINPATCH":{"client":"/data/client.lzma","server":"/data/server.lzma"}},
                   "processors":[{"sides":["server"],"jar":"a:b:1","args":[]}],"libraries":[]}"#,
            ),
            (
                "maven/net/neoforged/neoforge/21.1.77/neoforge-21.1.77-universal.jar",
                "u",
            ),
            ("data/client.lzma", "patch"),
            ("../evil.txt", "no"),
        ] {
            zip.start_file(name, options).unwrap();
            zip.write_all(body.as_bytes()).unwrap();
        }
        zip.finish().unwrap();

        let prepared = prepare(
            &installer,
            InstallerDirs {
                libraries: &libs,
                versions: &versions,
            },
            LoaderFamily::NeoForge,
            "1.21.1",
            "21.1.77",
        )
        .unwrap();
        assert_eq!(prepared.id, "neoforge-21.1.77");
        assert!(
            versions
                .join("neoforge-21.1.77/neoforge-21.1.77.json")
                .is_file()
        );
        assert!(
            libs.join("net/neoforged/neoforge/21.1.77/neoforge-21.1.77-universal.jar")
                .is_file()
        );
        assert!(prepared.data_root.join("data/client.lzma").is_file());
        assert!(!dir.path().join("evil.txt").exists());
        let profile = prepared.profile.unwrap();
        assert_eq!(profile.processors.len(), 1);
        assert!(!profile.processors[0].runs_on_client());
    }
}

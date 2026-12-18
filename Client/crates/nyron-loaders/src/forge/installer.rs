//! Reads a Forge/`NeoForge` installer jar: unpacks what it bundles and stores the adapted
//! version JSON.

use std::collections::HashMap;
use std::fs::File;
use std::io::Read;
use std::path::{Path, PathBuf};

use nyron_core::CoreError;
use nyron_core::fs::{atomic_write, ensure_dir, safe_join};
use serde::Deserialize;
use serde_json::Value;
use zip::ZipArchive;

use super::coordinate;
use super::version_json::{self, BundledLibrary, Target};
use crate::LoaderError;
use crate::meta::LoaderFamily;

/// One `data` entry of an install profile: a value per side.
#[derive(Debug, Clone, PartialEq, Eq, Deserialize)]
pub struct SidedValue {
    pub client: String,
    #[serde(default)]
    pub server: String,
}

/// One processor step of an install profile.
#[derive(Debug, Clone, PartialEq, Eq, Deserialize)]
pub struct Processor {
    /// Sides the step runs for; missing means both.
    #[serde(default)]
    pub sides: Option<Vec<String>>,
    /// Maven coordinate of the tool's jar.
    pub jar: String,
    #[serde(default)]
    pub classpath: Vec<String>,
    #[serde(default)]
    pub args: Vec<String>,
    /// Expected files (path template → SHA-1 template).
    #[serde(default)]
    pub outputs: HashMap<String, String>,
}

impl Processor {
    pub fn runs_on_client(&self) -> bool {
        match &self.sides {
            None => true,
            Some(sides) => sides.iter().any(|side| side == "client"),
        }
    }
}

/// The processor part of a modern `install_profile.json`.
#[derive(Debug, Clone, Default, PartialEq, Deserialize)]
pub struct InstallProfile {
    #[serde(default)]
    pub data: HashMap<String, SidedValue>,
    #[serde(default)]
    pub processors: Vec<Processor>,
    /// Libraries the processors need, as version-JSON library objects.
    #[serde(default)]
    pub libraries: Vec<Value>,
}

/// Folders an installer is unpacked into.
#[derive(Debug, Clone, Copy)]
pub struct InstallerDirs<'a> {
    pub libraries: &'a Path,
    pub versions: &'a Path,
}

/// What [`prepare`] found and wrote.
#[derive(Debug, Clone, PartialEq)]
pub struct Prepared {
    /// Id the version JSON is stored under.
    pub id: String,
    /// The adapted version JSON as written to `versions\<id>\<id>.json`.
    pub version_json: Vec<u8>,
    /// Processor steps; `None` for old installers, which have none.
    pub profile: Option<InstallProfile>,
    /// Folder that holds the unpacked `data/` entries.
    pub data_root: PathBuf,
    /// The installer jar (processors may refer to it).
    pub installer: PathBuf,
}

/// The `install` block of old installers.
#[derive(Debug, Deserialize)]
struct BundledJar {
    /// Maven coordinate of the universal jar.
    path: String,
    /// Its file name at the root of the installer.
    #[serde(rename = "filePath")]
    file_path: String,
}

fn unusable(reason: impl std::fmt::Display) -> LoaderError {
    LoaderError::Installer(reason.to_string())
}

/// An opened installer jar.
struct Jar {
    path: PathBuf,
    archive: ZipArchive<File>,
}

impl Jar {
    fn open(path: &Path) -> Result<Self, LoaderError> {
        let file = File::open(path).map_err(|e| CoreError::io(path, e))?;
        let archive = ZipArchive::new(file).map_err(unusable)?;
        Ok(Self {
            path: path.to_path_buf(),
            archive,
        })
    }

    /// Contents of a file in the jar, `None` when it is not there.
    fn read(&mut self, name: &str) -> Result<Option<Vec<u8>>, LoaderError> {
        let mut entry = match self.archive.by_name(name) {
            Ok(entry) => entry,
            Err(zip::result::ZipError::FileNotFound) => return Ok(None),
            Err(other) => return Err(unusable(other)),
        };
        let mut bytes = Vec::new();
        entry
            .read_to_end(&mut bytes)
            .map_err(|e| CoreError::io(&self.path, e))?;
        Ok(Some(bytes))
    }

    fn read_json(&mut self, name: &str) -> Result<Option<Value>, LoaderError> {
        self.read(name)?
            .map(|bytes| serde_json::from_slice(&bytes))
            .transpose()
            .map_err(|e| unusable(format!("{name}: {e}")))
    }

    /// Unpacks `maven/…` into the libraries folder and `data/…` below `data_root`. Files that
    /// already exist with the same size are left alone.
    fn unpack(&mut self, libraries: &Path, data_root: &Path) -> Result<(), LoaderError> {
        for index in 0..self.archive.len() {
            let mut entry = self.archive.by_index(index).map_err(unusable)?;
            let name = entry.name().map_err(unusable)?.into_owned();
            if name.ends_with('/') {
                continue;
            }
            let target = if let Some(rest) = name.strip_prefix("maven/") {
                safe_join(libraries, rest)
            } else if name.starts_with("data/") {
                safe_join(data_root, &name)
            } else {
                continue;
            };
            let Ok(target) = target else {
                tracing::warn!("skipping installer entry outside its folder: {name}");
                continue;
            };
            if file_size(&target) == Some(entry.size()) {
                continue;
            }
            let mut bytes = Vec::new();
            entry
                .read_to_end(&mut bytes)
                .map_err(|e| CoreError::io(&self.path, e))?;
            store(&target, &bytes)?;
        }
        Ok(())
    }
}

fn file_size(path: &Path) -> Option<u64> {
    std::fs::metadata(path).ok().map(|meta| meta.len())
}

fn store(path: &Path, bytes: &[u8]) -> Result<(), LoaderError> {
    if file_size(path) == Some(bytes.len() as u64) {
        return Ok(());
    }
    if let Some(folder) = path.parent() {
        ensure_dir(folder)?;
    }
    atomic_write(path, bytes)?;
    Ok(())
}

/// Copies the universal jar of an old installer to its library path.
fn place_bundled_jar(
    jar: &mut Jar,
    block: Value,
    libraries: &Path,
) -> Result<BundledLibrary, LoaderError> {
    let block: BundledJar =
        serde_json::from_value(block).map_err(|e| unusable(format!("install block: {e}")))?;
    if block.file_path.contains(['/', '\\']) {
        return Err(unusable(format!("unexpected file {}", block.file_path)));
    }
    let path = coordinate::relative_path(&block.path)
        .ok_or_else(|| unusable(format!("not a Maven coordinate: {}", block.path)))?;
    let bytes = jar
        .read(&block.file_path)?
        .ok_or_else(|| unusable(format!("{} is missing in the installer", block.file_path)))?;
    store(
        &safe_join(libraries, &path).map_err(CoreError::from)?,
        &bytes,
    )?;
    Ok(BundledLibrary {
        coordinate: block.path,
        path,
    })
}

/// The parts of an installer that matter after unpacking.
struct Contents {
    launcher_profile: Value,
    processors: Option<InstallProfile>,
    bundled: Option<BundledLibrary>,
}

impl Contents {
    /// Installers since 1.13: `version.json` plus processor steps.
    fn modern(launcher_profile: Value, profile: Option<Value>) -> Result<Self, LoaderError> {
        let processors = profile
            .map(serde_json::from_value::<InstallProfile>)
            .transpose()
            .map_err(|e| unusable(format!("install_profile.json: {e}")))?;
        Ok(Self {
            launcher_profile,
            processors,
            bundled: None,
        })
    }

    /// Installers up to 1.12.2: the launcher profile is `versionInfo` and the universal jar
    /// sits at the root of the installer.
    fn old(jar: &mut Jar, profile: Option<Value>, libraries: &Path) -> Result<Self, LoaderError> {
        let Some(Value::Object(mut fields)) = profile else {
            return Err(unusable("installer has no version information"));
        };
        let launcher_profile = fields
            .remove("versionInfo")
            .ok_or_else(|| unusable("installer has neither version.json nor versionInfo"))?;
        let bundled = fields
            .remove("install")
            .map(|block| place_bundled_jar(jar, block, libraries))
            .transpose()?;
        Ok(Self {
            launcher_profile,
            processors: None,
            bundled,
        })
    }
}

/// Reads `installer`, unpacks bundled libraries and processor data next to it, and stores the
/// adapted version JSON under the launch id.
pub fn prepare(
    installer: &Path,
    dirs: InstallerDirs<'_>,
    family: LoaderFamily,
    minecraft: &str,
    loader: &str,
) -> Result<Prepared, LoaderError> {
    let id = super::launch_id(family, loader)?;
    let data_root = installer
        .parent()
        .ok_or_else(|| unusable("installer path has no folder"))?
        .to_path_buf();
    let mut jar = Jar::open(installer)?;
    jar.unpack(dirs.libraries, &data_root)?;

    let profile = jar.read_json("install_profile.json")?;
    let contents = if let Some(launcher_profile) = jar.read_json("version.json")? {
        Contents::modern(launcher_profile, profile)?
    } else {
        Contents::old(&mut jar, profile, dirs.libraries)?
    };

    let adapted = version_json::adapt(
        contents.launcher_profile,
        Target {
            id: &id,
            minecraft,
            bundled: contents.bundled.as_ref(),
        },
    )?;
    let version_json = serde_json::to_vec_pretty(&adapted).map_err(unusable)?;
    let folder = dirs.versions.join(&id);
    ensure_dir(&folder)?;
    atomic_write(&folder.join(format!("{id}.json")), &version_json)?;

    Ok(Prepared {
        id,
        version_json,
        profile: contents.processors,
        data_root,
        installer: installer.to_path_buf(),
    })
}

#[cfg(test)]
mod tests {
    use std::io::Write;

    use pretty_assertions::assert_eq;

    use super::*;

    fn write_jar(path: &Path, entries: &[(&str, &[u8])]) {
        std::fs::create_dir_all(path.parent().unwrap()).unwrap();
        let mut zip = zip::ZipWriter::new(File::create(path).unwrap());
        for (name, body) in entries {
            zip.start_file(*name, zip::write::SimpleFileOptions::default())
                .unwrap();
            zip.write_all(body).unwrap();
        }
        zip.finish().unwrap();
    }

    #[test]
    fn modern_installer_is_unpacked_and_stored() {
        let dir = tempfile::tempdir().unwrap();
        let libraries = dir.path().join("libraries");
        let versions = dir.path().join("versions");
        let installer = libraries
            .join(super::super::installer_path(LoaderFamily::NeoForge, "21.1.77").unwrap());
        write_jar(
            &installer,
            &[
                (
                    "version.json",
                    br#"{"id":"neoforge-21.1.77","inheritsFrom":"1.21.1","mainClass":"M","libraries":[]}"#,
                ),
                (
                    "install_profile.json",
                    br#"{"spec":1,"data":{"BINPATCH":{"client":"/data/client.lzma","server":"/data/server.lzma"}},
                        "processors":[{"sides":["server"],"jar":"a:b:1","args":[]},{"jar":"a:c:1"}],"libraries":[]}"#,
                ),
                ("maven/net/neoforged/neoforge/21.1.77/neoforge-21.1.77-universal.jar", b"u"),
                ("data/client.lzma", b"patch"),
                ("data/", b""),
                ("../evil.txt", b"no"),
                ("maven/../../evil.jar", b"no"),
                ("big_logo.png", b"no"),
            ],
        );
        let prepared = prepare(
            &installer,
            InstallerDirs {
                libraries: &libraries,
                versions: &versions,
            },
            LoaderFamily::NeoForge,
            "1.21.1",
            "21.1.77",
        )
        .unwrap();

        assert_eq!(prepared.id, "neoforge-21.1.77");
        let stored =
            std::fs::read(versions.join("neoforge-21.1.77/neoforge-21.1.77.json")).unwrap();
        assert_eq!(stored, prepared.version_json);
        assert!(
            libraries
                .join("net/neoforged/neoforge/21.1.77/neoforge-21.1.77-universal.jar")
                .is_file()
        );
        assert!(prepared.data_root.join("data/client.lzma").is_file());
        assert!(!dir.path().join("evil.txt").exists());
        assert!(!dir.path().join("evil.jar").exists());
        let profile = prepared.profile.unwrap();
        assert_eq!(profile.processors.len(), 2);
        assert!(!profile.processors[0].runs_on_client());
        assert!(profile.processors[1].runs_on_client());
        assert_eq!(profile.data["BINPATCH"].client, "/data/client.lzma");
    }

    #[test]
    fn old_installer_places_its_universal_jar() {
        let dir = tempfile::tempdir().unwrap();
        let libraries = dir.path().join("libraries");
        let versions = dir.path().join("versions");
        let installer = dir.path().join("cache/forge-installer.jar");
        write_jar(
            &installer,
            &[
                (
                    "install_profile.json",
                    br#"{"install":{"path":"net.minecraftforge:forge:1.7.10-10.13.4.1614-1.7.10","filePath":"forge-universal.jar"},
                        "versionInfo":{"id":"1.7.10-Forge","jar":"1.7.10","libraries":[
                          {"name":"net.minecraftforge:forge:1.7.10-10.13.4.1614-1.7.10","url":"http://files.minecraftforge.net/maven/"}]}}"#,
                ),
                ("forge-universal.jar", b"universal"),
            ],
        );
        let prepared = prepare(
            &installer,
            InstallerDirs {
                libraries: &libraries,
                versions: &versions,
            },
            LoaderFamily::Forge,
            "1.7.10",
            "1.7.10-10.13.4.1614-1.7.10",
        )
        .unwrap();

        assert_eq!(prepared.id, "forge-1.7.10-10.13.4.1614-1.7.10");
        assert!(prepared.profile.is_none());
        let universal = "net/minecraftforge/forge/1.7.10-10.13.4.1614-1.7.10/forge-1.7.10-10.13.4.1614-1.7.10.jar";
        assert_eq!(
            std::fs::read(libraries.join(universal)).unwrap(),
            b"universal"
        );
        let version: Value = serde_json::from_slice(&prepared.version_json).unwrap();
        assert_eq!(version["inheritsFrom"], "1.7.10");
        assert_eq!(
            version["libraries"][0]["downloads"]["artifact"]["path"],
            universal
        );
    }

    #[test]
    fn installer_without_version_information_is_rejected() {
        let dir = tempfile::tempdir().unwrap();
        let installer = dir.path().join("x.jar");
        write_jar(&installer, &[("readme.txt", b"x")]);
        let result = prepare(
            &installer,
            InstallerDirs {
                libraries: &dir.path().join("l"),
                versions: &dir.path().join("v"),
            },
            LoaderFamily::Forge,
            "1.20.1",
            "1.20.1-47.2.0",
        );
        assert!(matches!(result, Err(LoaderError::Installer(_))));
    }
}

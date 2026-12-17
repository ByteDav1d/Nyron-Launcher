//! What lives in a profile's game folder: mods, resource/shader/data packs, worlds,
//! screenshots and logs.
//!
//! Every file name that comes back from the UI is checked with [`safe_join`] and must name a
//! direct child of the expected folder.

use std::io::Read;
use std::path::{Path, PathBuf};
use std::time::SystemTime;

use nyron_core::CoreError;
use nyron_core::fs::safe_join;
use serde::{Deserialize, Serialize};
use time::OffsetDateTime;

use crate::ProfileError;

/// Suffix that marks a disabled file (common convention of launchers and mod managers).
pub const DISABLED_SUFFIX: &str = ".disabled";

/// Upper bound for metadata files read from inside a jar.
const MAX_METADATA_BYTES: u64 = 256 * 1024;

/// Kind of installable content.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
#[serde(rename_all = "snake_case")]
pub enum ContentKind {
    Mod,
    ResourcePack,
    ShaderPack,
    DataPack,
}

impl ContentKind {
    fn folder(self) -> &'static str {
        match self {
            Self::Mod => "mods",
            Self::ResourcePack => "resourcepacks",
            Self::ShaderPack => "shaderpacks",
            Self::DataPack => "datapacks",
        }
    }

    fn accepts(self, file_name: &str, is_dir: bool) -> bool {
        let lower = file_name.to_lowercase();
        let base = Path::new(lower.strip_suffix(DISABLED_SUFFIX).unwrap_or(&lower));
        let has = |ext: &str| {
            base.extension()
                .is_some_and(|e| e.eq_ignore_ascii_case(ext))
        };
        match self {
            Self::Mod => !is_dir && has("jar"),
            Self::ResourcePack | Self::ShaderPack | Self::DataPack => is_dir || has("zip"),
        }
    }
}

/// One installed content entry.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
pub struct ContentFile {
    pub kind: ContentKind,
    /// File name on disk (with `.disabled` if disabled).
    pub file_name: String,
    /// Name from the mod metadata, otherwise the file name without extension.
    pub name: String,
    pub version: Option<String>,
    pub description: Option<String>,
    pub enabled: bool,
    pub is_dir: bool,
    #[cfg_attr(feature = "ts", ts(type = "number"))]
    pub size: u64,
    #[serde(with = "time::serde::rfc3339::option")]
    #[cfg_attr(feature = "ts", ts(type = "string | null"))]
    pub modified: Option<OffsetDateTime>,
    /// World folder for data packs.
    pub world: Option<String>,
}

fn modified(meta: &std::fs::Metadata) -> Option<OffsetDateTime> {
    meta.modified().ok().map(OffsetDateTime::from)
}

fn read_dir_or_empty(dir: &Path) -> Result<Vec<std::fs::DirEntry>, CoreError> {
    match std::fs::read_dir(dir) {
        Ok(entries) => Ok(entries.flatten().collect()),
        Err(err) if err.kind() == std::io::ErrorKind::NotFound => Ok(Vec::new()),
        Err(err) => Err(CoreError::io(dir, err)),
    }
}

fn display_stem(file_name: &str) -> String {
    let base = file_name.strip_suffix(DISABLED_SUFFIX).unwrap_or(file_name);
    Path::new(base)
        .file_stem()
        .map_or_else(|| base.to_owned(), |s| s.to_string_lossy().into_owned())
}

/// Lists the entries of one kind. Data packs are collected from every world.
pub fn list_content(game_dir: &Path, kind: ContentKind) -> Result<Vec<ContentFile>, ProfileError> {
    let mut out = Vec::new();
    if kind == ContentKind::DataPack {
        for world in list_world_folders(game_dir)? {
            let dir = game_dir.join("saves").join(&world).join(kind.folder());
            scan(&dir, kind, Some(&world), &mut out)?;
        }
    } else {
        scan(&game_dir.join(kind.folder()), kind, None, &mut out)?;
    }
    out.sort_by_key(|c| c.name.to_lowercase());
    Ok(out)
}

fn scan(
    dir: &Path,
    kind: ContentKind,
    world: Option<&str>,
    out: &mut Vec<ContentFile>,
) -> Result<(), ProfileError> {
    for entry in read_dir_or_empty(dir)? {
        let Ok(meta) = entry.metadata() else { continue };
        let file_name = entry.file_name().to_string_lossy().into_owned();
        if !kind.accepts(&file_name, meta.is_dir()) {
            continue;
        }
        let enabled = !file_name.to_lowercase().ends_with(DISABLED_SUFFIX);
        let metadata = if kind == ContentKind::Mod {
            read_mod_metadata(&entry.path())
        } else {
            None
        };
        let (name, version, description) = match metadata {
            Some(m) => (
                m.name.unwrap_or_else(|| display_stem(&file_name)),
                m.version,
                m.description,
            ),
            None => (display_stem(&file_name), None, None),
        };
        out.push(ContentFile {
            kind,
            name,
            version,
            description,
            enabled,
            is_dir: meta.is_dir(),
            size: if meta.is_dir() { 0 } else { meta.len() },
            modified: modified(&meta),
            world: world.map(str::to_owned),
            file_name,
        });
    }
    Ok(())
}

/// Name, version and description of a mod jar, if it carries Fabric/Quilt/Forge metadata.
#[derive(Debug, Default, PartialEq, Eq)]
pub struct ModMetadata {
    pub name: Option<String>,
    pub version: Option<String>,
    pub description: Option<String>,
}

fn read_entry(archive: &mut zip::ZipArchive<std::fs::File>, name: &str) -> Option<String> {
    let file = archive.by_name(name).ok()?;
    let mut text = String::new();
    file.take(MAX_METADATA_BYTES)
        .read_to_string(&mut text)
        .ok()?;
    Some(text)
}

fn non_placeholder(value: Option<String>) -> Option<String> {
    value
        .map(|v| v.trim().to_owned())
        .filter(|v| !v.is_empty() && !v.contains("${"))
}

/// Reads mod metadata from a jar. Errors only mean "no metadata".
pub fn read_mod_metadata(path: &Path) -> Option<ModMetadata> {
    let file = std::fs::File::open(path).ok()?;
    let mut archive = zip::ZipArchive::new(file).ok()?;
    if let Some(text) = read_entry(&mut archive, "fabric.mod.json") {
        return parse_fabric(&text);
    }
    if let Some(text) = read_entry(&mut archive, "quilt.mod.json") {
        return parse_quilt(&text);
    }
    for toml in ["META-INF/neoforge.mods.toml", "META-INF/mods.toml"] {
        if let Some(text) = read_entry(&mut archive, toml) {
            return Some(parse_mods_toml(&text));
        }
    }
    None
}

fn json_str(value: &serde_json::Value, key: &str) -> Option<String> {
    value.get(key)?.as_str().map(str::to_owned)
}

/// `fabric.mod.json` (lenient: some mods contain raw newlines in strings).
pub fn parse_fabric(text: &str) -> Option<ModMetadata> {
    let cleaned = text.replace(['\r', '\n', '\t'], " ");
    let value: serde_json::Value = serde_json::from_str(&cleaned).ok()?;
    Some(ModMetadata {
        name: non_placeholder(json_str(&value, "name").or_else(|| json_str(&value, "id"))),
        version: non_placeholder(json_str(&value, "version")),
        description: non_placeholder(json_str(&value, "description")),
    })
}

/// `quilt.mod.json`
pub fn parse_quilt(text: &str) -> Option<ModMetadata> {
    let value: serde_json::Value = serde_json::from_str(text).ok()?;
    let loader = value.get("quilt_loader")?;
    let metadata = loader.get("metadata");
    Some(ModMetadata {
        name: non_placeholder(
            metadata
                .and_then(|m| json_str(m, "name"))
                .or_else(|| json_str(loader, "id")),
        ),
        version: non_placeholder(json_str(loader, "version")),
        description: non_placeholder(metadata.and_then(|m| json_str(m, "description"))),
    })
}

/// First `key="value"` (or `key='value'`) of a `mods.toml` – good enough for display.
pub fn parse_mods_toml(text: &str) -> ModMetadata {
    let find = |key: &str| {
        text.lines().find_map(|line| {
            let (k, v) = line.split_once('=')?;
            if k.trim() != key {
                return None;
            }
            let v = v.trim();
            let quote = v.chars().next().filter(|c| *c == '"' || *c == '\'')?;
            let inner = &v[1..];
            Some(inner[..inner.find(quote)?].to_owned())
        })
    };
    ModMetadata {
        name: non_placeholder(find("displayName")),
        version: non_placeholder(find("version")),
        description: None,
    }
}

/// Checks that `file_name` is a plain child name and returns its full path below `dir`.
fn child(dir: &Path, file_name: &str) -> Result<PathBuf, ProfileError> {
    if file_name.contains(['/', '\\']) {
        return Err(ProfileError::Invalid("not a plain file name".into()));
    }
    Ok(safe_join(dir, file_name)?)
}

/// Folder of one content kind (data packs: inside the world).
pub fn content_dir(
    game_dir: &Path,
    kind: ContentKind,
    world: Option<&str>,
) -> Result<PathBuf, ProfileError> {
    match (kind, world) {
        (ContentKind::DataPack, Some(world)) => {
            Ok(child(&game_dir.join("saves"), world)?.join(kind.folder()))
        }
        (ContentKind::DataPack, None) => Err(ProfileError::Invalid("world missing".into())),
        (_, _) => Ok(game_dir.join(kind.folder())),
    }
}

/// Enables or disables an entry by adding/removing the `.disabled` suffix. Returns the new
/// file name.
pub fn set_enabled(
    game_dir: &Path,
    kind: ContentKind,
    world: Option<&str>,
    file_name: &str,
    enabled: bool,
) -> Result<String, ProfileError> {
    let dir = content_dir(game_dir, kind, world)?;
    let from = child(&dir, file_name)?;
    if !from.exists() {
        return Err(ProfileError::NotFound);
    }
    let is_disabled = file_name.to_lowercase().ends_with(DISABLED_SUFFIX);
    let target_name = match (enabled, is_disabled) {
        (true, true) => file_name[..file_name.len() - DISABLED_SUFFIX.len()].to_owned(),
        (false, false) => format!("{file_name}{DISABLED_SUFFIX}"),
        _ => return Ok(file_name.to_owned()),
    };
    let to = child(&dir, &target_name)?;
    if to.exists() {
        return Err(ProfileError::Invalid("target file exists".into()));
    }
    std::fs::rename(&from, &to).map_err(|err| CoreError::io(&from, err))?;
    Ok(target_name)
}

/// Moves an entry to the recycle bin.
pub fn remove_content(
    game_dir: &Path,
    kind: ContentKind,
    world: Option<&str>,
    file_name: &str,
) -> Result<(), ProfileError> {
    let path = child(&content_dir(game_dir, kind, world)?, file_name)?;
    if !path.exists() {
        return Err(ProfileError::NotFound);
    }
    trash::delete(&path).map_err(|err| ProfileError::Trash(err.to_string()))
}

/// Path of a file inside a content folder; `file_name` must be a plain name of the right type.
pub fn content_file_path(
    game_dir: &Path,
    kind: ContentKind,
    world: Option<&str>,
    file_name: &str,
) -> Result<PathBuf, ProfileError> {
    if !kind.accepts(file_name, false) {
        return Err(ProfileError::Invalid("unsupported file type".into()));
    }
    child(&content_dir(game_dir, kind, world)?, file_name)
}

/// Copies a local file (picked by the user) into the content folder.
pub fn add_local_file(
    game_dir: &Path,
    kind: ContentKind,
    world: Option<&str>,
    source: &Path,
) -> Result<String, ProfileError> {
    let file_name = source
        .file_name()
        .map(|n| n.to_string_lossy().into_owned())
        .ok_or_else(|| ProfileError::Invalid("no file name".into()))?;
    if !kind.accepts(&file_name, false) || !source.is_file() {
        return Err(ProfileError::Invalid("unsupported file type".into()));
    }
    let dir = content_dir(game_dir, kind, world)?;
    nyron_core::fs::ensure_dir(&dir)?;
    let target = child(&dir, &file_name)?;
    if target.exists() {
        return Err(ProfileError::Invalid("a file with this name exists".into()));
    }
    std::fs::copy(source, &target).map_err(|err| CoreError::io(&target, err))?;
    Ok(file_name)
}

/// Upper bound of archive entries looked at when telling packs apart.
const MAX_CLASSIFY_ENTRIES: usize = 20_000;

/// What a file dropped onto a profile is: `.jar` is a mod; a `.zip` is judged by its layout
/// (`shaders/` → shader pack, `pack.mcmeta` with `data/` only → data pack, `pack.mcmeta` →
/// resource pack). `None` for everything else.
pub fn classify(source: &Path) -> Option<ContentKind> {
    if !source.is_file() {
        return None;
    }
    let extension = source.extension()?.to_string_lossy().to_lowercase();
    match extension.as_str() {
        "jar" => Some(ContentKind::Mod),
        "zip" => classify_zip(source),
        _ => None,
    }
}

fn classify_zip(source: &Path) -> Option<ContentKind> {
    let file = std::fs::File::open(source).ok()?;
    let archive = zip::ZipArchive::new(file).ok()?;
    let (mut shaders, mut mcmeta, mut data, mut assets) = (false, false, false, false);
    for name in archive.file_names().take(MAX_CLASSIFY_ENTRIES).flatten() {
        let name = name.to_lowercase();
        shaders |= name.starts_with("shaders/");
        mcmeta |= name == "pack.mcmeta";
        data |= name.starts_with("data/");
        assets |= name.starts_with("assets/");
    }
    if shaders {
        Some(ContentKind::ShaderPack)
    } else if mcmeta && data && !assets {
        Some(ContentKind::DataPack)
    } else if mcmeta {
        Some(ContentKind::ResourcePack)
    } else {
        None
    }
}

/// Why a dropped file was not added.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
#[serde(rename_all = "snake_case")]
pub enum ImportSkip {
    /// Neither a mod nor a pack.
    Unknown,
    /// A file with this name is already installed.
    Exists,
    /// A data pack, but the profile has several worlds (or none) to put it in.
    NeedsWorld,
    /// Copying failed.
    Failed,
}

/// Outcome for one dropped file.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
pub struct ImportedFile {
    pub file_name: String,
    pub kind: Option<ContentKind>,
    /// `None` when the file was added.
    pub skipped: Option<ImportSkip>,
}

/// Adds dropped files wherever they belong (see [`classify`]). Data packs go into `world`, or
/// into the only world of the profile if `world` is `None`. Every file gets its own result.
pub fn import_files(
    game_dir: &Path,
    sources: &[PathBuf],
    world: Option<&str>,
) -> Vec<ImportedFile> {
    let worlds = list_world_folders(game_dir).unwrap_or_default();
    let only_world = match worlds.as_slice() {
        [single] => Some(single.as_str()),
        _ => None,
    };
    sources
        .iter()
        .map(|source| {
            let file_name = source
                .file_name()
                .map(|name| name.to_string_lossy().into_owned())
                .unwrap_or_default();
            let kind = classify(source);
            let skipped = match kind {
                None => Some(ImportSkip::Unknown),
                Some(kind) => {
                    let world = if kind == ContentKind::DataPack {
                        world.or(only_world)
                    } else {
                        None
                    };
                    import_one(game_dir, kind, world, source, &file_name).err()
                }
            };
            ImportedFile {
                file_name,
                kind,
                skipped,
            }
        })
        .collect()
}

fn import_one(
    game_dir: &Path,
    kind: ContentKind,
    world: Option<&str>,
    source: &Path,
    file_name: &str,
) -> Result<(), ImportSkip> {
    if kind == ContentKind::DataPack && world.is_none() {
        return Err(ImportSkip::NeedsWorld);
    }
    let dir = content_dir(game_dir, kind, world).map_err(|_| ImportSkip::Failed)?;
    let exists = |name: &str| child(&dir, name).is_ok_and(|path| path.exists());
    if exists(file_name) || exists(&format!("{file_name}{DISABLED_SUFFIX}")) {
        return Err(ImportSkip::Exists);
    }
    add_local_file(game_dir, kind, world, source)
        .map(|_| ())
        .map_err(|err| {
            tracing::warn!("could not add a dropped file: {err}");
            ImportSkip::Failed
        })
}

/// A singleplayer world.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
pub struct World {
    pub folder: String,
    #[serde(with = "time::serde::rfc3339::option")]
    #[cfg_attr(feature = "ts", ts(type = "string | null"))]
    pub last_played: Option<OffsetDateTime>,
    #[cfg_attr(feature = "ts", ts(type = "number"))]
    pub size: u64,
    #[cfg_attr(feature = "ts", ts(type = "string | null"))]
    pub icon: Option<PathBuf>,
    pub datapack_count: u32,
}

fn list_world_folders(game_dir: &Path) -> Result<Vec<String>, ProfileError> {
    Ok(read_dir_or_empty(&game_dir.join("saves"))?
        .into_iter()
        .filter(|e| e.path().join("level.dat").is_file())
        .map(|e| e.file_name().to_string_lossy().into_owned())
        .collect())
}

/// Size of a folder (bounded walk, so a huge world cannot stall the UI forever).
fn dir_size(dir: &Path) -> u64 {
    let mut total = 0;
    let mut stack = vec![dir.to_path_buf()];
    let mut visited = 0_u32;
    while let Some(current) = stack.pop() {
        let Ok(entries) = std::fs::read_dir(&current) else {
            continue;
        };
        for entry in entries.flatten() {
            visited += 1;
            if visited > 200_000 {
                return total;
            }
            match entry.file_type() {
                Ok(t) if t.is_dir() => stack.push(entry.path()),
                Ok(t) if t.is_file() => total += entry.metadata().map_or(0, |m| m.len()),
                _ => {}
            }
        }
    }
    total
}

/// All worlds in `saves\`, most recently played first.
pub fn list_worlds(game_dir: &Path) -> Result<Vec<World>, ProfileError> {
    let mut worlds: Vec<World> = list_world_folders(game_dir)?
        .into_iter()
        .map(|folder| {
            let dir = game_dir.join("saves").join(&folder);
            let last_played = std::fs::metadata(dir.join("level.dat"))
                .ok()
                .as_ref()
                .and_then(modified);
            let icon = Some(dir.join("icon.png")).filter(|p| p.is_file());
            let datapack_count = read_dir_or_empty(&dir.join("datapacks"))
                .map_or(0, |e| u32::try_from(e.len()).unwrap_or(u32::MAX));
            World {
                size: dir_size(&dir),
                folder,
                last_played,
                icon,
                datapack_count,
            }
        })
        .collect();
    worlds.sort_by_key(|w| std::cmp::Reverse(w.last_played));
    Ok(worlds)
}

/// One screenshot file.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
pub struct Screenshot {
    pub file_name: String,
    #[cfg_attr(feature = "ts", ts(type = "string"))]
    pub path: PathBuf,
    #[serde(with = "time::serde::rfc3339::option")]
    #[cfg_attr(feature = "ts", ts(type = "string | null"))]
    pub taken_at: Option<OffsetDateTime>,
    #[cfg_attr(feature = "ts", ts(type = "number"))]
    pub size: u64,
}

/// PNG screenshots, newest first.
pub fn list_screenshots(game_dir: &Path) -> Result<Vec<Screenshot>, ProfileError> {
    let mut shots: Vec<Screenshot> = read_dir_or_empty(&game_dir.join("screenshots"))?
        .into_iter()
        .filter_map(|entry| {
            let file_name = entry.file_name().to_string_lossy().into_owned();
            let meta = entry.metadata().ok()?;
            (meta.is_file() && file_name.to_lowercase().ends_with(".png")).then(|| Screenshot {
                path: entry.path(),
                taken_at: modified(&meta),
                size: meta.len(),
                file_name,
            })
        })
        .collect();
    shots.sort_by_key(|s| std::cmp::Reverse(s.taken_at));
    Ok(shots)
}

/// Full path of an existing screenshot (plain PNG file name inside `screenshots/`).
pub fn screenshot_path(game_dir: &Path, file_name: &str) -> Result<PathBuf, ProfileError> {
    let path = child(&game_dir.join("screenshots"), file_name)?;
    let is_png = Path::new(file_name)
        .extension()
        .is_some_and(|ext| ext.eq_ignore_ascii_case("png"));
    if !is_png || !path.is_file() {
        return Err(ProfileError::NotFound);
    }
    Ok(path)
}

/// Kind of log file.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
#[serde(rename_all = "snake_case")]
pub enum LogKind {
    Log,
    CrashReport,
}

impl LogKind {
    fn folder(self) -> &'static str {
        match self {
            Self::Log => "logs",
            Self::CrashReport => "crash-reports",
        }
    }

    fn extension(self) -> &'static str {
        match self {
            Self::Log => ".log",
            Self::CrashReport => ".txt",
        }
    }
}

/// One readable log file.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
pub struct LogFile {
    pub kind: LogKind,
    pub file_name: String,
    #[serde(with = "time::serde::rfc3339::option")]
    #[cfg_attr(feature = "ts", ts(type = "string | null"))]
    pub modified: Option<OffsetDateTime>,
    #[cfg_attr(feature = "ts", ts(type = "number"))]
    pub size: u64,
}

/// Plain-text logs and crash reports, newest first.
pub fn list_logs(game_dir: &Path) -> Result<Vec<LogFile>, ProfileError> {
    let mut logs = Vec::new();
    for kind in [LogKind::Log, LogKind::CrashReport] {
        for entry in read_dir_or_empty(&game_dir.join(kind.folder()))? {
            let file_name = entry.file_name().to_string_lossy().into_owned();
            let Ok(meta) = entry.metadata() else { continue };
            if meta.is_file() && file_name.to_lowercase().ends_with(kind.extension()) {
                logs.push(LogFile {
                    kind,
                    file_name,
                    modified: modified(&meta),
                    size: meta.len(),
                });
            }
        }
    }
    logs.sort_by_key(|l| std::cmp::Reverse(l.modified));
    Ok(logs)
}

/// Text of a log file; only the last `max_bytes` are returned for big files.
pub fn read_log(
    game_dir: &Path,
    kind: LogKind,
    file_name: &str,
    max_bytes: u64,
) -> Result<String, ProfileError> {
    if !file_name.to_lowercase().ends_with(kind.extension()) {
        return Err(ProfileError::Invalid("not a log file".into()));
    }
    let path = child(&game_dir.join(kind.folder()), file_name)?;
    let mut file = match std::fs::File::open(&path) {
        Ok(file) => file,
        Err(err) if err.kind() == std::io::ErrorKind::NotFound => {
            return Err(ProfileError::NotFound);
        }
        Err(err) => return Err(CoreError::io(&path, err).into()),
    };
    let len = file
        .metadata()
        .map_err(|err| CoreError::io(&path, err))?
        .len();
    if len > max_bytes {
        use std::io::{Seek, SeekFrom};
        file.seek(SeekFrom::Start(len - max_bytes))
            .map_err(|err| CoreError::io(&path, err))?;
    }
    let mut bytes = Vec::new();
    file.read_to_end(&mut bytes)
        .map_err(|err| CoreError::io(&path, err))?;
    Ok(String::from_utf8_lossy(&bytes).into_owned())
}

/// Newest file modification below `dir` after `since` (used for crash detection later).
pub fn newest_after(dir: &Path, since: SystemTime) -> Option<PathBuf> {
    read_dir_or_empty(dir)
        .ok()?
        .into_iter()
        .filter_map(|e| Some((e.metadata().ok()?.modified().ok()?, e.path())))
        .filter(|(time, _)| *time >= since)
        .max_by_key(|(time, _)| *time)
        .map(|(_, path)| path)
}

#[cfg(test)]
mod tests {
    use std::io::Write;

    use pretty_assertions::assert_eq;

    use super::*;

    fn jar(path: &Path, entry: &str, contents: &str) {
        let file = std::fs::File::create(path).unwrap();
        let mut zip = zip::ZipWriter::new(file);
        zip.start_file(entry, zip::write::SimpleFileOptions::default())
            .unwrap();
        zip.write_all(contents.as_bytes()).unwrap();
        zip.finish().unwrap();
    }

    fn zip(path: &Path, entries: &[&str]) {
        let file = std::fs::File::create(path).unwrap();
        let mut zip = zip::ZipWriter::new(file);
        for entry in entries {
            zip.start_file(*entry, zip::write::SimpleFileOptions::default())
                .unwrap();
            zip.write_all(b"{}").unwrap();
        }
        zip.finish().unwrap();
    }

    #[test]
    fn dropped_files_are_told_apart() {
        let dir = tempfile::tempdir().unwrap();
        let at = |name: &str| dir.path().join(name);
        jar(&at("sodium.jar"), "fabric.mod.json", "{}");
        zip(
            &at("shaders.zip"),
            &["shaders/final.fsh", "shaders/lang/en_us.lang"],
        );
        zip(
            &at("textures.zip"),
            &["pack.mcmeta", "assets/minecraft/x.png"],
        );
        zip(
            &at("datapack.zip"),
            &["pack.mcmeta", "data/demo/function/a.mcfunction"],
        );
        zip(&at("random.zip"), &["readme.txt"]);
        std::fs::write(at("notes.txt"), "hi").unwrap();

        assert_eq!(classify(&at("sodium.jar")), Some(ContentKind::Mod));
        assert_eq!(classify(&at("shaders.zip")), Some(ContentKind::ShaderPack));
        assert_eq!(
            classify(&at("textures.zip")),
            Some(ContentKind::ResourcePack)
        );
        assert_eq!(classify(&at("datapack.zip")), Some(ContentKind::DataPack));
        assert_eq!(classify(&at("random.zip")), None);
        assert_eq!(classify(&at("notes.txt")), None);
        assert_eq!(classify(&at("missing.jar")), None);
    }

    #[test]
    fn dropped_files_land_in_their_folders() {
        let source = tempfile::tempdir().unwrap();
        let at = |name: &str| source.path().join(name);
        jar(&at("sodium.jar"), "fabric.mod.json", "{}");
        zip(
            &at("textures.zip"),
            &["pack.mcmeta", "assets/minecraft/x.png"],
        );
        zip(
            &at("datapack.zip"),
            &["pack.mcmeta", "data/demo/function/a.mcfunction"],
        );
        std::fs::write(at("notes.txt"), "hi").unwrap();
        let game = tempfile::tempdir().unwrap();
        let files = [
            at("sodium.jar"),
            at("textures.zip"),
            at("datapack.zip"),
            at("notes.txt"),
        ];

        let skips = |results: &[ImportedFile]| -> Vec<Option<ImportSkip>> {
            results.iter().map(|r| r.skipped).collect()
        };
        let first = import_files(game.path(), &files, None);
        assert_eq!(
            skips(&first),
            vec![
                None,
                None,
                Some(ImportSkip::NeedsWorld),
                Some(ImportSkip::Unknown)
            ]
        );
        assert!(game.path().join("mods/sodium.jar").is_file());
        assert!(game.path().join("resourcepacks/textures.zip").is_file());

        // with exactly one world the data pack goes there; known files are not copied twice
        let world = game.path().join("saves/Survival");
        std::fs::create_dir_all(&world).unwrap();
        std::fs::write(world.join("level.dat"), "").unwrap();
        let second = import_files(game.path(), &files, None);
        assert_eq!(
            skips(&second),
            vec![
                Some(ImportSkip::Exists),
                Some(ImportSkip::Exists),
                None,
                Some(ImportSkip::Unknown)
            ]
        );
        assert!(world.join("datapacks/datapack.zip").is_file());
    }

    #[test]
    fn mods_with_metadata_and_disabled_state() {
        let dir = tempfile::tempdir().unwrap();
        let mods = dir.path().join("mods");
        std::fs::create_dir_all(&mods).unwrap();
        jar(
            &mods.join("sodium.jar"),
            "fabric.mod.json",
            r#"{"id":"sodium","name":"Sodium","version":"0.6.0","description":"Fast
rendering"}"#,
        );
        jar(
            &mods.join("other.jar.disabled"),
            "META-INF/mods.toml",
            "[[mods]]\nmodId=\"other\"\nversion=\"${file.jarVersion}\"\ndisplayName=\"Other Mod\"\n",
        );
        std::fs::write(mods.join("readme.txt"), "x").unwrap();

        let list = list_content(dir.path(), ContentKind::Mod).unwrap();
        assert_eq!(list.len(), 2);
        assert_eq!(list[0].name, "Other Mod");
        assert_eq!(list[0].version, None, "placeholders are hidden");
        assert!(!list[0].enabled);
        assert_eq!(list[1].name, "Sodium");
        assert_eq!(list[1].version.as_deref(), Some("0.6.0"));
        assert_eq!(list[1].description.as_deref(), Some("Fast rendering"));

        let renamed = set_enabled(dir.path(), ContentKind::Mod, None, "sodium.jar", false).unwrap();
        assert_eq!(renamed, "sodium.jar.disabled");
        let renamed = set_enabled(dir.path(), ContentKind::Mod, None, &renamed, true).unwrap();
        assert_eq!(renamed, "sodium.jar");
    }

    #[test]
    fn unsafe_names_are_rejected() {
        let dir = tempfile::tempdir().unwrap();
        for name in ["..\\x.jar", "a/b.jar", "C:\\x.jar", "CON"] {
            assert!(set_enabled(dir.path(), ContentKind::Mod, None, name, false).is_err());
        }
        assert!(read_log(dir.path(), LogKind::Log, "..\\..\\secret.log", 10).is_err());
        assert!(
            content_dir(dir.path(), ContentKind::DataPack, Some("..")).is_err(),
            "world name is checked too"
        );
    }

    #[test]
    fn quilt_metadata() {
        let meta = parse_quilt(
            r#"{"quilt_loader":{"id":"qsl","version":"1.0","metadata":{"name":"QSL"}}}"#,
        )
        .unwrap();
        assert_eq!(meta.name.as_deref(), Some("QSL"));
        assert_eq!(meta.version.as_deref(), Some("1.0"));
    }

    #[test]
    fn worlds_datapacks_screenshots_and_logs() {
        let dir = tempfile::tempdir().unwrap();
        let world = dir.path().join("saves").join("Neue Welt");
        std::fs::create_dir_all(world.join("datapacks").join("pack")).unwrap();
        std::fs::write(world.join("level.dat"), [0_u8; 10]).unwrap();
        std::fs::create_dir_all(dir.path().join("saves").join("not-a-world")).unwrap();
        let shots = dir.path().join("screenshots");
        std::fs::create_dir_all(&shots).unwrap();
        std::fs::write(shots.join("2026-12-15_12.00.00.png"), b"png").unwrap();
        let logs = dir.path().join("logs");
        std::fs::create_dir_all(&logs).unwrap();
        std::fs::write(logs.join("latest.log"), "0123456789").unwrap();

        let worlds = list_worlds(dir.path()).unwrap();
        assert_eq!(worlds.len(), 1);
        assert_eq!(worlds[0].folder, "Neue Welt");
        assert_eq!(worlds[0].datapack_count, 1);
        assert!(worlds[0].size >= 10);

        let packs = list_content(dir.path(), ContentKind::DataPack).unwrap();
        assert_eq!(packs.len(), 1);
        assert_eq!(packs[0].world.as_deref(), Some("Neue Welt"));

        assert_eq!(list_screenshots(dir.path()).unwrap().len(), 1);
        let files = list_logs(dir.path()).unwrap();
        assert_eq!(files.len(), 1);
        assert_eq!(
            read_log(dir.path(), LogKind::Log, "latest.log", 4).unwrap(),
            "6789"
        );
    }

    #[test]
    fn local_files_are_copied_once() {
        let dir = tempfile::tempdir().unwrap();
        let source = dir.path().join("pack.zip");
        std::fs::write(&source, b"zip").unwrap();
        let game = dir.path().join("game");
        let name = add_local_file(&game, ContentKind::ResourcePack, None, &source).unwrap();
        assert_eq!(name, "pack.zip");
        assert!(add_local_file(&game, ContentKind::ResourcePack, None, &source).is_err());
        assert!(add_local_file(&game, ContentKind::Mod, None, &source).is_err());
    }
}

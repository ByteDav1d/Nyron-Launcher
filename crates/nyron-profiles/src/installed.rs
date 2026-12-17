//! Which content came from a provider (`.nyron-content.json` in the game folder): lets the
//! content browser show "installed", skip dependencies that are already there and replace the
//! old file when a project is installed again in a newer version.

use std::path::{Path, PathBuf};

use nyron_core::fs::atomic_write_json;
use serde::{Deserialize, Serialize};

use crate::ProfileError;
use crate::content::{ContentKind, DISABLED_SUFFIX, content_file_path};

/// File name of the index inside the game folder.
pub const INDEX_FILE: &str = ".nyron-content.json";

/// One installed file.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
pub struct InstalledContent {
    /// `modrinth` or `curseforge`.
    pub provider: String,
    pub project_id: String,
    pub version_id: String,
    pub kind: ContentKind,
    pub world: Option<String>,
    pub file_name: String,
}

impl InstalledContent {
    fn path(&self, game_dir: &Path) -> Option<PathBuf> {
        content_file_path(game_dir, self.kind, self.world.as_deref(), &self.file_name).ok()
    }

    /// Whether the file (enabled or disabled) still exists.
    fn exists(&self, game_dir: &Path) -> bool {
        self.path(game_dir).is_some_and(|path| {
            path.exists() || PathBuf::from(format!("{}{DISABLED_SUFFIX}", path.display())).exists()
        })
    }

    fn same_project(&self, other: &Self) -> bool {
        self.provider == other.provider
            && self.project_id == other.project_id
            && self.kind == other.kind
            && self.world == other.world
    }
}

fn index_path(game_dir: &Path) -> PathBuf {
    game_dir.join(INDEX_FILE)
}

fn read_raw(game_dir: &Path) -> Vec<InstalledContent> {
    std::fs::read(index_path(game_dir))
        .ok()
        .and_then(|bytes| serde_json::from_slice(&bytes).ok())
        .unwrap_or_default()
}

/// Installed entries whose file still exists (removed files drop out by themselves).
pub fn read_installed(game_dir: &Path) -> Vec<InstalledContent> {
    read_raw(game_dir)
        .into_iter()
        .filter(|entry| entry.exists(game_dir))
        .collect()
}

/// Adds new entries. An older file of the same project is moved to the recycle bin when its
/// name differs from the new one (update).
pub fn record_installed(game_dir: &Path, entries: &[InstalledContent]) -> Result<(), ProfileError> {
    let mut index = read_installed(game_dir);
    for entry in entries {
        for old in index.iter().filter(|old| old.same_project(entry)) {
            if old.file_name != entry.file_name
                && let Some(path) = old.path(game_dir)
            {
                for candidate in [
                    path.clone(),
                    PathBuf::from(format!("{}{DISABLED_SUFFIX}", path.display())),
                ] {
                    if candidate.exists() {
                        trash::delete(&candidate)
                            .map_err(|err| ProfileError::Trash(err.to_string()))?;
                    }
                }
            }
        }
        index.retain(|old| !old.same_project(entry));
        index.push(entry.clone());
    }
    atomic_write_json(&index_path(game_dir), &index)?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn entry(project: &str, file: &str) -> InstalledContent {
        InstalledContent {
            provider: "modrinth".into(),
            project_id: project.into(),
            version_id: "v".into(),
            kind: ContentKind::Mod,
            world: None,
            file_name: file.into(),
        }
    }

    #[test]
    fn index_tracks_existing_files_only() {
        let dir = tempfile::tempdir().unwrap();
        let mods = dir.path().join("mods");
        std::fs::create_dir_all(&mods).unwrap();
        std::fs::write(mods.join("a-1.jar"), b"x").unwrap();
        std::fs::write(mods.join("b-1.jar.disabled"), b"x").unwrap();
        record_installed(
            dir.path(),
            &[
                entry("a", "a-1.jar"),
                entry("b", "b-1.jar"),
                entry("c", "c.jar"),
            ],
        )
        .unwrap();
        let ids: Vec<String> = read_installed(dir.path())
            .into_iter()
            .map(|e| e.project_id)
            .collect();
        assert_eq!(ids, vec!["a", "b"]);
    }

    #[test]
    fn reinstalling_replaces_the_entry() {
        let dir = tempfile::tempdir().unwrap();
        let mods = dir.path().join("mods");
        std::fs::create_dir_all(&mods).unwrap();
        std::fs::write(mods.join("a-1.jar"), b"x").unwrap();
        record_installed(dir.path(), &[entry("a", "a-1.jar")]).unwrap();
        std::fs::write(mods.join("a-1.jar"), b"y").unwrap();
        record_installed(dir.path(), &[entry("a", "a-1.jar")]).unwrap();
        assert_eq!(read_installed(dir.path()).len(), 1);
    }
}

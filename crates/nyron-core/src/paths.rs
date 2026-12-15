//! Central definition of every on-disk location (`PROJECT_BRIEF` 7.1).
//!
//! No other module may assemble data paths by hand – always go through [`DataDirs`].

use std::path::{Path, PathBuf};

use crate::CoreError;
use crate::fs::ensure_dir;

/// Name of the data folder below `%APPDATA%`.
pub const APP_DIR_NAME: &str = "NyronClient";

/// Environment variable that overrides the data root (development and tests only).
pub const DATA_DIR_ENV: &str = "NYRON_DATA_DIR";

/// All data locations of the launcher, derived from a single root folder.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct DataDirs {
    root: PathBuf,
}

impl DataDirs {
    /// Uses an explicit root folder.
    pub fn from_root(root: impl Into<PathBuf>) -> Self {
        Self { root: root.into() }
    }

    /// Resolves the data root: `NYRON_DATA_DIR` if set to an absolute path, otherwise
    /// `%APPDATA%\NyronClient` (the roaming app data folder reported by the OS).
    pub fn resolve() -> Result<Self, CoreError> {
        if let Some(value) = std::env::var_os(DATA_DIR_ENV) {
            let candidate = PathBuf::from(value);
            if candidate.is_absolute() {
                return Ok(Self::from_root(candidate));
            }
            tracing::warn!(
                "ignoring {DATA_DIR_ENV} because it is not an absolute path: {}",
                candidate.display()
            );
        }
        let base = directories::BaseDirs::new().ok_or(CoreError::NoDataDir)?;
        Ok(Self::from_root(base.config_dir().join(APP_DIR_NAME)))
    }

    /// The data root itself.
    pub fn root(&self) -> &Path {
        &self.root
    }

    /// `settings.json`
    pub fn settings_file(&self) -> PathBuf {
        self.root.join("settings.json")
    }

    /// `accounts.json` (non-secret account data only).
    pub fn accounts_file(&self) -> PathBuf {
        self.root.join("accounts.json")
    }

    /// `secrets\` (DPAPI-encrypted blobs).
    pub fn secrets_dir(&self) -> PathBuf {
        self.root.join("secrets")
    }

    /// `profiles\`
    pub fn profiles_dir(&self) -> PathBuf {
        self.root.join("profiles")
    }

    /// `profiles\groups.json` (user-defined profile groups).
    pub fn profile_groups_file(&self) -> PathBuf {
        self.profiles_dir().join("groups.json")
    }

    /// `profiles\<id>\` – holds `profile.json`, the optional `icon.png` and the game folder.
    pub fn profile_dir(&self, id: uuid::Uuid) -> PathBuf {
        self.profiles_dir().join(id.as_hyphenated().to_string())
    }

    /// `profiles\<id>\minecraft\` (the `--gameDir` of a profile with its own folder).
    pub fn profile_game_dir(&self, id: uuid::Uuid) -> PathBuf {
        self.profile_dir(id).join("minecraft")
    }

    /// `profiles\shared\<group-id>\minecraft\` (game folder shared inside a group).
    pub fn shared_game_dir(&self, group_id: uuid::Uuid) -> PathBuf {
        self.profiles_dir()
            .join("shared")
            .join(group_id.as_hyphenated().to_string())
            .join("minecraft")
    }

    /// `meta\` (shared game files of all profiles).
    pub fn meta_dir(&self) -> PathBuf {
        self.root.join("meta")
    }

    /// `skins\`
    pub fn skins_dir(&self) -> PathBuf {
        self.root.join("skins")
    }

    /// `servers.json`
    pub fn servers_file(&self) -> PathBuf {
        self.root.join("servers.json")
    }

    /// `notifications.json`
    pub fn notifications_file(&self) -> PathBuf {
        self.root.join("notifications.json")
    }

    /// `cache\` (may be deleted at any time).
    pub fn cache_dir(&self) -> PathBuf {
        self.root.join("cache")
    }

    /// `cache\version_manifest_v2.json` (Mojang version list with `ETag`).
    pub fn version_manifest_cache_file(&self) -> PathBuf {
        self.cache_dir().join("version_manifest_v2.json")
    }

    /// `logs\` (launcher logs, rotated daily).
    pub fn logs_dir(&self) -> PathBuf {
        self.root.join("logs")
    }

    /// `backgrounds\` (the user's own background image).
    pub fn backgrounds_dir(&self) -> PathBuf {
        self.root.join("backgrounds")
    }

    /// `tmp\` (cleaned on every start).
    pub fn tmp_dir(&self) -> PathBuf {
        self.root.join("tmp")
    }

    /// Creates the folders the launcher needs right from the first start.
    pub fn ensure_base_dirs(&self) -> Result<(), CoreError> {
        for dir in [
            self.root.clone(),
            self.logs_dir(),
            self.cache_dir(),
            self.tmp_dir(),
        ] {
            ensure_dir(&dir)?;
        }
        Ok(())
    }

    /// Removes everything inside `tmp\`. Entries that cannot be removed (e.g. locked by a
    /// virus scanner) are skipped and logged. Returns the number of removed entries.
    pub fn clean_tmp(&self) -> Result<usize, CoreError> {
        let tmp = self.tmp_dir();
        let entries = match std::fs::read_dir(&tmp) {
            Ok(entries) => entries,
            Err(err) if err.kind() == std::io::ErrorKind::NotFound => return Ok(0),
            Err(err) => return Err(CoreError::io(&tmp, err)),
        };
        let mut removed = 0;
        for entry in entries.flatten() {
            let path = entry.path();
            let result = if path.is_dir() {
                std::fs::remove_dir_all(&path)
            } else {
                std::fs::remove_file(&path)
            };
            match result {
                Ok(()) => removed += 1,
                Err(err) => tracing::warn!("could not remove {}: {err}", path.display()),
            }
        }
        Ok(removed)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn layout_is_derived_from_root() {
        let dirs = DataDirs::from_root("C:/Users/Jörg Müller/AppData/Roaming/NyronClient");
        assert!(dirs.settings_file().ends_with("settings.json"));
        assert!(dirs.logs_dir().starts_with(dirs.root()));
        assert!(dirs.tmp_dir().ends_with("tmp"));
    }

    #[test]
    fn ensure_and_clean_tmp() {
        let temp = tempfile::tempdir().unwrap();
        let dirs = DataDirs::from_root(temp.path().join("Jörg Müller").join(APP_DIR_NAME));
        dirs.ensure_base_dirs().unwrap();
        assert!(dirs.logs_dir().is_dir());
        std::fs::write(dirs.tmp_dir().join("a.tmp"), b"x").unwrap();
        std::fs::create_dir(dirs.tmp_dir().join("sub")).unwrap();
        assert_eq!(dirs.clean_tmp().unwrap(), 2);
        assert_eq!(std::fs::read_dir(dirs.tmp_dir()).unwrap().count(), 0);
    }
}

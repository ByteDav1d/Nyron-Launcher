//! Settings persistence: loading (with migration and corrupt-file recovery) and saving.

mod background;
mod migrate;
mod model;

use std::path::{Path, PathBuf};
use std::sync::{PoisonError, RwLock};

pub use background::{
    MAX_BACKGROUND_BYTES, background_path, import_background, remove_backgrounds_except,
};
pub use migrate::migrate;
pub use model::{
    AnimationMode, Appearance, BACKGROUND_BLUR_RANGE, BACKGROUND_EXTENSIONS,
    BACKGROUND_OPACITY_RANGE, BackgroundEffect, CONCURRENT_DOWNLOADS_RANGE, CORNER_RADIUS_RANGE,
    CloseBehavior, CustomBackground, DEFAULT_ACCENT_COLOR, DEFAULT_CORNER_RADIUS, EffectQuality,
    Language, SETTINGS_SCHEMA_VERSION, Settings, is_background_file_name,
};

use crate::CoreError;
use crate::fs::{atomic_write_json, backup_corrupt};

/// Parses a raw `settings.json`, applying migrations.
pub fn parse_settings(path: &Path, bytes: &[u8]) -> Result<Settings, CoreError> {
    let raw: serde_json::Value =
        serde_json::from_slice(bytes).map_err(|err| CoreError::json(path, err))?;
    let migrated = migrate(raw)?;
    serde_json::from_value(migrated).map_err(|err| CoreError::json(path, err))
}

/// Result of [`SettingsStore::load`].
#[derive(Debug)]
pub struct LoadedSettings {
    pub store: SettingsStore,
    /// Set when the file was damaged: where the original was backed up to.
    pub recovered_from: Option<PathBuf>,
}

/// Thread-safe owner of the current settings and their file.
#[derive(Debug)]
pub struct SettingsStore {
    path: PathBuf,
    current: RwLock<Settings>,
}

impl SettingsStore {
    /// Loads settings from `path`.
    ///
    /// - Missing file: defaults (nothing is written until the user changes something).
    /// - Damaged or unknown-version file: backed up as `*.corrupt-<timestamp>`, defaults loaded.
    pub fn load(path: impl Into<PathBuf>) -> Result<LoadedSettings, CoreError> {
        let path = path.into();
        let (settings, recovered_from) = match std::fs::read(&path) {
            Ok(bytes) => match parse_settings(&path, &bytes) {
                Ok(settings) => (settings, None),
                Err(err) => {
                    tracing::warn!("settings file is unusable, restoring defaults: {err}");
                    let backup = backup_corrupt(&path)?;
                    (Settings::default(), Some(backup))
                }
            },
            Err(err) if err.kind() == std::io::ErrorKind::NotFound => (Settings::default(), None),
            Err(err) => return Err(CoreError::io(&path, err)),
        };
        Ok(LoadedSettings {
            store: Self {
                path,
                current: RwLock::new(settings),
            },
            recovered_from,
        })
    }

    /// Path of the backing file.
    pub fn path(&self) -> &Path {
        &self.path
    }

    /// Returns a copy of the current settings.
    pub fn get(&self) -> Settings {
        self.current
            .read()
            .unwrap_or_else(PoisonError::into_inner)
            .clone()
    }

    /// Validates, persists (atomically) and activates `settings`.
    pub fn update(&self, settings: Settings) -> Result<Settings, CoreError> {
        settings.validate()?;
        let mut guard = self.current.write().unwrap_or_else(PoisonError::into_inner);
        atomic_write_json(&self.path, &settings)?;
        *guard = settings.clone();
        Ok(settings)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use pretty_assertions::assert_eq;

    fn temp_file() -> (tempfile::TempDir, PathBuf) {
        let dir = tempfile::tempdir().unwrap();
        let path = dir.path().join("Jörg Müller").join("settings.json");
        (dir, path)
    }

    #[test]
    fn missing_file_yields_defaults_without_writing() {
        let (_dir, path) = temp_file();
        let loaded = SettingsStore::load(&path).unwrap();
        assert_eq!(loaded.store.get(), Settings::default());
        assert!(loaded.recovered_from.is_none());
        assert!(!path.exists());
    }

    #[test]
    fn update_persists_and_reloads() {
        let (_dir, path) = temp_file();
        let store = SettingsStore::load(&path).unwrap().store;
        let changed = Settings {
            language: Language::En,
            animations: AnimationMode::Reduced,
            ..Settings::default()
        };
        store.update(changed.clone()).unwrap();
        let reloaded = SettingsStore::load(&path).unwrap().store;
        assert_eq!(reloaded.get(), changed);
    }

    #[test]
    fn invalid_update_is_rejected_and_not_written() {
        let (_dir, path) = temp_file();
        let store = SettingsStore::load(&path).unwrap().store;
        let invalid = Settings {
            concurrent_downloads: 0,
            ..Settings::default()
        };
        assert!(store.update(invalid).is_err());
        assert!(!path.exists());
        assert_eq!(store.get(), Settings::default());
    }

    #[test]
    fn corrupt_file_is_backed_up_and_defaults_loaded() {
        let (_dir, path) = temp_file();
        std::fs::create_dir_all(path.parent().unwrap()).unwrap();
        std::fs::write(&path, b"{ not json").unwrap();
        let loaded = SettingsStore::load(&path).unwrap();
        assert_eq!(loaded.store.get(), Settings::default());
        let backup = loaded.recovered_from.unwrap();
        assert_eq!(std::fs::read(backup).unwrap(), b"{ not json");
        assert!(!path.exists());
    }

    #[test]
    fn missing_fields_take_defaults_and_unknown_fields_are_ignored() {
        let (_dir, path) = temp_file();
        let parsed = parse_settings(
            &path,
            br#"{ "schema_version": 1, "language": "de", "future_field": 42 }"#,
        )
        .unwrap();
        assert_eq!(parsed.language, Language::De);
        assert_eq!(parsed.concurrent_downloads, 16);
    }

    #[test]
    fn unversioned_file_is_migrated() {
        let (_dir, path) = temp_file();
        let parsed = parse_settings(&path, br#"{ "animations": "off" }"#).unwrap();
        assert_eq!(parsed.schema_version, SETTINGS_SCHEMA_VERSION);
        assert_eq!(parsed.animations, AnimationMode::Off);
    }
}

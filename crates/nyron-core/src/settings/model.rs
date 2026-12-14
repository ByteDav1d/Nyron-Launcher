//! The persisted settings model (`settings.json`).

use serde::{Deserialize, Serialize};

use crate::CoreError;

/// Current schema version of `settings.json`. Bump it together with a new migration step.
pub const SETTINGS_SCHEMA_VERSION: u32 = 1;

/// Allowed range for parallel downloads (`PROJECT_BRIEF` 9.10).
pub const CONCURRENT_DOWNLOADS_RANGE: std::ops::RangeInclusive<u8> = 1..=64;

/// UI language. `System` follows the Windows display language.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, Serialize, Deserialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
#[serde(rename_all = "snake_case")]
pub enum Language {
    #[default]
    System,
    De,
    En,
}

/// What the window close button does.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, Serialize, Deserialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
#[serde(rename_all = "snake_case")]
pub enum CloseBehavior {
    /// Quit the launcher (default).
    #[default]
    Exit,
    /// Hide the window to the notification area (not implemented before Phase 2).
    MinimizeToTray,
}

/// How much motion the UI uses.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, Serialize, Deserialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
#[serde(rename_all = "snake_case")]
pub enum AnimationMode {
    /// All animations (still respects the OS "reduce motion" preference).
    #[default]
    Full,
    /// Only short UI transitions; background grid and skin animation stand still.
    Reduced,
    /// No animations at all.
    Off,
}

/// All user settings. Unknown fields are ignored and missing fields take their default, so
/// adding a field does not require a schema bump; renaming or changing semantics does.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
#[serde(default)]
pub struct Settings {
    pub schema_version: u32,
    pub language: Language,
    pub close_behavior: CloseBehavior,
    pub animations: AnimationMode,
    pub pause_animations_while_playing: bool,
    pub concurrent_downloads: u8,
}

impl Default for Settings {
    fn default() -> Self {
        Self {
            schema_version: SETTINGS_SCHEMA_VERSION,
            language: Language::System,
            close_behavior: CloseBehavior::Exit,
            animations: AnimationMode::Full,
            pause_animations_while_playing: true,
            concurrent_downloads: 16,
        }
    }
}

impl Settings {
    /// Checks every invariant. Used before persisting values coming from the UI.
    pub fn validate(&self) -> Result<(), CoreError> {
        if self.schema_version != SETTINGS_SCHEMA_VERSION {
            return Err(CoreError::InvalidSettings(format!(
                "schema_version must be {SETTINGS_SCHEMA_VERSION}, got {}",
                self.schema_version
            )));
        }
        if !CONCURRENT_DOWNLOADS_RANGE.contains(&self.concurrent_downloads) {
            return Err(CoreError::InvalidSettings(format!(
                "concurrent_downloads must be within {}..={}, got {}",
                CONCURRENT_DOWNLOADS_RANGE.start(),
                CONCURRENT_DOWNLOADS_RANGE.end(),
                self.concurrent_downloads
            )));
        }
        Ok(())
    }
}

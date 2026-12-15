//! The persisted settings model (`settings.json`).

use serde::{Deserialize, Serialize};

use crate::CoreError;

/// Current schema version of `settings.json`. Bump it together with a new migration step.
pub const SETTINGS_SCHEMA_VERSION: u32 = 1;

/// Allowed range for parallel downloads (`PROJECT_BRIEF` 9.10).
pub const CONCURRENT_DOWNLOADS_RANGE: std::ops::RangeInclusive<u8> = 1..=64;

/// Default accent colour: Nyron purple (`PROJECT_BRIEF` 3.4).
pub const DEFAULT_ACCENT_COLOR: &str = "#C45FF0";

/// Default corner radius in px: square pixel look (`PROJECT_BRIEF` 8.4).
pub const DEFAULT_CORNER_RADIUS: u8 = 0;

/// Allowed corner radius in px (design kit: radius slider 0–32).
pub const CORNER_RADIUS_RANGE: std::ops::RangeInclusive<u8> = 0..=32;

/// Allowed opacity of a custom background image in percent.
pub const BACKGROUND_OPACITY_RANGE: std::ops::RangeInclusive<u8> = 10..=100;

/// Allowed blur of a custom background image in px.
pub const BACKGROUND_BLUR_RANGE: std::ops::RangeInclusive<u8> = 0..=24;

/// Image types accepted as custom background (lower-case file extensions).
pub const BACKGROUND_EXTENSIONS: [&str; 4] = ["png", "jpg", "jpeg", "webp"];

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

/// Animated layer behind the pages (design kit 6).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, Serialize, Deserialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
#[serde(rename_all = "snake_case")]
pub enum BackgroundEffect {
    /// Retro perspective grid on the play page, a faint accent tint elsewhere.
    #[default]
    Grid,
    /// Rising pixel particles across the whole window.
    Particles,
    /// Flat accent-tinted base colour without gradient.
    Plain,
    /// No effect layer: only the frame surface.
    Off,
}

/// How much work the background effect may do (particle count, opacity, speed, frame rate).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, Serialize, Deserialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
#[serde(rename_all = "snake_case")]
pub enum EffectQuality {
    Low,
    #[default]
    Medium,
    High,
}

/// The user's own background image and how it is shown (design kit 6).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
#[serde(default)]
pub struct CustomBackground {
    /// File name inside the `backgrounds` folder; `None` = no own background.
    pub file: Option<String>,
    /// Opacity in percent.
    pub opacity: u8,
    /// Blur in px.
    pub blur: u8,
    /// Show it only on the play page.
    pub play_only: bool,
    /// Hide the effect layer while it is visible.
    pub hides_effect: bool,
}

impl Default for CustomBackground {
    fn default() -> Self {
        Self {
            file: None,
            opacity: 60,
            blur: 0,
            play_only: false,
            hides_effect: false,
        }
    }
}

/// Look of the UI. Every surface, border and glow is derived from `accent_color`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
#[serde(default)]
pub struct Appearance {
    /// Accent colour as `#RRGGBB`.
    pub accent_color: String,
    /// Corner radius of controls and panels in px.
    pub corner_radius: u8,
    /// Frosted-glass blur behind panels. Off renders opaque panels (faster on weak GPUs).
    pub glass_blur: bool,
    /// Text labels under the sidebar icons.
    pub show_nav_labels: bool,
    /// Animated layer behind the pages.
    pub background_effect: BackgroundEffect,
    /// Quality level of the background effect.
    pub effect_quality: EffectQuality,
    /// The user's own background image.
    pub custom_background: CustomBackground,
}

impl Default for Appearance {
    fn default() -> Self {
        Self {
            accent_color: DEFAULT_ACCENT_COLOR.to_owned(),
            corner_radius: DEFAULT_CORNER_RADIUS,
            glass_blur: true,
            show_nav_labels: true,
            background_effect: BackgroundEffect::Grid,
            effect_quality: EffectQuality::Medium,
            custom_background: CustomBackground::default(),
        }
    }
}

/// `true` for names the launcher itself gives custom backgrounds: `custom-<digits>.<ext>`.
/// Anything else (paths, `..`) is rejected, so the setting can never point outside the folder.
pub fn is_background_file_name(name: &str) -> bool {
    let Some((stem, extension)) = name.rsplit_once('.') else {
        return false;
    };
    let Some(stamp) = stem.strip_prefix("custom-") else {
        return false;
    };
    !stamp.is_empty()
        && stamp.bytes().all(|byte| byte.is_ascii_digit())
        && BACKGROUND_EXTENSIONS.contains(&extension)
}

/// `true` for `#RRGGBB` with exactly six hex digits.
fn is_hex_color(value: &str) -> bool {
    value.len() == 7
        && value.starts_with('#')
        && value.bytes().skip(1).all(|byte| byte.is_ascii_hexdigit())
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
    pub appearance: Appearance,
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
            appearance: Appearance::default(),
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
        if !is_hex_color(&self.appearance.accent_color) {
            return Err(CoreError::InvalidSettings(format!(
                "appearance.accent_color must be #RRGGBB, got {:?}",
                self.appearance.accent_color
            )));
        }
        if !CORNER_RADIUS_RANGE.contains(&self.appearance.corner_radius) {
            return Err(CoreError::InvalidSettings(format!(
                "appearance.corner_radius must be within {}..={}, got {}",
                CORNER_RADIUS_RANGE.start(),
                CORNER_RADIUS_RANGE.end(),
                self.appearance.corner_radius
            )));
        }
        let background = &self.appearance.custom_background;
        if let Some(name) = &background.file
            && !is_background_file_name(name)
        {
            return Err(CoreError::InvalidSettings(format!(
                "appearance.custom_background.file must be a launcher file name, got {name:?}"
            )));
        }
        if !BACKGROUND_OPACITY_RANGE.contains(&background.opacity) {
            return Err(CoreError::InvalidSettings(format!(
                "background.opacity must be within {}..={}, got {}",
                BACKGROUND_OPACITY_RANGE.start(),
                BACKGROUND_OPACITY_RANGE.end(),
                background.opacity
            )));
        }
        if !BACKGROUND_BLUR_RANGE.contains(&background.blur) {
            return Err(CoreError::InvalidSettings(format!(
                "background.blur must be within {}..={}, got {}",
                BACKGROUND_BLUR_RANGE.start(),
                BACKGROUND_BLUR_RANGE.end(),
                background.blur
            )));
        }
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn default_settings_are_valid() {
        assert!(Settings::default().validate().is_ok());
        assert_eq!(Settings::default().appearance.accent_color, "#C45FF0");
        assert_eq!(Settings::default().appearance.corner_radius, 0);
    }

    #[test]
    fn accent_color_must_be_six_digit_hex() {
        for bad in ["C45FF0", "#C45FF", "#C45FF0A", "#GGGGGG", "", "#c45ff "] {
            let mut settings = Settings::default();
            settings.appearance.accent_color = bad.to_owned();
            assert!(settings.validate().is_err(), "{bad:?} must be rejected");
        }
        let mut settings = Settings::default();
        settings.appearance.accent_color = "#a1b2c3".to_owned();
        assert!(settings.validate().is_ok());
    }

    #[test]
    fn corner_radius_is_bounded() {
        let mut settings = Settings::default();
        settings.appearance.corner_radius = 33;
        assert!(settings.validate().is_err());
        settings.appearance.corner_radius = 0;
        assert!(settings.validate().is_ok());
    }

    #[test]
    fn appearance_missing_from_file_takes_defaults() {
        let parsed: Settings = serde_json::from_str(
            r#"{ "schema_version": 1, "appearance": { "corner_radius": 8 } }"#,
        )
        .unwrap();
        assert_eq!(parsed.appearance.corner_radius, 8);
        assert_eq!(parsed.appearance.accent_color, DEFAULT_ACCENT_COLOR);
        assert!(parsed.appearance.glass_blur);
        assert!(parsed.appearance.show_nav_labels);
    }

    #[test]
    fn background_defaults_are_grid_medium_without_image() {
        let appearance = Appearance::default();
        assert_eq!(appearance.background_effect, BackgroundEffect::Grid);
        assert_eq!(appearance.effect_quality, EffectQuality::Medium);
        assert_eq!(appearance.custom_background.file, None);
    }

    #[test]
    fn custom_background_name_cannot_escape_the_folder() {
        for bad in [
            "../settings.json",
            "C:\\Windows\\x.png",
            "custom-.png",
            "custom-12.gif",
            "custom-1a.png",
            "other-12.png",
            "custom-12",
        ] {
            assert!(!is_background_file_name(bad), "{bad:?} must be rejected");
            let mut settings = Settings::default();
            settings.appearance.custom_background.file = Some(bad.to_owned());
            assert!(settings.validate().is_err(), "{bad:?} must fail validation");
        }
        assert!(is_background_file_name("custom-1734270000.webp"));
    }

    #[test]
    fn background_opacity_and_blur_are_bounded() {
        let mut settings = Settings::default();
        settings.appearance.custom_background.opacity = 5;
        assert!(settings.validate().is_err());
        settings.appearance.custom_background.opacity = 100;
        settings.appearance.custom_background.blur = 25;
        assert!(settings.validate().is_err());
        settings.appearance.custom_background.blur = 24;
        assert!(settings.validate().is_ok());
    }

    #[test]
    fn background_effect_uses_snake_case_on_disk() {
        let mut settings = Settings::default();
        settings.appearance.background_effect = BackgroundEffect::Particles;
        settings.appearance.effect_quality = EffectQuality::High;
        let json = serde_json::to_string(&settings).unwrap();
        assert!(json.contains(r#""background_effect":"particles""#));
        assert!(json.contains(r#""effect_quality":"high""#));
    }
}

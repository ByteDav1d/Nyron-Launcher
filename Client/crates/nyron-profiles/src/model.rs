//! The persisted profile (`profiles/<id>/profile.json`).
//!
//! Every field added later needs a `#[serde(default)]` so older files keep loading; breaking
//! changes bump [`PROFILE_SCHEMA_VERSION`] and get a migration in [`crate::store`].

use std::path::PathBuf;

use serde::{Deserialize, Serialize};
use time::OffsetDateTime;
use uuid::Uuid;

/// Current version of the `profile.json` format.
pub const PROFILE_SCHEMA_VERSION: u32 = 1;

/// Longest accepted profile or group name (characters).
pub const MAX_NAME_LEN: usize = 64;

/// Accepted range for the memory setting in MiB.
pub const MEMORY_RANGE_MB: std::ops::RangeInclusive<u32> = 512..=65_536;

/// Longest accepted custom JVM argument string.
pub const MAX_JVM_ARGS_LEN: usize = 4_096;

/// The mod loader of a profile.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
#[serde(rename_all = "snake_case")]
pub enum LoaderKind {
    Vanilla,
    Fabric,
    Quilt,
    #[serde(rename = "neoforge")]
    NeoForge,
    Forge,
}

impl LoaderKind {
    /// Stable lowercase name, used in folder names and APIs.
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Vanilla => "vanilla",
            Self::Fabric => "fabric",
            Self::Quilt => "quilt",
            Self::NeoForge => "neoforge",
            Self::Forge => "forge",
        }
    }
}

/// Loader plus its version (`None` for vanilla).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
pub struct Loader {
    pub kind: LoaderKind,
    pub version: Option<String>,
}

impl Loader {
    pub fn vanilla() -> Self {
        Self {
            kind: LoaderKind::Vanilla,
            version: None,
        }
    }
}

/// Which Java runtime starts the game.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
#[serde(tag = "mode", rename_all = "snake_case")]
pub enum JavaSetting {
    /// Mojang's runtime that the version asks for (recommended).
    #[default]
    Auto,
    /// A `javaw.exe` chosen by the user.
    Custom {
        #[cfg_attr(feature = "ts", ts(type = "string"))]
        path: PathBuf,
    },
}

/// Game window size.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
pub struct Resolution {
    pub width: u32,
    pub height: u32,
    pub fullscreen: bool,
}

/// One profile.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
pub struct Profile {
    pub schema_version: u32,
    #[cfg_attr(feature = "ts", ts(type = "string"))]
    pub id: Uuid,
    pub name: String,
    /// Opaque Minecraft version id from the manifest (never parsed as a number).
    pub minecraft_version: String,
    pub loader: Loader,
    #[cfg_attr(feature = "ts", ts(type = "string | null"))]
    #[serde(default)]
    pub group_id: Option<Uuid>,
    /// Share the game folder with the other profiles of the same group.
    #[serde(default)]
    pub shared_game_dir: bool,
    /// `true` when the user picked an own image (`icon.png` next to `profile.json`).
    #[serde(default)]
    pub custom_icon: bool,
    /// Block texture shown as icon (see `apps/launcher/src/assets/blocks`); `None` picks one from
    /// the id. Ignored while `custom_icon` is set.
    #[serde(default)]
    pub icon_block: Option<String>,
    /// Maximum heap in MiB; `None` uses the recommendation.
    #[serde(default)]
    pub memory_mb: Option<u32>,
    #[serde(default)]
    pub java: JavaSetting,
    /// Extra JVM arguments as typed by the user.
    #[serde(default)]
    pub jvm_args: String,
    #[serde(default)]
    pub resolution: Option<Resolution>,
    #[serde(with = "time::serde::rfc3339")]
    #[cfg_attr(feature = "ts", ts(type = "string"))]
    pub created_at: OffsetDateTime,
    #[serde(default, with = "time::serde::rfc3339::option")]
    #[cfg_attr(feature = "ts", ts(type = "string | null"))]
    pub last_played_at: Option<OffsetDateTime>,
    /// Total play time in seconds.
    #[serde(default)]
    #[cfg_attr(feature = "ts", ts(type = "number"))]
    pub play_time_secs: u64,
}

/// Input for creating a profile.
#[derive(Debug, Clone, PartialEq, Eq, Deserialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
pub struct NewProfile {
    pub name: String,
    pub minecraft_version: String,
    pub loader: Loader,
    #[cfg_attr(feature = "ts", ts(type = "string | null"))]
    pub group_id: Option<Uuid>,
    pub shared_game_dir: bool,
    pub memory_mb: Option<u32>,
}

/// Partial update; `None` keeps the current value.
///
/// `Option<Option<T>>` is deliberate: it is the only way to tell "keep" from "clear" in JSON.
#[allow(clippy::option_option)]
#[derive(Debug, Clone, Default, PartialEq, Eq, Deserialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
#[cfg_attr(feature = "ts", ts(optional_fields))]
pub struct ProfilePatch {
    pub name: Option<String>,
    pub minecraft_version: Option<String>,
    pub loader: Option<Loader>,
    /// `Some(None)` removes the group.
    #[cfg_attr(feature = "ts", ts(optional, type = "string | null"))]
    #[serde(default, deserialize_with = "double_option")]
    pub group_id: Option<Option<Uuid>>,
    pub shared_game_dir: Option<bool>,
    /// `Some(None)` returns to the block picked from the id.
    #[serde(default, deserialize_with = "double_option")]
    pub icon_block: Option<Option<String>>,
    /// `Some(None)` returns to the recommendation.
    #[serde(default, deserialize_with = "double_option")]
    pub memory_mb: Option<Option<u32>>,
    pub java: Option<JavaSetting>,
    pub jvm_args: Option<String>,
    /// `Some(None)` returns to the default window size.
    #[serde(default, deserialize_with = "double_option")]
    pub resolution: Option<Option<Resolution>>,
}

/// Distinguishes "field missing" (`None`) from "field is null" (`Some(None)`).
#[allow(clippy::option_option)]
fn double_option<'de, T, D>(deserializer: D) -> Result<Option<Option<T>>, D::Error>
where
    T: Deserialize<'de>,
    D: serde::Deserializer<'de>,
{
    Option::<T>::deserialize(deserializer).map(Some)
}

/// Longest block name accepted for `icon_block`.
const MAX_BLOCK_NAME_LEN: usize = 32;

/// Block names are plain ids (`[a-z_]`); the launcher only shows blocks it knows.
pub fn valid_block_name(name: &str) -> bool {
    !name.is_empty()
        && name.len() <= MAX_BLOCK_NAME_LEN
        && name.bytes().all(|b| b.is_ascii_lowercase() || b == b'_')
}

/// Trims a name and checks length and characters.
pub fn clean_name(raw: &str) -> Result<String, String> {
    let name = raw.trim();
    if name.is_empty() {
        return Err("name is empty".into());
    }
    if name.chars().count() > MAX_NAME_LEN {
        return Err(format!("name is longer than {MAX_NAME_LEN} characters"));
    }
    if name.chars().any(char::is_control) {
        return Err("name contains control characters".into());
    }
    Ok(name.to_owned())
}

/// Checks fields that are shared by create and update.
pub(crate) fn validate_fields(
    minecraft_version: &str,
    loader: &Loader,
    memory_mb: Option<u32>,
    jvm_args: &str,
    resolution: Option<Resolution>,
) -> Result<(), String> {
    let version = minecraft_version.trim();
    if version.is_empty() || version.len() > 64 || version.chars().any(char::is_control) {
        return Err("invalid Minecraft version".into());
    }
    match (loader.kind, &loader.version) {
        (LoaderKind::Vanilla, Some(_)) => return Err("vanilla has no loader version".into()),
        (LoaderKind::Vanilla, None) => {}
        (_, None) => return Err("loader version missing".into()),
        (_, Some(v)) if v.trim().is_empty() || v.len() > 64 => {
            return Err("invalid loader version".into());
        }
        (_, Some(_)) => {}
    }
    if let Some(memory) = memory_mb
        && !MEMORY_RANGE_MB.contains(&memory)
    {
        return Err("memory out of range".into());
    }
    if jvm_args.len() > MAX_JVM_ARGS_LEN || jvm_args.contains(['\r', '\n', '\0']) {
        return Err("invalid JVM arguments".into());
    }
    if let Some(res) = resolution
        && !(320..=16_384).contains(&res.width)
    {
        return Err("invalid window width".into());
    }
    if let Some(res) = resolution
        && !(240..=16_384).contains(&res.height)
    {
        return Err("invalid window height".into());
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn names_are_trimmed_and_checked() {
        assert_eq!(clean_name("  Fabric 26.4 ").as_deref(), Ok("Fabric 26.4"));
        assert!(clean_name("   ").is_err());
        assert!(clean_name("a\u{7}b").is_err());
        assert!(clean_name(&"x".repeat(MAX_NAME_LEN + 1)).is_err());
        assert!(clean_name(&"ä".repeat(MAX_NAME_LEN)).is_ok());
    }

    #[test]
    fn loader_version_rules() {
        let ok = |loader: &Loader| validate_fields("26.4", loader, None, "", None);
        assert!(ok(&Loader::vanilla()).is_ok());
        assert!(
            ok(&Loader {
                kind: LoaderKind::Fabric,
                version: None
            })
            .is_err()
        );
        assert!(
            ok(&Loader {
                kind: LoaderKind::Vanilla,
                version: Some("1".into())
            })
            .is_err()
        );
        assert!(
            ok(&Loader {
                kind: LoaderKind::Quilt,
                version: Some("0.29.0".into())
            })
            .is_ok()
        );
    }

    #[test]
    fn memory_and_args_are_bounded() {
        let v = Loader::vanilla();
        assert!(validate_fields("26.4", &v, Some(256), "", None).is_err());
        assert!(validate_fields("26.4", &v, Some(4096), "-XX:+UseG1GC", None).is_ok());
        assert!(validate_fields("26.4", &v, None, "a\nb", None).is_err());
        assert!(validate_fields(" ", &v, None, "", None).is_err());
    }

    #[test]
    fn patch_distinguishes_missing_and_null() {
        let patch: ProfilePatch = serde_json::from_str(r#"{"group_id":null}"#).unwrap();
        assert_eq!(patch.group_id, Some(None));
        assert_eq!(patch.memory_mb, None);
        let patch: ProfilePatch = serde_json::from_str("{}").unwrap();
        assert_eq!(patch.group_id, None);
    }

    #[test]
    fn neoforge_serialises_lowercase() {
        assert_eq!(
            serde_json::to_string(&LoaderKind::NeoForge).unwrap(),
            r#""neoforge""#
        );
    }
}

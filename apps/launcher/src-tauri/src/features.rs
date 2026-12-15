//! Feature flags (`PROJECT_BRIEF` 3.1) – the single source of truth.
//!
//! The list is exported into the generated TypeScript bindings (`FEATURES`), so frontend and
//! backend always agree. A disabled feature is shown disabled with "not available yet (Phase X)"
//! in development builds and hidden completely in release builds.

/// A feature that may not be implemented yet.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Feature {
    /// Stable key used in TypeScript (`FeatureKey`).
    pub key: &'static str,
    /// Whether the feature is implemented and usable.
    pub enabled: bool,
    /// Roadmap phase that delivers it.
    pub phase: u8,
}

const fn feature(key: &'static str, enabled: bool, phase: u8) -> Feature {
    Feature {
        key,
        enabled,
        phase,
    }
}

/// All flags. Flip `enabled` when the phase that delivers a feature is accepted.
pub const FEATURES: &[Feature] = &[
    feature("accounts", true, 1),
    feature("browser_sign_in", false, 1),
    feature("profiles", true, 2),
    feature("launch", false, 2),
    feature("instances", false, 2),
    feature("launch_behavior", false, 2),
    feature("game_defaults", false, 2),
    feature("downloads_settings", false, 2),
    feature("profile_import", false, 4),
    feature("content", false, 4),
    feature("skins", false, 5),
    feature("capes", false, 5),
    feature("servers", false, 6),
    feature("screenshots", false, 6),
    feature("notifications", false, 6),
    feature("curseforge", false, 8),
    feature("cache_management", false, 9),
    feature("diagnostics_export", false, 9),
    feature("tray", true, 0),
];

/// Looks up a flag; unknown keys count as disabled.
pub fn is_enabled(key: &str) -> bool {
    FEATURES
        .iter()
        .any(|feature| feature.key == key && feature.enabled)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn keys_are_unique_snake_case() {
        let mut seen = std::collections::HashSet::new();
        for feature in FEATURES {
            assert!(seen.insert(feature.key), "duplicate key {}", feature.key);
            assert!(
                feature
                    .key
                    .chars()
                    .all(|c| c.is_ascii_lowercase() || c == '_'),
                "{} is not snake_case",
                feature.key
            );
        }
        assert!(is_enabled("tray"));
        assert!(is_enabled("profiles"));
        assert!(is_enabled("accounts"));
        assert!(!is_enabled("browser_sign_in"));
        assert!(!is_enabled("does_not_exist"));
    }
}

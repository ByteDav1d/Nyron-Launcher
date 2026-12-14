//! `nyron-content` – mods, modpacks, resource packs, shaders and data packs from content
//! providers.
//!
//! Phase 0 ships read-only browsing of Modrinth ([`modrinth`]); installation follows in Phase 4.

pub mod modrinth;

/// Errors of this crate.
#[derive(Debug, thiserror::Error)]
pub enum ContentError {
    /// Network access failed.
    #[error(transparent)]
    Core(#[from] nyron_core::CoreError),

    /// The provider answered with an unexpected HTTP status.
    #[error("unexpected HTTP status {0}")]
    Status(u16),

    /// The response body is not the expected JSON.
    #[error("invalid response: {0}")]
    Parse(#[from] serde_json::Error),
}

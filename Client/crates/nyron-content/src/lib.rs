//! `nyron-content` – mods, modpacks, resource packs, shaders and data packs from content
//! providers.
//!
//! - [`modrinth`]: Modrinth API v2 (search, versions).
//! - [`curseforge`]: `CurseForge` API v1 (search, files) with the build-time API key.
//! - [`resolve`]: picks the file matching a profile and its required dependencies.

pub mod curseforge;
pub mod modrinth;
pub mod resolve;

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

    /// A project or file id that cannot be part of a URL.
    #[error("invalid id")]
    InvalidId,
}

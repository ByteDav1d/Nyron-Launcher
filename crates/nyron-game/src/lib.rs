//! `nyron-game` – Minecraft game metadata.
//!
//! Phase 0 ships the version manifest ([`manifest`]) so the launcher can show real Minecraft
//! versions; installation and launching join in Phase 2.

pub mod manifest;

/// Errors of this crate.
#[derive(Debug, thiserror::Error)]
pub enum GameError {
    /// Network or file access failed.
    #[error(transparent)]
    Core(#[from] nyron_core::CoreError),

    /// The server answered with an unexpected HTTP status.
    #[error("unexpected HTTP status {0}")]
    Status(u16),

    /// The response body is not the expected JSON.
    #[error("invalid response: {0}")]
    Parse(#[from] serde_json::Error),
}

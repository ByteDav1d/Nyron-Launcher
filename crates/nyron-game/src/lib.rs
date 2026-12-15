//! `nyron-game` – Minecraft itself: version manifest, install pipeline, command line and
//! running instances.
//!
//! - [`manifest`]: Mojang's version list with `ETag` cache and offline fallback.
//! - [`version`]: version JSON model, rule evaluation, `inheritsFrom` merging, Maven paths.
//! - [`install`]: install/repair pipeline (version JSON, client, libraries, natives, assets,
//!   log config, Java runtime, install marker).
//! - [`launch`]: JVM/game arguments, placeholders, argfile, token masking.
//! - [`process`]: running instances, log4j parsing, log events, play time.

pub mod install;
pub mod launch;
pub mod manifest;
pub mod process;
pub mod version;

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

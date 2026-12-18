//! `nyron-loaders` – mod loader metadata (and later installation).
//!
//! The mapping "Minecraft version → loader versions" is always taken from the loader's own
//! metadata, never guessed. Sources (verified 15.12.2026, see `docs/integrations/`):
//! - Fabric: `meta.fabricmc.net/v2/versions/loader/<mc>` (empty list = unsupported)
//! - Quilt: `meta.quiltmc.org/v3/versions/loader/<mc>` (404 = unsupported)
//! - NeoForge: `maven.neoforged.net/api/maven/versions/releases/net/neoforged/neoforge`
//! - Forge: `files.minecraftforge.net/net/minecraftforge/forge/maven-metadata.json` +
//!   `promotions_slim.json`

pub mod forge;
pub mod meta;
pub mod version_order;

use serde::Serialize;

/// Errors of this crate.
#[derive(Debug, thiserror::Error)]
pub enum LoaderError {
    #[error(transparent)]
    Core(#[from] nyron_core::CoreError),

    #[error("unexpected HTTP status {0}")]
    Status(u16),

    #[error("invalid response: {0}")]
    Parse(String),

    /// The installer jar is unusable.
    #[error("loader installer: {0}")]
    Installer(String),

    /// A Forge/`NeoForge` processor step failed.
    #[error("processor {jar} failed: {message}")]
    Processor { jar: String, message: String },

    #[error("cancelled")]
    Cancelled,

    /// Installing this loader is not implemented yet.
    #[error("{0:?} profiles cannot be installed yet")]
    Unsupported(meta::LoaderFamily),
}

/// One installable loader version.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
pub struct LoaderVersion {
    /// Exact version as the loader's metadata names it (e.g. `0.20.1`, `26.4-67.0.5`).
    pub id: String,
    /// Short form for display (e.g. `67.0.5` for Forge).
    pub display: String,
    /// `false` for betas/alphas.
    pub stable: bool,
    /// The loader's own recommendation for this Minecraft version.
    pub recommended: bool,
}

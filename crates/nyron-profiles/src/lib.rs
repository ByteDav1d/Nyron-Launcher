//! `nyron-profiles` – everything about profiles that does not need the network.
//!
//! - [`model`]: the persisted profile (`profile.json`) and its parts.
//! - [`store`]: create, list, update, duplicate and delete profiles on disk.
//! - [`groups`]: user-defined profile groups (`profiles/groups.json`).
//! - [`content`]: what lives in a profile's game folder (mods, packs, worlds, screenshots, logs).

pub mod content;
pub mod groups;
pub mod installed;
pub mod model;
pub mod store;

pub use model::{JavaSetting, Loader, LoaderKind, Profile, Resolution};
pub use store::ProfileStore;

/// Errors of this crate.
#[derive(Debug, thiserror::Error)]
pub enum ProfileError {
    /// File access failed.
    #[error(transparent)]
    Core(#[from] nyron_core::CoreError),

    /// No profile (or group) with this id exists.
    #[error("not found")]
    NotFound,

    /// The input is not acceptable (empty name, memory out of range, …).
    #[error("invalid input: {0}")]
    Invalid(String),

    /// A path from outside (file name) was rejected.
    #[error(transparent)]
    UnsafePath(#[from] nyron_core::fs::UnsafePathError),

    /// Moving files to the recycle bin failed.
    #[error("could not move to the recycle bin: {0}")]
    Trash(String),
}

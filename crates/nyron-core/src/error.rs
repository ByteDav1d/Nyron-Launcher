//! Error type of `nyron-core`.

use std::path::PathBuf;

use crate::fs::UnsafePathError;

/// Every error `nyron-core` can produce.
#[derive(Debug, thiserror::Error)]
pub enum CoreError {
    /// A file system operation failed.
    #[error("I/O error at {path}: {source}")]
    Io {
        path: PathBuf,
        #[source]
        source: std::io::Error,
    },

    /// A path coming from an untrusted source was rejected.
    #[error(transparent)]
    UnsafePath(#[from] UnsafePathError),

    /// The operating system did not report a usable per-user data directory.
    #[error("could not determine the per-user data directory")]
    NoDataDir,

    /// A JSON document could not be read or written.
    #[error("JSON error in {path}: {source}")]
    Json {
        path: PathBuf,
        #[source]
        source: serde_json::Error,
    },

    /// A persisted document has a schema version this build does not know.
    #[error("unsupported schema version {found} (newest known: {newest})")]
    UnsupportedSchema { found: u32, newest: u32 },

    /// Settings failed validation.
    #[error("invalid settings: {0}")]
    InvalidSettings(String),

    /// The HTTP client could not be created or a request failed.
    #[error("HTTP error: {0}")]
    Http(#[from] reqwest::Error),

    /// Logging could not be initialised.
    #[error("logging setup failed: {0}")]
    Logging(String),
}

impl CoreError {
    /// Convenience constructor for [`CoreError::Io`].
    pub fn io(path: impl Into<PathBuf>, source: std::io::Error) -> Self {
        Self::Io {
            path: path.into(),
            source,
        }
    }

    /// Convenience constructor for [`CoreError::Json`].
    pub fn json(path: impl Into<PathBuf>, source: serde_json::Error) -> Self {
        Self::Json {
            path: path.into(),
            source,
        }
    }
}

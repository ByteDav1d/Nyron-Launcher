//! Modrinth API v2 (see `docs/integrations/modrinth.md`).
//!
//! The caller must build the HTTP client with a User-Agent that contains a contact
//! (`PROJECT_BRIEF` 10.6.1); responses should be cached by the caller (rate limit 300/min).

mod client;
mod model;

pub use client::{API_BASE, ModrinthClient};
pub use model::{
    Category, Dependency, FileHashes, MAX_LIMIT, ProjectType, SearchHit, SearchIndex, SearchQuery,
    SearchResponse, Version, VersionFile,
};

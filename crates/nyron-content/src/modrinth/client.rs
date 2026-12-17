//! HTTP access to the Modrinth API.

use nyron_core::CoreError;
use nyron_core::http::RetryPolicy;
use serde::de::DeserializeOwned;

use super::model::{Category, SearchQuery, SearchResponse, Version};
use crate::ContentError;

/// Production API base URL.
pub const API_BASE: &str = "https://api.modrinth.com/v2";

/// Thin client over the shared `reqwest::Client` (whose User-Agent identifies the launcher).
#[derive(Debug, Clone)]
pub struct ModrinthClient {
    http: reqwest::Client,
    base: String,
    retry: RetryPolicy,
}

impl ModrinthClient {
    pub fn new(http: reqwest::Client) -> Self {
        Self::with_base(http, API_BASE)
    }

    /// Client against another base URL (staging, tests).
    pub fn with_base(http: reqwest::Client, base: impl Into<String>) -> Self {
        Self {
            http,
            base: base.into().trim_end_matches('/').to_owned(),
            retry: RetryPolicy::default(),
        }
    }

    /// `GET /search`
    pub async fn search(&self, query: &SearchQuery) -> Result<SearchResponse, ContentError> {
        let url = format!("{}/search", self.base);
        let params = query.params();
        self.get_json(|| self.http.get(&url).query(&params)).await
    }

    /// `GET /tag/category`
    pub async fn categories(&self) -> Result<Vec<Category>, ContentError> {
        let url = format!("{}/tag/category", self.base);
        self.get_json(|| self.http.get(&url)).await
    }

    /// `GET /project/{id}/version` filtered by loaders and game versions (empty = no filter),
    /// newest first.
    pub async fn project_versions(
        &self,
        project: &str,
        loaders: &[&str],
        game_versions: &[&str],
    ) -> Result<Vec<Version>, ContentError> {
        let url = format!("{}/project/{}/version", self.base, path_segment(project)?);
        let mut params = Vec::new();
        if !loaders.is_empty() {
            params.push(("loaders", serde_json::to_string(loaders)?));
        }
        if !game_versions.is_empty() {
            params.push(("game_versions", serde_json::to_string(game_versions)?));
        }
        self.get_json(|| self.http.get(&url).query(&params)).await
    }

    /// `GET /version/{id}`
    pub async fn version(&self, id: &str) -> Result<Version, ContentError> {
        let url = format!("{}/version/{}", self.base, path_segment(id)?);
        self.get_json(|| self.http.get(&url)).await
    }

    async fn get_json<T: DeserializeOwned>(
        &self,
        make_request: impl Fn() -> reqwest::RequestBuilder,
    ) -> Result<T, ContentError> {
        let response = self.retry.send(make_request).await?;
        let status = response.status();
        if !status.is_success() {
            return Err(ContentError::Status(status.as_u16()));
        }
        let body = response.bytes().await.map_err(CoreError::from)?;
        Ok(serde_json::from_slice(&body)?)
    }
}

/// Project and version ids or slugs are `[A-Za-z0-9_-.]`; anything else never reaches a URL.
fn path_segment(value: &str) -> Result<&str, ContentError> {
    let ok = !value.is_empty()
        && value.len() <= 64
        && value
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || matches!(c, '-' | '_' | '.'))
        && value != "."
        && value != "..";
    if ok {
        Ok(value)
    } else {
        Err(ContentError::InvalidId)
    }
}

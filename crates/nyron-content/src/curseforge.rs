//! `CurseForge` API v1 for Minecraft (see `docs/integrations/curseforge.md`).
//!
//! - The API key is sent only in the `x-api-key` header, never in a URL (`PROJECT_BRIEF` 10.6.2),
//!   and never appears in `Debug` output or logs.
//! - Files whose author forbids third-party downloads come without `downloadUrl`; they are never
//!   fetched another way (`PROJECT_BRIEF` 3.7) – the UI links to the project page instead.

use nyron_core::CoreError;
use nyron_core::http::RetryPolicy;
use serde::Deserialize;
use serde::de::DeserializeOwned;

use crate::ContentError;

/// Production API base URL.
pub const API_BASE: &str = "https://api.curseforge.com/v1";
/// Game id of Minecraft.
pub const MINECRAFT: u32 = 432;
/// Largest page size the search accepts.
pub const MAX_PAGE_SIZE: u32 = 50;
/// `index + pageSize` must stay at or below this.
pub const MAX_RESULT_WINDOW: u32 = 10_000;

/// Project classes (`classId`) of Minecraft.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum Class {
    Mod,
    Modpack,
    ResourcePack,
    Shader,
    DataPack,
}

impl Class {
    pub const fn id(self) -> u32 {
        match self {
            Self::Mod => 6,
            Self::Modpack => 4471,
            Self::ResourcePack => 12,
            Self::Shader => 6552,
            Self::DataPack => 6945,
        }
    }
}

/// `modLoaderType` values.
pub fn loader_type(loader: &str) -> Option<u32> {
    match loader {
        "forge" => Some(1),
        "fabric" => Some(4),
        "quilt" => Some(5),
        "neoforge" => Some(6),
        _ => None,
    }
}

/// Sort fields (`sortField`).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum SortField {
    Popularity,
    LastUpdated,
    TotalDownloads,
    Rating,
    ReleasedDate,
}

impl SortField {
    const fn id(self) -> u32 {
        match self {
            Self::Popularity => 2,
            Self::LastUpdated => 3,
            Self::TotalDownloads => 6,
            Self::ReleasedDate => 11,
            Self::Rating => 12,
        }
    }
}

/// A search request.
#[derive(Debug, Clone, PartialEq, Eq, Hash)]
pub struct SearchQuery {
    pub query: String,
    pub class: Class,
    pub sort: SortField,
    pub index: u32,
    pub page_size: u32,
    pub game_version: Option<String>,
    pub loader: Option<String>,
}

impl SearchQuery {
    pub fn params(&self) -> Vec<(&'static str, String)> {
        let page_size = self.page_size.clamp(1, MAX_PAGE_SIZE);
        let index = self.index.min(MAX_RESULT_WINDOW - page_size);
        let mut params = vec![
            ("gameId", MINECRAFT.to_string()),
            ("classId", self.class.id().to_string()),
            ("sortField", self.sort.id().to_string()),
            ("sortOrder", "desc".to_owned()),
            ("index", index.to_string()),
            ("pageSize", page_size.to_string()),
        ];
        let query = self.query.trim();
        if !query.is_empty() {
            params.push(("searchFilter", query.to_owned()));
        }
        if let Some(version) = self
            .game_version
            .as_deref()
            .filter(|v| !v.trim().is_empty())
        {
            params.push(("gameVersion", version.trim().to_owned()));
        }
        if let Some(loader) = self.loader.as_deref().and_then(loader_type) {
            params.push(("modLoaderType", loader.to_string()));
        }
        params
    }
}

#[derive(Debug, Clone, Deserialize)]
struct Envelope<T> {
    data: T,
    #[serde(default)]
    pagination: Option<Pagination>,
}

/// Paging info of a search page.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Pagination {
    pub index: u32,
    pub page_size: u32,
    pub result_count: u32,
    pub total_count: u64,
}

/// One page of search results.
#[derive(Debug, Clone, PartialEq)]
pub struct SearchPage {
    pub mods: Vec<Mod>,
    pub pagination: Pagination,
}

/// A project.
#[derive(Debug, Clone, PartialEq, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Mod {
    pub id: u64,
    pub name: String,
    pub slug: String,
    #[serde(default)]
    pub summary: String,
    #[serde(default)]
    pub download_count: f64,
    #[serde(default)]
    pub authors: Vec<Author>,
    #[serde(default)]
    pub logo: Option<Logo>,
    #[serde(default)]
    pub categories: Vec<CategoryRef>,
    #[serde(default)]
    pub links: Links,
    #[serde(default)]
    pub date_modified: String,
    #[serde(default)]
    pub class_id: Option<u32>,
    /// `false` when the author forbids downloads through other apps.
    #[serde(default)]
    pub allow_mod_distribution: Option<bool>,
    #[serde(default)]
    pub latest_files_indexes: Vec<FileIndex>,
}

#[derive(Debug, Clone, PartialEq, Eq, Deserialize)]
pub struct Author {
    pub name: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Logo {
    #[serde(default)]
    pub thumbnail_url: Option<String>,
}

#[derive(Debug, Clone, PartialEq, Eq, Deserialize)]
pub struct CategoryRef {
    pub name: String,
    #[serde(default)]
    pub slug: String,
}

#[derive(Debug, Clone, Default, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Links {
    #[serde(default)]
    pub website_url: Option<String>,
}

#[derive(Debug, Clone, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FileIndex {
    pub game_version: String,
}

/// A file of a project.
#[derive(Debug, Clone, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct File {
    pub id: u64,
    pub mod_id: u64,
    #[serde(default)]
    pub display_name: String,
    pub file_name: String,
    /// 1 release, 2 beta, 3 alpha.
    #[serde(default)]
    pub release_type: u8,
    #[serde(default)]
    pub file_date: String,
    #[serde(default)]
    pub file_length: Option<u64>,
    /// Missing when the author forbids third-party downloads.
    #[serde(default)]
    pub download_url: Option<String>,
    #[serde(default)]
    pub hashes: Vec<FileHash>,
    #[serde(default)]
    pub game_versions: Vec<String>,
    #[serde(default)]
    pub dependencies: Vec<FileDependency>,
    #[serde(default = "available")]
    pub is_available: bool,
}

fn available() -> bool {
    true
}

impl File {
    /// SHA-1 (`algo` 1) in lower case, if listed.
    pub fn sha1(&self) -> Option<String> {
        self.hashes
            .iter()
            .find(|hash| hash.algo == 1)
            .map(|hash| hash.value.to_ascii_lowercase())
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Deserialize)]
pub struct FileHash {
    pub value: String,
    pub algo: u8,
}

#[derive(Debug, Clone, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FileDependency {
    pub mod_id: u64,
    /// 3 = required dependency.
    pub relation_type: u8,
}

impl FileDependency {
    pub fn is_required(&self) -> bool {
        self.relation_type == 3
    }
}

/// Client with the build-time API key.
#[derive(Clone)]
pub struct CurseForgeClient {
    http: reqwest::Client,
    base: String,
    key: String,
    retry: RetryPolicy,
}

impl std::fmt::Debug for CurseForgeClient {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.debug_struct("CurseForgeClient")
            .field("base", &self.base)
            .finish_non_exhaustive()
    }
}

impl CurseForgeClient {
    /// `None` without a key.
    pub fn new(http: reqwest::Client, key: &str) -> Option<Self> {
        Self::with_base(http, API_BASE, key)
    }

    pub fn with_base(http: reqwest::Client, base: impl Into<String>, key: &str) -> Option<Self> {
        let key = key.trim();
        (!key.is_empty()).then(|| Self {
            http,
            base: base.into().trim_end_matches('/').to_owned(),
            key: key.to_owned(),
            retry: RetryPolicy::default(),
        })
    }

    /// `GET /mods/search`
    pub async fn search(&self, query: &SearchQuery) -> Result<SearchPage, ContentError> {
        let url = format!("{}/mods/search", self.base);
        let params = query.params();
        let envelope: Envelope<Vec<Mod>> = self.get_json(&url, &params).await?;
        Ok(SearchPage {
            mods: envelope.data,
            pagination: envelope.pagination.unwrap_or_default(),
        })
    }

    /// `GET /mods/{id}`
    pub async fn project(&self, id: u64) -> Result<Mod, ContentError> {
        let url = format!("{}/mods/{id}", self.base);
        let envelope: Envelope<Mod> = self.get_json(&url, &[]).await?;
        Ok(envelope.data)
    }

    /// `GET /mods/{id}/files` for a game version and loader, newest first.
    pub async fn files(
        &self,
        id: u64,
        game_version: Option<&str>,
        loader: Option<&str>,
    ) -> Result<Vec<File>, ContentError> {
        let url = format!("{}/mods/{id}/files", self.base);
        let mut params = vec![("pageSize", MAX_PAGE_SIZE.to_string())];
        if let Some(version) = game_version {
            params.push(("gameVersion", version.to_owned()));
        }
        if let Some(loader) = loader.and_then(loader_type) {
            params.push(("modLoaderType", loader.to_string()));
        }
        let envelope: Envelope<Vec<File>> = self.get_json(&url, &params).await?;
        Ok(envelope.data)
    }

    async fn get_json<T: DeserializeOwned>(
        &self,
        url: &str,
        params: &[(&'static str, String)],
    ) -> Result<T, ContentError> {
        let response = self
            .retry
            .send(|| {
                self.http
                    .get(url)
                    .header("x-api-key", &self.key)
                    .header(reqwest::header::ACCEPT, "application/json")
                    .query(params)
            })
            .await?;
        let status = response.status();
        if !status.is_success() {
            return Err(ContentError::Status(status.as_u16()));
        }
        let body = response.bytes().await.map_err(CoreError::from)?;
        Ok(serde_json::from_slice(&body)?)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn builds_search_params() {
        let query = SearchQuery {
            query: " sodium ".into(),
            class: Class::Mod,
            sort: SortField::TotalDownloads,
            index: 9_990,
            page_size: 100,
            game_version: Some("1.21.1".into()),
            loader: Some("fabric".into()),
        };
        let params = query.params();
        let get = |key: &str| {
            params
                .iter()
                .find(|(k, _)| *k == key)
                .map(|(_, v)| v.as_str())
        };
        assert_eq!(get("gameId"), Some("432"));
        assert_eq!(get("classId"), Some("6"));
        assert_eq!(get("sortField"), Some("6"));
        assert_eq!(get("pageSize"), Some("50"));
        assert_eq!(get("index"), Some("9950"));
        assert_eq!(get("searchFilter"), Some("sodium"));
        assert_eq!(get("gameVersion"), Some("1.21.1"));
        assert_eq!(get("modLoaderType"), Some("4"));
    }

    #[test]
    fn parses_files_and_flags_blocked_downloads() {
        let body = r#"{"data":[{"id":5,"modId":7,"displayName":"X","fileName":"x-1.0.jar",
            "releaseType":1,"fileDate":"2026-01-01T00:00:00Z","fileLength":10,"downloadUrl":null,
            "hashes":[{"value":"ABC","algo":1},{"value":"d","algo":2}],"gameVersions":["1.21.1","Fabric"],
            "dependencies":[{"modId":9,"relationType":3},{"modId":10,"relationType":2}]}]}"#;
        let envelope: Envelope<Vec<File>> = serde_json::from_str(body).unwrap();
        let file = &envelope.data[0];
        assert_eq!(file.download_url, None);
        assert_eq!(file.sha1().as_deref(), Some("abc"));
        let required: Vec<u64> = file
            .dependencies
            .iter()
            .filter(|d| d.is_required())
            .map(|d| d.mod_id)
            .collect();
        assert_eq!(required, vec![9]);
        assert!(file.is_available);
    }

    #[test]
    fn debug_never_shows_the_key() {
        let client = CurseForgeClient::new(reqwest::Client::new(), "secret-key-123").unwrap();
        assert!(!format!("{client:?}").contains("secret"));
        assert!(CurseForgeClient::new(reqwest::Client::new(), "  ").is_none());
    }
}

//! Content search on Modrinth and `CurseForge` (installing: `content_install.rs`).
//!
//! Modrinth needs a User-Agent with contact (`PROJECT_BRIEF` 3.7), `CurseForge` an API key:
//! without `NYRON_CONTACT` / `NYRON_CURSEFORGE_API_KEY` the commands fail with
//! [`ErrorCode::NotConfigured`]. Results are cached (see `state.rs`).

use std::sync::Arc;

use nyron_content::curseforge::{self, Class, CurseForgeClient, SortField};
use nyron_content::modrinth::{
    Category, ModrinthClient, ProjectType, SearchHit, SearchIndex, SearchQuery, SearchResponse,
};
use serde::{Deserialize, Serialize};
use tauri::State;
use ts_rs::TS;

use crate::error::{AppError, ErrorCode};
use crate::state::{AppState, SEARCH_TTL};
use std::time::Instant;

/// Kind of content.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, TS)]
#[serde(rename_all = "snake_case")]
pub enum ContentType {
    Mod,
    Modpack,
    Resourcepack,
    Shader,
    Datapack,
}

impl From<ContentType> for ProjectType {
    fn from(value: ContentType) -> Self {
        match value {
            ContentType::Mod => Self::Mod,
            ContentType::Modpack => Self::Modpack,
            ContentType::Resourcepack => Self::Resourcepack,
            ContentType::Shader => Self::Shader,
            ContentType::Datapack => Self::Datapack,
        }
    }
}

impl From<ContentType> for Class {
    fn from(value: ContentType) -> Self {
        match value {
            ContentType::Mod => Self::Mod,
            ContentType::Modpack => Self::Modpack,
            ContentType::Resourcepack => Self::ResourcePack,
            ContentType::Shader => Self::Shader,
            ContentType::Datapack => Self::DataPack,
        }
    }
}

/// Where content comes from.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, TS)]
#[serde(rename_all = "snake_case")]
pub enum ContentProvider {
    Modrinth,
    Curseforge,
}

impl ContentProvider {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Modrinth => "modrinth",
            Self::Curseforge => "curseforge",
        }
    }
}

/// Sort order of the content search.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Deserialize, TS)]
#[serde(rename_all = "snake_case")]
pub enum ContentSort {
    Relevance,
    Downloads,
    Follows,
    Newest,
    Updated,
}

impl From<ContentSort> for SortField {
    fn from(value: ContentSort) -> Self {
        match value {
            ContentSort::Relevance | ContentSort::Follows => Self::Popularity,
            ContentSort::Downloads => Self::TotalDownloads,
            ContentSort::Newest => Self::ReleasedDate,
            ContentSort::Updated => Self::LastUpdated,
        }
    }
}

impl From<ContentSort> for SearchIndex {
    fn from(value: ContentSort) -> Self {
        match value {
            ContentSort::Relevance => Self::Relevance,
            ContentSort::Downloads => Self::Downloads,
            ContentSort::Follows => Self::Follows,
            ContentSort::Newest => Self::Newest,
            ContentSort::Updated => Self::Updated,
        }
    }
}

/// A search request from the UI.
#[derive(Debug, Clone, Deserialize, TS)]
pub struct ContentSearchRequest {
    pub provider: ContentProvider,
    pub query: String,
    pub content_type: ContentType,
    pub sort: ContentSort,
    pub offset: u32,
    pub limit: u32,
    pub game_version: Option<String>,
    pub loader: Option<String>,
    pub categories: Vec<String>,
}

/// Longest accepted free-text query.
const MAX_QUERY_LEN: usize = 200;
/// Largest accepted offset (Modrinth stops paging long before this).
const MAX_OFFSET: u32 = 10_000;

impl ContentSearchRequest {
    fn into_curseforge(self) -> Result<curseforge::SearchQuery, AppError> {
        let content_type = self.content_type;
        let sort = self.sort;
        let query = self.into_query()?;
        Ok(curseforge::SearchQuery {
            query: query.query,
            class: content_type.into(),
            sort: sort.into(),
            index: query.offset,
            page_size: query.limit,
            game_version: query.game_version,
            loader: query.loader,
        })
    }

    fn into_query(self) -> Result<SearchQuery, AppError> {
        if self.query.chars().count() > MAX_QUERY_LEN || self.offset > MAX_OFFSET {
            return Err(AppError::new(
                ErrorCode::InvalidInput,
                "search query or offset too large",
            ));
        }
        let tag_ok = |value: &str| {
            value.len() <= 64
                && value
                    .chars()
                    .all(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '-' | '_' | ' '))
        };
        let tags = self
            .game_version
            .iter()
            .chain(self.loader.iter())
            .chain(self.categories.iter());
        if self.categories.len() > 16 || !tags.into_iter().all(|t| tag_ok(t)) {
            return Err(AppError::new(
                ErrorCode::InvalidInput,
                "invalid search filter",
            ));
        }
        Ok(SearchQuery {
            query: self.query,
            project_type: self.content_type.into(),
            index: self.sort.into(),
            offset: self.offset,
            limit: self.limit,
            game_version: self.game_version,
            loader: self.loader,
            categories: self.categories,
        })
    }
}

/// A project in the results.
#[derive(Debug, Clone, Serialize, TS)]
pub struct ContentHit {
    pub provider: ContentProvider,
    pub id: String,
    pub slug: String,
    pub content_type: String,
    pub title: String,
    pub author: String,
    pub description: String,
    pub categories: Vec<String>,
    /// Newest supported Minecraft version, if any.
    pub newest_game_version: Option<String>,
    pub downloads: u64,
    pub follows: u64,
    pub icon_url: Option<String>,
    /// RFC 3339 timestamp of the last update.
    pub updated: String,
    pub client_side: Option<String>,
    pub server_side: Option<String>,
    /// Project page on modrinth.com or curseforge.com.
    pub page_url: String,
    /// `false` when the author allows downloads only on the website (`CurseForge`).
    pub downloadable: bool,
}

impl From<&SearchHit> for ContentHit {
    fn from(hit: &SearchHit) -> Self {
        Self {
            provider: ContentProvider::Modrinth,
            id: hit.project_id.clone(),
            slug: hit.slug.clone(),
            content_type: hit.project_type.clone(),
            title: hit.title.clone(),
            author: hit.author.clone(),
            description: hit.description.clone(),
            categories: hit.display_categories.clone(),
            newest_game_version: hit.versions.last().cloned(),
            downloads: hit.downloads,
            follows: hit.follows,
            icon_url: hit
                .icon_url
                .clone()
                .filter(|url| url.starts_with("https://")),
            updated: hit.date_modified.clone(),
            client_side: hit.client_side.clone(),
            server_side: hit.server_side.clone(),
            page_url: page_url(&hit.project_type, &hit.slug),
            downloadable: true,
        }
    }
}

fn curseforge_hit(project: &curseforge::Mod, content_type: ContentType) -> ContentHit {
    let slug: String = project
        .slug
        .chars()
        .filter(|c| c.is_ascii_alphanumeric() || matches!(c, '-' | '_'))
        .collect();
    let section = match content_type {
        ContentType::Mod => "mc-mods",
        ContentType::Modpack => "modpacks",
        ContentType::Resourcepack => "texture-packs",
        ContentType::Shader => "shaders",
        ContentType::Datapack => "data-packs",
    };
    let page_url = project
        .links
        .website_url
        .clone()
        .filter(|url| url.starts_with("https://www.curseforge.com/"))
        .unwrap_or_else(|| format!("https://www.curseforge.com/minecraft/{section}/{slug}"));
    #[expect(
        clippy::cast_possible_truncation,
        clippy::cast_sign_loss,
        reason = "download counts are whole, non-negative numbers far below u64::MAX"
    )]
    let downloads = project.download_count.max(0.0) as u64;
    ContentHit {
        provider: ContentProvider::Curseforge,
        id: project.id.to_string(),
        slug,
        content_type: format!("{content_type:?}").to_lowercase(),
        title: project.name.clone(),
        author: project
            .authors
            .first()
            .map(|a| a.name.clone())
            .unwrap_or_default(),
        description: project.summary.clone(),
        categories: project
            .categories
            .iter()
            .map(|c| c.name.to_lowercase())
            .collect(),
        newest_game_version: project
            .latest_files_indexes
            .first()
            .map(|index| index.game_version.clone()),
        downloads,
        follows: 0,
        icon_url: project
            .logo
            .as_ref()
            .and_then(|logo| logo.thumbnail_url.clone())
            .filter(|url| url.starts_with("https://")),
        updated: project.date_modified.clone(),
        client_side: None,
        server_side: None,
        page_url,
        downloadable: project.allow_mod_distribution != Some(false),
    }
}

fn page_url(project_type: &str, slug: &str) -> String {
    let kind = match project_type {
        "modpack" | "resourcepack" | "shader" | "datapack" | "plugin" => project_type,
        _ => "mod",
    };
    let slug: String = slug
        .chars()
        .filter(|c| c.is_ascii_alphanumeric() || matches!(c, '-' | '_' | '.'))
        .collect();
    format!("https://modrinth.com/{kind}/{slug}")
}

/// One page of results.
#[derive(Debug, Clone, Serialize, TS)]
pub struct ContentSearchResult {
    pub hits: Vec<ContentHit>,
    pub offset: u32,
    pub limit: u32,
    pub total_hits: u32,
}

impl From<&SearchResponse> for ContentSearchResult {
    fn from(page: &SearchResponse) -> Self {
        Self {
            hits: page.hits.iter().map(ContentHit::from).collect(),
            offset: page.offset,
            limit: page.limit,
            total_hits: page.total_hits,
        }
    }
}

/// A category tag.
#[derive(Debug, Clone, Serialize, TS)]
pub struct ContentCategory {
    pub name: String,
    pub content_type: String,
    pub header: String,
}

pub fn curseforge_client(state: &AppState) -> Result<&CurseForgeClient, AppError> {
    state.curseforge.as_ref().ok_or_else(|| {
        AppError::new(
            ErrorCode::NotConfigured,
            "NYRON_CURSEFORGE_API_KEY is not configured",
        )
    })
}

pub fn client(state: &AppState) -> Result<&ModrinthClient, AppError> {
    state.modrinth.as_ref().ok_or_else(|| {
        AppError::new(
            ErrorCode::NotConfigured,
            "NYRON_CONTACT is not configured; Modrinth requires a contact in the User-Agent",
        )
    })
}

#[tauri::command]
pub async fn content_search(
    state: State<'_, AppState>,
    request: ContentSearchRequest,
) -> Result<ContentSearchResult, AppError> {
    if request.provider == ContentProvider::Curseforge {
        return search_curseforge(&state, request).await;
    }
    let modrinth = client(&state)?;
    let query = request.into_query()?;
    if let Some(page) = state.caches.search_get(&query).await {
        return Ok(ContentSearchResult::from(page.as_ref()));
    }
    let page = Arc::new(modrinth.search(&query).await?);
    let result = ContentSearchResult::from(page.as_ref());
    state.caches.search_put(query, page).await;
    Ok(result)
}

async fn search_curseforge(
    state: &AppState,
    request: ContentSearchRequest,
) -> Result<ContentSearchResult, AppError> {
    let client = curseforge_client(state)?;
    let content_type = request.content_type;
    let query = request.into_curseforge()?;
    let cached = {
        let cache = state.caches.curseforge_search.lock().await;
        cache
            .get(&query)
            .filter(|(at, _)| at.elapsed() < SEARCH_TTL)
            .map(|(_, page)| Arc::clone(page))
    };
    let page = if let Some(page) = cached {
        page
    } else {
        let page = Arc::new(client.search(&query).await?);
        let mut cache = state.caches.curseforge_search.lock().await;
        if cache.len() >= 64 {
            cache.clear();
        }
        cache.insert(query, (Instant::now(), Arc::clone(&page)));
        page
    };
    let total = page
        .pagination
        .total_count
        .min(u64::from(curseforge::MAX_RESULT_WINDOW));
    Ok(ContentSearchResult {
        hits: page
            .mods
            .iter()
            .map(|project| curseforge_hit(project, content_type))
            .collect(),
        offset: page.pagination.index,
        limit: page.pagination.page_size,
        total_hits: u32::try_from(total).unwrap_or(curseforge::MAX_RESULT_WINDOW),
    })
}

#[tauri::command]
pub async fn content_categories(
    state: State<'_, AppState>,
) -> Result<Vec<ContentCategory>, AppError> {
    let modrinth = client(&state)?;
    let mut cache = state.caches.categories.lock().await;
    let categories = if let Some(categories) = cache.as_ref() {
        Arc::clone(categories)
    } else {
        let fresh: Arc<Vec<Category>> = Arc::new(modrinth.categories().await?);
        *cache = Some(Arc::clone(&fresh));
        fresh
    };
    Ok(categories
        .iter()
        .map(|c| ContentCategory {
            name: c.name.clone(),
            content_type: c.project_type.clone(),
            header: c.header.clone(),
        })
        .collect())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn request() -> ContentSearchRequest {
        ContentSearchRequest {
            provider: ContentProvider::Modrinth,
            query: "sodium".into(),
            content_type: ContentType::Mod,
            sort: ContentSort::Relevance,
            offset: 0,
            limit: 20,
            game_version: Some("1.21.11".into()),
            loader: Some("fabric".into()),
            categories: vec!["optimization".into()],
        }
    }

    #[test]
    fn valid_request_maps_to_query() {
        let query = request().into_query().unwrap();
        assert_eq!(query.project_type, ProjectType::Mod);
        assert_eq!(query.loader.as_deref(), Some("fabric"));
    }

    #[test]
    fn rejects_suspicious_filters() {
        let mut req = request();
        req.categories = vec!["a\"],[\"b".into()];
        assert!(req.into_query().is_err());
        let mut req = request();
        req.query = "x".repeat(MAX_QUERY_LEN + 1);
        assert!(req.into_query().is_err());
    }

    #[test]
    fn page_urls_are_sanitised() {
        assert_eq!(
            page_url("shader", "complementary-reimagined"),
            "https://modrinth.com/shader/complementary-reimagined"
        );
        assert_eq!(page_url("weird", "a/../b"), "https://modrinth.com/mod/a..b");
    }
}

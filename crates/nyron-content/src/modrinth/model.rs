//! Request and response models of the Modrinth search.

use serde::{Deserialize, Serialize};

/// Largest page size Modrinth accepts.
pub const MAX_LIMIT: u32 = 100;

/// Kind of project to search for.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ProjectType {
    Mod,
    Modpack,
    Resourcepack,
    Shader,
    Datapack,
}

impl ProjectType {
    /// Value used in the `project_type` facet and in project URLs.
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Mod => "mod",
            Self::Modpack => "modpack",
            Self::Resourcepack => "resourcepack",
            Self::Shader => "shader",
            Self::Datapack => "datapack",
        }
    }
}

/// Sort order of the search.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SearchIndex {
    Relevance,
    Downloads,
    Follows,
    Newest,
    Updated,
}

impl SearchIndex {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Relevance => "relevance",
            Self::Downloads => "downloads",
            Self::Follows => "follows",
            Self::Newest => "newest",
            Self::Updated => "updated",
        }
    }
}

/// A search request.
#[derive(Debug, Clone, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub struct SearchQuery {
    /// Free text; empty lists everything.
    pub query: String,
    pub project_type: ProjectType,
    pub index: SearchIndex,
    pub offset: u32,
    /// Page size, clamped to `1..=MAX_LIMIT`.
    pub limit: u32,
    /// Only projects supporting this Minecraft version.
    pub game_version: Option<String>,
    /// Only projects for this loader (`fabric`, `quilt`, `forge`, `neoforge`, …).
    pub loader: Option<String>,
    /// Only projects in all of these categories.
    pub categories: Vec<String>,
}

impl SearchQuery {
    /// The `facets` parameter: AND of OR-groups, e.g. `[["project_type:mod"],["versions:1.21"]]`.
    pub fn facets(&self) -> String {
        let mut groups: Vec<Vec<String>> =
            vec![vec![format!("project_type:{}", self.project_type.as_str())]];
        if let Some(version) = non_empty(self.game_version.as_deref()) {
            groups.push(vec![format!("versions:{version}")]);
        }
        if let Some(loader) = non_empty(self.loader.as_deref()) {
            groups.push(vec![format!("categories:{loader}")]);
        }
        for category in &self.categories {
            if let Some(category) = non_empty(Some(category)) {
                groups.push(vec![format!("categories:{category}")]);
            }
        }
        serde_json::Value::from(groups).to_string()
    }

    /// Query parameters in the order Modrinth documents them.
    pub fn params(&self) -> Vec<(&'static str, String)> {
        let mut params = Vec::with_capacity(5);
        let query = self.query.trim();
        if !query.is_empty() {
            params.push(("query", query.to_owned()));
        }
        params.push(("facets", self.facets()));
        params.push(("index", self.index.as_str().to_owned()));
        params.push(("offset", self.offset.to_string()));
        params.push(("limit", self.limit.clamp(1, MAX_LIMIT).to_string()));
        params
    }
}

fn non_empty(value: Option<&str>) -> Option<&str> {
    value.map(str::trim).filter(|v| !v.is_empty())
}

/// One page of search results.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SearchResponse {
    pub hits: Vec<SearchHit>,
    pub offset: u32,
    pub limit: u32,
    pub total_hits: u32,
}

/// A project in the search results.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SearchHit {
    pub project_id: String,
    pub project_type: String,
    pub slug: String,
    pub author: String,
    pub title: String,
    pub description: String,
    #[serde(default)]
    pub display_categories: Vec<String>,
    /// Supported Minecraft versions (ascending as delivered by Modrinth).
    #[serde(default)]
    pub versions: Vec<String>,
    pub downloads: u64,
    pub follows: u64,
    pub icon_url: Option<String>,
    pub date_modified: String,
    #[serde(default)]
    pub latest_version: Option<String>,
    #[serde(default)]
    pub client_side: Option<String>,
    #[serde(default)]
    pub server_side: Option<String>,
    #[serde(default)]
    pub featured_gallery: Option<String>,
    /// Main colour of the icon as RGB integer.
    #[serde(default)]
    pub color: Option<u32>,
}

/// A version of a project (`GET /project/{id}/version`, `GET /version/{id}`).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Version {
    pub id: String,
    pub project_id: String,
    pub version_number: String,
    /// `release`, `beta` or `alpha`.
    pub version_type: String,
    #[serde(default)]
    pub game_versions: Vec<String>,
    #[serde(default)]
    pub loaders: Vec<String>,
    pub date_published: String,
    #[serde(default)]
    pub files: Vec<VersionFile>,
    #[serde(default)]
    pub dependencies: Vec<Dependency>,
}

impl Version {
    /// The file to install: the primary one, else the first.
    pub fn primary_file(&self) -> Option<&VersionFile> {
        self.files
            .iter()
            .find(|file| file.primary)
            .or_else(|| self.files.first())
    }
}

/// A downloadable file of a version.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct VersionFile {
    pub url: String,
    pub filename: String,
    #[serde(default)]
    pub primary: bool,
    #[serde(default)]
    pub size: Option<u64>,
    #[serde(default)]
    pub hashes: FileHashes,
}

#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct FileHashes {
    #[serde(default)]
    pub sha1: Option<String>,
}

/// A dependency of a version.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Dependency {
    #[serde(default)]
    pub version_id: Option<String>,
    #[serde(default)]
    pub project_id: Option<String>,
    /// `required`, `optional`, `incompatible` or `embedded`.
    pub dependency_type: String,
}

/// A category tag (`GET /tag/category`).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Category {
    pub name: String,
    pub project_type: String,
    /// Group, e.g. `categories`, `features`, `resolutions`, `performance impact`.
    pub header: String,
}

#[cfg(test)]
mod tests {
    use pretty_assertions::assert_eq;

    use super::*;

    fn query() -> SearchQuery {
        SearchQuery {
            query: "  sodium ".into(),
            project_type: ProjectType::Mod,
            index: SearchIndex::Downloads,
            offset: 20,
            limit: 500,
            game_version: Some("1.21.11".into()),
            loader: Some("fabric".into()),
            categories: vec!["optimization".into(), " ".into()],
        }
    }

    #[test]
    fn builds_facets_and_params() {
        let q = query();
        assert_eq!(
            q.facets(),
            r#"[["project_type:mod"],["versions:1.21.11"],["categories:fabric"],["categories:optimization"]]"#
        );
        let params = q.params();
        assert_eq!(params[0], ("query", "sodium".to_owned()));
        assert_eq!(params[2], ("index", "downloads".to_owned()));
        assert_eq!(params[3], ("offset", "20".to_owned()));
        assert_eq!(params[4], ("limit", "100".to_owned()));
    }

    #[test]
    fn empty_query_and_filters_are_left_out() {
        let q = SearchQuery {
            query: String::new(),
            project_type: ProjectType::Datapack,
            index: SearchIndex::Relevance,
            offset: 0,
            limit: 0,
            game_version: Some(" ".into()),
            loader: None,
            categories: vec![],
        };
        assert_eq!(q.facets(), r#"[["project_type:datapack"]]"#);
        let params = q.params();
        assert_eq!(params[0].0, "facets");
        assert_eq!(params.last(), Some(&("limit", "1".to_owned())));
    }

    #[test]
    fn parses_search_response() {
        let body = r#"{
          "hits": [{
            "project_id": "abc", "project_type": "mod", "slug": "example", "author": "someone",
            "title": "Example", "description": "Test entry", "categories": ["fabric"],
            "display_categories": ["fabric"], "versions": ["1.21.11"], "downloads": 10,
            "follows": 2, "icon_url": null, "date_modified": "2026-01-01T00:00:00Z",
            "license": "MIT", "color": 123
          }],
          "offset": 0, "limit": 10, "total_hits": 1
        }"#;
        let response: SearchResponse = serde_json::from_str(body).unwrap();
        assert_eq!(response.total_hits, 1);
        let hit = &response.hits[0];
        assert_eq!(hit.slug, "example");
        assert_eq!(hit.icon_url, None);
        assert_eq!(hit.color, Some(123));
        assert_eq!(hit.latest_version, None);
    }
}

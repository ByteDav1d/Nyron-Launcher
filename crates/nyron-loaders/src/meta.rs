//! Loader version lists per Minecraft version.

use std::collections::HashMap;

use nyron_core::http::RetryPolicy;
use serde::Deserialize;

use crate::version_order::compare;
use crate::{LoaderError, LoaderVersion};

const FABRIC_META: &str = "https://meta.fabricmc.net/v2";
const QUILT_META: &str = "https://meta.quiltmc.org/v3";
const NEOFORGE_VERSIONS: &str =
    "https://maven.neoforged.net/api/maven/versions/releases/net/neoforged/neoforge";
const FORGE_METADATA: &str =
    "https://files.minecraftforge.net/net/minecraftforge/forge/maven-metadata.json";
const FORGE_PROMOTIONS: &str =
    "https://files.minecraftforge.net/net/minecraftforge/forge/promotions_slim.json";

/// The loaders that have versions (vanilla has none).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum LoaderFamily {
    Fabric,
    Quilt,
    NeoForge,
    Forge,
}

/// Fetches loader version lists.
#[derive(Debug, Clone)]
pub struct LoaderMeta {
    http: reqwest::Client,
    retry: RetryPolicy,
}

impl LoaderMeta {
    pub fn new(http: reqwest::Client) -> Self {
        Self {
            http,
            retry: RetryPolicy::default(),
        }
    }

    async fn get_text(&self, url: &str) -> Result<Option<String>, LoaderError> {
        let response = self.retry.send(|| self.http.get(url)).await?;
        let status = response.status();
        if status == reqwest::StatusCode::NOT_FOUND {
            return Ok(None);
        }
        if !status.is_success() {
            return Err(LoaderError::Status(status.as_u16()));
        }
        let text = response
            .text()
            .await
            .map_err(|err| LoaderError::Core(err.into()))?;
        Ok(Some(text))
    }

    /// Launcher profile (version JSON with `inheritsFrom`) of a Fabric or Quilt loader version.
    /// NeoForge and Forge need their installer and are not supported yet (Phase 7).
    pub async fn profile_json(
        &self,
        family: LoaderFamily,
        minecraft: &str,
        loader: &str,
    ) -> Result<String, LoaderError> {
        if !is_safe_segment(minecraft) || !is_safe_segment(loader) {
            return Err(LoaderError::Parse("invalid version id".into()));
        }
        let url = match family {
            LoaderFamily::Fabric => {
                format!("{FABRIC_META}/versions/loader/{minecraft}/{loader}/profile/json")
            }
            LoaderFamily::Quilt => {
                format!("{QUILT_META}/versions/loader/{minecraft}/{loader}/profile/json")
            }
            LoaderFamily::NeoForge | LoaderFamily::Forge => {
                return Err(LoaderError::Unsupported(family));
            }
        };
        self.get_text(&url).await?.ok_or(LoaderError::Status(404))
    }

    /// Versions of `family` for the Minecraft version `minecraft`, newest first. An empty list
    /// means the loader does not support this Minecraft version.
    pub async fn versions(
        &self,
        family: LoaderFamily,
        minecraft: &str,
    ) -> Result<Vec<LoaderVersion>, LoaderError> {
        if !is_safe_segment(minecraft) {
            return Ok(Vec::new());
        }
        match family {
            LoaderFamily::Fabric => {
                let url = format!("{FABRIC_META}/versions/loader/{minecraft}");
                self.get_text(&url)
                    .await?
                    .map_or(Ok(Vec::new()), |text| parse_fabric(&text))
            }
            LoaderFamily::Quilt => {
                let url = format!("{QUILT_META}/versions/loader/{minecraft}");
                self.get_text(&url)
                    .await?
                    .map_or(Ok(Vec::new()), |text| parse_quilt(&text))
            }
            LoaderFamily::NeoForge => self
                .get_text(NEOFORGE_VERSIONS)
                .await?
                .map_or(Ok(Vec::new()), |text| parse_neoforge(&text, minecraft)),
            LoaderFamily::Forge => {
                let Some(meta) = self.get_text(FORGE_METADATA).await? else {
                    return Ok(Vec::new());
                };
                let promos = self.get_text(FORGE_PROMOTIONS).await?.unwrap_or_default();
                parse_forge(&meta, &promos, minecraft)
            }
        }
    }
}

/// Version ids end up in URL paths; only plain characters are allowed.
fn is_safe_segment(value: &str) -> bool {
    !value.is_empty()
        && value
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '-' | '_' | '+'))
}

fn parse<T: for<'de> Deserialize<'de>>(text: &str) -> Result<T, LoaderError> {
    serde_json::from_str(text).map_err(|err| LoaderError::Parse(err.to_string()))
}

fn sort_newest_first(versions: &mut [LoaderVersion]) {
    versions.sort_by(|a, b| compare(&b.display, &a.display));
}

fn mark_first_stable(versions: &mut [LoaderVersion]) {
    if let Some(first) = versions.iter_mut().find(|v| v.stable) {
        first.recommended = true;
    }
}

#[derive(Deserialize)]
struct MetaEntry {
    loader: MetaLoader,
}

#[derive(Deserialize)]
struct MetaLoader {
    version: String,
    #[serde(default)]
    stable: Option<bool>,
}

/// Fabric: the list is already newest first and carries a `stable` flag.
pub fn parse_fabric(text: &str) -> Result<Vec<LoaderVersion>, LoaderError> {
    let entries: Vec<MetaEntry> = parse(text)?;
    let mut versions: Vec<LoaderVersion> = entries
        .into_iter()
        .map(|e| LoaderVersion {
            stable: e.loader.stable.unwrap_or(true),
            display: e.loader.version.clone(),
            id: e.loader.version,
            recommended: false,
        })
        .collect();
    sort_newest_first(&mut versions);
    mark_first_stable(&mut versions);
    Ok(versions)
}

/// Quilt: no stability flag; versions with a pre-release suffix are betas.
pub fn parse_quilt(text: &str) -> Result<Vec<LoaderVersion>, LoaderError> {
    let entries: Vec<MetaEntry> = parse(text)?;
    let mut versions: Vec<LoaderVersion> = entries
        .into_iter()
        .map(|e| LoaderVersion {
            stable: !e.loader.version.contains('-'),
            display: e.loader.version.clone(),
            id: e.loader.version,
            recommended: false,
        })
        .collect();
    sort_newest_first(&mut versions);
    mark_first_stable(&mut versions);
    Ok(versions)
}

/// Prefix of the NeoForge versions for a Minecraft release.
///
/// Classic ids drop the leading `1.` (`1.21.1` → `21.1.x`, `1.21` → `21.0.x`); year-based ids
/// keep all parts plus a patch (`26.4` → `26.4.0.x`, `26.4.1` → `26.4.1.x`). Snapshots and
/// release candidates have no regular NeoForge builds.
pub fn neoforge_prefix(minecraft: &str) -> Option<String> {
    if minecraft.contains('-') {
        return None;
    }
    let numeric = |parts: &[&str]| parts.iter().all(|p| p.parse::<u32>().is_ok());
    if let Some(rest) = minecraft.strip_prefix("1.") {
        let parts: Vec<&str> = rest.split('.').collect();
        return match parts.as_slice() {
            [major] if numeric(&parts) => Some(format!("{major}.0.")),
            [major, minor] if numeric(&parts) => Some(format!("{major}.{minor}.")),
            _ => None,
        };
    }
    let parts: Vec<&str> = minecraft.split('.').collect();
    match parts.as_slice() {
        [year, drop] if numeric(&parts) => Some(format!("{year}.{drop}.0.")),
        [year, drop, patch] if numeric(&parts) => Some(format!("{year}.{drop}.{patch}.")),
        _ => None,
    }
}

#[derive(Deserialize)]
struct NeoForgeVersions {
    versions: Vec<String>,
}

/// NeoForge: one flat list for all Minecraft versions; snapshot builds (`+snapshot`) excluded.
pub fn parse_neoforge(text: &str, minecraft: &str) -> Result<Vec<LoaderVersion>, LoaderError> {
    let Some(prefix) = neoforge_prefix(minecraft) else {
        return Ok(Vec::new());
    };
    let list: NeoForgeVersions = parse(text)?;
    let mut versions: Vec<LoaderVersion> = list
        .versions
        .into_iter()
        .filter(|v| v.starts_with(&prefix) && !v.contains('+'))
        .map(|v| LoaderVersion {
            stable: !v.contains('-'),
            display: v.clone(),
            id: v,
            recommended: false,
        })
        .collect();
    sort_newest_first(&mut versions);
    mark_first_stable(&mut versions);
    Ok(versions)
}

#[derive(Deserialize)]
struct ForgePromotions {
    promos: HashMap<String, String>,
}

/// Forge: `maven-metadata.json` maps Minecraft ids to full versions (`26.4-67.0.5`);
/// `promotions_slim.json` names the recommended build.
pub fn parse_forge(
    metadata: &str,
    promotions: &str,
    minecraft: &str,
) -> Result<Vec<LoaderVersion>, LoaderError> {
    let mut map: HashMap<String, Vec<String>> = parse(metadata)?;
    let promos = serde_json::from_str::<ForgePromotions>(promotions)
        .map(|p| p.promos)
        .unwrap_or_default();
    let recommended = promos.get(&format!("{minecraft}-recommended"));
    let prefix = format!("{minecraft}-");
    let suffix = format!("-{minecraft}");
    let mut versions: Vec<LoaderVersion> = map
        .remove(minecraft)
        .unwrap_or_default()
        .into_iter()
        .map(|id| {
            let display = id
                .strip_prefix(&prefix)
                .unwrap_or(&id)
                .strip_suffix(&suffix)
                .map_or_else(
                    || id.strip_prefix(&prefix).unwrap_or(&id).to_owned(),
                    str::to_owned,
                );
            LoaderVersion {
                stable: true,
                recommended: recommended == Some(&display),
                display,
                id,
            }
        })
        .collect();
    sort_newest_first(&mut versions);
    if !versions.iter().any(|v| v.recommended) {
        mark_first_stable(&mut versions);
    }
    Ok(versions)
}

#[cfg(test)]
mod tests {
    use pretty_assertions::assert_eq;

    use super::*;

    fn ids(list: &[LoaderVersion]) -> Vec<&str> {
        list.iter().map(|v| v.id.as_str()).collect()
    }

    #[test]
    fn fabric_keeps_stable_flag() {
        let list = parse_fabric(
            r#"[{"loader":{"version":"0.21.0-beta.1","stable":false}},
                {"loader":{"version":"0.20.1","stable":true}},
                {"loader":{"version":"0.9.0","stable":true}}]"#,
        )
        .unwrap();
        assert_eq!(ids(&list), ["0.21.0-beta.1", "0.20.1", "0.9.0"]);
        assert!(!list[0].recommended);
        assert!(list[1].recommended);
        assert_eq!(parse_fabric("[]").unwrap(), Vec::new());
    }

    #[test]
    fn quilt_sorts_and_detects_betas() {
        let list = parse_quilt(
            r#"[{"loader":{"version":"0.20.0-beta.9"}},{"loader":{"version":"0.29.0"}},
                {"loader":{"version":"0.20.0-beta.10"}}]"#,
        )
        .unwrap();
        assert_eq!(ids(&list), ["0.29.0", "0.20.0-beta.10", "0.20.0-beta.9"]);
        assert!(list[0].stable && list[0].recommended);
        assert!(!list[1].stable);
    }

    #[test]
    fn neoforge_prefixes() {
        assert_eq!(neoforge_prefix("1.21.1").as_deref(), Some("21.1."));
        assert_eq!(neoforge_prefix("1.21").as_deref(), Some("21.0."));
        assert_eq!(neoforge_prefix("26.4").as_deref(), Some("26.4.0."));
        assert_eq!(neoforge_prefix("26.4.1").as_deref(), Some("26.4.1."));
        assert_eq!(neoforge_prefix("26.4.1-rc-2"), None);
        assert_eq!(neoforge_prefix("b1.7.3"), None);
    }

    #[test]
    fn neoforge_filters_by_minecraft_version() {
        let json = r#"{"isSnapshot":false,"versions":["21.1.77","21.1.268","21.10.1",
            "26.4.0.33-beta","26.4.0.5-beta","26.1.0.0-alpha.1+snapshot-1"]}"#;
        assert_eq!(
            ids(&parse_neoforge(json, "1.21.1").unwrap()),
            ["21.1.268", "21.1.77"]
        );
        let list = parse_neoforge(json, "26.4").unwrap();
        assert_eq!(ids(&list), ["26.4.0.33-beta", "26.4.0.5-beta"]);
        assert!(!list[0].stable && !list[0].recommended);
        assert_eq!(parse_neoforge(json, "26.1").unwrap(), Vec::new());
    }

    #[test]
    fn forge_uses_promotions() {
        let meta = r#"{"26.4":["26.4-67.0.3","26.4-67.0.5","26.4-67.0.4"],
            "1.7.10":["1.7.10-10.13.4.1614-1.7.10"]}"#;
        let promos = r#"{"promos":{"26.4-recommended":"67.0.4"}}"#;
        let list = parse_forge(meta, promos, "26.4").unwrap();
        assert_eq!(ids(&list), ["26.4-67.0.5", "26.4-67.0.4", "26.4-67.0.3"]);
        assert_eq!(list[0].display, "67.0.5");
        assert!(list[1].recommended && !list[0].recommended);
        let old = parse_forge(meta, "{}", "1.7.10").unwrap();
        assert_eq!(old[0].display, "10.13.4.1614");
        assert!(old[0].recommended);
        assert_eq!(parse_forge(meta, promos, "26.3").unwrap(), Vec::new());
    }
}

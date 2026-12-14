//! Mojang's `version_manifest_v2.json`: the list of every Minecraft version.
//!
//! The manifest is cached on disk together with its `ETag`. A refresh sends `If-None-Match`, so
//! an unchanged list costs only a `304`. Without network the last cached copy is returned and
//! marked as stale, so the launcher stays usable offline.

use std::path::Path;

use nyron_core::CoreError;
use nyron_core::fs::atomic_write_json;
use nyron_core::http::RetryPolicy;
use reqwest::StatusCode;
use reqwest::header::{ETAG, IF_NONE_MATCH};
use serde::{Deserialize, Serialize};
use time::OffsetDateTime;

use crate::GameError;

/// Official location of the manifest (see `docs/integrations/mojang-meta.md`).
pub const MANIFEST_URL: &str = "https://piston-meta.mojang.com/mc/game/version_manifest_v2.json";

/// The complete manifest as published by Mojang.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct VersionManifest {
    pub latest: LatestVersions,
    pub versions: Vec<ManifestVersion>,
}

/// Ids of the newest release and snapshot.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct LatestVersions {
    pub release: String,
    pub snapshot: String,
}

/// One entry of the manifest.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ManifestVersion {
    pub id: String,
    #[serde(rename = "type")]
    pub kind: VersionKind,
    /// URL of the version JSON.
    pub url: String,
    /// RFC 3339 timestamp of the last change of the version JSON.
    pub time: String,
    /// RFC 3339 release timestamp.
    pub release_time: String,
    pub sha1: String,
    #[serde(default)]
    pub compliance_level: u32,
}

/// Release channel of a version.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum VersionKind {
    Release,
    Snapshot,
    OldBeta,
    OldAlpha,
    /// A channel this build does not know yet.
    #[serde(other)]
    Unknown,
}

/// The manifest plus where it came from.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct LoadedManifest {
    pub manifest: VersionManifest,
    /// Unix seconds of the last successful contact with Mojang.
    pub fetched_at: i64,
    /// `true` when Mojang was unreachable and the cached copy is returned.
    pub stale: bool,
}

/// On-disk cache format.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
struct CachedManifest {
    etag: Option<String>,
    fetched_at: i64,
    manifest: VersionManifest,
}

/// Loads the manifest: conditional request against Mojang, falling back to the disk cache.
pub async fn load_manifest(
    client: &reqwest::Client,
    retry: &RetryPolicy,
    cache_file: &Path,
) -> Result<LoadedManifest, GameError> {
    load_manifest_from(client, retry, cache_file, MANIFEST_URL).await
}

/// Like [`load_manifest`] with an explicit URL (tests, mirrors).
pub async fn load_manifest_from(
    client: &reqwest::Client,
    retry: &RetryPolicy,
    cache_file: &Path,
    url: &str,
) -> Result<LoadedManifest, GameError> {
    let cached = read_cache(cache_file);
    match fetch(client, retry, url, cached.as_ref()).await {
        Ok(Fetched::NotModified) => {
            let Some(mut cached) = cached else {
                return Err(GameError::Status(StatusCode::NOT_MODIFIED.as_u16()));
            };
            cached.fetched_at = now();
            write_cache(cache_file, &cached);
            Ok(LoadedManifest {
                manifest: cached.manifest,
                fetched_at: cached.fetched_at,
                stale: false,
            })
        }
        Ok(Fetched::New { etag, manifest }) => {
            let entry = CachedManifest {
                etag,
                fetched_at: now(),
                manifest,
            };
            write_cache(cache_file, &entry);
            Ok(LoadedManifest {
                manifest: entry.manifest,
                fetched_at: entry.fetched_at,
                stale: false,
            })
        }
        Err(err) => match cached {
            Some(cached) => {
                tracing::warn!("version manifest refresh failed, using cache: {err}");
                Ok(LoadedManifest {
                    manifest: cached.manifest,
                    fetched_at: cached.fetched_at,
                    stale: true,
                })
            }
            None => Err(err),
        },
    }
}

enum Fetched {
    NotModified,
    New {
        etag: Option<String>,
        manifest: VersionManifest,
    },
}

async fn fetch(
    client: &reqwest::Client,
    retry: &RetryPolicy,
    url: &str,
    cached: Option<&CachedManifest>,
) -> Result<Fetched, GameError> {
    let etag = cached.and_then(|c| c.etag.clone());
    let response = retry
        .send(|| {
            let request = client.get(url);
            match &etag {
                Some(tag) => request.header(IF_NONE_MATCH, tag),
                None => request,
            }
        })
        .await?;
    let status = response.status();
    if status == StatusCode::NOT_MODIFIED && cached.is_some() {
        return Ok(Fetched::NotModified);
    }
    if !status.is_success() {
        return Err(GameError::Status(status.as_u16()));
    }
    let etag = response
        .headers()
        .get(ETAG)
        .and_then(|value| value.to_str().ok())
        .map(str::to_owned);
    let body = response.bytes().await.map_err(CoreError::from)?;
    let manifest = serde_json::from_slice(&body)?;
    Ok(Fetched::New { etag, manifest })
}

fn read_cache(path: &Path) -> Option<CachedManifest> {
    let bytes = std::fs::read(path).ok()?;
    match serde_json::from_slice(&bytes) {
        Ok(cached) => Some(cached),
        Err(err) => {
            tracing::warn!(
                "ignoring unreadable manifest cache {}: {err}",
                path.display()
            );
            None
        }
    }
}

fn write_cache(path: &Path, entry: &CachedManifest) {
    if let Err(err) = atomic_write_json(path, entry) {
        tracing::warn!("could not write manifest cache: {err}");
    }
}

fn now() -> i64 {
    OffsetDateTime::now_utc().unix_timestamp()
}

#[cfg(test)]
mod tests {
    use pretty_assertions::assert_eq;

    use super::*;

    const SAMPLE: &str = r#"{
      "latest": { "release": "1.0.0", "snapshot": "1.1.0-pre" },
      "versions": [
        { "id": "1.1.0-pre", "type": "snapshot", "url": "https://example.org/a.json",
          "time": "2020-01-02T00:00:00+00:00", "releaseTime": "2020-01-02T00:00:00+00:00",
          "sha1": "aa", "complianceLevel": 1 },
        { "id": "1.0.0", "type": "release", "url": "https://example.org/b.json",
          "time": "2020-01-01T00:00:00+00:00", "releaseTime": "2020-01-01T00:00:00+00:00",
          "sha1": "bb" },
        { "id": "b0.1", "type": "old_beta", "url": "https://example.org/c.json",
          "time": "2010-01-01T00:00:00+00:00", "releaseTime": "2010-01-01T00:00:00+00:00",
          "sha1": "cc" },
        { "id": "x", "type": "experiment", "url": "https://example.org/d.json",
          "time": "2010-01-01T00:00:00+00:00", "releaseTime": "2010-01-01T00:00:00+00:00",
          "sha1": "dd" }
      ]
    }"#;

    #[test]
    fn parses_manifest_including_unknown_channels() {
        let manifest: VersionManifest = serde_json::from_str(SAMPLE).unwrap();
        assert_eq!(manifest.latest.release, "1.0.0");
        let kinds: Vec<VersionKind> = manifest.versions.iter().map(|v| v.kind).collect();
        assert_eq!(
            kinds,
            [
                VersionKind::Snapshot,
                VersionKind::Release,
                VersionKind::OldBeta,
                VersionKind::Unknown
            ]
        );
        assert_eq!(manifest.versions[0].compliance_level, 1);
        assert_eq!(manifest.versions[1].compliance_level, 0);
    }

    #[test]
    fn cache_round_trip_and_corrupt_cache_is_ignored() {
        let dir = tempfile::tempdir().unwrap();
        let file = dir.path().join("manifest.json");
        assert!(read_cache(&file).is_none());

        let entry = CachedManifest {
            etag: Some("\"abc\"".into()),
            fetched_at: 42,
            manifest: serde_json::from_str(SAMPLE).unwrap(),
        };
        write_cache(&file, &entry);
        assert_eq!(read_cache(&file), Some(entry));

        std::fs::write(&file, b"{ broken").unwrap();
        assert!(read_cache(&file).is_none());
    }

    #[tokio::test]
    async fn falls_back_to_cache_when_unreachable() {
        let dir = tempfile::tempdir().unwrap();
        let file = dir.path().join("manifest.json");
        let entry = CachedManifest {
            etag: None,
            fetched_at: 7,
            manifest: serde_json::from_str(SAMPLE).unwrap(),
        };
        write_cache(&file, &entry);

        let client = reqwest::Client::new();
        let retry = RetryPolicy {
            max_attempts: 1,
            ..RetryPolicy::default()
        };
        // Port 9 on localhost refuses connections immediately.
        let loaded = load_manifest_from(&client, &retry, &file, "http://127.0.0.1:9/manifest")
            .await
            .unwrap();
        assert!(loaded.stale);
        assert_eq!(loaded.fetched_at, 7);
        assert_eq!(loaded.manifest.latest.snapshot, "1.1.0-pre");

        let empty = dir.path().join("missing.json");
        assert!(
            load_manifest_from(&client, &retry, &empty, "http://127.0.0.1:9/manifest")
                .await
                .is_err()
        );
    }
}

//! Picks the file of a project that fits a profile (exact Minecraft version, matching loader)
//! and collects its required dependencies, for Modrinth and `CurseForge` alike.

use std::collections::{HashSet, VecDeque};

use crate::ContentError;
use crate::curseforge::{CurseForgeClient, File};
use crate::modrinth::{ModrinthClient, Version};

/// Most projects resolved for one install (the project plus its dependency tree).
pub const MAX_PROJECTS: usize = 32;

/// Where a project comes from.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum Provider {
    Modrinth,
    CurseForge,
}

/// What the files must fit.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Target {
    /// Exact Minecraft version, e.g. `1.21.1`.
    pub game_version: String,
    /// Accepted loaders in order of preference (`["quilt", "fabric"]`); empty = any (resource
    /// packs, shaders, data packs).
    pub loaders: Vec<String>,
}

/// One file to download.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Planned {
    pub provider: Provider,
    pub project_id: String,
    pub version_id: String,
    pub file_name: String,
    pub url: String,
    pub sha1: Option<String>,
    pub size: Option<u64>,
    /// `false` for the project the user picked, `true` for pulled-in dependencies.
    pub dependency: bool,
}

/// Why a project cannot be installed.
#[derive(Debug, thiserror::Error)]
pub enum ResolveError {
    #[error(transparent)]
    Content(#[from] ContentError),
    /// No file for this Minecraft version and loader.
    #[error("no compatible version of {0}")]
    NoCompatibleVersion(String),
    /// The author forbids downloads through other apps; `page` is the project page.
    #[error("downloads of {project} are only allowed on its website")]
    DistributionBlocked {
        project: String,
        page: Option<String>,
    },
    /// The dependency tree is larger than [`MAX_PROJECTS`].
    #[error("too many dependencies")]
    TooManyDependencies,
}

fn type_rank(version_type: &str) -> u8 {
    match version_type {
        "release" => 0,
        "beta" => 1,
        _ => 2,
    }
}

fn loader_rank(target: &Target, loaders: &[String]) -> Option<usize> {
    if target.loaders.is_empty() {
        return Some(0);
    }
    target
        .loaders
        .iter()
        .position(|wanted| loaders.iter().any(|l| l.eq_ignore_ascii_case(wanted)))
}

/// Best Modrinth version: exact game version, best loader, release before beta before alpha,
/// newest first.
pub fn pick_modrinth<'a>(versions: &'a [Version], target: &Target) -> Option<&'a Version> {
    versions
        .iter()
        .filter(|v| v.game_versions.contains(&target.game_version))
        .filter(|v| v.primary_file().is_some())
        .filter_map(|v| loader_rank(target, &v.loaders).map(|rank| (v, rank)))
        .min_by(|(a, ra), (b, rb)| {
            (type_rank(&a.version_type), ra)
                .cmp(&(type_rank(&b.version_type), rb))
                .then_with(|| b.date_published.cmp(&a.date_published))
        })
        .map(|(v, _)| v)
}

/// Best `CurseForge` file; loaders appear as names (`Fabric`, `NeoForge`) in `gameVersions`.
pub fn pick_curseforge<'a>(files: &'a [File], target: &Target) -> Option<&'a File> {
    files
        .iter()
        .filter(|f| f.is_available)
        .filter(|f| f.game_versions.contains(&target.game_version))
        .filter_map(|f| loader_rank(target, &f.game_versions).map(|rank| (f, rank)))
        .min_by(|(a, ra), (b, rb)| {
            (a.release_type.max(1), ra)
                .cmp(&(b.release_type.max(1), rb))
                .then_with(|| b.file_date.cmp(&a.file_date))
        })
        .map(|(f, _)| f)
}

/// The project and its required dependencies from Modrinth. Projects in `skip` (already
/// installed) are left out, also when they are dependencies.
pub async fn resolve_modrinth<S: std::hash::BuildHasher>(
    client: &ModrinthClient,
    project: &str,
    target: &Target,
    skip: &HashSet<String, S>,
) -> Result<Vec<Planned>, ResolveError> {
    let mut queue = VecDeque::from([(project.to_owned(), false)]);
    let mut seen = HashSet::from([project.to_owned()]);
    let mut planned = Vec::new();
    while let Some((id, dependency)) = queue.pop_front() {
        if seen.len() > MAX_PROJECTS {
            return Err(ResolveError::TooManyDependencies);
        }
        let loaders: Vec<&str> = target.loaders.iter().map(String::as_str).collect();
        let versions = client
            .project_versions(&id, &loaders, &[target.game_version.as_str()])
            .await?;
        let version = pick_modrinth(&versions, target)
            .ok_or(ResolveError::NoCompatibleVersion(id.clone()))?;
        let Some(file) = version.primary_file() else {
            return Err(ResolveError::NoCompatibleVersion(id));
        };
        // `id` may be a slug; the version names the real project id.
        let project_id = version.project_id.clone();
        seen.insert(project_id.clone());
        if !(dependency && skip.contains(&project_id)) {
            planned.push(Planned {
                provider: Provider::Modrinth,
                project_id,
                version_id: version.id.clone(),
                file_name: file.filename.clone(),
                url: file.url.clone(),
                sha1: file.hashes.sha1.clone(),
                size: file.size,
                dependency,
            });
        }
        for dep in version
            .dependencies
            .iter()
            .filter(|d| d.dependency_type == "required")
        {
            let dep_project = match (&dep.project_id, &dep.version_id) {
                (Some(project), _) => project.clone(),
                (None, Some(version)) => client.version(version).await?.project_id,
                (None, None) => continue,
            };
            if skip.contains(&dep_project) || !seen.insert(dep_project.clone()) {
                continue;
            }
            queue.push_back((dep_project, true));
        }
    }
    Ok(planned)
}

/// Like [`resolve_modrinth`] for `CurseForge`. A file without download URL stops the install
/// with [`ResolveError::DistributionBlocked`].
pub async fn resolve_curseforge<S: std::hash::BuildHasher>(
    client: &CurseForgeClient,
    project: u64,
    target: &Target,
    skip: &HashSet<String, S>,
) -> Result<Vec<Planned>, ResolveError> {
    let mut queue = VecDeque::from([(project, false)]);
    let mut seen = HashSet::from([project]);
    let mut planned = Vec::new();
    while let Some((id, dependency)) = queue.pop_front() {
        if seen.len() > MAX_PROJECTS {
            return Err(ResolveError::TooManyDependencies);
        }
        // A single loader is a server-side filter; several are compared below.
        let loader = match target.loaders.as_slice() {
            [only] => Some(only.as_str()),
            _ => None,
        };
        let files = client.files(id, Some(&target.game_version), loader).await?;
        let file = pick_curseforge(&files, target)
            .ok_or_else(|| ResolveError::NoCompatibleVersion(id.to_string()))?;
        let Some(url) = file.download_url.clone() else {
            let page = client
                .project(id)
                .await
                .ok()
                .and_then(|project| project.links.website_url);
            return Err(ResolveError::DistributionBlocked {
                project: id.to_string(),
                page,
            });
        };
        if !(dependency && skip.contains(&id.to_string())) {
            planned.push(Planned {
                provider: Provider::CurseForge,
                project_id: id.to_string(),
                version_id: file.id.to_string(),
                file_name: file.file_name.clone(),
                url,
                sha1: file.sha1(),
                size: file.file_length,
                dependency,
            });
        }
        for dep in file.dependencies.iter().filter(|d| d.is_required()) {
            if skip.contains(&dep.mod_id.to_string()) || !seen.insert(dep.mod_id) {
                continue;
            }
            queue.push_back((dep.mod_id, true));
        }
    }
    Ok(planned)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::modrinth::{FileHashes, VersionFile};

    fn version(id: &str, kind: &str, games: &[&str], loaders: &[&str], date: &str) -> Version {
        Version {
            id: id.into(),
            project_id: "p".into(),
            version_number: id.into(),
            version_type: kind.into(),
            game_versions: games.iter().map(|g| (*g).to_owned()).collect(),
            loaders: loaders.iter().map(|l| (*l).to_owned()).collect(),
            date_published: date.into(),
            files: vec![VersionFile {
                url: "https://cdn.modrinth.com/x.jar".into(),
                filename: format!("{id}.jar"),
                primary: true,
                size: None,
                hashes: FileHashes::default(),
            }],
            dependencies: vec![],
        }
    }

    fn target(loaders: &[&str]) -> Target {
        Target {
            game_version: "1.21.1".into(),
            loaders: loaders.iter().map(|l| (*l).to_owned()).collect(),
        }
    }

    #[test]
    fn modrinth_prefers_exact_version_release_and_newest() {
        let versions = vec![
            version("new-beta", "beta", &["1.21.1"], &["fabric"], "2026-03-01"),
            version("old", "release", &["1.21.1"], &["fabric"], "2026-01-01"),
            version("new", "release", &["1.21.1"], &["fabric"], "2026-02-01"),
            version("other-mc", "release", &["1.21"], &["fabric"], "2026-04-01"),
            version("forge", "release", &["1.21.1"], &["forge"], "2026-05-01"),
        ];
        assert_eq!(
            pick_modrinth(&versions, &target(&["fabric"])).map(|v| v.id.as_str()),
            Some("new")
        );
        assert_eq!(pick_modrinth(&versions, &target(&["neoforge"])), None);
        assert_eq!(
            pick_modrinth(&versions, &target(&[])).map(|v| v.id.as_str()),
            Some("forge")
        );
    }

    #[test]
    fn modrinth_quilt_prefers_quilt_builds_over_fabric() {
        let versions = vec![
            version("fabric", "release", &["1.21.1"], &["fabric"], "2026-02-01"),
            version("quilt", "release", &["1.21.1"], &["quilt"], "2026-01-01"),
        ];
        let pick = pick_modrinth(&versions, &target(&["quilt", "fabric"]));
        assert_eq!(pick.map(|v| v.id.as_str()), Some("quilt"));
    }

    #[test]
    fn curseforge_matches_loader_names_case_insensitively() {
        let file = |id: u64, versions: &[&str], release: u8, date: &str| File {
            id,
            mod_id: 1,
            display_name: String::new(),
            file_name: format!("{id}.jar"),
            release_type: release,
            file_date: date.into(),
            file_length: None,
            download_url: Some("https://edge.forgecdn.net/x".into()),
            hashes: vec![],
            game_versions: versions.iter().map(|v| (*v).to_owned()).collect(),
            dependencies: vec![],
            is_available: true,
        };
        let files = vec![
            file(1, &["1.21.1", "Forge"], 1, "2026-03-01"),
            file(2, &["1.21.1", "NeoForge"], 2, "2026-02-01"),
            file(3, &["1.21.1", "NeoForge"], 1, "2026-01-01"),
        ];
        assert_eq!(
            pick_curseforge(&files, &target(&["neoforge"])).map(|f| f.id),
            Some(3)
        );
        assert_eq!(pick_curseforge(&files, &target(&["fabric"])), None);
    }
}

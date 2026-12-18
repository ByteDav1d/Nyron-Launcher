//! Maven coordinates in installer files: `group:artifact:version[:classifier][@extension]`.
//!
//! The file of a coordinate lives at `group/with/slashes/artifact/version/file`, where the file
//! is `artifact-version[-classifier].extension` and the extension defaults to `jar`.

use std::path::{Path, PathBuf};

use nyron_core::CoreError;
use nyron_core::fs::safe_join;

use crate::LoaderError;

/// One coordinate, split into its parts.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Coordinate<'a> {
    pub group: &'a str,
    pub artifact: &'a str,
    pub version: &'a str,
    pub classifier: Option<&'a str>,
    pub extension: &'a str,
}

/// Characters that may appear in a coordinate part.
fn plain(part: &str) -> bool {
    !part.is_empty()
        && part
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || "._+-".contains(c))
        && !part.chars().all(|c| c == '.')
}

impl<'a> Coordinate<'a> {
    /// `None` for anything that is not a well-formed coordinate.
    pub fn parse(text: &'a str) -> Option<Self> {
        let (name, extension) = text.split_once('@').unwrap_or((text, "jar"));
        let mut parts = name.split(':');
        let group = parts.next()?;
        let artifact = parts.next()?;
        let version = parts.next()?;
        let classifier = parts.next();
        if parts.next().is_some() {
            return None;
        }
        let segments_ok = group.split('.').all(plain);
        let parts_ok = [artifact, version, extension]
            .into_iter()
            .chain(classifier)
            .all(plain);
        (segments_ok && parts_ok).then_some(Self {
            group,
            artifact,
            version,
            classifier,
            extension,
        })
    }

    /// File name inside the version folder.
    pub fn file_name(&self) -> String {
        match self.classifier {
            Some(classifier) => format!(
                "{}-{}-{classifier}.{}",
                self.artifact, self.version, self.extension
            ),
            None => format!("{}-{}.{}", self.artifact, self.version, self.extension),
        }
    }

    /// Path relative to a Maven repository or the libraries folder, `/` separated.
    pub fn relative_path(&self) -> String {
        let mut path = self.group.replace('.', "/");
        for part in [self.artifact, self.version, &self.file_name()] {
            path.push('/');
            path.push_str(part);
        }
        path
    }
}

/// Relative path of a coordinate given as text.
pub fn relative_path(text: &str) -> Option<String> {
    Coordinate::parse(text).map(|coordinate| coordinate.relative_path())
}

/// File of a coordinate below `libraries`.
pub fn library_file(libraries: &Path, text: &str) -> Result<PathBuf, LoaderError> {
    let relative = relative_path(text)
        .ok_or_else(|| LoaderError::Installer(format!("not a Maven coordinate: {text}")))?;
    Ok(safe_join(libraries, &relative).map_err(CoreError::from)?)
}

#[cfg(test)]
mod tests {
    use pretty_assertions::assert_eq;

    use super::*;

    #[test]
    fn builds_paths_with_classifier_and_extension() {
        assert_eq!(
            relative_path("net.minecraft:client:1.20.1-20230612.114412:slim").as_deref(),
            Some(
                "net/minecraft/client/1.20.1-20230612.114412/client-1.20.1-20230612.114412-slim.jar"
            )
        );
        assert_eq!(
            relative_path("net.minecraft:client:1.20.1:mappings@txt").as_deref(),
            Some("net/minecraft/client/1.20.1/client-1.20.1-mappings.txt")
        );
        assert_eq!(
            relative_path("de.oceanlabs.mcp:mcp_config:1.20.1@zip").as_deref(),
            Some("de/oceanlabs/mcp/mcp_config/1.20.1/mcp_config-1.20.1.zip")
        );
        assert_eq!(
            relative_path("org.scala-lang:scala-library:2.11.1").as_deref(),
            Some("org/scala-lang/scala-library/2.11.1/scala-library-2.11.1.jar")
        );
    }

    #[test]
    fn rejects_malformed_and_escaping_coordinates() {
        for bad in [
            "broken",
            "a:b",
            "a:b:1:c:d",
            "a::1",
            "a:b:1@",
            "a:b:1:",
            "a:..:..",
            "a..b:c:1",
            "a/b:c:1",
            "a:b:1 2",
        ] {
            assert_eq!(relative_path(bad), None, "{bad}");
        }
    }

    #[test]
    fn library_files_stay_inside_the_folder() {
        let libraries = Path::new("C:/games/libraries");
        assert_eq!(
            library_file(libraries, "a.b:c:1").unwrap(),
            libraries
                .join("a")
                .join("b")
                .join("c")
                .join("1")
                .join("c-1.jar")
        );
        assert!(library_file(libraries, "a:..:1").is_err());
    }
}

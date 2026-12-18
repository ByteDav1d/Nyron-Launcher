//! Forge and `NeoForge`: both are installed from an installer jar published on their Maven
//! repositories.
//!
//! The installer format (public, written by the loaders' own installer tool):
//! - `version.json`: a launcher profile that inherits from the vanilla version. Installers for
//!   Forge up to 1.12.2 have no such file and embed the profile as `versionInfo` inside
//!   `install_profile.json`, plus an `install` block naming the bundled universal jar.
//! - `install_profile.json`: `data` values and `processors`, small Java tools that patch the
//!   client, with the `libraries` they need.
//! - `maven/…`: libraries shipped inside the installer, `data/…`: inputs of the processors.
//!
//! Nyron stores the result like the official launcher does: a version JSON with `inheritsFrom`
//! under a launcher-chosen id (`forge-<version>`, `neoforge-<version>`), so the id is known
//! before anything is downloaded.
//!
//! Modules: [`coordinate`] (Maven names → paths), [`installer`] (reading the jar),
//! [`version_json`] (adapting the profile), [`template`] (processor arguments),
//! [`processors`] (running them).

pub mod coordinate;
pub mod installer;
pub mod processors;
pub mod template;
pub mod version_json;

pub use installer::{InstallProfile, InstallerDirs, Prepared, Processor, SidedValue, prepare};

use crate::LoaderError;
use crate::meta::LoaderFamily;

/// Maven repository, group and id prefix of one installer-based loader.
struct Repository {
    base: &'static str,
    group: &'static str,
    artifact: &'static str,
}

impl Repository {
    fn of(family: LoaderFamily) -> Result<Self, LoaderError> {
        match family {
            LoaderFamily::Forge => Ok(Self {
                base: "https://maven.minecraftforge.net",
                group: "net.minecraftforge",
                artifact: "forge",
            }),
            LoaderFamily::NeoForge => Ok(Self {
                base: "https://maven.neoforged.net/releases",
                group: "net.neoforged",
                artifact: "neoforge",
            }),
            LoaderFamily::Fabric | LoaderFamily::Quilt => Err(LoaderError::Unsupported(family)),
        }
    }

    /// Maven coordinate of the installer jar.
    fn installer(&self, loader: &str) -> String {
        format!("{}:{}:{loader}:installer", self.group, self.artifact)
    }
}

/// Whether `family` is installed from an installer jar (Forge, `NeoForge`).
pub const fn uses_installer(family: LoaderFamily) -> bool {
    matches!(family, LoaderFamily::Forge | LoaderFamily::NeoForge)
}

/// Loader versions become part of paths and ids, so only a plain character set is accepted.
fn checked(loader: &str) -> Result<&str, LoaderError> {
    let plain = |c: char| c.is_ascii_alphanumeric() || "._+-".contains(c);
    if !loader.is_empty() && !loader.starts_with('.') && loader.chars().all(plain) {
        Ok(loader)
    } else {
        Err(LoaderError::Parse(format!(
            "invalid loader version {loader}"
        )))
    }
}

/// Id the installed version is stored and launched under (`forge-1.20.1-47.2.0`,
/// `neoforge-21.1.77`).
pub fn launch_id(family: LoaderFamily, loader: &str) -> Result<String, LoaderError> {
    let repository = Repository::of(family)?;
    Ok(format!("{}-{}", repository.artifact, checked(loader)?))
}

/// Path of the installer jar below the libraries folder (Maven layout, `/` separated).
pub fn installer_path(family: LoaderFamily, loader: &str) -> Result<String, LoaderError> {
    let repository = Repository::of(family)?;
    let coordinate = repository.installer(checked(loader)?);
    coordinate::relative_path(&coordinate)
        .ok_or_else(|| LoaderError::Parse(format!("invalid loader version {loader}")))
}

/// Download address of the installer jar.
pub fn installer_url(family: LoaderFamily, loader: &str) -> Result<String, LoaderError> {
    let base = Repository::of(family)?.base;
    Ok(format!("{base}/{}", installer_path(family, loader)?))
}

#[cfg(test)]
mod tests {
    use pretty_assertions::assert_eq;

    use super::*;

    #[test]
    fn installer_addresses_follow_the_maven_layout() {
        assert_eq!(
            installer_url(LoaderFamily::Forge, "1.20.1-47.2.0").unwrap(),
            "https://maven.minecraftforge.net/net/minecraftforge/forge/1.20.1-47.2.0/forge-1.20.1-47.2.0-installer.jar"
        );
        assert_eq!(
            installer_url(LoaderFamily::NeoForge, "21.1.77").unwrap(),
            "https://maven.neoforged.net/releases/net/neoforged/neoforge/21.1.77/neoforge-21.1.77-installer.jar"
        );
        assert_eq!(
            installer_path(LoaderFamily::NeoForge, "21.1.77").unwrap(),
            "net/neoforged/neoforge/21.1.77/neoforge-21.1.77-installer.jar"
        );
    }

    #[test]
    fn launch_ids_carry_the_family() {
        assert_eq!(
            launch_id(LoaderFamily::Forge, "1.7.10-10.13.4.1614-1.7.10").unwrap(),
            "forge-1.7.10-10.13.4.1614-1.7.10"
        );
        assert_eq!(
            launch_id(LoaderFamily::NeoForge, "21.1.77").unwrap(),
            "neoforge-21.1.77"
        );
    }

    #[test]
    fn rejects_unsafe_versions_and_other_families() {
        for bad in ["", "../x", "a/b", "1 2", ".hidden", "x:y"] {
            assert!(launch_id(LoaderFamily::Forge, bad).is_err(), "{bad}");
            assert!(installer_url(LoaderFamily::Forge, bad).is_err(), "{bad}");
        }
        assert!(launch_id(LoaderFamily::Fabric, "0.16.0").is_err());
        assert!(installer_url(LoaderFamily::Quilt, "0.26.0").is_err());
        assert!(uses_installer(LoaderFamily::NeoForge));
        assert!(!uses_installer(LoaderFamily::Fabric));
    }
}

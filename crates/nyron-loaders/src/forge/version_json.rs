//! Adapts the launcher profile from an installer to the way Nyron installs versions.
//!
//! What changes:
//! - the profile gets Nyron's id and must inherit from the requested Minecraft version (old
//!   profiles that do not say so get `inheritsFrom` added); a `jar` override is dropped because
//!   Nyron always keeps the vanilla jar under the game version,
//! - libraries the client does not need (`"clientreq": false`) are dropped, old repository
//!   addresses are moved to the current Forge repository or to HTTPS, and leftover installer
//!   fields (`checksums`, `clientreq`, `serverreq`) are removed,
//! - for old installers the bundled universal jar becomes a local-only library (empty URL),
//! - `${version_name}.jar` in JVM arguments names the vanilla jar (`<minecraft>.jar`), because
//!   that is the file Nyron puts on the class path.

use serde_json::{Value, json};

use crate::LoaderError;

const FORGE_REPOSITORY: &str = "https://maven.minecraftforge.net/";
/// Addresses of the old Forge repository found in pre-1.13 profiles.
const RETIRED_FORGE_REPOSITORIES: [&str; 2] = [
    "http://files.minecraftforge.net/maven/",
    "https://files.minecraftforge.net/maven/",
];

/// The universal jar an old installer ships (written to the libraries folder beforehand).
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct BundledLibrary {
    /// Maven coordinate as the profile names it.
    pub coordinate: String,
    /// Its path below the libraries folder.
    pub path: String,
}

/// What a profile is adapted to.
#[derive(Debug, Clone, Copy)]
pub struct Target<'a> {
    pub id: &'a str,
    pub minecraft: &'a str,
    pub bundled: Option<&'a BundledLibrary>,
}

fn rejected(message: String) -> LoaderError {
    LoaderError::Installer(message)
}

/// Returns the adapted profile.
pub fn adapt(profile: Value, target: Target<'_>) -> Result<Value, LoaderError> {
    let Value::Object(mut fields) = profile else {
        return Err(rejected("version JSON is not an object".into()));
    };
    let parent = fields
        .get("inheritsFrom")
        .map(|value| value.as_str().map(str::to_owned));
    match parent {
        Some(Some(parent)) if parent != target.minecraft => {
            return Err(rejected(format!(
                "loader is built for Minecraft {parent}, not {}",
                target.minecraft
            )));
        }
        Some(None) => return Err(rejected("inheritsFrom is not a string".into())),
        Some(Some(_)) => {}
        None => {
            fields.insert("inheritsFrom".into(), target.minecraft.into());
        }
    }
    fields.insert("id".into(), target.id.into());
    fields.remove("jar");

    if let Some(Value::Array(libraries)) = fields.remove("libraries") {
        let kept = libraries
            .into_iter()
            .filter(|library| library.get("clientreq") != Some(&Value::Bool(false)))
            .map(|library| adapt_library(library, target.bundled))
            .collect();
        fields.insert("libraries".into(), Value::Array(kept));
    }

    let vanilla_jar = format!("{}.jar", target.minecraft);
    if let Some(Value::Array(jvm)) = fields
        .get_mut("arguments")
        .and_then(|arguments| arguments.get_mut("jvm"))
    {
        for argument in jvm.iter_mut() {
            if let Value::String(text) = argument {
                *text = text.replace("${version_name}.jar", &vanilla_jar);
            }
        }
    }
    Ok(Value::Object(fields))
}

fn adapt_library(library: Value, bundled: Option<&BundledLibrary>) -> Value {
    let Value::Object(mut fields) = library else {
        return library;
    };
    for leftover in ["checksums", "clientreq", "serverreq"] {
        fields.remove(leftover);
    }
    let is_bundled =
        bundled.filter(|b| fields.get("name").and_then(Value::as_str) == Some(&b.coordinate));
    if let Some(bundled) = is_bundled {
        fields.remove("url");
        fields.insert(
            "downloads".into(),
            json!({ "artifact": { "path": bundled.path, "url": "" } }),
        );
        return Value::Object(fields);
    }
    if let Some(url) = fields.get("url").and_then(Value::as_str) {
        let moved = moved_repository(url);
        fields.insert("url".into(), Value::String(moved));
    }
    Value::Object(fields)
}

/// Current address of a repository named in an old profile.
fn moved_repository(url: &str) -> String {
    if RETIRED_FORGE_REPOSITORIES
        .iter()
        .any(|retired| url.starts_with(retired))
    {
        return FORGE_REPOSITORY.to_owned();
    }
    url.strip_prefix("http://")
        .map_or_else(|| url.to_owned(), |rest| format!("https://{rest}"))
}

#[cfg(test)]
mod tests {
    use pretty_assertions::assert_eq;

    use super::*;

    fn target<'a>(id: &'a str, minecraft: &'a str) -> Target<'a> {
        Target {
            id,
            minecraft,
            bundled: None,
        }
    }

    #[test]
    fn modern_profile_gets_the_id_and_vanilla_jar_name() {
        let profile = json!({
            "id": "1.20.1-forge-47.2.0",
            "inheritsFrom": "1.20.1",
            "arguments": {"jvm": [
                "-DignoreList=bootstraplauncher,securejarhandler,${version_name}.jar",
                {"rules": [], "value": "x"}
            ]},
            "libraries": [{"name": "a:b:1", "downloads": {"artifact": {"path": "a/b/1/b-1.jar", "url": ""}}}]
        });
        let out = adapt(profile, target("forge-1.20.1-47.2.0", "1.20.1")).unwrap();
        assert_eq!(out["id"], "forge-1.20.1-47.2.0");
        assert_eq!(
            out["arguments"]["jvm"][0],
            "-DignoreList=bootstraplauncher,securejarhandler,1.20.1.jar"
        );
        assert_eq!(out["arguments"]["jvm"][1]["value"], "x");
        assert_eq!(out["libraries"][0]["downloads"]["artifact"]["url"], "");
    }

    #[test]
    fn rejects_profiles_for_another_game_version() {
        let other = json!({"id": "x", "inheritsFrom": "1.19.2"});
        assert!(adapt(other, target("forge-x", "1.20.1")).is_err());
        assert!(adapt(json!([]), target("forge-x", "1.20.1")).is_err());
        assert!(adapt(json!({"inheritsFrom": 3}), target("forge-x", "1.20.1")).is_err());
    }

    #[test]
    fn old_profile_points_at_the_bundled_universal_jar() {
        let profile = json!({
            "id": "1.7.10-Forge10.13.4.1614-1.7.10",
            "jar": "1.7.10",
            "minecraftArguments": "--tweakClass cpw.mods.fml.common.launcher.FMLTweaker",
            "libraries": [
                {"name": "net.minecraftforge:forge:1.7.10-10.13.4.1614-1.7.10", "url": "http://files.minecraftforge.net/maven/"},
                {"name": "org.scala-lang:scala-library:2.11.1", "url": "http://files.minecraftforge.net/maven/",
                 "checksums": ["x"], "serverreq": true, "clientreq": true},
                {"name": "server:only:1", "clientreq": false},
                {"name": "com.example:plain:1", "url": "http://repo.example.org/maven/"},
                {"name": "net.minecraft:launchwrapper:1.12"}
            ]
        });
        let bundled = BundledLibrary {
            coordinate: "net.minecraftforge:forge:1.7.10-10.13.4.1614-1.7.10".into(),
            path: "net/minecraftforge/forge/1.7.10-10.13.4.1614-1.7.10/forge-1.7.10-10.13.4.1614-1.7.10.jar"
                .into(),
        };
        let out = adapt(
            profile,
            Target {
                id: "forge-1.7.10-10.13.4.1614-1.7.10",
                minecraft: "1.7.10",
                bundled: Some(&bundled),
            },
        )
        .unwrap();
        assert_eq!(out["inheritsFrom"], "1.7.10");
        assert!(out.get("jar").is_none());
        let libraries = out["libraries"].as_array().unwrap();
        assert_eq!(libraries.len(), 4);
        assert_eq!(libraries[0]["downloads"]["artifact"]["path"], bundled.path);
        assert_eq!(libraries[0]["downloads"]["artifact"]["url"], "");
        assert!(libraries[0].get("url").is_none());
        assert_eq!(libraries[1]["url"], "https://maven.minecraftforge.net/");
        assert!(libraries[1].get("checksums").is_none());
        assert!(libraries[1].get("clientreq").is_none());
        assert_eq!(libraries[2]["url"], "https://repo.example.org/maven/");
        assert!(libraries[3].get("url").is_none());
    }
}

//! Version JSON (Mojang format, also used by Fabric/Quilt profiles) with rule evaluation and
//! `inheritsFrom` merging (`PROJECT_BRIEF` 10.4.1, 10.4.3).

use std::collections::{BTreeMap, HashSet};

use serde::{Deserialize, Serialize};

/// A (possibly partial) version JSON.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct VersionJson {
    pub id: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub inherits_from: Option<String>,
    #[serde(default, rename = "type", skip_serializing_if = "Option::is_none")]
    pub kind: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub main_class: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub arguments: Option<Arguments>,
    /// Pre-1.13 game arguments as one space-separated string.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub minecraft_arguments: Option<String>,
    #[serde(default)]
    pub libraries: Vec<Library>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub downloads: Option<VersionDownloads>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub asset_index: Option<AssetIndexRef>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub assets: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub java_version: Option<JavaVersionRef>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub logging: Option<Logging>,
}

#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct Arguments {
    #[serde(default)]
    pub game: Vec<Argument>,
    #[serde(default)]
    pub jvm: Vec<Argument>,
}

/// A plain argument or one guarded by rules.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(untagged)]
pub enum Argument {
    Plain(String),
    Conditional {
        #[serde(default)]
        rules: Vec<Rule>,
        value: OneOrMany,
    },
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(untagged)]
pub enum OneOrMany {
    One(String),
    Many(Vec<String>),
}

impl OneOrMany {
    fn values(&self) -> &[String] {
        match self {
            Self::One(value) => std::slice::from_ref(value),
            Self::Many(values) => values,
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum RuleAction {
    Allow,
    Disallow,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Rule {
    pub action: RuleAction,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub os: Option<OsRule>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub features: Option<BTreeMap<String, bool>>,
}

#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct OsRule {
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub name: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub arch: Option<String>,
    /// Regex on the OS version; only used for macOS in practice and ignored here.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub version: Option<String>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Library {
    /// Maven coordinate `group:artifact:version[:classifier][@ext]`.
    pub name: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub downloads: Option<LibraryDownloads>,
    /// Maven repository (Fabric/Quilt style libraries).
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub url: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub sha1: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub size: Option<u64>,
    /// Old natives format: OS name → classifier (may contain `${arch}`).
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub natives: Option<BTreeMap<String, String>>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub extract: Option<Extract>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub rules: Vec<Rule>,
}

#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct LibraryDownloads {
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub artifact: Option<Artifact>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub classifiers: Option<BTreeMap<String, Artifact>>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Artifact {
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub path: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub sha1: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub size: Option<u64>,
    pub url: String,
}

#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct Extract {
    #[serde(default)]
    pub exclude: Vec<String>,
}

#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct VersionDownloads {
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub client: Option<Artifact>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AssetIndexRef {
    pub id: String,
    pub sha1: String,
    pub size: u64,
    #[serde(default)]
    pub total_size: u64,
    pub url: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct JavaVersionRef {
    pub component: String,
    pub major_version: u32,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Logging {
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub client: Option<LoggingClient>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct LoggingClient {
    pub argument: String,
    pub file: LoggingFile,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct LoggingFile {
    pub id: String,
    pub sha1: String,
    pub size: u64,
    pub url: String,
}

/// CPU architecture the game runs on.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Arch {
    X64,
    Arm64,
    X86,
}

impl Arch {
    /// Architecture of this build.
    pub const fn current() -> Self {
        if cfg!(target_arch = "aarch64") {
            Self::Arm64
        } else if cfg!(target_arch = "x86") {
            Self::X86
        } else {
            Self::X64
        }
    }

    /// Value used in `${arch}` of old natives classifiers.
    pub const fn bits(self) -> &'static str {
        match self {
            Self::X86 => "32",
            Self::X64 | Self::Arm64 => "64",
        }
    }
}

/// Everything rules are evaluated against.
#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct RuleContext {
    /// Enabled features (`has_custom_resolution`, `is_quick_play_multiplayer`, …).
    pub features: HashSet<String>,
}

impl RuleContext {
    #[must_use]
    pub fn with_feature(mut self, feature: &str) -> Self {
        self.features.insert(feature.to_owned());
        self
    }
}

fn os_matches(os: &OsRule, arch: Arch) -> bool {
    let name_ok = os.name.as_deref().is_none_or(|name| name == "windows");
    let arch_ok = os.arch.as_deref().is_none_or(|wanted| match wanted {
        "x86" => arch == Arch::X86,
        "x86_64" | "amd64" => arch == Arch::X64,
        "arm64" | "aarch64" => arch == Arch::Arm64,
        _ => false,
    });
    name_ok && arch_ok
}

/// Mojang rule semantics: no rules → allowed; otherwise start disallowed and let every matching
/// rule set the outcome (last match wins). The platform is always Windows.
pub fn rules_allow(rules: &[Rule], ctx: &RuleContext, arch: Arch) -> bool {
    if rules.is_empty() {
        return true;
    }
    let mut allowed = false;
    for rule in rules {
        let os_ok = rule.os.as_ref().is_none_or(|os| os_matches(os, arch));
        let features_ok = rule.features.as_ref().is_none_or(|features| {
            features
                .iter()
                .all(|(name, wanted)| ctx.features.contains(name) == *wanted)
        });
        if os_ok && features_ok {
            allowed = rule.action == RuleAction::Allow;
        }
    }
    allowed
}

/// Arguments that pass their rules, in order.
pub fn resolve_arguments(args: &[Argument], ctx: &RuleContext, arch: Arch) -> Vec<String> {
    args.iter()
        .flat_map(|arg| match arg {
            Argument::Plain(value) => vec![value.clone()],
            Argument::Conditional { rules, value } if rules_allow(rules, ctx, arch) => {
                value.values().to_vec()
            }
            Argument::Conditional { .. } => Vec::new(),
        })
        .collect()
}

/// Parsed Maven coordinate.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Maven<'a> {
    pub group: &'a str,
    pub artifact: &'a str,
    pub version: &'a str,
    pub classifier: Option<&'a str>,
    pub extension: &'a str,
}

impl<'a> Maven<'a> {
    pub fn parse(name: &'a str) -> Option<Self> {
        let (coordinate, extension) = name.split_once('@').unwrap_or((name, "jar"));
        let mut parts = coordinate.split(':');
        let group = parts.next().filter(|s| !s.is_empty())?;
        let artifact = parts.next().filter(|s| !s.is_empty())?;
        let version = parts.next().filter(|s| !s.is_empty())?;
        let classifier = parts.next();
        if parts.next().is_some() {
            return None;
        }
        Some(Self {
            group,
            artifact,
            version,
            classifier,
            extension,
        })
    }

    /// Repository-relative path with forward slashes.
    pub fn path(&self) -> String {
        let classifier = self.classifier.map(|c| format!("-{c}")).unwrap_or_default();
        format!(
            "{}/{}/{}/{}-{}{classifier}.{}",
            self.group.replace('.', "/"),
            self.artifact,
            self.version,
            self.artifact,
            self.version,
            self.extension
        )
    }

    /// `group:artifact[:classifier]` – the identity used to drop duplicate libraries.
    pub fn key(&self) -> String {
        match self.classifier {
            Some(classifier) => format!("{}:{}:{classifier}", self.group, self.artifact),
            None => format!("{}:{}", self.group, self.artifact),
        }
    }
}

fn library_key(library: &Library) -> String {
    Maven::parse(&library.name).map_or_else(|| library.name.clone(), |m| m.key())
}

/// Merges a child (e.g. a Fabric profile) onto its parent: the child's libraries come first and
/// replace parent libraries with the same `group:artifact[:classifier]`, arguments are appended,
/// scalar fields of the child win.
pub fn merge(child: VersionJson, parent: VersionJson) -> VersionJson {
    let child_keys: HashSet<String> = child.libraries.iter().map(library_key).collect();
    let mut libraries = child.libraries;
    libraries.extend(
        parent
            .libraries
            .into_iter()
            .filter(|lib| !child_keys.contains(&library_key(lib))),
    );
    let arguments = match (parent.arguments, child.arguments) {
        (Some(mut base), Some(extra)) => {
            base.game.extend(extra.game);
            base.jvm.extend(extra.jvm);
            Some(base)
        }
        (base, extra) => extra.or(base),
    };
    VersionJson {
        id: child.id,
        inherits_from: parent.inherits_from,
        kind: child.kind.or(parent.kind),
        main_class: child.main_class.or(parent.main_class),
        arguments,
        minecraft_arguments: child.minecraft_arguments.or(parent.minecraft_arguments),
        libraries,
        downloads: child.downloads.or(parent.downloads),
        asset_index: child.asset_index.or(parent.asset_index),
        assets: child.assets.or(parent.assets),
        java_version: child.java_version.or(parent.java_version),
        logging: child.logging.or(parent.logging),
    }
}

#[cfg(test)]
mod tests {
    use pretty_assertions::assert_eq;

    use super::*;

    fn parse(json: &str) -> VersionJson {
        serde_json::from_str(json).unwrap()
    }

    #[test]
    fn evaluates_os_arch_and_feature_rules() {
        let ctx = RuleContext::default().with_feature("has_custom_resolution");
        let windows: Rule =
            serde_json::from_str(r#"{"action":"allow","os":{"name":"windows"}}"#).unwrap();
        let osx: Rule = serde_json::from_str(r#"{"action":"allow","os":{"name":"osx"}}"#).unwrap();
        let not_osx: Vec<Rule> = serde_json::from_str(
            r#"[{"action":"allow"},{"action":"disallow","os":{"name":"osx"}}]"#,
        )
        .unwrap();
        let x86: Rule = serde_json::from_str(r#"{"action":"allow","os":{"arch":"x86"}}"#).unwrap();
        let demo: Rule =
            serde_json::from_str(r#"{"action":"allow","features":{"is_demo_user":true}}"#).unwrap();
        let resolution: Rule =
            serde_json::from_str(r#"{"action":"allow","features":{"has_custom_resolution":true}}"#)
                .unwrap();

        assert!(rules_allow(&[], &ctx, Arch::X64));
        assert!(rules_allow(&[windows], &ctx, Arch::X64));
        assert!(!rules_allow(&[osx], &ctx, Arch::X64));
        assert!(rules_allow(&not_osx, &ctx, Arch::X64));
        assert!(!rules_allow(std::slice::from_ref(&x86), &ctx, Arch::X64));
        assert!(rules_allow(&[x86], &ctx, Arch::X86));
        assert!(!rules_allow(&[demo], &ctx, Arch::X64));
        assert!(rules_allow(&[resolution], &ctx, Arch::X64));
    }

    #[test]
    fn resolves_conditional_arguments() {
        let args: Vec<Argument> = serde_json::from_str(
            r#"["--username","${auth_player_name}",
                {"rules":[{"action":"allow","features":{"has_custom_resolution":true}}],
                 "value":["--width","${resolution_width}"]},
                {"rules":[{"action":"allow","os":{"name":"osx"}}],"value":"-XstartOnFirstThread"}]"#,
        )
        .unwrap();
        assert_eq!(
            resolve_arguments(&args, &RuleContext::default(), Arch::X64),
            vec!["--username", "${auth_player_name}"]
        );
        let ctx = RuleContext::default().with_feature("has_custom_resolution");
        assert_eq!(
            resolve_arguments(&args, &ctx, Arch::X64),
            vec![
                "--username",
                "${auth_player_name}",
                "--width",
                "${resolution_width}"
            ]
        );
    }

    #[test]
    fn maven_coordinates_map_to_paths() {
        let m = Maven::parse("org.lwjgl:lwjgl:3.4.3-mojang:natives-windows").unwrap();
        assert_eq!(
            m.path(),
            "org/lwjgl/lwjgl/3.4.3-mojang/lwjgl-3.4.3-mojang-natives-windows.jar"
        );
        assert_eq!(m.key(), "org.lwjgl:lwjgl:natives-windows");
        let zip = Maven::parse("net.example:data:1.0@zip").unwrap();
        assert_eq!(zip.path(), "net/example/data/1.0/data-1.0.zip");
        assert_eq!(Maven::parse("broken"), None);
        assert_eq!(Maven::parse("a:b:c:d:e"), None);
    }

    #[test]
    fn merges_loader_profiles_onto_the_game() {
        let parent = parse(
            r#"{"id":"26.4","type":"release","mainClass":"net.minecraft.client.main.Main",
                "assets":"36","javaVersion":{"component":"java-runtime-epsilon","majorVersion":25},
                "arguments":{"game":["--username","${auth_player_name}"],"jvm":["-cp","${classpath}"]},
                "libraries":[{"name":"org.ow2.asm:asm:9.8"},{"name":"com.mojang:brigadier:1.3.10"}]}"#,
        );
        let child = parse(
            r#"{"id":"fabric-loader-0.20.1-26.4","inheritsFrom":"26.4",
                "mainClass":"net.fabricmc.loader.impl.launch.knot.KnotClient",
                "arguments":{"game":[],"jvm":["-DFabricMcEmu= net.minecraft.client.main.Main "]},
                "libraries":[{"name":"org.ow2.asm:asm:9.10.1","url":"https://maven.fabricmc.net/"}]}"#,
        );
        let merged = merge(child, parent);
        assert_eq!(merged.id, "fabric-loader-0.20.1-26.4");
        assert_eq!(
            merged.main_class.as_deref(),
            Some("net.fabricmc.loader.impl.launch.knot.KnotClient")
        );
        assert_eq!(merged.inherits_from, None);
        assert_eq!(merged.assets.as_deref(), Some("36"));
        let names: Vec<&str> = merged.libraries.iter().map(|l| l.name.as_str()).collect();
        assert_eq!(
            names,
            vec!["org.ow2.asm:asm:9.10.1", "com.mojang:brigadier:1.3.10"]
        );
        let jvm = resolve_arguments(
            &merged.arguments.unwrap().jvm,
            &RuleContext::default(),
            Arch::X64,
        );
        assert_eq!(
            jvm,
            vec![
                "-cp",
                "${classpath}",
                "-DFabricMcEmu= net.minecraft.client.main.Main "
            ]
        );
    }
}

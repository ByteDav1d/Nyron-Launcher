//! Command line of the game (`PROJECT_BRIEF` 10.4.3, 10.4.4).

use std::collections::HashMap;
use std::path::{Path, PathBuf};

use nyron_core::CoreError;
use nyron_core::fs::{atomic_write, ensure_dir};

use crate::install::{AssetIndex, GameDirs, InstallError, copy_assets_to, plan_libraries};
use crate::version::{Arch, RuleContext, VersionJson, resolve_arguments};

/// Value of `${launcher_name}`.
pub const LAUNCHER_NAME: &str = "nyron-client";
/// Class path separator on Windows.
const CLASSPATH_SEPARATOR: &str = ";";
/// Replacement for secrets in anything shown or logged.
pub const MASK: &str = "********";

/// Identity of the signed-in player. The access token never leaves the Rust process.
#[derive(Clone)]
pub struct LaunchAuth {
    pub player_name: String,
    /// Minecraft profile id without dashes.
    pub uuid: String,
    pub access_token: String,
    /// Xbox user id from the XSTS claims (empty when unknown).
    pub xuid: String,
    /// Client id of the Azure app (empty when unknown).
    pub client_id: String,
}

impl std::fmt::Debug for LaunchAuth {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.debug_struct("LaunchAuth")
            .field("player_name", &self.player_name)
            .field("uuid", &self.uuid)
            .field("access_token", &MASK)
            .finish_non_exhaustive()
    }
}

/// Server or world to enter directly.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum QuickPlay {
    /// `host` or `host:port`.
    Multiplayer(String),
    Singleplayer(String),
}

/// Per-profile options.
#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct LaunchOptions {
    pub memory_mb: u32,
    /// Raw user JVM arguments (split here, quotes respected).
    pub jvm_args: String,
    pub resolution: Option<(u32, u32)>,
    pub fullscreen: bool,
    pub quick_play: Option<QuickPlay>,
    pub launcher_version: String,
}

/// A ready-to-run command.
#[derive(Clone)]
pub struct LaunchCommand {
    pub java: PathBuf,
    /// Arguments passed to `java`: `@argfile` (JVM part) followed by the game arguments for
    /// Java ≥ 9, otherwise everything inline.
    pub args: Vec<String>,
    /// The full argument list, also when an argfile is used.
    pub full_args: Vec<String>,
    pub working_dir: PathBuf,
    pub argfile: Option<PathBuf>,
    secrets: Vec<String>,
}

impl std::fmt::Debug for LaunchCommand {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.debug_struct("LaunchCommand")
            .field("java", &self.java)
            .field("args", &self.masked_args())
            .field("working_dir", &self.working_dir)
            .finish_non_exhaustive()
    }
}

impl LaunchCommand {
    /// Replaces every secret (access token) in `text`.
    pub fn mask(&self, text: &str) -> String {
        mask_secrets(text, &self.secrets)
    }

    /// The full argument list with secrets masked (for logs and `--dry-run`).
    pub fn masked_args(&self) -> Vec<String> {
        self.full_args.iter().map(|a| self.mask(a)).collect()
    }

    /// Secrets that must be masked in game output.
    pub fn secrets(&self) -> &[String] {
        &self.secrets
    }
}

/// Replaces every non-empty secret in `text` by [`MASK`].
pub fn mask_secrets(text: &str, secrets: &[String]) -> String {
    secrets
        .iter()
        .filter(|s| !s.is_empty())
        .fold(text.to_owned(), |acc, secret| {
            acc.replace(secret.as_str(), MASK)
        })
}

/// Splits user JVM arguments at whitespace; double quotes group, `\"` is a literal quote.
pub fn split_args(raw: &str) -> Vec<String> {
    let mut args = Vec::new();
    let mut current = String::new();
    let mut in_quotes = false;
    let mut has_token = false;
    let mut chars = raw.chars().peekable();
    while let Some(c) = chars.next() {
        match c {
            '\\' if chars.peek() == Some(&'"') => {
                current.push('"');
                chars.next();
                has_token = true;
            }
            '"' => {
                in_quotes = !in_quotes;
                has_token = true;
            }
            c if c.is_whitespace() && !in_quotes => {
                if has_token {
                    args.push(std::mem::take(&mut current));
                    has_token = false;
                }
            }
            c => {
                current.push(c);
                has_token = true;
            }
        }
    }
    if has_token {
        args.push(current);
    }
    args
}

/// Quotes one argument for a Java `@argfile`.
fn argfile_quote(arg: &str) -> String {
    format!("\"{}\"", arg.replace('\\', "\\\\").replace('"', "\\\""))
}

/// Replaces `${name}` placeholders; unknown names stay and are logged once per argument.
fn substitute(arg: &str, values: &HashMap<&str, String>) -> String {
    let mut out = String::with_capacity(arg.len());
    let mut rest = arg;
    while let Some(start) = rest.find("${") {
        out.push_str(&rest[..start]);
        let after = &rest[start + 2..];
        let Some(end) = after.find('}') else {
            out.push_str(&rest[start..]);
            return out;
        };
        let name = &after[..end];
        if let Some(value) = values.get(name) {
            out.push_str(value);
        } else {
            tracing::warn!("unknown launch placeholder ${{{name}}}");
            out.push_str(&rest[start..=start + 2 + end]);
        }
        rest = &after[end + 1..];
    }
    out.push_str(rest);
    out
}

fn supports_quick_play(version: &VersionJson) -> bool {
    version.arguments.as_ref().is_some_and(|args| {
        serde_json::to_string(&args.game).is_ok_and(|json| json.contains("quickPlayMultiplayer"))
    })
}

/// Paths and ids the launch needs besides the version JSON.
#[derive(Debug, Clone)]
pub struct LaunchContext<'a> {
    pub dirs: &'a GameDirs,
    /// The game version (owner of the client jar), e.g. `26.4`.
    pub game_version: &'a str,
    /// Launchable id (loader profile id or the game version).
    pub launch_id: &'a str,
    pub game_dir: &'a Path,
    pub java: PathBuf,
    /// Major version of `java` (decides about the argfile).
    pub java_major: u32,
    pub tmp_dir: &'a Path,
}

/// Asset index id and the directory behind `${game_assets}` (copies legacy resources if needed).
fn prepare_assets(
    version: &VersionJson,
    dirs: &GameDirs,
    game_dir: &Path,
) -> Result<(String, PathBuf), InstallError> {
    let assets_root = dirs.assets_dir();
    let index_id = version
        .asset_index
        .as_ref()
        .map(|i| i.id.clone())
        .or_else(|| version.assets.clone())
        .unwrap_or_default();
    let index_path = assets_root.join("indexes").join(format!("{index_id}.json"));
    if let Ok(bytes) = std::fs::read(&index_path)
        && let Ok(index) = serde_json::from_slice::<AssetIndex>(&bytes)
        && index.map_to_resources
    {
        let resources = game_dir.join("resources");
        copy_assets_to(&index, &assets_root, &resources)?;
        return Ok((index_id, resources));
    }
    Ok((index_id, assets_root.join("virtual").join("legacy")))
}

/// Rule features for this launch plus the quick play values (multiplayer, singleplayer).
fn launch_features(
    options: &LaunchOptions,
    quick_play_supported: bool,
) -> (RuleContext, String, String) {
    let mut rules = RuleContext::default();
    if options.resolution.is_some() {
        rules = rules.with_feature("has_custom_resolution");
    }
    let (mut multiplayer, mut singleplayer) = (String::new(), String::new());
    if quick_play_supported && let Some(quick) = &options.quick_play {
        match quick {
            QuickPlay::Multiplayer(server) => {
                rules = rules.with_feature("is_quick_play_multiplayer");
                multiplayer.clone_from(server);
            }
            QuickPlay::Singleplayer(world) => {
                rules = rules.with_feature("is_quick_play_singleplayer");
                singleplayer.clone_from(world);
            }
        }
    }
    (rules, multiplayer, singleplayer)
}

fn path_text(path: &Path) -> String {
    path.to_string_lossy().into_owned()
}

/// Inputs of the placeholder table that are computed during the build.
struct Resolved {
    classpath: String,
    natives: PathBuf,
    index_id: String,
    game_assets: PathBuf,
    quick_multiplayer: String,
    quick_singleplayer: String,
}

fn placeholder_values<'v>(
    version: &VersionJson,
    ctx: &LaunchContext<'_>,
    auth: &LaunchAuth,
    options: &LaunchOptions,
    resolved: Resolved,
) -> HashMap<&'v str, String> {
    let (width, height) = options.resolution.unwrap_or((854, 480));
    HashMap::from([
        ("auth_player_name", auth.player_name.clone()),
        ("version_name", ctx.launch_id.to_owned()),
        ("game_directory", path_text(ctx.game_dir)),
        ("assets_root", path_text(&ctx.dirs.assets_dir())),
        ("assets_index_name", resolved.index_id),
        ("auth_uuid", auth.uuid.clone()),
        ("auth_access_token", auth.access_token.clone()),
        ("clientid", auth.client_id.clone()),
        ("auth_xuid", auth.xuid.clone()),
        ("user_type", "msa".to_owned()),
        (
            "version_type",
            version.kind.clone().unwrap_or_else(|| "release".to_owned()),
        ),
        ("natives_directory", path_text(&resolved.natives)),
        ("launcher_name", LAUNCHER_NAME.to_owned()),
        ("launcher_version", options.launcher_version.clone()),
        ("classpath", resolved.classpath),
        ("classpath_separator", CLASSPATH_SEPARATOR.to_owned()),
        ("library_directory", path_text(&ctx.dirs.libraries_dir())),
        ("resolution_width", width.to_string()),
        ("resolution_height", height.to_string()),
        (
            "quickPlayPath",
            path_text(&ctx.game_dir.join("quickPlay").join("log.json")),
        ),
        ("quickPlaySingleplayer", resolved.quick_singleplayer),
        ("quickPlayMultiplayer", resolved.quick_multiplayer),
        ("quickPlayRealms", String::new()),
        ("user_properties", "{}".to_owned()),
        ("game_assets", path_text(&resolved.game_assets)),
        ("auth_session", auth.access_token.clone()),
    ])
}

/// Game arguments: modern `arguments.game` or legacy `minecraftArguments`, plus extras.
fn game_arguments(
    version: &VersionJson,
    rules: &RuleContext,
    options: &LaunchOptions,
    quick_play_supported: bool,
) -> Vec<String> {
    let mut args = match (&version.arguments, &version.minecraft_arguments) {
        (Some(arguments), _) if !arguments.game.is_empty() => {
            resolve_arguments(&arguments.game, rules, Arch::current())
        }
        (_, Some(legacy)) => {
            let mut legacy: Vec<String> = legacy.split_whitespace().map(str::to_owned).collect();
            if options.resolution.is_some() {
                legacy.extend(
                    [
                        "--width",
                        "${resolution_width}",
                        "--height",
                        "${resolution_height}",
                    ]
                    .map(str::to_owned),
                );
            }
            legacy
        }
        _ => Vec::new(),
    };
    if options.fullscreen {
        args.push("--fullscreen".to_owned());
    }
    if !quick_play_supported && let Some(QuickPlay::Multiplayer(server)) = &options.quick_play {
        let (host, port) = server
            .rsplit_once(':')
            .unwrap_or((server.as_str(), "25565"));
        args.extend([
            "--server".to_owned(),
            host.to_owned(),
            "--port".to_owned(),
            port.to_owned(),
        ]);
    }
    args
}

/// JVM part: memory, user arguments, log config, version JVM arguments and the main class.
fn jvm_arguments(
    version: &VersionJson,
    ctx: &LaunchContext<'_>,
    rules: &RuleContext,
    options: &LaunchOptions,
    values: &HashMap<&str, String>,
) -> Result<Vec<String>, InstallError> {
    let memory = options.memory_mb.max(512);
    let mut args = vec![
        format!("-Xmx{memory}M"),
        format!("-Xms{}M", memory.min(512)),
    ];
    // User arguments go before the class path switch so `-cp` stays intact.
    args.extend(split_args(&options.jvm_args));
    if let Some(logging) = version.logging.as_ref().and_then(|l| l.client.as_ref()) {
        let config = ctx.dirs.log_config(&logging.file.id)?;
        args.push(logging.argument.replace("${path}", &path_text(&config)));
    }
    let template = match version.arguments.as_ref() {
        Some(arguments) if !arguments.jvm.is_empty() => {
            resolve_arguments(&arguments.jvm, rules, Arch::current())
        }
        _ => vec![
            "-Djava.library.path=${natives_directory}".to_owned(),
            "-cp".to_owned(),
            "${classpath}".to_owned(),
        ],
    };
    args.extend(template.iter().map(|a| substitute(a, values)));
    args.push(
        version
            .main_class
            .clone()
            .ok_or_else(|| InstallError::Invalid("version has no main class".into()))?,
    );
    Ok(args)
}

/// Builds the full command for an installed version.
pub fn build_command(
    version: &VersionJson,
    ctx: &LaunchContext<'_>,
    auth: &LaunchAuth,
    options: &LaunchOptions,
) -> Result<LaunchCommand, InstallError> {
    let dirs = ctx.dirs;
    let mut classpath = plan_libraries(version, &dirs.libraries_dir(), Arch::current())?.classpath;
    classpath.push(dirs.client_jar(ctx.game_version)?);
    let natives = dirs.natives_dir(ctx.launch_id)?;
    ensure_dir(&natives)?;
    ensure_dir(ctx.game_dir)?;
    let (index_id, game_assets) = prepare_assets(version, dirs, ctx.game_dir)?;
    let quick_play_supported = supports_quick_play(version);
    let (rules, quick_multiplayer, quick_singleplayer) =
        launch_features(options, quick_play_supported);
    let resolved = Resolved {
        classpath: classpath
            .iter()
            .map(|p| path_text(p))
            .collect::<Vec<_>>()
            .join(CLASSPATH_SEPARATOR),
        natives,
        index_id,
        game_assets,
        quick_multiplayer,
        quick_singleplayer,
    };
    let values = placeholder_values(version, ctx, auth, options, resolved);

    // Everything up to the main class may go into the argfile; game arguments (with the access
    // token) stay on the command line so the token is never written to disk (3.5).
    let jvm = jvm_arguments(version, ctx, &rules, options, &values)?;
    let game: Vec<String> = game_arguments(version, &rules, options, quick_play_supported)
        .iter()
        .map(|a| substitute(a, &values))
        .collect();

    let (call_args, argfile) = if ctx.java_major >= 9 {
        ensure_dir(ctx.tmp_dir)?;
        let file = ctx
            .tmp_dir
            .join(format!("launch-{}.args", uuid_like(ctx.launch_id)));
        let body = jvm
            .iter()
            .map(|a| argfile_quote(a))
            .collect::<Vec<_>>()
            .join("\n");
        atomic_write(&file, body.as_bytes())?;
        let mut call = vec![format!("@{}", file.to_string_lossy())];
        call.extend_from_slice(&game);
        (call, Some(file))
    } else {
        ([jvm.as_slice(), game.as_slice()].concat(), None)
    };

    Ok(LaunchCommand {
        java: ctx.java.clone(),
        args: call_args,
        full_args: [jvm, game].concat(),
        working_dir: ctx.game_dir.to_path_buf(),
        argfile,
        secrets: vec![auth.access_token.clone()],
    })
}

/// Unique, file-name safe suffix for the argfile.
fn uuid_like(id: &str) -> String {
    let stamp = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_nanos())
        .unwrap_or_default();
    let safe: String = id
        .chars()
        .map(|c| if c.is_ascii_alphanumeric() { c } else { '_' })
        .collect();
    format!("{safe}-{stamp}")
}

/// Removes a used argfile (best effort; `tmp\` is also cleaned at start).
pub fn remove_argfile(command: &LaunchCommand) {
    if let Some(file) = &command.argfile
        && let Err(err) = std::fs::remove_file(file)
    {
        tracing::debug!("argfile not removed: {}", CoreError::io(file, err));
    }
}

#[cfg(test)]
mod tests {
    use pretty_assertions::assert_eq;

    use super::*;

    #[test]
    fn splits_user_arguments_with_quotes() {
        assert_eq!(
            split_args(r#"-XX:+UseG1GC  "-Dpath=C:\Program Files\x" -Da=\"b\" """#),
            vec![
                "-XX:+UseG1GC",
                r"-Dpath=C:\Program Files\x",
                r#"-Da="b""#,
                ""
            ]
        );
        assert_eq!(split_args("   "), Vec::<String>::new());
    }

    #[test]
    fn substitutes_known_placeholders_only() {
        let values = HashMap::from([("a", "1".to_owned()), ("b", "two".to_owned())]);
        assert_eq!(substitute("${a}-${b}", &values), "1-two");
        assert_eq!(substitute("x${unknown}y", &values), "x${unknown}y");
        assert_eq!(substitute("broken ${a", &values), "broken ${a");
    }

    #[test]
    fn masks_tokens_and_quotes_argfiles() {
        let secrets = vec!["secret-token".to_owned(), String::new()];
        assert_eq!(
            mask_secrets("--accessToken secret-token", &secrets),
            "--accessToken ********"
        );
        assert_eq!(argfile_quote(r#"C:\a "b""#), r#""C:\\a \"b\"""#);
    }

    fn fixture(dir: &Path) -> (GameDirs, VersionJson) {
        let dirs = GameDirs::from_meta(dir.join("meta"));
        let version: VersionJson = serde_json::from_str(
            r#"{"id":"fabric-loader-0.20.1-26.4","type":"release","mainClass":"K",
              "assetIndex":{"id":"36","sha1":"x","size":1,"url":"https://x"},
              "arguments":{
                "game":["--username","${auth_player_name}","--accessToken","${auth_access_token}",
                  {"rules":[{"action":"allow","features":{"has_custom_resolution":true}}],
                   "value":["--width","${resolution_width}","--height","${resolution_height}"]},
                  {"rules":[{"action":"allow","features":{"is_quick_play_multiplayer":true}}],
                   "value":["--quickPlayMultiplayer","${quickPlayMultiplayer}"]}],
                "jvm":["-Djava.library.path=${natives_directory}","-cp","${classpath}"]},
              "logging":{"client":{"argument":"-Dlog4j.configurationFile=${path}",
                "file":{"id":"client-1.21.2.xml","sha1":"x","size":1,"url":"https://x"}}},
              "libraries":[{"name":"net.fabricmc:fabric-loader:0.20.1","url":"https://maven.fabricmc.net/"}]}"#,
        )
        .unwrap();
        (dirs, version)
    }

    #[test]
    fn builds_a_modern_command_with_argfile() {
        let dir = tempfile::tempdir().unwrap();
        let (dirs, version) = fixture(dir.path());
        let game_dir = dir.path().join("game");
        let tmp = dir.path().join("tmp");
        let ctx = LaunchContext {
            dirs: &dirs,
            game_version: "26.4",
            launch_id: "fabric-loader-0.20.1-26.4",
            game_dir: &game_dir,
            java: PathBuf::from("C:/java/bin/javaw.exe"),
            java_major: 25,
            tmp_dir: &tmp,
        };
        let auth = LaunchAuth {
            player_name: "Player".into(),
            uuid: "0123456789abcdef0123456789abcdef".into(),
            access_token: "secret-token".into(),
            xuid: String::new(),
            client_id: String::new(),
        };
        let options = LaunchOptions {
            memory_mb: 4096,
            jvm_args: "-XX:+UseG1GC".into(),
            resolution: Some((1280, 720)),
            fullscreen: false,
            quick_play: Some(QuickPlay::Multiplayer("play.example.org:25565".into())),
            launcher_version: "0.1.0".into(),
        };
        let command = build_command(&version, &ctx, &auth, &options).unwrap();
        let masked = command.masked_args();
        assert_eq!(&masked[..3], &["-Xmx4096M", "-Xms512M", "-XX:+UseG1GC"]);
        assert!(masked[3].starts_with("-Dlog4j.configurationFile="));
        let cp_index = masked.iter().position(|a| a == "-cp").unwrap();
        let classpath = &masked[cp_index + 1];
        assert!(classpath.contains("fabric-loader-0.20.1.jar;"));
        assert!(classpath.ends_with("26.4.jar"));
        let main = masked.iter().position(|a| a == "K").unwrap();
        assert_eq!(
            &masked[main + 1..],
            &[
                "--username",
                "Player",
                "--accessToken",
                MASK,
                "--width",
                "1280",
                "--height",
                "720",
                "--quickPlayMultiplayer",
                "play.example.org:25565"
            ]
        );
        assert!(!format!("{command:?}").contains("secret-token"));
        let argfile = command.argfile.clone().unwrap();
        assert_eq!(command.args[0], format!("@{}", argfile.to_string_lossy()));
        assert_eq!(command.args[1], "--username");
        let written = std::fs::read_to_string(&argfile).unwrap();
        assert!(written.trim_end().ends_with("\"K\""));
        assert!(!written.contains("secret-token"));
        remove_argfile(&command);
        assert!(!argfile.exists());
    }
}

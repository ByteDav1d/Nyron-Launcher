//! `nyron-cli` – internal developer tool to exercise the core without the UI.
//!
//! ```text
//! nyron-cli paths            # print all data locations
//! nyron-cli settings show    # print the effective settings as JSON
//! nyron-cli install 26.4 --loader fabric:0.20.1
//! nyron-cli launch 26.4 --loader fabric:0.20.1 --dry-run
//! ```
//!
//! `launch` only supports `--dry-run`: it prints the masked command line. Starting the game needs
//! a signed-in Microsoft account and therefore runs only in the launcher.
//!
//! Set `NYRON_DATA_DIR` to point the CLI (and the launcher) at a different data root.

// A CLI's job is to print to stdout.
#![allow(clippy::print_stdout)]

use std::path::PathBuf;
use std::process::ExitCode;
use std::sync::Arc;

use nyron_core::download::DownloadOptions;
use nyron_core::http::{HttpTimeouts, RetryPolicy, UserAgent, build_client};
use nyron_core::paths::DataDirs;
use nyron_core::settings::SettingsStore;
use nyron_game::install::{
    GameDirs, InstallTarget, Installer, expected_launch_id, install, launch_id, load_installed,
};
use nyron_game::launch::{LaunchAuth, LaunchContext, LaunchOptions, build_command};
use nyron_game::manifest::load_manifest;
use nyron_loaders::meta::{LoaderFamily, LoaderMeta};
use tokio_util::sync::CancellationToken;

const USAGE: &str = "\
nyron-cli – Nyron Client developer tool

USAGE:
    nyron-cli paths            Print all data locations
    nyron-cli settings show    Print the effective settings as JSON
    nyron-cli install <minecraft> [--loader <fabric|quilt|neoforge|forge>:<version>] [--verify]
                               Install or repair a version with its Java runtime
    nyron-cli launch <minecraft> [--loader <fabric|quilt|neoforge|forge>:<version>] --dry-run
                               Print the masked launch command (never starts the game)
    nyron-cli help             Show this help
";

fn main() -> ExitCode {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let args: Vec<&str> = args.iter().map(String::as_str).collect();
    let result = match args.as_slice() {
        ["paths"] => print_paths(),
        ["settings", "show"] => show_settings(),
        ["install", rest @ ..] => {
            parse_target(rest).and_then(|args| run_async(install_version(args)))
        }
        ["launch", rest @ ..] => {
            if !rest.contains(&"--dry-run") {
                return fail(
                    "launch needs --dry-run: starting the game requires a Microsoft account in the launcher",
                );
            }
            parse_target(rest).and_then(|args| dry_run(&args))
        }
        [] | ["help" | "--help" | "-h"] => {
            print!("{USAGE}");
            Ok(())
        }
        _ => Err(format!("unknown command: {}\n\n{USAGE}", args.join(" "))),
    };
    match result {
        Ok(()) => ExitCode::SUCCESS,
        Err(message) => fail(&message),
    }
}

fn fail(message: &str) -> ExitCode {
    eprintln!("error: {message}");
    ExitCode::FAILURE
}

fn run_async(future: impl Future<Output = Result<(), String>>) -> Result<(), String> {
    tokio::runtime::Builder::new_multi_thread()
        .enable_all()
        .build()
        .map_err(|err| err.to_string())?
        .block_on(future)
}

/// Parsed `<minecraft> [--loader family:version] [--verify]`.
struct TargetArgs {
    target: InstallTarget,
    verify: bool,
}

fn parse_target(args: &[&str]) -> Result<TargetArgs, String> {
    let mut minecraft = None;
    let mut loader = None;
    let mut verify = false;
    let mut iter = args.iter();
    while let Some(arg) = iter.next() {
        match *arg {
            "--loader" => {
                let value = iter.next().ok_or("--loader needs <family>:<version>")?;
                let (family, version) = value
                    .split_once(':')
                    .ok_or("--loader needs <family>:<version>")?;
                let family = match family {
                    "fabric" => LoaderFamily::Fabric,
                    "quilt" => LoaderFamily::Quilt,
                    "neoforge" => LoaderFamily::NeoForge,
                    "forge" => LoaderFamily::Forge,
                    other => return Err(format!("unsupported loader: {other}")),
                };
                loader = Some((family, version.to_owned()));
            }
            "--verify" => verify = true,
            "--dry-run" => {}
            value if minecraft.is_none() && !value.starts_with('-') => {
                minecraft = Some((*value).to_owned());
            }
            other => return Err(format!("unexpected argument: {other}")),
        }
    }
    Ok(TargetArgs {
        target: InstallTarget {
            minecraft_version: minecraft.ok_or("missing Minecraft version")?,
            loader,
        },
        verify,
    })
}

fn http_client() -> Result<reqwest::Client, String> {
    let agent = UserAgent::new(env!("CARGO_PKG_VERSION"), None);
    build_client(&agent, HttpTimeouts::default()).map_err(|err| err.to_string())
}

async fn install_version(args: TargetArgs) -> Result<(), String> {
    let dirs = data_dirs()?;
    let http = http_client()?;
    let game_dirs = GameDirs::new(&dirs);
    let manifest = load_manifest(
        &http,
        &RetryPolicy::default(),
        &dirs.version_manifest_cache_file(),
    )
    .await
    .map_err(|err| err.to_string())?;
    let loaders = LoaderMeta::new(http.clone());
    let services = Installer {
        http: &http,
        loaders: &loaders,
        dirs: &game_dirs,
    };
    let options = DownloadOptions {
        verify_existing: args.verify,
        ..DownloadOptions::default()
    };
    let started = std::time::Instant::now();
    let last = Arc::new(std::sync::Mutex::new(String::new()));
    let result = install(
        services,
        &manifest.manifest,
        &args.target,
        options,
        &CancellationToken::new(),
        Arc::new(move |stage, progress| {
            let line = format!(
                "{:<9} {}/{} files",
                format!("{stage:?}"),
                progress.files_done,
                progress.files_total
            );
            let mut last = last
                .lock()
                .unwrap_or_else(std::sync::PoisonError::into_inner);
            if *last != line
                && (progress.files_done == progress.files_total || progress.files_done % 500 == 0)
            {
                eprintln!("{line}");
                *last = line;
            }
        }),
    )
    .await
    .map_err(|err| err.to_string())?;
    println!(
        "installed {} in {:.1}s\njava {}",
        result.version.id,
        started.elapsed().as_secs_f64(),
        result.java.display()
    );
    Ok(())
}

fn dry_run(args: &TargetArgs) -> Result<(), String> {
    let dirs = data_dirs()?;
    let game_dirs = GameDirs::new(&dirs);
    let id = expected_launch_id(&args.target).ok_or("unsupported loader")?;
    let version = load_installed(&game_dirs, &id)
        .map_err(|err| err.to_string())?
        .ok_or_else(|| format!("{id} is not installed; run `nyron-cli install` first"))?;
    let java_major = version.java_version.as_ref().map_or(8, |j| j.major_version);
    let component = nyron_game::install::java_component(&version);
    let java = nyron_java::javaw_path(&game_dirs.runtimes_dir(), component)
        .map_err(|err| err.to_string())?;
    let game_dir: PathBuf = dirs.tmp_dir().join("dry-run-game");
    let ctx = LaunchContext {
        dirs: &game_dirs,
        game_version: &args.target.minecraft_version,
        launch_id: &launch_id(&version, None),
        game_dir: &game_dir,
        java,
        java_major,
        tmp_dir: &dirs.tmp_dir(),
    };
    // Dry run only: identity values are visibly fake and the command is never executed.
    let auth = LaunchAuth {
        player_name: "<player>".to_owned(),
        uuid: "<uuid>".to_owned(),
        access_token: "dry-run-token".to_owned(),
        xuid: String::new(),
        client_id: String::new(),
    };
    let options = LaunchOptions {
        memory_mb: 4096,
        launcher_version: env!("CARGO_PKG_VERSION").to_owned(),
        ..LaunchOptions::default()
    };
    let command = build_command(&version, &ctx, &auth, &options).map_err(|err| err.to_string())?;
    println!("{}", command.java.display());
    for arg in command.masked_args() {
        println!("  {arg}");
    }
    nyron_game::launch::remove_argfile(&command);
    Ok(())
}

fn data_dirs() -> Result<DataDirs, String> {
    DataDirs::resolve().map_err(|err| err.to_string())
}

fn print_paths() -> Result<(), String> {
    let dirs = data_dirs()?;
    let rows = [
        ("root", dirs.root().to_path_buf()),
        ("settings", dirs.settings_file()),
        ("accounts", dirs.accounts_file()),
        ("secrets", dirs.secrets_dir()),
        ("profiles", dirs.profiles_dir()),
        ("meta", dirs.meta_dir()),
        ("skins", dirs.skins_dir()),
        ("servers", dirs.servers_file()),
        ("notifications", dirs.notifications_file()),
        ("cache", dirs.cache_dir()),
        ("logs", dirs.logs_dir()),
        ("tmp", dirs.tmp_dir()),
    ];
    for (name, path) in rows {
        let marker = if path.exists() { "" } else { "  (missing)" };
        println!("{name:<14}{}{marker}", path.display());
    }
    Ok(())
}

fn show_settings() -> Result<(), String> {
    let dirs = data_dirs()?;
    let loaded = SettingsStore::load(dirs.settings_file()).map_err(|err| err.to_string())?;
    if let Some(backup) = &loaded.recovered_from {
        eprintln!(
            "warning: settings file was damaged; backed up to {}",
            backup.display()
        );
    }
    let json = serde_json::to_string_pretty(&loaded.store.get()).map_err(|err| err.to_string())?;
    println!("{json}");
    Ok(())
}

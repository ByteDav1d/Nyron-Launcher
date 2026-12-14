//! `nyron-cli` – internal developer tool to exercise the core without the UI.
//!
//! ```text
//! nyron-cli paths            # print all data locations
//! nyron-cli settings show    # print the effective settings as JSON
//! ```
//!
//! Set `NYRON_DATA_DIR` to point the CLI (and the launcher) at a different data root.

// A CLI's job is to print to stdout.
#![allow(clippy::print_stdout)]

use std::process::ExitCode;

use nyron_core::paths::DataDirs;
use nyron_core::settings::SettingsStore;

const USAGE: &str = "\
nyron-cli – Nyron Client developer tool

USAGE:
    nyron-cli paths            Print all data locations
    nyron-cli settings show    Print the effective settings as JSON
    nyron-cli help             Show this help
";

fn main() -> ExitCode {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let args: Vec<&str> = args.iter().map(String::as_str).collect();
    let result = match args.as_slice() {
        ["paths"] => print_paths(),
        ["settings", "show"] => show_settings(),
        [] | ["help" | "--help" | "-h"] => {
            print!("{USAGE}");
            Ok(())
        }
        _ => Err(format!("unknown command: {}\n\n{USAGE}", args.join(" "))),
    };
    match result {
        Ok(()) => ExitCode::SUCCESS,
        Err(message) => {
            eprintln!("error: {message}");
            ExitCode::FAILURE
        }
    }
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

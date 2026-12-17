//! IPC commands. Every command: validate input → call core → map result/error.
//!
//! New commands must also be listed in `build.rs` (`COMMANDS`) and granted in
//! `capabilities/default.json`, and get a typed wrapper in `src/lib/ipc/commands.ts`.

// Tauri injects `AppHandle`, `State` and deserialised arguments by value; borrowing is impossible.
#![allow(clippy::needless_pass_by_value)]

pub mod accounts;
pub mod app;
pub mod content;
pub mod content_install;
pub mod game;
pub mod loaders;
pub mod play;
pub mod profiles;
pub mod settings;
pub mod system;

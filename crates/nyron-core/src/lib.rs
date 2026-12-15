//! `nyron-core` – the shared foundation every other Nyron crate builds on.
//!
//! This crate must not depend on any other internal crate and must not know about Tauri.
//!
//! Modules:
//! - [`paths`]: the single source of truth for every on-disk location ([`paths::DataDirs`]).
//! - [`fs`]: atomic writes, corrupt-file backups and [`fs::safe_join`] (path traversal protection).
//! - [`settings`]: the persisted settings model, migrations and the [`settings::SettingsStore`].
//! - [`task`]: long-running, cancellable tasks with throttled progress events.
//! - [`event`]: the [`event::EventSink`] trait (implemented by the Tauri layer) and event names.
//! - [`http`]: the HTTP client factory (User-Agent, timeouts) and retry policy.
//! - [`download`]: parallel, hash-verified downloads with retries and cancellation.
//! - [`logging`]: rotating file logs.

pub mod download;
pub mod error;
pub mod event;
pub mod fs;
pub mod http;
pub mod logging;
pub mod paths;
pub mod settings;
pub mod task;

pub use error::CoreError;

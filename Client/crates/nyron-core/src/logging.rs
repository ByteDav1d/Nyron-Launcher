//! Rotating file logs (daily, 7 files kept) in `logs\`.
//!
//! Never log secrets. Types holding tokens must mask them in `Debug`/`Display`.

use std::path::Path;

use tracing_appender::non_blocking::WorkerGuard;
use tracing_appender::rolling::{RollingFileAppender, Rotation};
use tracing_subscriber::layer::SubscriberExt;
use tracing_subscriber::util::SubscriberInitExt;
use tracing_subscriber::{EnvFilter, fmt};

use crate::CoreError;

/// Environment variable to override the log filter (e.g. `NYRON_LOG=debug,reqwest=info`).
pub const LOG_FILTER_ENV: &str = "NYRON_LOG";

/// Number of daily log files kept.
pub const MAX_LOG_FILES: usize = 7;

/// Keeps the background log writer alive; dropping it flushes and stops file logging.
#[derive(Debug)]
#[must_use = "dropping the guard stops file logging"]
pub struct LogGuard {
    _guard: WorkerGuard,
}

/// Installs the global tracing subscriber: daily-rotated file `launcher.<date>.log`, plus
/// stderr output in debug builds.
pub fn init_logging(logs_dir: &Path, verbose: bool) -> Result<LogGuard, CoreError> {
    let appender = RollingFileAppender::builder()
        .rotation(Rotation::DAILY)
        .filename_prefix("launcher")
        .filename_suffix("log")
        .max_log_files(MAX_LOG_FILES)
        .build(logs_dir)
        .map_err(|err| CoreError::Logging(err.to_string()))?;
    let (writer, guard) = tracing_appender::non_blocking(appender);

    let default_level = if verbose { "debug" } else { "info" };
    let filter = EnvFilter::try_from_env(LOG_FILTER_ENV)
        .unwrap_or_else(|_| EnvFilter::new(format!("{default_level},hyper=info,reqwest=info")));

    let file_layer = fmt::layer()
        .with_writer(writer)
        .with_ansi(false)
        .with_target(true);
    let stderr_layer = cfg!(debug_assertions).then(|| fmt::layer().with_writer(std::io::stderr));

    tracing_subscriber::registry()
        .with(filter)
        .with(file_layer)
        .with(stderr_layer)
        .try_init()
        .map_err(|err| CoreError::Logging(err.to_string()))?;

    Ok(LogGuard { _guard: guard })
}

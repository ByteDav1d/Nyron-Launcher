//! Application state shared by all commands.

use std::sync::Arc;

use nyron_core::event::EventSink;
use nyron_core::logging::LogGuard;
use nyron_core::paths::DataDirs;
use nyron_core::settings::SettingsStore;
use nyron_core::task::TaskManager;

/// Services and configuration available to every command via `tauri::State<AppState>`.
#[derive(Debug)]
pub struct AppState {
    pub dirs: DataDirs,
    pub settings: SettingsStore,
    pub events: Arc<dyn EventSink>,
    /// Task infrastructure; first used by installations in Phase 2.
    #[expect(
        dead_code,
        reason = "consumed by installation commands from Phase 2 on"
    )]
    pub tasks: TaskManager,
    _log_guard: Option<LogGuard>,
}

impl AppState {
    pub fn new(
        dirs: DataDirs,
        settings: SettingsStore,
        events: Arc<dyn EventSink>,
        log_guard: Option<LogGuard>,
    ) -> Self {
        let tasks = TaskManager::new(Arc::clone(&events));
        Self {
            dirs,
            settings,
            events,
            tasks,
            _log_guard: log_guard,
        }
    }
}

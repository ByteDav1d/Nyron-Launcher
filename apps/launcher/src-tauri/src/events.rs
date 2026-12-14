//! Tauri implementation of the core's [`EventSink`].

use nyron_core::event::EventSink;
use tauri::{AppHandle, Emitter};

/// Forwards core events to all webviews.
pub struct TauriEventSink {
    app: AppHandle,
}

impl TauriEventSink {
    pub fn new(app: AppHandle) -> Self {
        Self { app }
    }
}

impl std::fmt::Debug for TauriEventSink {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.debug_struct("TauriEventSink").finish_non_exhaustive()
    }
}

impl EventSink for TauriEventSink {
    fn emit_json(&self, event: &'static str, payload: serde_json::Value) {
        if let Err(err) = self.app.emit(event, payload) {
            tracing::warn!("could not emit {event}: {err}");
        }
    }
}

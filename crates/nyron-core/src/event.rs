//! Push events from the Rust core to the frontend.
//!
//! The core only knows the [`EventSink`] trait; the Tauri layer implements it. Event names are
//! constants here and are mirrored into the generated TypeScript bindings – never use free
//! strings anywhere else.

use std::sync::{Mutex, PoisonError};

use serde::Serialize;

/// Stable event names (`PROJECT_BRIEF` 5.5).
pub mod names {
    /// Payload: `TaskInfo`.
    pub const TASK_UPDATED: &str = "task://updated";
    /// Payload: `AccountsSnapshot` (never tokens).
    pub const ACCOUNTS_CHANGED: &str = "accounts://changed";
    /// Payload: `LoginStep` of the running sign-in.
    pub const ACCOUNTS_LOGIN_STEP: &str = "accounts://login-step";
    /// Payload: `{ profile_id }`.
    pub const PROFILES_CHANGED: &str = "profiles://changed";
    /// Payload: list of running instances.
    pub const INSTANCES_CHANGED: &str = "instances://changed";
    /// Payload: `{ instance_id, lines[] }` (batched).
    pub const INSTANCE_LOG: &str = "instance://log";
    /// Payload: `Notification`.
    pub const NOTIFICATIONS_NEW: &str = "notifications://new";
    /// Payload: `Settings`.
    pub const SETTINGS_CHANGED: &str = "settings://changed";
    /// Payload: `{ online: bool }`.
    pub const NETWORK_STATUS: &str = "network://status";

    /// All event names with their TypeScript constant key, used for binding generation.
    pub const ALL: &[(&str, &str)] = &[
        ("TASK_UPDATED", TASK_UPDATED),
        ("ACCOUNTS_CHANGED", ACCOUNTS_CHANGED),
        ("ACCOUNTS_LOGIN_STEP", ACCOUNTS_LOGIN_STEP),
        ("PROFILES_CHANGED", PROFILES_CHANGED),
        ("INSTANCES_CHANGED", INSTANCES_CHANGED),
        ("INSTANCE_LOG", INSTANCE_LOG),
        ("NOTIFICATIONS_NEW", NOTIFICATIONS_NEW),
        ("SETTINGS_CHANGED", SETTINGS_CHANGED),
        ("NETWORK_STATUS", NETWORK_STATUS),
    ];
}

/// Receives events from the core and forwards them to the UI (or a test recorder).
pub trait EventSink: Send + Sync + std::fmt::Debug {
    /// Emits `event` with an already serialised JSON payload.
    fn emit_json(&self, event: &'static str, payload: serde_json::Value);
}

/// Serialises `payload` and emits it. Serialisation failures are logged, never propagated:
/// a broken event must not break the operation that produced it.
pub fn emit<T: Serialize + ?Sized>(sink: &dyn EventSink, event: &'static str, payload: &T) {
    match serde_json::to_value(payload) {
        Ok(value) => sink.emit_json(event, value),
        Err(err) => tracing::error!("could not serialise payload for {event}: {err}"),
    }
}

/// Sink that drops every event (CLI usage).
#[derive(Debug, Default, Clone, Copy)]
pub struct NullSink;

impl EventSink for NullSink {
    fn emit_json(&self, _event: &'static str, _payload: serde_json::Value) {}
}

/// Sink that records every event; used by tests of crates building on `nyron-core`.
#[derive(Debug, Default)]
pub struct RecordingSink {
    events: Mutex<Vec<(&'static str, serde_json::Value)>>,
}

impl RecordingSink {
    /// Returns all recorded events in order.
    pub fn events(&self) -> Vec<(&'static str, serde_json::Value)> {
        self.events
            .lock()
            .unwrap_or_else(PoisonError::into_inner)
            .clone()
    }
}

impl EventSink for RecordingSink {
    fn emit_json(&self, event: &'static str, payload: serde_json::Value) {
        self.events
            .lock()
            .unwrap_or_else(PoisonError::into_inner)
            .push((event, payload));
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn event_names_are_unique_and_namespaced() {
        let mut seen = std::collections::HashSet::new();
        for (key, name) in names::ALL {
            assert!(name.contains("://"), "{key} is not namespaced");
            assert!(seen.insert(*name), "duplicate event name {name}");
        }
    }

    #[test]
    fn recording_sink_records() {
        let sink = RecordingSink::default();
        emit(
            &sink,
            names::NETWORK_STATUS,
            &serde_json::json!({ "online": true }),
        );
        let events = sink.events();
        assert_eq!(events.len(), 1);
        assert_eq!(events[0].0, "network://status");
    }
}

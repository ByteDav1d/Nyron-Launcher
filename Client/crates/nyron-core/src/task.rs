//! Long-running, cancellable tasks with throttled progress events (`PROJECT_BRIEF` 5.3).
//!
//! Installations (Phase 2) are the first concrete tasks.

use std::collections::{BTreeMap, HashMap};
use std::sync::{Arc, Mutex, PoisonError};
use std::time::{Duration, Instant};

use serde::Serialize;
use time::OffsetDateTime;
use tokio_util::sync::CancellationToken;
use uuid::Uuid;

use crate::event::{EventSink, emit, names};

/// Default minimum interval between two progress events of the same task (~10 per second).
pub const DEFAULT_PROGRESS_THROTTLE: Duration = Duration::from_millis(100);

/// Identifier of a task.
pub type TaskId = Uuid;

/// What a task does. Used by the UI for icons and grouping.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
#[serde(rename_all = "snake_case")]
pub enum TaskKind {
    InstallVersion,
    InstallContent,
    ImportModpack,
    Repair,
}

/// Lifecycle state of a task.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
#[serde(tag = "state", rename_all = "snake_case")]
pub enum TaskState {
    Queued,
    Running,
    Completed,
    Failed { error: String },
    Cancelled,
}

impl TaskState {
    /// Whether the task has reached a final state.
    pub fn is_final(&self) -> bool {
        matches!(
            self,
            Self::Completed | Self::Failed { .. } | Self::Cancelled
        )
    }
}

/// Progress of a task. `total`/`bytes_total` are `None` while unknown (indeterminate).
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
pub struct Progress {
    /// i18n key of the current stage, e.g. `tasks.stage.assets`.
    pub stage: Option<String>,
    #[cfg_attr(feature = "ts", ts(type = "number"))]
    pub current: u64,
    #[cfg_attr(feature = "ts", ts(type = "number | null"))]
    pub total: Option<u64>,
    #[cfg_attr(feature = "ts", ts(type = "number"))]
    pub bytes_done: u64,
    #[cfg_attr(feature = "ts", ts(type = "number | null"))]
    pub bytes_total: Option<u64>,
}

/// Snapshot of a task as sent to the UI.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
pub struct TaskInfo {
    #[cfg_attr(feature = "ts", ts(type = "string"))]
    pub id: TaskId,
    pub kind: TaskKind,
    pub title_key: String,
    pub title_args: BTreeMap<String, String>,
    pub state: TaskState,
    pub progress: Progress,
    pub cancellable: bool,
    #[serde(with = "time::serde::rfc3339")]
    #[cfg_attr(feature = "ts", ts(type = "string"))]
    pub started_at: OffsetDateTime,
}

/// Parameters for creating a task.
#[derive(Debug, Clone)]
pub struct TaskSpec {
    pub kind: TaskKind,
    pub title_key: String,
    pub title_args: BTreeMap<String, String>,
    pub cancellable: bool,
}

#[derive(Debug)]
struct Entry {
    info: TaskInfo,
    token: CancellationToken,
}

#[derive(Debug)]
struct Shared {
    tasks: Mutex<HashMap<TaskId, Entry>>,
    sink: Arc<dyn EventSink>,
    throttle: Duration,
}

impl Shared {
    fn with_tasks<R>(&self, f: impl FnOnce(&mut HashMap<TaskId, Entry>) -> R) -> R {
        let mut guard = self.tasks.lock().unwrap_or_else(PoisonError::into_inner);
        f(&mut guard)
    }

    /// Applies `change` to the task and emits the new snapshot. Final states remove the task.
    fn update(&self, id: TaskId, change: impl FnOnce(&mut TaskInfo)) {
        let snapshot = self.with_tasks(|tasks| {
            let entry = tasks.get_mut(&id)?;
            change(&mut entry.info);
            let snapshot = entry.info.clone();
            if snapshot.state.is_final() {
                tasks.remove(&id);
            }
            Some(snapshot)
        });
        if let Some(snapshot) = snapshot {
            emit(self.sink.as_ref(), names::TASK_UPDATED, &snapshot);
        }
    }
}

/// Creates and tracks tasks.
#[derive(Debug, Clone)]
pub struct TaskManager {
    shared: Arc<Shared>,
}

impl TaskManager {
    /// Creates a manager with the default progress throttle.
    pub fn new(sink: Arc<dyn EventSink>) -> Self {
        Self::with_throttle(sink, DEFAULT_PROGRESS_THROTTLE)
    }

    /// Creates a manager with a custom progress throttle.
    pub fn with_throttle(sink: Arc<dyn EventSink>, throttle: Duration) -> Self {
        Self {
            shared: Arc::new(Shared {
                tasks: Mutex::new(HashMap::new()),
                sink,
                throttle,
            }),
        }
    }

    /// Registers a new task in state `Queued` and emits it.
    pub fn create(&self, spec: TaskSpec) -> TaskHandle {
        let id = Uuid::new_v4();
        let token = CancellationToken::new();
        let info = TaskInfo {
            id,
            kind: spec.kind,
            title_key: spec.title_key,
            title_args: spec.title_args,
            state: TaskState::Queued,
            progress: Progress::default(),
            cancellable: spec.cancellable,
            started_at: OffsetDateTime::now_utc(),
        };
        self.shared.with_tasks(|tasks| {
            tasks.insert(
                id,
                Entry {
                    info: info.clone(),
                    token: token.clone(),
                },
            );
        });
        emit(self.shared.sink.as_ref(), names::TASK_UPDATED, &info);
        TaskHandle {
            id,
            shared: Arc::clone(&self.shared),
            token,
            reporter: ProgressReporter {
                id,
                shared: Arc::clone(&self.shared),
                last_emit: Arc::new(Mutex::new(None)),
            },
            finished: false,
        }
    }

    /// Snapshots of all unfinished tasks.
    pub fn list(&self) -> Vec<TaskInfo> {
        let mut list: Vec<TaskInfo> = self
            .shared
            .with_tasks(|tasks| tasks.values().map(|entry| entry.info.clone()).collect());
        list.sort_by_key(|info| info.started_at);
        list
    }

    /// Requests cancellation. Returns `false` if the task is unknown or not cancellable.
    pub fn cancel(&self, id: TaskId) -> bool {
        self.shared.with_tasks(|tasks| match tasks.get(&id) {
            Some(entry) if entry.info.cancellable => {
                entry.token.cancel();
                true
            }
            _ => false,
        })
    }
}

/// Handle owned by the code performing the task.
#[derive(Debug)]
pub struct TaskHandle {
    id: TaskId,
    shared: Arc<Shared>,
    token: CancellationToken,
    reporter: ProgressReporter,
    finished: bool,
}

/// Cloneable progress sink of one task, for callbacks that must own what they use.
#[derive(Debug, Clone)]
pub struct ProgressReporter {
    id: TaskId,
    shared: Arc<Shared>,
    last_emit: Arc<Mutex<Option<Instant>>>,
}

impl ProgressReporter {
    /// Updates the progress. Events are throttled; the state is always kept current.
    pub fn set_progress(&self, progress: Progress) {
        let now = Instant::now();
        let should_emit = {
            let mut last = self
                .last_emit
                .lock()
                .unwrap_or_else(PoisonError::into_inner);
            let due =
                last.is_none_or(|previous| now.duration_since(previous) >= self.shared.throttle);
            if due {
                *last = Some(now);
            }
            due
        };
        if should_emit {
            self.shared.update(self.id, |info| info.progress = progress);
        } else {
            self.shared.with_tasks(|tasks| {
                if let Some(entry) = tasks.get_mut(&self.id) {
                    entry.info.progress = progress;
                }
            });
        }
    }
}

impl TaskHandle {
    /// The task's id.
    pub fn id(&self) -> TaskId {
        self.id
    }

    /// Token to pass into cancellable work.
    pub fn cancellation_token(&self) -> CancellationToken {
        self.token.clone()
    }

    /// Whether cancellation was requested.
    pub fn is_cancelled(&self) -> bool {
        self.token.is_cancelled()
    }

    /// Marks the task as running.
    pub fn start(&self) {
        self.shared
            .update(self.id, |info| info.state = TaskState::Running);
    }

    /// Updates the progress. Events are throttled; the state is always kept current.
    pub fn set_progress(&self, progress: Progress) {
        self.reporter.set_progress(progress);
    }

    /// A cloneable progress sink for callbacks.
    pub fn reporter(&self) -> ProgressReporter {
        self.reporter.clone()
    }

    /// Finishes the task successfully.
    pub fn complete(mut self) {
        self.finish(TaskState::Completed);
    }

    /// Finishes the task with an error message (English, no secrets).
    pub fn fail(mut self, error: impl Into<String>) {
        self.finish(TaskState::Failed {
            error: error.into(),
        });
    }

    /// Finishes the task as cancelled.
    pub fn cancelled(mut self) {
        self.finish(TaskState::Cancelled);
    }

    fn finish(&mut self, state: TaskState) {
        self.finished = true;
        self.shared.update(self.id, |info| info.state = state);
    }
}

impl Drop for TaskHandle {
    fn drop(&mut self) {
        if !self.finished {
            let state = if self.token.is_cancelled() {
                TaskState::Cancelled
            } else {
                TaskState::Failed {
                    error: "task ended unexpectedly".to_owned(),
                }
            };
            self.finish(state);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::event::RecordingSink;

    fn spec() -> TaskSpec {
        TaskSpec {
            kind: TaskKind::Repair,
            title_key: "tasks.repair".to_owned(),
            title_args: BTreeMap::new(),
            cancellable: true,
        }
    }

    fn states(sink: &RecordingSink) -> Vec<String> {
        sink.events()
            .into_iter()
            .map(|(_, payload)| payload["state"]["state"].as_str().unwrap().to_owned())
            .collect()
    }

    #[test]
    fn lifecycle_emits_events_and_removes_finished_tasks() {
        let sink = Arc::new(RecordingSink::default());
        let manager = TaskManager::new(sink.clone());
        let handle = manager.create(spec());
        assert_eq!(manager.list().len(), 1);
        handle.start();
        handle.complete();
        assert_eq!(manager.list().len(), 0);
        assert_eq!(states(&sink), ["queued", "running", "completed"]);
    }

    #[test]
    fn progress_events_are_throttled() {
        let sink = Arc::new(RecordingSink::default());
        let manager = TaskManager::with_throttle(sink.clone(), Duration::from_secs(3600));
        let handle = manager.create(spec());
        for current in 0..50 {
            handle.set_progress(Progress {
                current,
                total: Some(50),
                ..Progress::default()
            });
        }
        // created + first progress only
        assert_eq!(sink.events().len(), 2);
        // but the stored state is current
        assert_eq!(manager.list()[0].progress.current, 49);
        handle.complete();
    }

    #[test]
    fn cancel_sets_token_and_drop_reports_cancelled() {
        let sink = Arc::new(RecordingSink::default());
        let manager = TaskManager::new(sink.clone());
        let handle = manager.create(spec());
        assert!(manager.cancel(handle.id()));
        assert!(handle.is_cancelled());
        drop(handle);
        assert_eq!(states(&sink).last().map(String::as_str), Some("cancelled"));
        assert!(!manager.cancel(Uuid::new_v4()));
    }

    #[test]
    fn non_cancellable_tasks_refuse_cancel() {
        let manager = TaskManager::new(Arc::new(RecordingSink::default()));
        let handle = manager.create(TaskSpec {
            cancellable: false,
            ..spec()
        });
        assert!(!manager.cancel(handle.id()));
        handle.fail("boom");
        assert_eq!(manager.list().len(), 0);
    }
}

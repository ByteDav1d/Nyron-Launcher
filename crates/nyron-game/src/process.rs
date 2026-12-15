//! Running game instances (`PROJECT_BRIEF` 10.4.5).
//!
//! - `javaw.exe` with `CREATE_NO_WINDOW`, working directory = game folder,
//! - stdout/stderr read line by line, log4j XML events turned into plain lines, secrets masked,
//! - ring buffer per instance, log lines batched into one event every 100 ms,
//! - the game survives the launcher (no kill-on-drop, no job object).

use std::collections::{HashMap, VecDeque};
use std::path::PathBuf;
use std::process::Stdio;
use std::sync::{Arc, Mutex, PoisonError};
use std::time::Duration;

use nyron_core::CoreError;
use nyron_core::event::{EventSink, emit, names};
use serde::Serialize;
use time::OffsetDateTime;
use tokio::io::{AsyncBufReadExt, BufReader};
use uuid::Uuid;

use crate::launch::{LaunchCommand, mask_secrets, remove_argfile};

/// Lines kept per instance.
pub const LOG_CAPACITY: usize = 5_000;
const LOG_FLUSH: Duration = Duration::from_millis(100);
#[cfg(windows)]
const CREATE_NO_WINDOW: u32 = 0x0800_0000;

/// Lifecycle of an instance.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
#[serde(rename_all = "snake_case")]
pub enum InstanceState {
    Running,
    Exited,
    Crashed,
}

/// Snapshot of an instance for the UI.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
pub struct InstanceInfo {
    #[cfg_attr(feature = "ts", ts(type = "string"))]
    pub id: Uuid,
    pub profile_id: String,
    pub profile_name: String,
    pub version: String,
    pub pid: Option<u32>,
    #[serde(with = "time::serde::rfc3339")]
    #[cfg_attr(feature = "ts", ts(type = "string"))]
    pub started_at: OffsetDateTime,
    pub state: InstanceState,
    pub exit_code: Option<i32>,
}

/// Severity of a log line.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
#[serde(rename_all = "snake_case")]
pub enum LogLevel {
    Trace,
    Debug,
    Info,
    Warn,
    Error,
    Fatal,
    /// Plain output without level information.
    Plain,
}

impl LogLevel {
    fn parse(level: &str) -> Self {
        match level {
            "TRACE" => Self::Trace,
            "DEBUG" => Self::Debug,
            "INFO" => Self::Info,
            "WARN" => Self::Warn,
            "ERROR" => Self::Error,
            "FATAL" => Self::Fatal,
            _ => Self::Plain,
        }
    }
}

/// One line of game output.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
pub struct LogLine {
    pub level: LogLevel,
    /// Milliseconds since the Unix epoch (from log4j), if known.
    #[cfg_attr(feature = "ts", ts(type = "number | null"))]
    pub time_ms: Option<i64>,
    pub thread: Option<String>,
    pub text: String,
}

/// Payload of `instance://log`.
#[derive(Debug, Clone, Serialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
pub struct InstanceLogBatch {
    #[cfg_attr(feature = "ts", ts(type = "string"))]
    pub instance_id: Uuid,
    pub lines: Vec<LogLine>,
}

/// Turns log4j XML events (`<log4j:Event …>` … `</log4j:Event>`) into lines; other output passes
/// through unchanged.
#[derive(Debug, Default)]
pub struct Log4jParser {
    event: Option<PendingEvent>,
}

#[derive(Debug, Default)]
struct PendingEvent {
    level: Option<String>,
    time_ms: Option<i64>,
    thread: Option<String>,
    message: String,
    in_message: bool,
}

fn attribute(tag: &str, name: &str) -> Option<String> {
    let needle = format!("{name}=\"");
    let start = tag.find(&needle)? + needle.len();
    let end = tag[start..].find('"')? + start;
    Some(unescape(&tag[start..end]))
}

fn unescape(text: &str) -> String {
    text.replace("&lt;", "<")
        .replace("&gt;", ">")
        .replace("&quot;", "\"")
        .replace("&apos;", "'")
        .replace("&amp;", "&")
}

impl Log4jParser {
    /// Feeds one raw line; returns the finished lines (zero or one).
    pub fn feed(&mut self, raw: &str) -> Vec<LogLine> {
        let line = raw.trim_end_matches(['\r', '\n']);
        let (mut event, rest) = if let Some(event) = self.event.take() {
            (event, line)
        } else {
            let trimmed = line.trim_start();
            if !trimmed.starts_with("<log4j:Event") {
                return vec![LogLine {
                    level: LogLevel::Plain,
                    time_ms: None,
                    thread: None,
                    text: line.to_owned(),
                }];
            }
            let event = PendingEvent {
                level: attribute(trimmed, "level"),
                time_ms: attribute(trimmed, "timestamp").and_then(|t| t.parse().ok()),
                thread: attribute(trimmed, "thread"),
                ..PendingEvent::default()
            };
            (event, trimmed.find('>').map_or("", |i| &trimmed[i + 1..]))
        };
        if event.consume(rest) {
            vec![event.finish()]
        } else {
            self.event = Some(event);
            Vec::new()
        }
    }

    /// Unterminated event at end of output (e.g. crash): returns what was collected.
    pub fn flush(&mut self) -> Option<LogLine> {
        self.event.take().map(PendingEvent::finish)
    }
}

impl PendingEvent {
    /// Consumes text inside an event; returns `true` once the event closed.
    fn consume(&mut self, text: &str) -> bool {
        let mut rest = text;
        loop {
            if self.in_message {
                if let Some(end) = rest.find("]]>") {
                    self.message.push_str(&rest[..end]);
                    self.in_message = false;
                    rest = &rest[end + 3..];
                    continue;
                }
                self.message.push_str(rest);
                self.message.push('\n');
                return false;
            }
            if let Some(start) = rest.find("<![CDATA[") {
                if !self.message.is_empty() && !self.message.ends_with('\n') {
                    self.message.push('\n');
                }
                self.in_message = true;
                rest = &rest[start + 9..];
                continue;
            }
            return rest.contains("</log4j:Event>");
        }
    }

    fn finish(self) -> LogLine {
        LogLine {
            level: self
                .level
                .as_deref()
                .map_or(LogLevel::Plain, LogLevel::parse),
            time_ms: self.time_ms,
            thread: self.thread,
            text: self.message.trim_end_matches('\n').to_owned(),
        }
    }
}

/// How an instance ended (for play time and crash handling).
#[derive(Debug, Clone)]
pub struct ExitInfo {
    pub info: InstanceInfo,
    pub ended_at: OffsetDateTime,
    pub game_dir: PathBuf,
}

/// Static data of a new instance.
#[derive(Debug, Clone)]
pub struct InstanceMeta {
    pub profile_id: String,
    pub profile_name: String,
    pub version: String,
}

struct Instance {
    info: InstanceInfo,
    log: VecDeque<LogLine>,
    pending: Vec<LogLine>,
    pid: Option<u32>,
}

/// Owns all running instances.
#[derive(Clone)]
pub struct InstanceManager {
    instances: Arc<Mutex<HashMap<Uuid, Instance>>>,
    sink: Arc<dyn EventSink>,
}

impl std::fmt::Debug for InstanceManager {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.debug_struct("InstanceManager").finish_non_exhaustive()
    }
}

impl InstanceManager {
    pub fn new(sink: Arc<dyn EventSink>) -> Self {
        Self {
            instances: Arc::new(Mutex::new(HashMap::new())),
            sink,
        }
    }

    fn with<R>(&self, f: impl FnOnce(&mut HashMap<Uuid, Instance>) -> R) -> R {
        let mut guard = self
            .instances
            .lock()
            .unwrap_or_else(PoisonError::into_inner);
        f(&mut guard)
    }

    /// Snapshot of all instances (running and recently ended), newest first.
    pub fn list(&self) -> Vec<InstanceInfo> {
        let mut list: Vec<InstanceInfo> =
            self.with(|map| map.values().map(|i| i.info.clone()).collect());
        list.sort_by_key(|i| std::cmp::Reverse(i.started_at));
        list
    }

    /// Whether a profile currently has a running instance.
    pub fn running_for(&self, profile_id: &str) -> Option<InstanceInfo> {
        self.with(|map| {
            map.values()
                .find(|i| i.info.profile_id == profile_id && i.info.state == InstanceState::Running)
                .map(|i| i.info.clone())
        })
    }

    /// Buffered log of an instance.
    pub fn log(&self, id: Uuid) -> Option<Vec<LogLine>> {
        self.with(|map| map.get(&id).map(|i| i.log.iter().cloned().collect()))
    }

    /// Removes ended instances from the list.
    pub fn clear_finished(&self) {
        self.with(|map| map.retain(|_, i| i.info.state == InstanceState::Running));
        self.emit_changed();
    }

    fn emit_changed(&self) {
        emit(self.sink.as_ref(), names::INSTANCES_CHANGED, &self.list());
    }

    /// Ends the process (after the UI confirmed).
    pub fn kill(&self, id: Uuid) -> Result<bool, CoreError> {
        let Some(pid) = self.with(|map| map.get(&id).and_then(|i| i.pid)) else {
            return Ok(false);
        };
        kill_pid(pid)?;
        Ok(true)
    }

    /// Starts the game. `on_exit` runs once the process ended.
    pub fn spawn(
        &self,
        command: &LaunchCommand,
        meta: InstanceMeta,
        on_exit: impl FnOnce(ExitInfo) + Send + 'static,
    ) -> Result<InstanceInfo, CoreError> {
        let mut cmd = tokio::process::Command::new(&command.java);
        cmd.args(&command.args)
            .current_dir(&command.working_dir)
            .stdin(Stdio::null())
            .stdout(Stdio::piped())
            .stderr(Stdio::piped())
            .kill_on_drop(false);
        #[cfg(windows)]
        cmd.creation_flags(CREATE_NO_WINDOW);
        let mut child = cmd.spawn().map_err(|e| CoreError::io(&command.java, e))?;
        let id = Uuid::new_v4();
        let pid = child.id();
        let info = InstanceInfo {
            id,
            profile_id: meta.profile_id,
            profile_name: meta.profile_name,
            version: meta.version,
            pid,
            started_at: OffsetDateTime::now_utc(),
            state: InstanceState::Running,
            exit_code: None,
        };
        self.with(|map| {
            map.insert(
                id,
                Instance {
                    info: info.clone(),
                    log: VecDeque::with_capacity(256),
                    pending: Vec::new(),
                    pid,
                },
            );
        });
        self.emit_changed();
        tracing::info!("started {} (pid {pid:?})", info.version);

        let readers = self.spawn_readers(id, &mut child, command.secrets());
        let flusher = {
            let manager = self.clone();
            tokio::spawn(async move {
                loop {
                    tokio::time::sleep(LOG_FLUSH).await;
                    if !manager.flush_log(id) {
                        break;
                    }
                }
            })
        };

        let manager = self.clone();
        let command = command.clone();
        tokio::spawn(async move {
            let status = child.wait().await;
            for reader in readers {
                let _ = reader.await;
            }
            remove_argfile(&command);
            let code = status.ok().and_then(|s| s.code());
            let finished = manager.mark_finished(id, code);
            manager.flush_log(id);
            flusher.abort();
            manager.emit_changed();
            if let Some(info) = finished {
                tracing::info!("{} ended with {code:?}", info.version);
                on_exit(ExitInfo {
                    info,
                    ended_at: OffsetDateTime::now_utc(),
                    game_dir: command.working_dir.clone(),
                });
            }
        });
        Ok(info)
    }

    /// One reader task per output stream (log4j parsing + masking).
    fn spawn_readers(
        &self,
        id: Uuid,
        child: &mut tokio::process::Child,
        secrets: &[String],
    ) -> Vec<tokio::task::JoinHandle<()>> {
        type Stream = Box<dyn tokio::io::AsyncRead + Send + Unpin>;
        let streams: [Option<Stream>; 2] = [
            child.stdout.take().map(|s| Box::new(s) as Stream),
            child.stderr.take().map(|s| Box::new(s) as Stream),
        ];
        streams
            .into_iter()
            .flatten()
            .map(|stream| {
                let manager = self.clone();
                let secrets = secrets.to_vec();
                tokio::spawn(async move {
                    let mut lines = BufReader::new(stream).lines();
                    let mut parser = Log4jParser::default();
                    while let Ok(Some(line)) = lines.next_line().await {
                        let parsed = parser.feed(&line);
                        manager.push_lines(id, parsed, &secrets);
                    }
                    if let Some(rest) = parser.flush() {
                        manager.push_lines(id, vec![rest], &secrets);
                    }
                })
            })
            .collect()
    }

    fn mark_finished(&self, id: Uuid, code: Option<i32>) -> Option<InstanceInfo> {
        self.with(|map| {
            map.get_mut(&id).map(|instance| {
                instance.info.exit_code = code;
                instance.info.state = if code == Some(0) {
                    InstanceState::Exited
                } else {
                    InstanceState::Crashed
                };
                instance.pid = None;
                instance.info.pid = None;
                instance.info.clone()
            })
        })
    }

    fn push_lines(&self, id: Uuid, lines: Vec<LogLine>, secrets: &[String]) {
        self.with(|map| {
            let Some(instance) = map.get_mut(&id) else {
                return;
            };
            for mut line in lines {
                line.text = mask_secrets(&line.text, secrets);
                if instance.log.len() >= LOG_CAPACITY {
                    instance.log.pop_front();
                }
                instance.log.push_back(line.clone());
                instance.pending.push(line);
            }
        });
    }

    /// Emits buffered lines. Returns `false` once the instance is gone or ended.
    fn flush_log(&self, id: Uuid) -> bool {
        let (lines, alive) = self.with(|map| match map.get_mut(&id) {
            Some(instance) => (
                std::mem::take(&mut instance.pending),
                instance.info.state == InstanceState::Running,
            ),
            None => (Vec::new(), false),
        });
        if !lines.is_empty() {
            emit(
                self.sink.as_ref(),
                names::INSTANCE_LOG,
                &InstanceLogBatch {
                    instance_id: id,
                    lines,
                },
            );
        }
        alive
    }
}

#[cfg(windows)]
fn kill_pid(pid: u32) -> Result<(), CoreError> {
    use std::os::windows::process::CommandExt;
    let status = std::process::Command::new("taskkill")
        .args(["/PID", &pid.to_string(), "/T", "/F"])
        .creation_flags(CREATE_NO_WINDOW)
        .status()
        .map_err(|e| CoreError::io("taskkill", e))?;
    if status.success() {
        Ok(())
    } else {
        Err(CoreError::io(
            "taskkill",
            std::io::Error::other(format!("taskkill exited with {status}")),
        ))
    }
}

#[cfg(not(windows))]
fn kill_pid(pid: u32) -> Result<(), CoreError> {
    let status = std::process::Command::new("kill")
        .args(["-9", &pid.to_string()])
        .status()
        .map_err(|e| CoreError::io("kill", e))?;
    if status.success() {
        Ok(())
    } else {
        Err(CoreError::io("kill", std::io::Error::other("kill failed")))
    }
}

#[cfg(test)]
mod tests {
    use pretty_assertions::assert_eq;

    use super::*;

    fn feed_all(parser: &mut Log4jParser, text: &str) -> Vec<LogLine> {
        text.lines().flat_map(|l| parser.feed(l)).collect()
    }

    #[test]
    fn parses_log4j_xml_events_and_plain_lines() {
        let mut parser = Log4jParser::default();
        let lines = feed_all(
            &mut parser,
            r#"plain start
<log4j:Event logger="net.minecraft.client.Minecraft" timestamp="1765800000000" level="INFO" thread="Render thread">
  <log4j:Message><![CDATA[Setting user: Player]]></log4j:Message>
</log4j:Event>
<log4j:Event logger="x" timestamp="1765800000001" level="ERROR" thread="Worker &amp; 1">
  <log4j:Message><![CDATA[first line
second line]]></log4j:Message>
  <log4j:Throwable><![CDATA[java.lang.RuntimeException]]></log4j:Throwable>
</log4j:Event>"#,
        );
        assert_eq!(lines.len(), 3);
        assert_eq!(lines[0].level, LogLevel::Plain);
        assert_eq!(lines[0].text, "plain start");
        assert_eq!(lines[1].level, LogLevel::Info);
        assert_eq!(lines[1].thread.as_deref(), Some("Render thread"));
        assert_eq!(lines[1].time_ms, Some(1_765_800_000_000));
        assert_eq!(lines[1].text, "Setting user: Player");
        assert_eq!(lines[2].level, LogLevel::Error);
        assert_eq!(lines[2].thread.as_deref(), Some("Worker & 1"));
        assert_eq!(
            lines[2].text,
            "first line\nsecond line\njava.lang.RuntimeException"
        );
        assert!(parser.flush().is_none());
    }

    #[test]
    fn single_line_events_and_unterminated_events() {
        let mut parser = Log4jParser::default();
        let lines = parser.feed(
            r#"<log4j:Event level="WARN" thread="main"><log4j:Message><![CDATA[short]]></log4j:Message></log4j:Event>"#,
        );
        assert_eq!(lines.len(), 1);
        assert_eq!(lines[0].text, "short");
        assert_eq!(lines[0].level, LogLevel::Warn);
        assert_eq!(
            parser.feed(r#"<log4j:Event level="FATAL" thread="main">"#),
            Vec::new()
        );
        assert_eq!(parser.feed("<log4j:Message><![CDATA[boom"), Vec::new());
        let rest = parser.flush().unwrap();
        assert_eq!(rest.level, LogLevel::Fatal);
        assert_eq!(rest.text, "boom");
    }
}

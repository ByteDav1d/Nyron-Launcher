//! Download engine (`PROJECT_BRIEF` 10.4.2).
//!
//! - bounded parallelism (semaphore),
//! - per file: write to `<name>.part`, verify size and SHA-1, rename atomically,
//! - files that already exist with the expected size (or hash, when `verify_existing`) are skipped,
//! - transient failures (timeouts, 408/429/5xx, hash mismatch) are retried with backoff,
//! - cancellation through a [`CancellationToken`]; partial files are removed.

use std::fmt::Write as _;
use std::io::Read;
use std::path::{Path, PathBuf};
use std::sync::Arc;
use std::sync::atomic::{AtomicU64, Ordering};

use reqwest::StatusCode;
use sha1::{Digest, Sha1};
use tokio::io::AsyncWriteExt;
use tokio::sync::Semaphore;
use tokio::task::JoinSet;
use tokio_util::sync::CancellationToken;

use crate::CoreError;
use crate::fs::{ensure_dir, rename_with_retry};
use crate::http::RetryPolicy;

/// One file to fetch.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct DownloadItem {
    pub url: String,
    pub path: PathBuf,
    /// Expected SHA-1 (lower-case hex). Without it only the size (if known) is checked.
    pub sha1: Option<String>,
    pub size: Option<u64>,
}

/// Tuning of a batch.
#[derive(Debug, Clone, Copy)]
pub struct DownloadOptions {
    pub concurrency: usize,
    pub retry: RetryPolicy,
    /// Hash files that already exist instead of trusting their size (used by "repair").
    pub verify_existing: bool,
}

impl Default for DownloadOptions {
    fn default() -> Self {
        Self {
            concurrency: 16,
            retry: RetryPolicy::default(),
            verify_existing: false,
        }
    }
}

/// Counters reported after every finished file.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct DownloadProgress {
    pub files_done: u64,
    pub files_total: u64,
    pub bytes_done: u64,
    pub bytes_total: u64,
}

/// What a batch did.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct DownloadReport {
    /// Files actually transferred.
    pub downloaded: u64,
    /// Files that were already present and valid.
    pub skipped: u64,
    pub bytes: u64,
}

/// Why a batch failed.
#[derive(Debug, thiserror::Error)]
pub enum DownloadError {
    #[error(transparent)]
    Core(#[from] CoreError),
    /// The server answered with a non-success status that is not worth retrying.
    #[error("{url} answered with status {status}")]
    Status { url: String, status: u16 },
    /// The content never matched the expected hash or size.
    #[error("{url} did not match the expected checksum")]
    Integrity { url: String },
    #[error("download cancelled")]
    Cancelled,
}

impl From<reqwest::Error> for DownloadError {
    fn from(err: reqwest::Error) -> Self {
        Self::Core(CoreError::Http(err))
    }
}

/// SHA-1 of a file as lower-case hex.
pub fn sha1_file(path: &Path) -> Result<String, CoreError> {
    let mut file = std::fs::File::open(path).map_err(|e| CoreError::io(path, e))?;
    let mut hasher = Sha1::new();
    let mut buffer = vec![0u8; 64 * 1024];
    loop {
        let read = file.read(&mut buffer).map_err(|e| CoreError::io(path, e))?;
        if read == 0 {
            break;
        }
        hasher.update(&buffer[..read]);
    }
    Ok(hex(&hasher.finalize()))
}

/// SHA-1 of a byte slice as lower-case hex.
pub fn sha1_hex(bytes: &[u8]) -> String {
    hex(&Sha1::digest(bytes))
}

fn hex(bytes: &[u8]) -> String {
    bytes.iter().fold(String::with_capacity(40), |mut out, b| {
        let _ = write!(out, "{b:02x}");
        out
    })
}

/// Whether `path` already holds the expected content.
pub fn is_valid(item: &DownloadItem, verify_hash: bool) -> bool {
    let Ok(meta) = std::fs::metadata(&item.path) else {
        return false;
    };
    if !meta.is_file() || item.size.is_some_and(|size| size != meta.len()) {
        return false;
    }
    match (&item.sha1, verify_hash) {
        (Some(expected), true) => {
            sha1_file(&item.path).is_ok_and(|actual| actual.eq_ignore_ascii_case(expected))
        }
        _ => true,
    }
}

fn part_path(path: &Path) -> PathBuf {
    let mut name = path.file_name().unwrap_or_default().to_os_string();
    name.push(".part");
    path.with_file_name(name)
}

enum Attempt {
    Done(u64),
    Retry(DownloadError),
    Fatal(DownloadError),
}

async fn attempt(
    http: &reqwest::Client,
    item: &DownloadItem,
    cancel: &CancellationToken,
    bytes_done: &AtomicU64,
) -> Attempt {
    let part = part_path(&item.path);
    let result = transfer(http, item, &part, cancel, bytes_done).await;
    if !matches!(result, Attempt::Done(_)) {
        let _ = tokio::fs::remove_file(&part).await;
    }
    result
}

async fn transfer(
    http: &reqwest::Client,
    item: &DownloadItem,
    part: &Path,
    cancel: &CancellationToken,
    bytes_done: &AtomicU64,
) -> Attempt {
    let mut response = match http.get(&item.url).send().await {
        Ok(response) => response,
        Err(err) if RetryPolicy::is_retryable_error(&err) => return Attempt::Retry(err.into()),
        Err(err) => return Attempt::Fatal(err.into()),
    };
    let status = response.status();
    if !status.is_success() {
        let error = DownloadError::Status {
            url: item.url.clone(),
            status: status.as_u16(),
        };
        return if RetryPolicy::is_retryable_status(status) || status == StatusCode::FORBIDDEN {
            Attempt::Retry(error)
        } else {
            Attempt::Fatal(error)
        };
    }
    let mut file = match tokio::fs::File::create(part).await {
        Ok(file) => file,
        Err(err) => return Attempt::Fatal(CoreError::io(part, err).into()),
    };
    let mut hasher = Sha1::new();
    let mut written = 0u64;
    loop {
        let chunk = tokio::select! {
            () = cancel.cancelled() => return Attempt::Fatal(DownloadError::Cancelled),
            chunk = response.chunk() => chunk,
        };
        match chunk {
            Ok(Some(bytes)) => {
                hasher.update(&bytes);
                if let Err(err) = file.write_all(&bytes).await {
                    return Attempt::Fatal(CoreError::io(part, err).into());
                }
                written += bytes.len() as u64;
                bytes_done.fetch_add(bytes.len() as u64, Ordering::Relaxed);
            }
            Ok(None) => break,
            Err(err) => {
                bytes_done.fetch_sub(written, Ordering::Relaxed);
                return Attempt::Retry(err.into());
            }
        }
    }
    if let Err(err) = file.flush().await {
        return Attempt::Fatal(CoreError::io(part, err).into());
    }
    drop(file);
    let size_ok = item.size.is_none_or(|size| size == written);
    let hash_ok = item
        .sha1
        .as_ref()
        .is_none_or(|expected| hex(&hasher.finalize()).eq_ignore_ascii_case(expected));
    if !size_ok || !hash_ok {
        bytes_done.fetch_sub(written, Ordering::Relaxed);
        return Attempt::Retry(DownloadError::Integrity {
            url: item.url.clone(),
        });
    }
    match rename_with_retry(part, &item.path) {
        Ok(()) => Attempt::Done(written),
        Err(err) => Attempt::Fatal(err.into()),
    }
}

async fn fetch_one(
    http: &reqwest::Client,
    item: &DownloadItem,
    options: DownloadOptions,
    cancel: &CancellationToken,
    bytes_done: &AtomicU64,
) -> Result<Option<u64>, DownloadError> {
    if is_valid(item, options.verify_existing) {
        if let Some(size) = item.size {
            bytes_done.fetch_add(size, Ordering::Relaxed);
        }
        return Ok(None);
    }
    if let Some(parent) = item.path.parent() {
        ensure_dir(parent)?;
    }
    let mut retry = 1;
    loop {
        if cancel.is_cancelled() {
            return Err(DownloadError::Cancelled);
        }
        match attempt(http, item, cancel, bytes_done).await {
            Attempt::Done(bytes) => return Ok(Some(bytes)),
            Attempt::Fatal(err) => return Err(err),
            Attempt::Retry(err) if retry >= options.retry.max_attempts => return Err(err),
            Attempt::Retry(err) => {
                let delay = options.retry.delay_for(retry);
                tracing::debug!("retrying {} in {delay:?}: {err}", item.url);
                tokio::select! {
                    () = cancel.cancelled() => return Err(DownloadError::Cancelled),
                    () = tokio::time::sleep(delay) => {}
                }
                retry += 1;
            }
        }
    }
}

/// Downloads every item, at most `options.concurrency` at a time. `on_progress` is called after
/// each finished file (callers throttle UI updates themselves). Stops at the first error and
/// cancels the remaining transfers.
pub async fn download_all(
    http: &reqwest::Client,
    items: Vec<DownloadItem>,
    options: DownloadOptions,
    cancel: &CancellationToken,
    on_progress: impl Fn(DownloadProgress) + Send + Sync + 'static,
) -> Result<DownloadReport, DownloadError> {
    let files_total = items.len() as u64;
    let bytes_total = items.iter().filter_map(|item| item.size).sum();
    let semaphore = Arc::new(Semaphore::new(options.concurrency.max(1)));
    let bytes_done = Arc::new(AtomicU64::new(0));
    let files_done = Arc::new(AtomicU64::new(0));
    let on_progress = Arc::new(on_progress);
    let batch_cancel = cancel.child_token();
    let mut set = JoinSet::new();

    for item in items {
        let http = http.clone();
        let semaphore = Arc::clone(&semaphore);
        let bytes_done = Arc::clone(&bytes_done);
        let files_done = Arc::clone(&files_done);
        let on_progress = Arc::clone(&on_progress);
        let cancel = batch_cancel.clone();
        set.spawn(async move {
            let _permit = semaphore
                .acquire_owned()
                .await
                .map_err(|_| DownloadError::Cancelled)?;
            let result = fetch_one(&http, &item, options, &cancel, &bytes_done).await?;
            let done = files_done.fetch_add(1, Ordering::Relaxed) + 1;
            on_progress(DownloadProgress {
                files_done: done,
                files_total,
                bytes_done: bytes_done.load(Ordering::Relaxed),
                bytes_total,
            });
            Ok::<_, DownloadError>(result)
        });
    }

    let mut report = DownloadReport::default();
    let mut first_error = None;
    while let Some(joined) = set.join_next().await {
        let outcome = joined.unwrap_or(Err(DownloadError::Cancelled));
        match outcome {
            Ok(Some(bytes)) => {
                report.downloaded += 1;
                report.bytes += bytes;
            }
            Ok(None) => report.skipped += 1,
            Err(err) => {
                if first_error.is_none() {
                    batch_cancel.cancel();
                    first_error = Some(err);
                }
            }
        }
    }
    match first_error {
        // A user cancel wins over the errors it caused in other transfers.
        Some(_) if cancel.is_cancelled() => Err(DownloadError::Cancelled),
        Some(err) => Err(err),
        None => Ok(report),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn hashes_files_as_lower_hex() {
        let dir = tempfile::tempdir().unwrap();
        let path = dir.path().join("a.txt");
        std::fs::write(&path, b"abc").unwrap();
        assert_eq!(
            sha1_file(&path).unwrap(),
            "a9993e364706816aba3e25717850c26c9cd0d89d"
        );
    }

    #[test]
    fn validity_checks_size_and_optionally_hash() {
        let dir = tempfile::tempdir().unwrap();
        let path = dir.path().join("a.txt");
        std::fs::write(&path, b"abc").unwrap();
        let mut item = DownloadItem {
            url: "https://example.invalid/a".into(),
            path: path.clone(),
            sha1: Some("0000000000000000000000000000000000000000".into()),
            size: Some(3),
        };
        assert!(is_valid(&item, false));
        assert!(!is_valid(&item, true));
        item.sha1 = Some("A9993E364706816ABA3E25717850C26C9CD0D89D".into());
        assert!(is_valid(&item, true));
        item.size = Some(4);
        assert!(!is_valid(&item, false));
        item.path = dir.path().join("missing");
        assert!(!is_valid(&item, false));
    }

    #[test]
    fn part_file_sits_next_to_the_target() {
        assert_eq!(
            part_path(Path::new("C:/x/lib.jar")),
            PathBuf::from("C:/x/lib.jar.part")
        );
    }

    #[tokio::test]
    async fn empty_batches_succeed_and_cancel_is_reported() {
        let http = reqwest::Client::new();
        let cancel = CancellationToken::new();
        let report = download_all(
            &http,
            Vec::new(),
            DownloadOptions::default(),
            &cancel,
            |_| {},
        )
        .await
        .unwrap();
        assert_eq!(report, DownloadReport::default());

        let dir = tempfile::tempdir().unwrap();
        cancel.cancel();
        let item = DownloadItem {
            url: "https://example.invalid/a".into(),
            path: dir.path().join("a"),
            sha1: None,
            size: None,
        };
        let result = download_all(
            &http,
            vec![item],
            DownloadOptions::default(),
            &cancel,
            |_| {},
        )
        .await;
        assert!(matches!(result, Err(DownloadError::Cancelled)));
    }
}

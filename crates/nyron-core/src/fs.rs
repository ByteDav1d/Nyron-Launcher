//! Safe file operations: atomic writes, corrupt-file backups and path traversal protection.

use std::fs::{self, File};
use std::io::Write;
use std::path::{Path, PathBuf};
use std::time::Duration;

use time::OffsetDateTime;
use time::macros::format_description;

use crate::CoreError;

/// How often a rename is attempted before giving up (virus scanners briefly lock new files).
const RENAME_ATTEMPTS: u32 = 6;
/// Base delay between rename attempts; doubled on every retry.
const RENAME_BASE_DELAY: Duration = Duration::from_millis(25);

/// Creates `dir` and all missing parents.
pub fn ensure_dir(dir: &Path) -> Result<(), CoreError> {
    fs::create_dir_all(dir).map_err(|err| CoreError::io(dir, err))
}

/// Writes `contents` to `path` atomically: write to a temporary sibling file, flush it to disk,
/// then rename it over the target. Readers never observe a half-written file.
pub fn atomic_write(path: &Path, contents: &[u8]) -> Result<(), CoreError> {
    let parent = path
        .parent()
        .filter(|parent| !parent.as_os_str().is_empty())
        .unwrap_or_else(|| Path::new("."));
    ensure_dir(parent)?;

    let file_name = path
        .file_name()
        .map(|name| name.to_string_lossy().into_owned())
        .unwrap_or_default();
    let tmp_path = parent.join(format!(
        ".{file_name}.{}.tmp",
        uuid::Uuid::new_v4().simple()
    ));

    let write_result = (|| {
        let mut file = File::create(&tmp_path)?;
        file.write_all(contents)?;
        file.sync_all()
    })();
    if let Err(err) = write_result {
        let _ = fs::remove_file(&tmp_path);
        return Err(CoreError::io(&tmp_path, err));
    }

    rename_with_retry(&tmp_path, path).inspect_err(|_| {
        let _ = fs::remove_file(&tmp_path);
    })
}

/// Serialises `value` as pretty JSON and writes it atomically.
pub fn atomic_write_json<T: serde::Serialize>(path: &Path, value: &T) -> Result<(), CoreError> {
    let mut bytes = serde_json::to_vec_pretty(value).map_err(|err| CoreError::json(path, err))?;
    bytes.push(b'\n');
    atomic_write(path, &bytes)
}

/// Renames `from` to `to` (replacing `to`), retrying with a short backoff on failure.
pub fn rename_with_retry(from: &Path, to: &Path) -> Result<(), CoreError> {
    let mut delay = RENAME_BASE_DELAY;
    let mut attempt = 1;
    loop {
        match fs::rename(from, to) {
            Ok(()) => return Ok(()),
            Err(err) if attempt < RENAME_ATTEMPTS && err.kind() != std::io::ErrorKind::NotFound => {
                tracing::debug!(
                    "rename {} -> {} failed (attempt {attempt}): {err}",
                    from.display(),
                    to.display()
                );
                std::thread::sleep(delay);
                delay *= 2;
                attempt += 1;
            }
            Err(err) => return Err(CoreError::io(to, err)),
        }
    }
}

/// Moves a damaged file aside as `<name>.corrupt-<UTC timestamp>` so it is never silently lost.
/// Returns the backup path.
pub fn backup_corrupt(path: &Path) -> Result<PathBuf, CoreError> {
    let stamp = OffsetDateTime::now_utc()
        .format(format_description!(
            "[year][month][day]T[hour][minute][second]Z"
        ))
        .unwrap_or_else(|_| "unknown".to_owned());
    let file_name = path
        .file_name()
        .map(|name| name.to_string_lossy().into_owned())
        .unwrap_or_default();
    let mut backup = path.with_file_name(format!("{file_name}.corrupt-{stamp}"));
    let mut counter = 1;
    while backup.exists() {
        backup = path.with_file_name(format!("{file_name}.corrupt-{stamp}-{counter}"));
        counter += 1;
    }
    rename_with_retry(path, &backup)?;
    Ok(backup)
}

/// Why [`safe_join`] rejected a path.
#[derive(Debug, Clone, PartialEq, Eq, thiserror::Error)]
pub enum UnsafePathError {
    #[error("path is empty")]
    Empty,
    #[error("absolute or rooted path not allowed: {0:?}")]
    Absolute(String),
    #[error("parent directory traversal not allowed: {0:?}")]
    ParentTraversal(String),
    #[error("drive letters and alternate data streams not allowed: {0:?}")]
    Colon(String),
    #[error("invalid character {character:?} in path: {input:?}")]
    InvalidCharacter { input: String, character: char },
    #[error("reserved Windows name not allowed: {0:?}")]
    ReservedName(String),
    #[error("path component must not end with a dot or space: {0:?}")]
    TrailingDotOrSpace(String),
}

/// Reserved Windows device names (case-insensitive, also with any extension).
const RESERVED_NAMES: &[&str] = &["CON", "PRN", "AUX", "NUL", "CONIN$", "CONOUT$"];

/// Joins an untrusted relative path (from archives, API responses, modpack indexes) onto `base`.
///
/// Rejects empty paths, absolute/rooted paths, UNC paths, drive letters, alternate data
/// streams (`:`), `..` components, characters Windows forbids in file names, reserved device
/// names (`CON`, `NUL`, `COM1`, â€¦) and components ending in a dot or space. Both `/` and `\`
/// are treated as separators.
pub fn safe_join(base: &Path, relative: &str) -> Result<PathBuf, UnsafePathError> {
    if relative.is_empty() {
        return Err(UnsafePathError::Empty);
    }
    if relative.starts_with(['/', '\\']) {
        return Err(UnsafePathError::Absolute(relative.to_owned()));
    }

    let mut joined = base.to_path_buf();
    let mut pushed_any = false;
    for component in relative.split(['/', '\\']) {
        match component {
            "" | "." => {}
            ".." => return Err(UnsafePathError::ParentTraversal(relative.to_owned())),
            _ => {
                validate_component(component, relative)?;
                joined.push(component);
                pushed_any = true;
            }
        }
    }
    if pushed_any {
        Ok(joined)
    } else {
        Err(UnsafePathError::Empty)
    }
}

fn validate_component(component: &str, input: &str) -> Result<(), UnsafePathError> {
    for character in component.chars() {
        if character == ':' {
            return Err(UnsafePathError::Colon(input.to_owned()));
        }
        if character.is_control() || matches!(character, '<' | '>' | '"' | '|' | '?' | '*') {
            return Err(UnsafePathError::InvalidCharacter {
                input: input.to_owned(),
                character,
            });
        }
    }
    if component.ends_with(['.', ' ']) {
        return Err(UnsafePathError::TrailingDotOrSpace(input.to_owned()));
    }
    let stem = component
        .split('.')
        .next()
        .unwrap_or(component)
        .trim_end()
        .to_ascii_uppercase();
    if is_reserved_name(&stem) {
        return Err(UnsafePathError::ReservedName(input.to_owned()));
    }
    Ok(())
}

fn is_reserved_name(stem_upper: &str) -> bool {
    if RESERVED_NAMES.contains(&stem_upper) {
        return true;
    }
    for prefix in ["COM", "LPT"] {
        if let Some(rest) = stem_upper.strip_prefix(prefix) {
            let mut chars = rest.chars();
            if let (Some(digit), None) = (chars.next(), chars.next())
                && (digit.is_ascii_digit() || matches!(digit, '¹' | '²' | '³'))
            {
                return true;
            }
        }
    }
    false
}

#[cfg(test)]
mod tests {
    use super::*;
    use pretty_assertions::assert_eq;

    fn base() -> PathBuf {
        PathBuf::from("C:/Users/Jörg Müller/NyronClient/profiles/p1/minecraft")
    }

    #[test]
    fn joins_normal_relative_paths() {
        assert_eq!(
            safe_join(&base(), "mods/sodium.jar").unwrap(),
            base().join("mods").join("sodium.jar")
        );
        assert_eq!(
            safe_join(&base(), r"config\sub dir\ä ö ü.json").unwrap(),
            base().join("config").join("sub dir").join("ä ö ü.json")
        );
        assert_eq!(
            safe_join(&base(), "./a//b").unwrap(),
            base().join("a").join("b")
        );
        assert_eq!(
            safe_join(&base(), "CONSOLE.txt").unwrap(),
            base().join("CONSOLE.txt")
        );
        assert_eq!(safe_join(&base(), "COM10").unwrap(), base().join("COM10"));
    }

    #[test]
    fn rejects_malicious_paths() {
        type Check = fn(&UnsafePathError) -> bool;
        let cases: &[(&str, Check)] = &[
            ("", |e| matches!(e, UnsafePathError::Empty)),
            ("./", |e| matches!(e, UnsafePathError::Empty)),
            (r"..\evil.dll", |e| {
                matches!(e, UnsafePathError::ParentTraversal(_))
            }),
            ("mods/../../evil", |e| {
                matches!(e, UnsafePathError::ParentTraversal(_))
            }),
            (r"C:\Windows\System32", |e| {
                matches!(e, UnsafePathError::Colon(_))
            }),
            (r"\\server\share\x", |e| {
                matches!(e, UnsafePathError::Absolute(_))
            }),
            ("/etc/passwd", |e| matches!(e, UnsafePathError::Absolute(_))),
            ("a:b", |e| matches!(e, UnsafePathError::Colon(_))),
            ("file.txt:stream", |e| {
                matches!(e, UnsafePathError::Colon(_))
            }),
            ("CON", |e| matches!(e, UnsafePathError::ReservedName(_))),
            ("mods/con.txt", |e| {
                matches!(e, UnsafePathError::ReservedName(_))
            }),
            ("NUL", |e| matches!(e, UnsafePathError::ReservedName(_))),
            ("com1", |e| matches!(e, UnsafePathError::ReservedName(_))),
            ("LPT9.log", |e| {
                matches!(e, UnsafePathError::ReservedName(_))
            }),
            ("trailing.", |e| {
                matches!(e, UnsafePathError::TrailingDotOrSpace(_))
            }),
            ("trailing ", |e| {
                matches!(e, UnsafePathError::TrailingDotOrSpace(_))
            }),
            ("what?.txt", |e| {
                matches!(e, UnsafePathError::InvalidCharacter { .. })
            }),
            ("bad\u{0}.txt", |e| {
                matches!(e, UnsafePathError::InvalidCharacter { .. })
            }),
        ];
        for (input, check) in cases {
            let err = safe_join(&base(), input).expect_err(input);
            assert!(check(&err), "unexpected error for {input:?}: {err:?}");
        }
    }

    #[test]
    fn atomic_write_creates_and_replaces() {
        let temp = tempfile::tempdir().unwrap();
        let target = temp.path().join("Jörg Müller").join("settings.json");
        atomic_write(&target, b"first").unwrap();
        assert_eq!(fs::read(&target).unwrap(), b"first");
        atomic_write(&target, b"second").unwrap();
        assert_eq!(fs::read(&target).unwrap(), b"second");
        let leftovers: Vec<_> = fs::read_dir(target.parent().unwrap())
            .unwrap()
            .flatten()
            .filter(|entry| entry.file_name().to_string_lossy().ends_with(".tmp"))
            .collect();
        assert!(leftovers.is_empty(), "temporary files left behind");
    }

    #[test]
    fn backup_corrupt_moves_file_aside() {
        let temp = tempfile::tempdir().unwrap();
        let target = temp.path().join("settings.json");
        fs::write(&target, b"{broken").unwrap();
        let backup = backup_corrupt(&target).unwrap();
        assert!(!target.exists());
        assert_eq!(fs::read(&backup).unwrap(), b"{broken");
        assert!(
            backup
                .file_name()
                .unwrap()
                .to_string_lossy()
                .starts_with("settings.json.corrupt-")
        );
    }
}

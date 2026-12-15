//! The user's own background image: imported into `backgrounds\` under a launcher-chosen name.

use std::path::{Path, PathBuf};

use crate::CoreError;
use crate::fs::atomic_write;

use super::model::is_background_file_name;

/// Largest accepted background image (decoding cost and memory stay reasonable).
pub const MAX_BACKGROUND_BYTES: usize = 16 * 1024 * 1024;

/// Image type detected from the file content (never from the extension the user gave it).
fn image_extension(bytes: &[u8]) -> Option<&'static str> {
    const PNG: &[u8] = b"\x89PNG\r\n\x1a\n";
    if bytes.starts_with(PNG) {
        return Some("png");
    }
    if bytes.starts_with(&[0xFF, 0xD8, 0xFF]) {
        return Some("jpg");
    }
    if bytes.len() >= 12 && &bytes[0..4] == b"RIFF" && &bytes[8..12] == b"WEBP" {
        return Some("webp");
    }
    None
}

/// Copies an image into `dir` as `custom-<stamp>.<ext>` and removes older custom images.
/// A new name per import keeps the web view from showing a cached older picture.
/// Returns the new file name for `Appearance::custom_background`.
pub fn import_background(dir: &Path, bytes: &[u8], stamp: u64) -> Result<String, CoreError> {
    if bytes.len() > MAX_BACKGROUND_BYTES {
        return Err(CoreError::InvalidSettings(format!(
            "background image is larger than {} MB",
            MAX_BACKGROUND_BYTES / 1024 / 1024
        )));
    }
    let Some(extension) = image_extension(bytes) else {
        return Err(CoreError::InvalidSettings(
            "background image must be PNG, JPEG or WebP".into(),
        ));
    };
    let name = format!("custom-{stamp}.{extension}");
    atomic_write(&dir.join(&name), bytes)?;
    remove_backgrounds_except(dir, Some(&name))?;
    Ok(name)
}

/// Deletes every launcher-named background in `dir` except `keep`. Other files stay untouched.
pub fn remove_backgrounds_except(dir: &Path, keep: Option<&str>) -> Result<(), CoreError> {
    let entries = match std::fs::read_dir(dir) {
        Ok(entries) => entries,
        Err(err) if err.kind() == std::io::ErrorKind::NotFound => return Ok(()),
        Err(err) => return Err(CoreError::io(dir, err)),
    };
    for entry in entries.flatten() {
        let name = entry.file_name().to_string_lossy().into_owned();
        if is_background_file_name(&name) && Some(name.as_str()) != keep {
            let path = entry.path();
            match std::fs::remove_file(&path) {
                Ok(()) => {}
                Err(err) if err.kind() == std::io::ErrorKind::NotFound => {}
                Err(err) => return Err(CoreError::io(&path, err)),
            }
        }
    }
    Ok(())
}

/// Absolute path of a configured background, if the name is valid and the file exists.
pub fn background_path(dir: &Path, name: &str) -> Option<PathBuf> {
    if !is_background_file_name(name) {
        return None;
    }
    let path = dir.join(name);
    path.is_file().then_some(path)
}

#[cfg(test)]
mod tests {
    use super::*;

    const PNG: &[u8] = b"\x89PNG\r\n\x1a\n rest of a png";

    #[test]
    fn detects_type_from_content() {
        assert_eq!(image_extension(PNG), Some("png"));
        assert_eq!(image_extension(&[0xFF, 0xD8, 0xFF, 0xE0]), Some("jpg"));
        assert_eq!(image_extension(b"RIFF\0\0\0\0WEBPVP8 "), Some("webp"));
        assert_eq!(image_extension(b"GIF89a"), None);
        assert_eq!(image_extension(b""), None);
    }

    #[test]
    fn import_replaces_older_images_and_keeps_foreign_files() {
        let dir = tempfile::tempdir().unwrap();
        std::fs::write(dir.path().join("notes.txt"), "keep").unwrap();
        let first = import_background(dir.path(), PNG, 1).unwrap();
        assert_eq!(first, "custom-1.png");
        let second = import_background(dir.path(), &[0xFF, 0xD8, 0xFF, 0xE0], 2).unwrap();
        assert_eq!(second, "custom-2.jpg");
        assert!(!dir.path().join(&first).exists());
        assert!(dir.path().join(&second).exists());
        assert!(dir.path().join("notes.txt").exists());
        assert_eq!(
            background_path(dir.path(), &second),
            Some(dir.path().join(&second))
        );
    }

    #[test]
    fn rejects_unknown_types_and_oversized_files() {
        let dir = tempfile::tempdir().unwrap();
        assert!(import_background(dir.path(), b"GIF89a....", 1).is_err());
        let mut huge = PNG.to_vec();
        huge.resize(MAX_BACKGROUND_BYTES + 1, 0);
        assert!(import_background(dir.path(), &huge, 1).is_err());
    }

    #[test]
    fn background_path_ignores_foreign_names() {
        let dir = tempfile::tempdir().unwrap();
        std::fs::write(dir.path().join("other.png"), PNG).unwrap();
        assert_eq!(background_path(dir.path(), "other.png"), None);
        assert_eq!(background_path(dir.path(), "custom-9.png"), None);
    }
}

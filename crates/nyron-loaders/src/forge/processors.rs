//! Runs the processor steps of a Forge/`NeoForge` install profile (client side).
//!
//! The token grammar of [`replace_tokens`] (`{KEY}`, `'literal'`, `\` escapes) is adapted from
//! the `NoRisk` Client launcher (GPL-3.0), which follows the official installer.
//!
//! Semantics:
//! - `data` values: `[maven:coordinate]` → library path, `'text'` → literal, anything else →
//!   file extracted from the installer (`/data/client.lzma`).
//! - Built-in keys: `SIDE`, `MINECRAFT_JAR`, `MINECRAFT_VERSION`, `ROOT`, `INSTALLER`,
//!   `LIBRARY_DIR`.
//! - A processor whose declared outputs all exist with the expected SHA-1 is skipped, so a
//!   repeated install does not patch again.

use std::collections::HashMap;
use std::hash::BuildHasher;
use std::io::Read;
use std::path::{Path, PathBuf};
use std::process::Stdio;

use nyron_core::CoreError;
use nyron_core::download::sha1_file;
use tokio_util::sync::CancellationToken;

use super::{InstallProfile, Processor, maven_path};
use crate::LoaderError;

/// Class path separator on Windows.
const SEPARATOR: &str = ";";
/// `CREATE_NO_WINDOW`: no console window flashes up for each processor.
#[cfg(windows)]
const CREATE_NO_WINDOW: u32 = 0x0800_0000;
/// Characters of processor output kept in an error message.
const ERROR_TAIL: usize = 2000;

/// Everything the processors refer to.
#[derive(Debug, Clone)]
pub struct ProcessorContext {
    /// `java.exe` used to run the processors.
    pub java: PathBuf,
    pub libraries: PathBuf,
    /// The vanilla client jar.
    pub minecraft_jar: PathBuf,
    pub minecraft_version: String,
    /// Root of the game files (`meta\`).
    pub root: PathBuf,
    pub installer: PathBuf,
    /// Folder the installer's `data/` entries were extracted to.
    pub data_root: PathBuf,
}

fn processor_error(processor: &Processor, message: impl Into<String>) -> LoaderError {
    LoaderError::Processor {
        jar: processor.jar.clone(),
        message: message.into(),
    }
}

fn library(ctx: &ProcessorContext, coordinate: &str) -> Result<PathBuf, LoaderError> {
    maven_path(coordinate)
        .map(|relative| ctx.libraries.join(relative))
        .ok_or_else(|| LoaderError::Installer(format!("bad coordinate {coordinate}")))
}

fn text(path: &Path) -> String {
    path.to_string_lossy().into_owned()
}

/// Resolves the `data` table for the client plus the built-in keys.
pub fn resolve_data(
    profile: &InstallProfile,
    ctx: &ProcessorContext,
) -> Result<HashMap<String, String>, LoaderError> {
    let mut values = HashMap::from([
        ("SIDE".to_owned(), "client".to_owned()),
        ("MINECRAFT_JAR".to_owned(), text(&ctx.minecraft_jar)),
        (
            "MINECRAFT_VERSION".to_owned(),
            ctx.minecraft_version.clone(),
        ),
        ("ROOT".to_owned(), text(&ctx.root)),
        ("INSTALLER".to_owned(), text(&ctx.installer)),
        ("LIBRARY_DIR".to_owned(), text(&ctx.libraries)),
    ]);
    for (key, value) in &profile.data {
        let raw = value.client.as_str();
        let resolved = if let Some(coordinate) =
            raw.strip_prefix('[').and_then(|r| r.strip_suffix(']'))
        {
            text(&library(ctx, coordinate)?)
        } else if let Some(literal) = raw.strip_prefix('\'').and_then(|r| r.strip_suffix('\'')) {
            literal.to_owned()
        } else {
            let relative = raw.trim_start_matches('/');
            if !super::stays_inside(relative) {
                return Err(LoaderError::Installer(format!("bad data path {raw}")));
            }
            text(&ctx.data_root.join(relative))
        };
        values.insert(key.clone(), resolved);
    }
    Ok(values)
}

/// Replaces `{KEY}` tokens; `'…'` is copied literally and `\` escapes the next character.
pub fn replace_tokens<S: BuildHasher>(
    arg: &str,
    values: &HashMap<String, String, S>,
) -> Result<String, LoaderError> {
    let bad = |what: &str| LoaderError::Installer(format!("{what} in processor argument {arg}"));
    let mut out = String::new();
    let mut chars = arg.chars();
    while let Some(c) = chars.next() {
        match c {
            '\\' => out.push(chars.next().ok_or_else(|| bad("bad escape"))?),
            '{' | '\'' => {
                let end = if c == '{' { '}' } else { '\'' };
                let mut key = String::new();
                let mut closed = false;
                while let Some(d) = chars.next() {
                    match d {
                        '\\' => key.push(chars.next().ok_or_else(|| bad("bad escape"))?),
                        d if d == end => {
                            closed = true;
                            break;
                        }
                        d => key.push(d),
                    }
                }
                if !closed {
                    return Err(bad("unclosed token"));
                }
                if c == '\'' {
                    out.push_str(&key);
                } else {
                    let value = values
                        .get(&key)
                        .ok_or_else(|| bad(&format!("unknown key {key}")))?;
                    out.push_str(value);
                }
            }
            c => out.push(c),
        }
    }
    Ok(out)
}

/// A processor argument: `[coordinate]` is a library path, everything else goes through
/// [`replace_tokens`].
pub fn resolve_arg<S: BuildHasher>(
    arg: &str,
    ctx: &ProcessorContext,
    values: &HashMap<String, String, S>,
) -> Result<String, LoaderError> {
    match arg.strip_prefix('[').and_then(|r| r.strip_suffix(']')) {
        Some(coordinate) => Ok(text(&library(ctx, coordinate)?)),
        None => replace_tokens(arg, values),
    }
}

/// `Main-Class` from the jar's manifest.
pub fn main_class(jar: &Path) -> Result<String, LoaderError> {
    let file = std::fs::File::open(jar).map_err(|e| CoreError::io(jar, e))?;
    let mut archive =
        zip::ZipArchive::new(file).map_err(|e| LoaderError::Installer(e.to_string()))?;
    let mut manifest = String::new();
    archive
        .by_name("META-INF/MANIFEST.MF")
        .map_err(|e| LoaderError::Installer(format!("{}: {e}", jar.display())))?
        .read_to_string(&mut manifest)
        .map_err(|e| CoreError::io(jar, e))?;
    manifest
        .lines()
        .find_map(|line| line.strip_prefix("Main-Class:"))
        .map(|value| value.trim().to_owned())
        .filter(|value| !value.is_empty())
        .ok_or_else(|| LoaderError::Installer(format!("{} has no Main-Class", jar.display())))
}

/// Whether every declared output already exists with its expected hash.
fn outputs_current(
    processor: &Processor,
    ctx: &ProcessorContext,
    values: &HashMap<String, String>,
) -> Result<bool, LoaderError> {
    if processor.outputs.is_empty() {
        return Ok(false);
    }
    for (path, sha1) in &processor.outputs {
        let path = PathBuf::from(resolve_arg(path, ctx, values)?);
        let expected = resolve_arg(sha1, ctx, values)?;
        if !path.is_file() || !sha1_file(&path)?.eq_ignore_ascii_case(&expected) {
            return Ok(false);
        }
    }
    Ok(true)
}

fn tail(bytes: &[u8]) -> String {
    let text = String::from_utf8_lossy(bytes);
    let trimmed = text.trim();
    let start = trimmed
        .char_indices()
        .rev()
        .nth(ERROR_TAIL)
        .map_or(0, |(index, _)| index);
    trimmed[start..].to_owned()
}

async fn run_one(
    processor: &Processor,
    ctx: &ProcessorContext,
    values: &HashMap<String, String>,
    cancel: &CancellationToken,
) -> Result<(), LoaderError> {
    let jar = library(ctx, &processor.jar)?;
    let main = main_class(&jar)?;
    let mut classpath = processor
        .classpath
        .iter()
        .map(|entry| library(ctx, entry).map(|p| text(&p)))
        .collect::<Result<Vec<_>, _>>()?;
    classpath.push(text(&jar));
    let args = processor
        .args
        .iter()
        .map(|arg| resolve_arg(arg, ctx, values))
        .collect::<Result<Vec<_>, _>>()?;

    tracing::info!("running processor {} ({main})", processor.jar);
    let mut command = tokio::process::Command::new(&ctx.java);
    command
        .arg("-cp")
        .arg(classpath.join(SEPARATOR))
        .arg(&main)
        .args(&args)
        .current_dir(&ctx.root)
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .kill_on_drop(true);
    #[cfg(windows)]
    command.creation_flags(CREATE_NO_WINDOW);
    let child = command
        .spawn()
        .map_err(|e| processor_error(processor, format!("cannot start java: {e}")))?;
    let output = tokio::select! {
        output = child.wait_with_output() => output.map_err(|e| processor_error(processor, e.to_string()))?,
        () = cancel.cancelled() => return Err(LoaderError::Cancelled),
    };
    if !output.status.success() {
        let mut detail = tail(&output.stderr);
        if detail.is_empty() {
            detail = tail(&output.stdout);
        }
        return Err(processor_error(
            processor,
            format!("exit status {}: {detail}", output.status),
        ));
    }
    tracing::debug!("processor output: {}", tail(&output.stdout));

    for (path, sha1) in &processor.outputs {
        let path = PathBuf::from(resolve_arg(path, ctx, values)?);
        let expected = resolve_arg(sha1, ctx, values)?;
        let actual = sha1_file(&path).map_err(|_| {
            processor_error(processor, format!("missing output {}", path.display()))
        })?;
        if !actual.eq_ignore_ascii_case(&expected) {
            return Err(processor_error(
                processor,
                format!("output {} has an unexpected hash", path.display()),
            ));
        }
    }
    Ok(())
}

/// Runs all client processors in order. `on_step(done, total)` is called before each step and
/// once at the end.
pub async fn run(
    profile: &InstallProfile,
    ctx: &ProcessorContext,
    cancel: &CancellationToken,
    on_step: impl Fn(u64, u64),
) -> Result<(), LoaderError> {
    let values = resolve_data(profile, ctx)?;
    let steps: Vec<&Processor> = profile
        .processors
        .iter()
        .filter(|p| p.runs_on_client())
        .collect();
    let total = steps.len() as u64;
    for (done, processor) in (0_u64..).zip(steps) {
        on_step(done, total);
        if cancel.is_cancelled() {
            return Err(LoaderError::Cancelled);
        }
        if outputs_current(processor, ctx, &values)? {
            tracing::info!("processor {} is up to date", processor.jar);
            continue;
        }
        run_one(processor, ctx, &values, cancel).await?;
    }
    on_step(total, total);
    Ok(())
}

#[cfg(test)]
mod tests {
    use pretty_assertions::assert_eq;

    use super::super::SidedValue;
    use super::*;

    fn ctx() -> ProcessorContext {
        ProcessorContext {
            java: PathBuf::from("java"),
            libraries: PathBuf::from("L"),
            minecraft_jar: PathBuf::from("V/1.20.1.jar"),
            minecraft_version: "1.20.1".into(),
            root: PathBuf::from("R"),
            installer: PathBuf::from("I.jar"),
            data_root: PathBuf::from("D"),
        }
    }

    fn profile() -> InstallProfile {
        let entry = |client: &str| SidedValue {
            client: client.into(),
            server: String::new(),
        };
        InstallProfile {
            data: HashMap::from([
                (
                    "MOJMAPS".into(),
                    entry("[net.minecraft:client:1.20.1:mappings@txt]"),
                ),
                ("PATCHED_SHA".into(), entry("'abc123'")),
                ("BINPATCH".into(), entry("/data/client.lzma")),
            ]),
            ..InstallProfile::default()
        }
    }

    #[test]
    fn resolves_data_entries() {
        let values = resolve_data(&profile(), &ctx()).unwrap();
        assert_eq!(
            PathBuf::from(&values["MOJMAPS"]),
            Path::new("L").join("net/minecraft/client/1.20.1/client-1.20.1-mappings.txt")
        );
        assert_eq!(values["PATCHED_SHA"], "abc123");
        assert_eq!(
            PathBuf::from(&values["BINPATCH"]),
            Path::new("D").join("data/client.lzma")
        );
        assert_eq!(values["SIDE"], "client");
        let mut evil = profile();
        evil.data.insert(
            "X".into(),
            SidedValue {
                client: "/../../x".into(),
                server: String::new(),
            },
        );
        assert!(resolve_data(&evil, &ctx()).is_err());
    }

    #[test]
    fn replaces_tokens_like_the_installer() {
        let values = HashMap::from([("SIDE".to_owned(), "client".to_owned())]);
        assert_eq!(
            replace_tokens("--side={SIDE}", &values).unwrap(),
            "--side=client"
        );
        assert_eq!(replace_tokens("'{SIDE}'", &values).unwrap(), "{SIDE}");
        assert_eq!(replace_tokens(r"a\{b", &values).unwrap(), "a{b");
        assert!(replace_tokens("{MISSING}", &values).is_err());
        assert!(replace_tokens("{SIDE", &values).is_err());
        assert!(replace_tokens("x\\", &values).is_err());
    }

    #[test]
    fn library_arguments_become_paths() {
        let c = ctx();
        assert_eq!(
            PathBuf::from(resolve_arg("[a.b:c:1]", &c, &HashMap::new()).unwrap()),
            Path::new("L").join("a/b/c/1/c-1.jar")
        );
    }

    #[test]
    fn reads_the_main_class() {
        use std::io::Write;
        let dir = tempfile::tempdir().unwrap();
        let jar = dir.path().join("p.jar");
        let mut zip = zip::ZipWriter::new(std::fs::File::create(&jar).unwrap());
        zip.start_file(
            "META-INF/MANIFEST.MF",
            zip::write::SimpleFileOptions::default(),
        )
        .unwrap();
        zip.write_all(b"Manifest-Version: 1.0\r\nMain-Class: net.minecraftforge.Tool\r\n")
            .unwrap();
        zip.finish().unwrap();
        assert_eq!(main_class(&jar).unwrap(), "net.minecraftforge.Tool");
    }

    #[test]
    fn up_to_date_outputs_are_detected() {
        let dir = tempfile::tempdir().unwrap();
        let out = dir.path().join("out.jar");
        std::fs::write(&out, b"patched").unwrap();
        let hash = sha1_file(&out).unwrap();
        let processor = Processor {
            sides: None,
            jar: "a:b:1".into(),
            classpath: Vec::new(),
            args: Vec::new(),
            outputs: HashMap::from([(
                out.to_string_lossy().replace('\\', "/"),
                format!("'{hash}'"),
            )]),
        };
        let values = HashMap::new();
        assert!(outputs_current(&processor, &ctx(), &values).unwrap());
        std::fs::write(&out, b"changed").unwrap();
        assert!(!outputs_current(&processor, &ctx(), &values).unwrap());
    }
}

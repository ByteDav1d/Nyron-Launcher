//! Runs the client-side processor steps of a Forge/`NeoForge` install profile.
//!
//! Every step is first resolved into a [`Step`]: the tool's jar, its class path, the expanded
//! arguments and the files it must produce. A step whose files all exist with the expected
//! SHA-1 is skipped, so repairing an installation does not patch again. After a step ran, its
//! files are checked.
//!
//! Values available to templates (see [`super::template`]):
//! - fixed: `SIDE` (`client`), `MINECRAFT_JAR`, `MINECRAFT_VERSION`, `ROOT`, `INSTALLER`,
//!   `LIBRARY_DIR`,
//! - every `data` entry of the profile, read for the client side: `[coordinate]` is a library
//!   file, `'text'` is the text itself, anything else is a file unpacked from the installer
//!   (`/data/client.lzma` → below the data folder).

use std::collections::HashMap;
use std::ffi::OsString;
use std::io::Read;
use std::path::{Path, PathBuf};
use std::process::Stdio;

use nyron_core::CoreError;
use nyron_core::download::sha1_file;
use nyron_core::fs::safe_join;
use tokio_util::sync::CancellationToken;

use super::coordinate::library_file;
use super::template::{expand, library_reference};
use super::{InstallProfile, Processor};
use crate::LoaderError;

/// Characters of a failed tool's output kept for the error message.
const OUTPUT_KEPT: usize = 2000;

/// Paths and versions the steps refer to.
#[derive(Debug, Clone)]
pub struct ProcessorContext {
    /// `java.exe` (console variant, so the tool's output can be read).
    pub java: PathBuf,
    pub libraries: PathBuf,
    /// The vanilla client jar.
    pub minecraft_jar: PathBuf,
    pub minecraft_version: String,
    /// Root of the game files; also the working folder of each tool.
    pub root: PathBuf,
    pub installer: PathBuf,
    /// Folder holding the unpacked `data/` entries.
    pub data_root: PathBuf,
}

/// Template values for one installation.
struct Values(HashMap<String, String>);

fn path_text(path: &Path) -> String {
    path.to_string_lossy().into_owned()
}

impl Values {
    fn collect(profile: &InstallProfile, ctx: &ProcessorContext) -> Result<Self, LoaderError> {
        let mut values: HashMap<String, String> = [
            ("SIDE", "client".to_owned()),
            ("MINECRAFT_JAR", path_text(&ctx.minecraft_jar)),
            ("MINECRAFT_VERSION", ctx.minecraft_version.clone()),
            ("ROOT", path_text(&ctx.root)),
            ("INSTALLER", path_text(&ctx.installer)),
            ("LIBRARY_DIR", path_text(&ctx.libraries)),
        ]
        .into_iter()
        .map(|(name, value)| (name.to_owned(), value))
        .collect();
        for (name, sided) in &profile.data {
            values.insert(name.clone(), data_value(&sided.client, ctx)?);
        }
        Ok(Self(values))
    }

    fn get(&self, name: &str) -> Option<&str> {
        self.0.get(name).map(String::as_str)
    }

    /// An argument, output path or hash with every reference resolved.
    fn resolve(&self, text: &str, ctx: &ProcessorContext) -> Result<String, LoaderError> {
        match library_reference(text) {
            Some(coordinate) => Ok(path_text(&library_file(&ctx.libraries, coordinate)?)),
            None => expand(text, |name| self.get(name)),
        }
    }
}

/// Meaning of one `data` value for the client.
fn data_value(raw: &str, ctx: &ProcessorContext) -> Result<String, LoaderError> {
    if let Some(coordinate) = library_reference(raw) {
        return Ok(path_text(&library_file(&ctx.libraries, coordinate)?));
    }
    if let Some(text) = raw
        .strip_prefix('\'')
        .and_then(|rest| rest.strip_suffix('\''))
    {
        return Ok(text.to_owned());
    }
    let unpacked = safe_join(&ctx.data_root, raw.trim_start_matches('/'))
        .map_err(|_| LoaderError::Installer(format!("data path outside its folder: {raw}")))?;
    Ok(path_text(&unpacked))
}

/// One processor with everything resolved.
#[derive(Debug)]
struct Step {
    /// Coordinate of the tool, used in messages.
    name: String,
    jar: PathBuf,
    classpath: Vec<PathBuf>,
    args: Vec<String>,
    /// Files the step must produce with their SHA-1.
    outputs: Vec<(PathBuf, String)>,
}

impl Step {
    fn resolve(
        processor: &Processor,
        values: &Values,
        ctx: &ProcessorContext,
    ) -> Result<Self, LoaderError> {
        let classpath = processor
            .classpath
            .iter()
            .map(|entry| library_file(&ctx.libraries, entry))
            .collect::<Result<_, _>>()?;
        let args = processor
            .args
            .iter()
            .map(|arg| values.resolve(arg, ctx))
            .collect::<Result<_, _>>()?;
        let outputs = processor
            .outputs
            .iter()
            .map(|(path, sha1)| {
                Ok((
                    PathBuf::from(values.resolve(path, ctx)?),
                    values.resolve(sha1, ctx)?,
                ))
            })
            .collect::<Result<_, LoaderError>>()?;
        Ok(Self {
            name: processor.jar.clone(),
            jar: library_file(&ctx.libraries, &processor.jar)?,
            classpath,
            args,
            outputs,
        })
    }

    fn failed(&self, message: impl Into<String>) -> LoaderError {
        LoaderError::Processor {
            jar: self.name.clone(),
            message: message.into(),
        }
    }

    /// The first output that is missing or differs, `None` when all match.
    fn stale_output(&self) -> Option<&Path> {
        self.outputs
            .iter()
            .find(|(path, sha1)| {
                sha1_file(path).map_or(true, |actual| !actual.eq_ignore_ascii_case(sha1))
            })
            .map(|(path, _)| path.as_path())
    }

    /// Whether running the step can be skipped.
    fn already_done(&self) -> bool {
        !self.outputs.is_empty() && self.stale_output().is_none()
    }

    fn class_path(&self) -> Result<OsString, LoaderError> {
        let entries = self.classpath.iter().chain(std::iter::once(&self.jar));
        std::env::join_paths(entries).map_err(|e| self.failed(format!("class path: {e}")))
    }

    async fn execute(
        &self,
        ctx: &ProcessorContext,
        cancel: &CancellationToken,
    ) -> Result<(), LoaderError> {
        let main_class = main_class(&self.jar)?;
        tracing::info!("running processor {} ({main_class})", self.name);
        let mut command = tokio::process::Command::new(&ctx.java);
        command
            .arg("-cp")
            .arg(self.class_path()?)
            .arg(&main_class)
            .args(&self.args)
            .current_dir(&ctx.root)
            .stdin(Stdio::null())
            .stdout(Stdio::piped())
            .stderr(Stdio::piped())
            .kill_on_drop(true);
        #[cfg(windows)]
        {
            /// Keeps a console window from opening for every tool.
            const CREATE_NO_WINDOW: u32 = 0x0800_0000;
            command.creation_flags(CREATE_NO_WINDOW);
        }
        let child = command
            .spawn()
            .map_err(|e| self.failed(format!("java could not be started: {e}")))?;
        let output = tokio::select! {
            finished = child.wait_with_output() => finished.map_err(|e| self.failed(e.to_string()))?,
            () = cancel.cancelled() => return Err(LoaderError::Cancelled),
        };
        if !output.status.success() {
            let stderr = last_chars(&output.stderr);
            let detail = if stderr.is_empty() {
                last_chars(&output.stdout)
            } else {
                stderr
            };
            return Err(self.failed(format!("{}: {detail}", output.status)));
        }
        tracing::debug!(
            "processor {} said: {}",
            self.name,
            last_chars(&output.stdout)
        );
        match self.stale_output() {
            None => Ok(()),
            Some(path) => Err(self.failed(format!(
                "{} is missing or has an unexpected hash",
                path.display()
            ))),
        }
    }
}

/// The end of a tool's output, as text.
fn last_chars(bytes: &[u8]) -> String {
    let text = String::from_utf8_lossy(bytes);
    let text = text.trim();
    let skip = text.chars().count().saturating_sub(OUTPUT_KEPT);
    text.chars().skip(skip).collect()
}

/// `Main-Class` of a jar's manifest (continuation lines included).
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
    manifest_value(&manifest, "Main-Class")
        .ok_or_else(|| LoaderError::Installer(format!("{} names no Main-Class", jar.display())))
}

/// A header of the manifest's main section; lines starting with a space continue the previous
/// line.
fn manifest_value(manifest: &str, header: &str) -> Option<String> {
    let mut value: Option<String> = None;
    for line in manifest.lines() {
        if line.is_empty() {
            break;
        }
        match (line.strip_prefix(' '), value.as_mut()) {
            (Some(more), Some(current)) => current.push_str(more),
            (Some(_), None) => {}
            (None, Some(_)) => break,
            (None, None) => {
                value = line
                    .split_once(':')
                    .filter(|(name, _)| name.eq_ignore_ascii_case(header))
                    .map(|(_, rest)| rest.trim_start().to_owned());
            }
        }
    }
    value
        .map(|v| v.trim_end().to_owned())
        .filter(|v| !v.is_empty())
}

/// Runs the client steps in order. `on_step(done, total)` is called before each step and once
/// at the end.
pub async fn run(
    profile: &InstallProfile,
    ctx: &ProcessorContext,
    cancel: &CancellationToken,
    on_step: impl Fn(u64, u64),
) -> Result<(), LoaderError> {
    let values = Values::collect(profile, ctx)?;
    let steps = profile
        .processors
        .iter()
        .filter(|processor| processor.runs_on_client())
        .map(|processor| Step::resolve(processor, &values, ctx))
        .collect::<Result<Vec<_>, _>>()?;
    let total = steps.len() as u64;
    for (done, step) in (0..total).zip(&steps) {
        on_step(done, total);
        if cancel.is_cancelled() {
            return Err(LoaderError::Cancelled);
        }
        if step.already_done() {
            tracing::info!("processor {} is up to date", step.name);
        } else {
            step.execute(ctx, cancel).await?;
        }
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

    fn client(value: &str) -> SidedValue {
        SidedValue {
            client: value.into(),
            server: String::new(),
        }
    }

    fn profile() -> InstallProfile {
        InstallProfile {
            data: HashMap::from([
                (
                    "MOJMAPS".into(),
                    client("[net.minecraft:client:1.20.1:mappings@txt]"),
                ),
                ("PATCHED_SHA".into(), client("'abc123'")),
                ("BINPATCH".into(), client("/data/client.lzma")),
            ]),
            ..InstallProfile::default()
        }
    }

    #[test]
    fn data_entries_become_paths_or_text() {
        let values = Values::collect(&profile(), &ctx()).unwrap();
        assert_eq!(
            PathBuf::from(values.get("MOJMAPS").unwrap()),
            Path::new("L")
                .join("net")
                .join("minecraft")
                .join("client")
                .join("1.20.1")
                .join("client-1.20.1-mappings.txt")
        );
        assert_eq!(values.get("PATCHED_SHA"), Some("abc123"));
        assert_eq!(
            PathBuf::from(values.get("BINPATCH").unwrap()),
            Path::new("D").join("data").join("client.lzma")
        );
        assert_eq!(values.get("SIDE"), Some("client"));
        assert_eq!(values.get("MINECRAFT_VERSION"), Some("1.20.1"));
    }

    #[test]
    fn data_paths_cannot_leave_their_folder() {
        let mut evil = profile();
        evil.data.insert("X".into(), client("/../../x"));
        assert!(Values::collect(&evil, &ctx()).is_err());
    }

    #[test]
    fn steps_resolve_arguments_and_class_path() {
        let processor = Processor {
            sides: None,
            jar: "a.b:tool:1".into(),
            classpath: vec!["a.b:dep:2".into()],
            args: vec![
                "--input".into(),
                "{BINPATCH}".into(),
                "[a.b:extra:3]".into(),
                "--side={SIDE}".into(),
            ],
            outputs: HashMap::new(),
        };
        let values = Values::collect(&profile(), &ctx()).unwrap();
        let step = Step::resolve(&processor, &values, &ctx()).unwrap();
        assert_eq!(
            step.jar,
            Path::new("L")
                .join("a")
                .join("b")
                .join("tool")
                .join("1")
                .join("tool-1.jar")
        );
        assert_eq!(step.classpath.len(), 1);
        assert_eq!(step.args[0], "--input");
        assert_eq!(
            PathBuf::from(&step.args[1]),
            Path::new("D").join("data").join("client.lzma")
        );
        assert_eq!(
            PathBuf::from(&step.args[2]),
            Path::new("L")
                .join("a")
                .join("b")
                .join("extra")
                .join("3")
                .join("extra-3.jar")
        );
        assert_eq!(step.args[3], "--side=client");
        assert!(!step.already_done());
    }

    #[test]
    fn steps_with_matching_outputs_are_skipped() {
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
        let values = Values::collect(&InstallProfile::default(), &ctx()).unwrap();
        let step = Step::resolve(&processor, &values, &ctx()).unwrap();
        assert!(step.already_done());
        std::fs::write(&out, b"changed").unwrap();
        assert!(!step.already_done());
        std::fs::remove_file(&out).unwrap();
        assert!(!step.already_done());
    }

    #[test]
    fn reads_main_class_from_the_manifest() {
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
    fn manifest_values_may_continue_on_the_next_line() {
        let manifest = "Manifest-Version: 1.0\r\nMain-Class: net.minecraftforge.installe\r\n rtools.Patcher\r\nX: y\r\n\r\nName: other\r\nMain-Class: wrong\r\n";
        assert_eq!(
            manifest_value(manifest, "Main-Class").as_deref(),
            Some("net.minecraftforge.installertools.Patcher")
        );
        assert_eq!(
            manifest_value("Manifest-Version: 1.0\r\n", "Main-Class"),
            None
        );
        assert_eq!(
            manifest_value("main-class: A\n", "Main-Class").as_deref(),
            Some("A")
        );
    }

    #[test]
    fn keeps_the_end_of_long_output() {
        let long = "x".repeat(OUTPUT_KEPT + 10) + "end";
        let kept = last_chars(long.as_bytes());
        assert_eq!(kept.chars().count(), OUTPUT_KEPT);
        assert!(kept.ends_with("end"));
        assert_eq!(last_chars(b"  short \n"), "short");
    }
}

//! Profiles on disk: one folder per profile below `profiles\`.
//!
//! All writes go through `atomic_write_json`; deleting moves the folder to the recycle bin so a
//! mistake can be undone in Explorer.

use std::path::{Path, PathBuf};

use nyron_core::CoreError;
use nyron_core::fs::{atomic_write, atomic_write_json, ensure_dir};
use nyron_core::paths::DataDirs;
use time::OffsetDateTime;
use uuid::Uuid;

use crate::ProfileError;

/// Sub-folders every game folder starts with (names as Minecraft and the loaders expect them).
const GAME_FOLDERS: [&str; 6] = [
    "mods",
    "resourcepacks",
    "shaderpacks",
    "saves",
    "screenshots",
    "config",
];
use crate::groups::{self, Group};
use crate::model::{
    NewProfile, PROFILE_SCHEMA_VERSION, Profile, ProfilePatch, clean_name, valid_block_name,
    validate_fields,
};

/// Largest accepted profile image.
pub const MAX_ICON_BYTES: usize = 1024 * 1024;

const PNG_SIGNATURE: &[u8] = b"\x89PNG\r\n\x1a\n";

/// Reads and writes profiles below the data root.
#[derive(Debug, Clone)]
pub struct ProfileStore {
    dirs: DataDirs,
}

impl ProfileStore {
    pub fn new(dirs: DataDirs) -> Self {
        Self { dirs }
    }

    fn profile_file(&self, id: Uuid) -> PathBuf {
        self.dirs.profile_dir(id).join("profile.json")
    }

    /// Path of the custom profile image (may not exist).
    pub fn icon_path(&self, id: Uuid) -> PathBuf {
        self.dirs.profile_dir(id).join("icon.png")
    }

    /// The game folder (`--gameDir`) of a profile.
    pub fn game_dir(&self, profile: &Profile) -> PathBuf {
        match (profile.shared_game_dir, profile.group_id) {
            (true, Some(group)) => self.dirs.shared_game_dir(group),
            _ => self.dirs.profile_game_dir(profile.id),
        }
    }

    /// All readable profiles, newest first. Unreadable files are skipped and logged – they are
    /// never deleted, so nothing is lost when a newer launcher version wrote them.
    pub fn list(&self) -> Result<Vec<Profile>, ProfileError> {
        let root = self.dirs.profiles_dir();
        let entries = match std::fs::read_dir(&root) {
            Ok(entries) => entries,
            Err(err) if err.kind() == std::io::ErrorKind::NotFound => return Ok(Vec::new()),
            Err(err) => return Err(CoreError::io(&root, err).into()),
        };
        let mut profiles: Vec<Profile> = entries
            .flatten()
            .filter_map(|entry| Uuid::parse_str(&entry.file_name().to_string_lossy()).ok())
            .filter_map(|id| match self.read(id) {
                Ok(profile) => Some(profile),
                Err(ProfileError::NotFound) => None,
                Err(err) => {
                    tracing::warn!("skipping profile {id}: {err}");
                    None
                }
            })
            .collect();
        profiles.sort_by_key(|p| std::cmp::Reverse(p.created_at));
        Ok(profiles)
    }

    fn read(&self, id: Uuid) -> Result<Profile, ProfileError> {
        let path = self.profile_file(id);
        let bytes = match std::fs::read(&path) {
            Ok(bytes) => bytes,
            Err(err) if err.kind() == std::io::ErrorKind::NotFound => {
                return Err(ProfileError::NotFound);
            }
            Err(err) => return Err(CoreError::io(&path, err).into()),
        };
        let profile: Profile =
            serde_json::from_slice(&bytes).map_err(|err| CoreError::json(&path, err))?;
        if profile.schema_version > PROFILE_SCHEMA_VERSION {
            return Err(ProfileError::Invalid(format!(
                "written by a newer launcher (schema {})",
                profile.schema_version
            )));
        }
        if profile.id != id {
            return Err(ProfileError::Invalid("id does not match its folder".into()));
        }
        Ok(profile)
    }

    /// One profile.
    pub fn get(&self, id: Uuid) -> Result<Profile, ProfileError> {
        self.read(id)
    }

    fn write(&self, profile: &Profile) -> Result<(), ProfileError> {
        atomic_write_json(&self.profile_file(profile.id), profile)?;
        Ok(())
    }

    fn ensure_group_exists(&self, group_id: Option<Uuid>) -> Result<(), ProfileError> {
        if let Some(id) = group_id
            && !self.groups()?.iter().any(|g| g.id == id)
        {
            return Err(ProfileError::Invalid("unknown group".into()));
        }
        Ok(())
    }

    /// Creates the profile folder and `profile.json`. Nothing is downloaded here.
    pub fn create(&self, new: NewProfile) -> Result<Profile, ProfileError> {
        let name = clean_name(&new.name).map_err(ProfileError::Invalid)?;
        validate_fields(&new.minecraft_version, &new.loader, new.memory_mb, "", None)
            .map_err(ProfileError::Invalid)?;
        self.ensure_group_exists(new.group_id)?;
        let profile = Profile {
            schema_version: PROFILE_SCHEMA_VERSION,
            id: Uuid::new_v4(),
            name,
            minecraft_version: new.minecraft_version.trim().to_owned(),
            loader: new.loader,
            group_id: new.group_id,
            shared_game_dir: new.shared_game_dir && new.group_id.is_some(),
            custom_icon: false,
            icon_block: None,
            memory_mb: new.memory_mb,
            java: crate::model::JavaSetting::Auto,
            jvm_args: String::new(),
            resolution: None,
            created_at: OffsetDateTime::now_utc(),
            last_played_at: None,
            play_time_secs: 0,
        };
        self.ensure_game_dirs(&profile)?;
        self.write(&profile)?;
        Ok(profile)
    }

    /// Creates the profile's game folder with its usual sub-folders (`mods`, `resourcepacks`,
    /// `shaderpacks`, `saves`, `screenshots`, `config`), so every profile has its own visible
    /// tree in the data folder before the game runs for the first time.
    pub fn ensure_game_dirs(&self, profile: &Profile) -> Result<(), ProfileError> {
        let game_dir = self.game_dir(profile);
        for folder in GAME_FOLDERS {
            ensure_dir(&game_dir.join(folder))?;
        }
        Ok(())
    }

    /// Applies a partial update.
    pub fn update(&self, id: Uuid, patch: ProfilePatch) -> Result<Profile, ProfileError> {
        let mut profile = self.read(id)?;
        if let Some(name) = patch.name {
            profile.name = clean_name(&name).map_err(ProfileError::Invalid)?;
        }
        if let Some(version) = patch.minecraft_version {
            version.trim().clone_into(&mut profile.minecraft_version);
        }
        if let Some(loader) = patch.loader {
            profile.loader = loader;
        }
        if let Some(group_id) = patch.group_id {
            self.ensure_group_exists(group_id)?;
            profile.group_id = group_id;
        }
        if let Some(shared) = patch.shared_game_dir {
            profile.shared_game_dir = shared;
        }
        if profile.group_id.is_none() {
            profile.shared_game_dir = false;
        }
        if let Some(memory) = patch.memory_mb {
            profile.memory_mb = memory;
        }
        if let Some(java) = patch.java {
            profile.java = java;
        }
        if let Some(args) = patch.jvm_args {
            args.trim().clone_into(&mut profile.jvm_args);
        }
        if let Some(resolution) = patch.resolution {
            profile.resolution = resolution;
        }
        if let Some(block) = patch.icon_block {
            if block.as_deref().is_some_and(|b| !valid_block_name(b)) {
                return Err(ProfileError::Invalid("unknown block".into()));
            }
            profile.icon_block = block;
        }
        validate_fields(
            &profile.minecraft_version,
            &profile.loader,
            profile.memory_mb,
            &profile.jvm_args,
            profile.resolution,
        )
        .map_err(ProfileError::Invalid)?;
        self.ensure_game_dirs(&profile)?;
        self.write(&profile)?;
        Ok(profile)
    }

    /// Copies a profile (including its own game folder) under a new id and name.
    pub fn duplicate(&self, id: Uuid, name: &str) -> Result<Profile, ProfileError> {
        let source = self.read(id)?;
        let mut copy = source.clone();
        copy.id = Uuid::new_v4();
        copy.name = clean_name(name).map_err(ProfileError::Invalid)?;
        copy.created_at = OffsetDateTime::now_utc();
        copy.last_played_at = None;
        copy.play_time_secs = 0;

        let target_dir = self.dirs.profile_dir(copy.id);
        let result = (|| {
            ensure_dir(&target_dir)?;
            if !copy.shared_game_dir {
                copy_dir(&self.game_dir(&source), &self.game_dir(&copy))?;
            }
            self.ensure_game_dirs(&copy)?;
            if source.custom_icon && self.icon_path(id).exists() {
                std::fs::copy(self.icon_path(id), self.icon_path(copy.id))
                    .map_err(|err| CoreError::io(self.icon_path(copy.id), err))?;
            }
            self.write(&copy)
        })();
        if let Err(err) = result {
            if let Err(cleanup) = std::fs::remove_dir_all(&target_dir) {
                tracing::warn!("could not clean up failed copy: {cleanup}");
            }
            return Err(err);
        }
        Ok(copy)
    }

    /// Moves the profile folder to the recycle bin. A shared game folder stays untouched.
    pub fn delete(&self, id: Uuid) -> Result<(), ProfileError> {
        self.read(id)?;
        trash::delete(self.dirs.profile_dir(id)).map_err(|err| ProfileError::Trash(err.to_string()))
    }

    /// Adds a finished game session to the statistics.
    pub fn record_session(
        &self,
        id: Uuid,
        ended_at: OffsetDateTime,
        seconds: u64,
    ) -> Result<Profile, ProfileError> {
        let mut profile = self.read(id)?;
        profile.last_played_at = Some(ended_at);
        profile.play_time_secs = profile.play_time_secs.saturating_add(seconds);
        self.write(&profile)?;
        Ok(profile)
    }

    /// Stores (`Some`) or removes (`None`) the custom profile image. Only PNG is accepted.
    pub fn set_icon(&self, id: Uuid, png: Option<&[u8]>) -> Result<Profile, ProfileError> {
        let mut profile = self.read(id)?;
        let path = self.icon_path(id);
        if let Some(bytes) = png {
            if bytes.len() > MAX_ICON_BYTES || !bytes.starts_with(PNG_SIGNATURE) {
                return Err(ProfileError::Invalid("not a PNG image up to 1 MB".into()));
            }
            atomic_write(&path, bytes)?;
            profile.custom_icon = true;
        } else {
            match std::fs::remove_file(&path) {
                Ok(()) => {}
                Err(err) if err.kind() == std::io::ErrorKind::NotFound => {}
                Err(err) => return Err(CoreError::io(&path, err).into()),
            }
            profile.custom_icon = false;
        }
        self.write(&profile)?;
        Ok(profile)
    }

    /// All groups.
    pub fn groups(&self) -> Result<Vec<Group>, ProfileError> {
        groups::load(&self.dirs.profile_groups_file())
    }

    /// Creates a group.
    pub fn create_group(&self, name: &str) -> Result<Group, ProfileError> {
        groups::create(&self.dirs.profile_groups_file(), name)
    }

    /// Returns the group with this name, creating it when needed.
    pub fn find_or_create_group(&self, name: &str) -> Result<Group, ProfileError> {
        groups::find_or_create(&self.dirs.profile_groups_file(), name)
    }

    /// Renames a group.
    pub fn rename_group(&self, id: Uuid, name: &str) -> Result<Group, ProfileError> {
        groups::rename(&self.dirs.profile_groups_file(), id, name)
    }

    /// Deletes a group; its profiles become ungrouped. Refused while a profile of the group
    /// uses the shared game folder, because that folder would silently disappear from view.
    pub fn delete_group(&self, id: Uuid) -> Result<(), ProfileError> {
        let members: Vec<Profile> = self
            .list()?
            .into_iter()
            .filter(|p| p.group_id == Some(id))
            .collect();
        if members.iter().any(|p| p.shared_game_dir) {
            return Err(ProfileError::Invalid(
                "a profile of this group uses the shared folder".into(),
            ));
        }
        groups::remove(&self.dirs.profile_groups_file(), id)?;
        for mut profile in members {
            profile.group_id = None;
            self.write(&profile)?;
        }
        Ok(())
    }
}

/// Recursively copies `from` into `to` (created if missing). Symlinks are skipped.
fn copy_dir(from: &Path, to: &Path) -> Result<(), CoreError> {
    ensure_dir(to)?;
    let entries = match std::fs::read_dir(from) {
        Ok(entries) => entries,
        Err(err) if err.kind() == std::io::ErrorKind::NotFound => return Ok(()),
        Err(err) => return Err(CoreError::io(from, err)),
    };
    for entry in entries {
        let entry = entry.map_err(|err| CoreError::io(from, err))?;
        let kind = entry
            .file_type()
            .map_err(|err| CoreError::io(entry.path(), err))?;
        let target = to.join(entry.file_name());
        if kind.is_dir() {
            copy_dir(&entry.path(), &target)?;
        } else if kind.is_file() {
            std::fs::copy(entry.path(), &target).map_err(|err| CoreError::io(&target, err))?;
        }
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use pretty_assertions::assert_eq;

    use super::*;
    use crate::model::{Loader, LoaderKind};

    fn store() -> (tempfile::TempDir, ProfileStore) {
        let dir = tempfile::tempdir().unwrap();
        let store = ProfileStore::new(DataDirs::from_root(dir.path()));
        (dir, store)
    }

    fn fabric(name: &str) -> NewProfile {
        NewProfile {
            name: name.into(),
            minecraft_version: "26.4".into(),
            loader: Loader {
                kind: LoaderKind::Fabric,
                version: Some("0.18.0".into()),
            },
            group_id: None,
            shared_game_dir: true,
            memory_mb: Some(4096),
        }
    }

    #[test]
    fn create_list_update() {
        let (_dir, store) = store();
        assert_eq!(store.list().unwrap(), Vec::<Profile>::new());

        let profile = store.create(fabric(" Fabric 26.4 ")).unwrap();
        assert_eq!(profile.name, "Fabric 26.4");
        assert!(!profile.shared_game_dir, "no group → no shared folder");
        assert!(store.game_dir(&profile).is_dir());
        for folder in [
            "mods",
            "resourcepacks",
            "shaderpacks",
            "saves",
            "screenshots",
        ] {
            assert!(
                store.game_dir(&profile).join(folder).is_dir(),
                "{folder} exists from the start"
            );
        }
        assert_eq!(store.list().unwrap(), vec![profile.clone()]);

        let updated = store
            .update(
                profile.id,
                ProfilePatch {
                    name: Some("PvP".into()),
                    memory_mb: Some(None),
                    jvm_args: Some(" -XX:+UseZGC ".into()),
                    icon_block: Some(Some("diamond_ore".into())),
                    ..ProfilePatch::default()
                },
            )
            .unwrap();
        assert_eq!(updated.icon_block.as_deref(), Some("diamond_ore"));
        let bad_block = ProfilePatch {
            icon_block: Some(Some("../stone".into())),
            ..ProfilePatch::default()
        };
        assert!(store.update(profile.id, bad_block).is_err());
        assert_eq!(updated.name, "PvP");
        assert_eq!(updated.memory_mb, None);
        assert_eq!(updated.jvm_args, "-XX:+UseZGC");
        assert_eq!(store.get(profile.id).unwrap(), updated);
    }

    #[test]
    fn invalid_input_is_rejected() {
        let (_dir, store) = store();
        let mut bad = fabric("x");
        bad.memory_mb = Some(1);
        assert!(matches!(store.create(bad), Err(ProfileError::Invalid(_))));
        let mut unknown_group = fabric("x");
        unknown_group.group_id = Some(Uuid::new_v4());
        assert!(matches!(
            store.create(unknown_group),
            Err(ProfileError::Invalid(_))
        ));
        assert_eq!(store.list().unwrap(), Vec::<Profile>::new());
    }

    #[test]
    fn shared_folder_follows_the_group() {
        let (_dir, store) = store();
        let group = store.create_group("Server").unwrap();
        let mut new = fabric("A");
        new.group_id = Some(group.id);
        let a = store.create(new.clone()).unwrap();
        let b = store.create(new).unwrap();
        assert!(a.shared_game_dir);
        assert_eq!(store.game_dir(&a), store.game_dir(&b));

        assert!(matches!(
            store.delete_group(group.id),
            Err(ProfileError::Invalid(_))
        ));
        let a = store
            .update(
                a.id,
                ProfilePatch {
                    group_id: Some(None),
                    ..ProfilePatch::default()
                },
            )
            .unwrap();
        assert!(!a.shared_game_dir);
        assert_ne!(store.game_dir(&a), store.game_dir(&b));
    }

    #[test]
    fn delete_group_ungroups_profiles() {
        let (_dir, store) = store();
        let group = store.create_group("Mods").unwrap();
        let mut new = fabric("A");
        new.group_id = Some(group.id);
        new.shared_game_dir = false;
        let a = store.create(new).unwrap();
        store.delete_group(group.id).unwrap();
        assert_eq!(store.get(a.id).unwrap().group_id, None);
        assert_eq!(store.groups().unwrap(), Vec::<Group>::new());
    }

    #[test]
    fn duplicate_copies_game_folder() {
        let (_dir, store) = store();
        let profile = store.create(fabric("A")).unwrap();
        let mods = store.game_dir(&profile).join("mods");
        std::fs::create_dir_all(&mods).unwrap();
        std::fs::write(mods.join("a.jar"), b"jar").unwrap();
        store
            .record_session(profile.id, OffsetDateTime::now_utc(), 60)
            .unwrap();

        let copy = store.duplicate(profile.id, "A (Kopie)").unwrap();
        assert_ne!(copy.id, profile.id);
        assert_eq!(copy.play_time_secs, 0);
        assert!(store.game_dir(&copy).join("mods").join("a.jar").is_file());
        assert_eq!(store.list().unwrap().len(), 2);
    }

    #[test]
    fn sessions_add_up() {
        let (_dir, store) = store();
        let profile = store.create(fabric("A")).unwrap();
        let now = OffsetDateTime::now_utc();
        store.record_session(profile.id, now, 90).unwrap();
        let after = store.record_session(profile.id, now, 30).unwrap();
        assert_eq!(after.play_time_secs, 120);
        assert_eq!(after.last_played_at, Some(now));
    }

    #[test]
    fn icons_must_be_png() {
        let (_dir, store) = store();
        let profile = store.create(fabric("A")).unwrap();
        assert!(store.set_icon(profile.id, Some(b"GIF89a")).is_err());
        let mut png = PNG_SIGNATURE.to_vec();
        png.extend_from_slice(&[0; 16]);
        assert!(store.set_icon(profile.id, Some(&png)).unwrap().custom_icon);
        assert!(store.icon_path(profile.id).is_file());
        assert!(!store.set_icon(profile.id, None).unwrap().custom_icon);
        assert!(!store.icon_path(profile.id).exists());
    }

    #[test]
    fn broken_and_foreign_files_are_skipped() {
        let (dir, store) = store();
        let good = store.create(fabric("A")).unwrap();
        let broken = dir.path().join("profiles").join(Uuid::new_v4().to_string());
        std::fs::create_dir_all(&broken).unwrap();
        std::fs::write(broken.join("profile.json"), "{").unwrap();
        std::fs::create_dir_all(dir.path().join("profiles").join("shared")).unwrap();
        assert_eq!(store.list().unwrap(), vec![good]);
        assert!(broken.join("profile.json").exists(), "never deleted");
    }
}

//! User-defined profile groups (`profiles/groups.json`).
//!
//! Groups are stored separately from the profiles so that an empty group survives. A profile
//! points to its group by id; deleting a group only clears that pointer.

use std::path::Path;

use nyron_core::CoreError;
use nyron_core::fs::{atomic_write_json, backup_corrupt};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::ProfileError;
use crate::model::clean_name;

const GROUPS_SCHEMA_VERSION: u32 = 1;

/// Upper bound so the file stays small and the sidebar usable.
pub const MAX_GROUPS: usize = 100;

/// One group.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
pub struct Group {
    #[cfg_attr(feature = "ts", ts(type = "string"))]
    pub id: Uuid,
    pub name: String,
}

#[derive(Debug, Default, Serialize, Deserialize)]
struct GroupsFile {
    schema_version: u32,
    groups: Vec<Group>,
}

/// Reads all groups. A missing file means "no groups"; a broken one is backed up and reset.
pub fn load(path: &Path) -> Result<Vec<Group>, ProfileError> {
    let bytes = match std::fs::read(path) {
        Ok(bytes) => bytes,
        Err(err) if err.kind() == std::io::ErrorKind::NotFound => return Ok(Vec::new()),
        Err(err) => return Err(CoreError::io(path, err).into()),
    };
    match serde_json::from_slice::<GroupsFile>(&bytes) {
        Ok(file) => Ok(file.groups),
        Err(err) => {
            tracing::warn!("groups file is corrupt ({err}); starting without groups");
            backup_corrupt(path)?;
            Ok(Vec::new())
        }
    }
}

fn save(path: &Path, groups: Vec<Group>) -> Result<(), ProfileError> {
    atomic_write_json(
        path,
        &GroupsFile {
            schema_version: GROUPS_SCHEMA_VERSION,
            groups,
        },
    )?;
    Ok(())
}

fn ensure_unique(groups: &[Group], name: &str, except: Option<Uuid>) -> Result<(), ProfileError> {
    let taken = groups
        .iter()
        .any(|g| Some(g.id) != except && g.name.to_lowercase() == name.to_lowercase());
    if taken {
        return Err(ProfileError::Invalid(
            "a group with this name exists".into(),
        ));
    }
    Ok(())
}

/// Adds a group and returns it. Names are unique (case-insensitive).
pub fn create(path: &Path, name: &str) -> Result<Group, ProfileError> {
    let name = clean_name(name).map_err(ProfileError::Invalid)?;
    let mut groups = load(path)?;
    if groups.len() >= MAX_GROUPS {
        return Err(ProfileError::Invalid("too many groups".into()));
    }
    ensure_unique(&groups, &name, None)?;
    let group = Group {
        id: Uuid::new_v4(),
        name,
    };
    groups.push(group.clone());
    save(path, groups)?;
    Ok(group)
}

/// Finds a group by name (case-insensitive) or creates it.
pub fn find_or_create(path: &Path, name: &str) -> Result<Group, ProfileError> {
    let name = clean_name(name).map_err(ProfileError::Invalid)?;
    if let Some(found) = load(path)?
        .into_iter()
        .find(|g| g.name.to_lowercase() == name.to_lowercase())
    {
        return Ok(found);
    }
    create(path, &name)
}

/// Renames a group.
pub fn rename(path: &Path, id: Uuid, name: &str) -> Result<Group, ProfileError> {
    let name = clean_name(name).map_err(ProfileError::Invalid)?;
    let mut groups = load(path)?;
    ensure_unique(&groups, &name, Some(id))?;
    let group = groups
        .iter_mut()
        .find(|g| g.id == id)
        .ok_or(ProfileError::NotFound)?;
    group.name = name;
    let renamed = group.clone();
    save(path, groups)?;
    Ok(renamed)
}

/// Removes a group from the list (profiles are updated by the store).
pub fn remove(path: &Path, id: Uuid) -> Result<(), ProfileError> {
    let mut groups = load(path)?;
    let before = groups.len();
    groups.retain(|g| g.id != id);
    if groups.len() == before {
        return Err(ProfileError::NotFound);
    }
    save(path, groups)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn create_rename_remove() {
        let dir = tempfile::tempdir().unwrap();
        let file = dir.path().join("groups.json");
        assert_eq!(load(&file).unwrap(), Vec::<Group>::new());

        let pvp = create(&file, " PvP ").unwrap();
        assert_eq!(pvp.name, "PvP");
        assert!(matches!(
            create(&file, "pvp"),
            Err(ProfileError::Invalid(_))
        ));
        assert_eq!(find_or_create(&file, "PVP").unwrap().id, pvp.id);

        let renamed = rename(&file, pvp.id, "Survival").unwrap();
        assert_eq!(renamed.name, "Survival");
        assert_eq!(load(&file).unwrap(), vec![renamed]);

        remove(&file, pvp.id).unwrap();
        assert_eq!(load(&file).unwrap(), Vec::<Group>::new());
        assert!(matches!(remove(&file, pvp.id), Err(ProfileError::NotFound)));
    }

    #[test]
    fn corrupt_file_is_backed_up() {
        let dir = tempfile::tempdir().unwrap();
        let file = dir.path().join("groups.json");
        std::fs::write(&file, "{not json").unwrap();
        assert_eq!(load(&file).unwrap(), Vec::<Group>::new());
        assert!(!file.exists());
    }
}

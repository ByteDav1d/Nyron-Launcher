//! Account storage (`PROJECT_BRIEF` 10.1.5).
//!
//! - `accounts.json`: public data only ([`Account`], active account).
//! - `secrets/accounts.bin`: the tokens of all accounts, sealed by a [`SecretStore`] (DPAPI).
//!
//! Nothing is ever deleted silently: unreadable files are moved aside as `*.corrupt-<time>`,
//! accounts whose tokens cannot be read are kept and marked [`AccountStatus::ReauthRequired`].

use std::collections::BTreeMap;
use std::io::ErrorKind;
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex, PoisonError};

use nyron_core::fs::{atomic_write, atomic_write_json, backup_corrupt};
use nyron_core::paths::DataDirs;
use serde::{Deserialize, Serialize};

use crate::AuthError;
use crate::flow::SignedIn;
use crate::model::{Account, AccountSecrets, AccountStatus, AccountsSnapshot};
use crate::secret::SecretStore;

/// Schema of both files; bump with a migration when the format changes.
const SCHEMA_VERSION: u32 = 1;
/// File name of the sealed secrets inside `secrets\`.
const SECRETS_FILE: &str = "accounts.bin";

#[derive(Serialize, Deserialize)]
struct AccountsFile {
    schema_version: u32,
    #[serde(default)]
    accounts: Vec<Account>,
    #[serde(default)]
    active: Option<String>,
}

#[derive(Serialize, Deserialize)]
struct SecretsFile {
    schema_version: u32,
    #[serde(default)]
    accounts: BTreeMap<String, AccountSecrets>,
}

#[derive(Debug, Clone, Default)]
struct Inner {
    snapshot: AccountsSnapshot,
    secrets: BTreeMap<String, AccountSecrets>,
}

/// All accounts of this Windows user. Every change is written to disk before it becomes
/// visible; when writing fails, nothing changes.
#[derive(Debug)]
pub struct AccountStore {
    accounts_path: PathBuf,
    secrets_path: PathBuf,
    sealer: Arc<dyn SecretStore>,
    /// `false` when a file existed but could not be read: writing would destroy it.
    writable: bool,
    inner: Mutex<Inner>,
}

/// What reading one of the files produced.
enum Loaded<T> {
    Missing,
    Ok(T),
    /// Damaged; moved aside.
    Damaged,
    /// Could not be read at all (locked, no permission).
    Unreadable,
}

impl AccountStore {
    /// Loads the accounts of `dirs`. Never fails: problems are logged and handled as described
    /// in the module documentation.
    pub fn load(dirs: &DataDirs, sealer: Arc<dyn SecretStore>) -> Self {
        Self::load_from(
            dirs.accounts_file(),
            dirs.secrets_dir().join(SECRETS_FILE),
            sealer,
        )
    }

    fn load_from(
        accounts_path: PathBuf,
        secrets_path: PathBuf,
        sealer: Arc<dyn SecretStore>,
    ) -> Self {
        let mut writable = true;

        let file = match read_accounts(&accounts_path) {
            Loaded::Ok(file) => Some(file),
            Loaded::Missing | Loaded::Damaged => None,
            Loaded::Unreadable => {
                writable = false;
                None
            }
        };
        let secrets = match read_secrets(&secrets_path, sealer.as_ref()) {
            Loaded::Ok(secrets) => secrets,
            Loaded::Missing | Loaded::Damaged => BTreeMap::new(),
            Loaded::Unreadable => {
                writable = false;
                BTreeMap::new()
            }
        };

        let mut snapshot = AccountsSnapshot::default();
        if let Some(file) = file {
            snapshot.accounts = file.accounts;
            snapshot.active = file.active;
        }
        // Accounts without tokens cannot be used until the user signs in again.
        for account in &mut snapshot.accounts {
            if !secrets.contains_key(&account.uuid) {
                account.status = AccountStatus::ReauthRequired;
            }
        }
        // Tokens of accounts that no longer exist are dropped with the next write.
        let secrets = secrets
            .into_iter()
            .filter(|(uuid, _)| snapshot.accounts.iter().any(|a| &a.uuid == uuid))
            .collect();
        fix_active(&mut snapshot);

        Self {
            accounts_path,
            secrets_path,
            sealer,
            writable,
            inner: Mutex::new(Inner { snapshot, secrets }),
        }
    }

    /// Accounts and the active one, as shown in the UI.
    pub fn snapshot(&self) -> AccountsSnapshot {
        self.lock().snapshot.clone()
    }

    /// The account with `uuid` and its tokens.
    pub fn get(&self, uuid: &str) -> Option<(Account, Option<AccountSecrets>)> {
        let inner = self.lock();
        let account = inner.snapshot.accounts.iter().find(|a| a.uuid == uuid)?;
        Some((account.clone(), inner.secrets.get(uuid).cloned()))
    }

    /// Adds a freshly signed-in account (or updates it if it exists) and makes it active.
    pub fn add(&self, signed_in: SignedIn) -> Result<AccountsSnapshot, AuthError> {
        self.change(|inner| {
            let uuid = signed_in.account.uuid.clone();
            put(inner, signed_in);
            inner.snapshot.active = Some(uuid);
            Ok(())
        })
    }

    /// Stores the result of a background refresh. Fails with [`AuthError::UnknownAccount`] if
    /// the account was removed meanwhile.
    pub fn update(&self, signed_in: SignedIn) -> Result<AccountsSnapshot, AuthError> {
        self.change(|inner| {
            if !contains(inner, &signed_in.account.uuid) {
                return Err(AuthError::UnknownAccount);
            }
            put(inner, signed_in);
            Ok(())
        })
    }

    /// Marks an account as "sign in again"; its data stays.
    pub fn mark_reauth_required(&self, uuid: &str) -> Result<AccountsSnapshot, AuthError> {
        self.change(|inner| {
            let account = inner
                .snapshot
                .accounts
                .iter_mut()
                .find(|a| a.uuid == uuid)
                .ok_or(AuthError::UnknownAccount)?;
            account.status = AccountStatus::ReauthRequired;
            Ok(())
        })
    }

    pub fn set_active(&self, uuid: &str) -> Result<AccountsSnapshot, AuthError> {
        self.change(|inner| {
            if !contains(inner, uuid) {
                return Err(AuthError::UnknownAccount);
            }
            inner.snapshot.active = Some(uuid.to_owned());
            Ok(())
        })
    }

    /// Puts the accounts in the order of `uuids` (the user dragged them). `uuids` must name
    /// every account exactly once; anything else is rejected and nothing changes.
    pub fn reorder(&self, uuids: &[String]) -> Result<AccountsSnapshot, AuthError> {
        self.change(|inner| {
            let accounts = &mut inner.snapshot.accounts;
            let complete = uuids.len() == accounts.len()
                && accounts.iter().all(|a| uuids.contains(&a.uuid))
                && uuids
                    .iter()
                    .enumerate()
                    .all(|(i, u)| !uuids[..i].contains(u));
            if !complete {
                return Err(AuthError::UnknownAccount);
            }
            accounts.sort_by_key(|a| uuids.iter().position(|u| *u == a.uuid));
            Ok(())
        })
    }

    /// Removes an account with its tokens (sign out). The next account becomes active.
    pub fn remove(&self, uuid: &str) -> Result<AccountsSnapshot, AuthError> {
        self.change(|inner| {
            if !contains(inner, uuid) {
                return Err(AuthError::UnknownAccount);
            }
            inner.snapshot.accounts.retain(|a| a.uuid != uuid);
            inner.secrets.remove(uuid);
            fix_active(&mut inner.snapshot);
            Ok(())
        })
    }

    fn lock(&self) -> std::sync::MutexGuard<'_, Inner> {
        self.inner.lock().unwrap_or_else(PoisonError::into_inner)
    }

    /// Applies `edit` to a copy, writes the copy and only then makes it current.
    fn change(
        &self,
        edit: impl FnOnce(&mut Inner) -> Result<(), AuthError>,
    ) -> Result<AccountsSnapshot, AuthError> {
        if !self.writable {
            return Err(AuthError::StorageUnavailable);
        }
        let mut inner = self.lock();
        let mut next = inner.clone();
        edit(&mut next)?;
        self.write(&next)?;
        *inner = next;
        Ok(inner.snapshot.clone())
    }

    fn write(&self, inner: &Inner) -> Result<(), AuthError> {
        let secrets = SecretsFile {
            schema_version: SCHEMA_VERSION,
            accounts: inner.secrets.clone(),
        };
        let plain = serde_json::to_vec(&secrets)
            .map_err(|err| AuthError::SecretStore(format!("cannot serialise secrets: {err}")))?;
        let sealed = self.sealer.seal(&plain)?;
        // Secrets first: an account in `accounts.json` without tokens is recoverable (sign in
        // again), tokens without an account are dropped at the next start.
        atomic_write(&self.secrets_path, &sealed)?;
        let accounts = AccountsFile {
            schema_version: SCHEMA_VERSION,
            accounts: inner.snapshot.accounts.clone(),
            active: inner.snapshot.active.clone(),
        };
        atomic_write_json(&self.accounts_path, &accounts)?;
        Ok(())
    }
}

fn contains(inner: &Inner, uuid: &str) -> bool {
    inner.snapshot.accounts.iter().any(|a| a.uuid == uuid)
}

/// Inserts or replaces an account; an existing entry keeps its position and `added_at`.
fn put(inner: &mut Inner, signed_in: SignedIn) {
    let SignedIn {
        mut account,
        secrets,
    } = signed_in;
    inner.secrets.insert(account.uuid.clone(), secrets);
    match inner
        .snapshot
        .accounts
        .iter_mut()
        .find(|a| a.uuid == account.uuid)
    {
        Some(existing) => {
            account.added_at = existing.added_at;
            *existing = account;
        }
        None => inner.snapshot.accounts.push(account),
    }
}

/// Keeps `active` pointing at an existing account (the first one if needed).
fn fix_active(snapshot: &mut AccountsSnapshot) {
    let valid = snapshot
        .active
        .as_ref()
        .is_some_and(|uuid| snapshot.accounts.iter().any(|a| &a.uuid == uuid));
    if !valid {
        snapshot.active = snapshot.accounts.first().map(|a| a.uuid.clone());
    }
}

fn read_file(path: &Path) -> Loaded<Vec<u8>> {
    match std::fs::read(path) {
        Ok(bytes) => Loaded::Ok(bytes),
        Err(err) if err.kind() == ErrorKind::NotFound => Loaded::Missing,
        Err(err) => {
            tracing::error!(
                "cannot read {}: {err}; account changes are disabled",
                path.display()
            );
            Loaded::Unreadable
        }
    }
}

/// Moves a damaged file aside. If even that fails, the store must not overwrite it.
fn set_aside<T>(path: &Path, reason: &str) -> Loaded<T> {
    match backup_corrupt(path) {
        Ok(backup) => {
            tracing::warn!("{} {reason}; kept as {}", path.display(), backup.display());
            Loaded::Damaged
        }
        Err(err) => {
            tracing::error!(
                "{} {reason} and cannot be moved aside: {err}",
                path.display()
            );
            Loaded::Unreadable
        }
    }
}

fn read_accounts(path: &Path) -> Loaded<AccountsFile> {
    let bytes = match read_file(path) {
        Loaded::Ok(bytes) => bytes,
        Loaded::Missing => return Loaded::Missing,
        Loaded::Damaged | Loaded::Unreadable => return Loaded::Unreadable,
    };
    match serde_json::from_slice::<AccountsFile>(&bytes) {
        Ok(file) if file.schema_version <= SCHEMA_VERSION => Loaded::Ok(file),
        Ok(file) => {
            // Written by a newer Nyron: keep it untouched.
            tracing::error!(
                "{} has schema {} (newest known: {SCHEMA_VERSION}); account changes are disabled",
                path.display(),
                file.schema_version
            );
            Loaded::Unreadable
        }
        Err(err) => set_aside(path, &format!("is damaged ({err})")),
    }
}

fn read_secrets(path: &Path, store: &dyn SecretStore) -> Loaded<BTreeMap<String, AccountSecrets>> {
    let sealed = match read_file(path) {
        Loaded::Ok(bytes) => bytes,
        Loaded::Missing => return Loaded::Missing,
        Loaded::Damaged | Loaded::Unreadable => return Loaded::Unreadable,
    };
    // Typical cause: the data folder was copied from another Windows user or PC.
    let plain = match store.open(&sealed) {
        Ok(plain) => plain,
        Err(err) => return set_aside(path, &format!("cannot be decrypted ({err})")),
    };
    match serde_json::from_slice::<SecretsFile>(&plain) {
        Ok(file) if file.schema_version <= SCHEMA_VERSION => Loaded::Ok(file.accounts),
        Ok(_) => {
            tracing::error!(
                "{} was written by a newer version; account changes are disabled",
                path.display()
            );
            Loaded::Unreadable
        }
        // Never log the error text here: it may quote parts of the decrypted content.
        Err(_) => set_aside(path, "has an unknown format"),
    }
}

#[cfg(test)]
mod tests {
    use pretty_assertions::assert_eq;
    use time::OffsetDateTime;

    use super::*;
    use crate::model::{SkinInfo, SkinVariant};
    use crate::secret::SecretString;

    /// Reversible stand-in for DPAPI: XOR with a fixed byte, so plain text never shows.
    #[derive(Debug)]
    struct XorStore;

    impl SecretStore for XorStore {
        fn seal(&self, plain: &[u8]) -> Result<Vec<u8>, AuthError> {
            let mut out = b"XOR1".to_vec();
            out.extend(plain.iter().map(|b| b ^ 0x5A));
            Ok(out)
        }

        fn open(&self, sealed: &[u8]) -> Result<Vec<u8>, AuthError> {
            let body = sealed
                .strip_prefix(b"XOR1")
                .ok_or_else(|| AuthError::SecretStore("bad header".to_owned()))?;
            Ok(body.iter().map(|b| b ^ 0x5A).collect())
        }
    }

    fn signed_in(uuid: &str, name: &str, token: &str) -> SignedIn {
        let now = OffsetDateTime::now_utc();
        SignedIn {
            account: Account {
                uuid: uuid.to_owned(),
                name: name.to_owned(),
                skins: vec![SkinInfo {
                    id: "skin".to_owned(),
                    url: "https://textures.minecraft.net/texture/00ff".to_owned(),
                    variant: SkinVariant::Classic,
                    active: true,
                }],
                capes: Vec::new(),
                status: AccountStatus::Ready,
                added_at: now,
                refreshed_at: now,
            },
            secrets: AccountSecrets {
                refresh_token: SecretString::new(format!("refresh-{token}")),
                minecraft_token: SecretString::new(format!("minecraft-{token}")),
                minecraft_expires_at: now,
            },
        }
    }

    fn open_store(dir: &Path) -> AccountStore {
        AccountStore::load(&DataDirs::from_root(dir), Arc::new(XorStore))
    }

    #[test]
    fn empty_at_first_start() {
        let dir = tempfile::tempdir().unwrap();
        let store = open_store(dir.path());
        assert_eq!(store.snapshot(), AccountsSnapshot::default());
        assert!(!dir.path().join("accounts.json").exists());
    }

    #[test]
    fn add_persists_without_plain_tokens() {
        let dir = tempfile::tempdir().unwrap();
        let snapshot = open_store(dir.path())
            .add(signed_in("a1", "Alpha", "one"))
            .unwrap();
        assert_eq!(snapshot.active.as_deref(), Some("a1"));

        let accounts = std::fs::read_to_string(dir.path().join("accounts.json")).unwrap();
        let secrets = std::fs::read(dir.path().join("secrets").join("accounts.bin")).unwrap();
        for content in [accounts.as_bytes(), secrets.as_slice()] {
            assert!(!content.windows(11).any(|w| w == b"refresh-one"));
            assert!(!content.windows(13).any(|w| w == b"minecraft-one"));
        }
        assert!(accounts.contains("Alpha"));

        let reloaded = open_store(dir.path());
        assert_eq!(reloaded.snapshot(), snapshot);
        let (_, secrets) = reloaded.get("a1").unwrap();
        assert_eq!(secrets.unwrap().refresh_token.expose(), "refresh-one");
    }

    #[test]
    fn adding_again_updates_instead_of_duplicating() {
        let dir = tempfile::tempdir().unwrap();
        let store = open_store(dir.path());
        let first = store.add(signed_in("a1", "Alpha", "one")).unwrap();
        store.add(signed_in("b2", "Beta", "two")).unwrap();
        let again = store.add(signed_in("a1", "Alpha2", "three")).unwrap();

        assert_eq!(again.accounts.len(), 2);
        assert_eq!(again.accounts[0].name, "Alpha2");
        assert_eq!(again.accounts[0].added_at, first.accounts[0].added_at);
        assert_eq!(again.active.as_deref(), Some("a1"));
        let (_, secrets) = store.get("a1").unwrap();
        assert_eq!(secrets.unwrap().refresh_token.expose(), "refresh-three");
    }

    #[test]
    fn remove_and_switch() {
        let dir = tempfile::tempdir().unwrap();
        let store = open_store(dir.path());
        store.add(signed_in("a1", "Alpha", "one")).unwrap();
        store.add(signed_in("b2", "Beta", "two")).unwrap();
        assert_eq!(
            store.set_active("a1").unwrap().active.as_deref(),
            Some("a1")
        );
        assert!(matches!(
            store.set_active("zz"),
            Err(AuthError::UnknownAccount)
        ));

        let after = store.remove("a1").unwrap();
        assert_eq!(after.accounts.len(), 1);
        assert_eq!(after.active.as_deref(), Some("b2"));
        assert!(store.get("a1").is_none());

        let after = store.remove("b2").unwrap();
        assert_eq!(after, AccountsSnapshot::default());
        assert_eq!(
            open_store(dir.path()).snapshot(),
            AccountsSnapshot::default()
        );
    }

    #[test]
    fn reorder_keeps_the_dragged_order() {
        let dir = tempfile::tempdir().unwrap();
        let store = open_store(dir.path());
        store.add(signed_in("a1", "Alpha", "one")).unwrap();
        store.add(signed_in("b2", "Beta", "two")).unwrap();
        store.add(signed_in("c3", "Gamma", "three")).unwrap();
        let order = |snapshot: &AccountsSnapshot| -> Vec<String> {
            snapshot.accounts.iter().map(|a| a.uuid.clone()).collect()
        };

        let wanted = vec!["c3".to_owned(), "a1".to_owned(), "b2".to_owned()];
        let after = store.reorder(&wanted).unwrap();
        assert_eq!(order(&after), wanted);
        assert_eq!(after.active.as_deref(), Some("c3"), "active account stays");
        assert_eq!(order(&open_store(dir.path()).snapshot()), wanted);

        for bad in [
            vec!["c3".to_owned(), "a1".to_owned()],
            vec!["c3".to_owned(), "a1".to_owned(), "a1".to_owned()],
            vec!["c3".to_owned(), "a1".to_owned(), "zz".to_owned()],
        ] {
            assert!(matches!(
                store.reorder(&bad),
                Err(AuthError::UnknownAccount)
            ));
        }
        assert_eq!(
            order(&store.snapshot()),
            wanted,
            "rejected orders change nothing"
        );
    }

    #[test]
    fn update_and_reauth() {
        let dir = tempfile::tempdir().unwrap();
        let store = open_store(dir.path());
        store.add(signed_in("a1", "Alpha", "one")).unwrap();
        let snapshot = store.mark_reauth_required("a1").unwrap();
        assert_eq!(snapshot.accounts[0].status, AccountStatus::ReauthRequired);
        let snapshot = store.update(signed_in("a1", "Alpha", "two")).unwrap();
        assert_eq!(snapshot.accounts[0].status, AccountStatus::Ready);
        assert!(matches!(
            store.update(signed_in("zz", "Gone", "x")),
            Err(AuthError::UnknownAccount)
        ));
    }

    #[test]
    fn undecryptable_secrets_keep_accounts_and_ask_to_sign_in() {
        let dir = tempfile::tempdir().unwrap();
        open_store(dir.path())
            .add(signed_in("a1", "Alpha", "one"))
            .unwrap();
        let secrets_path = dir.path().join("secrets").join("accounts.bin");
        std::fs::write(&secrets_path, b"sealed by someone else").unwrap();

        let store = open_store(dir.path());
        let snapshot = store.snapshot();
        assert_eq!(snapshot.accounts.len(), 1);
        assert_eq!(snapshot.accounts[0].status, AccountStatus::ReauthRequired);
        assert!(store.get("a1").unwrap().1.is_none());
        // The unreadable blob is kept next to the file, not deleted.
        let kept = std::fs::read_dir(dir.path().join("secrets"))
            .unwrap()
            .filter_map(Result::ok)
            .any(|e| {
                e.file_name()
                    .to_string_lossy()
                    .starts_with("accounts.bin.corrupt-")
            });
        assert!(kept);
        // Signing in again works and repairs the account.
        let snapshot = store.add(signed_in("a1", "Alpha", "two")).unwrap();
        assert_eq!(snapshot.accounts[0].status, AccountStatus::Ready);
    }

    #[test]
    fn damaged_accounts_file_is_moved_aside() {
        let dir = tempfile::tempdir().unwrap();
        std::fs::write(dir.path().join("accounts.json"), b"{ not json").unwrap();
        let store = open_store(dir.path());
        assert_eq!(store.snapshot(), AccountsSnapshot::default());
        let kept = std::fs::read_dir(dir.path())
            .unwrap()
            .filter_map(Result::ok)
            .any(|e| {
                e.file_name()
                    .to_string_lossy()
                    .starts_with("accounts.json.corrupt-")
            });
        assert!(kept);
        store.add(signed_in("a1", "Alpha", "one")).unwrap();
    }

    #[test]
    fn newer_schema_is_never_overwritten() {
        let dir = tempfile::tempdir().unwrap();
        let path = dir.path().join("accounts.json");
        std::fs::write(&path, br#"{"schema_version": 99, "accounts": []}"#).unwrap();
        let store = open_store(dir.path());
        assert!(matches!(
            store.add(signed_in("a1", "Alpha", "one")),
            Err(AuthError::StorageUnavailable)
        ));
        assert!(std::fs::read_to_string(&path).unwrap().contains("99"));
    }
}

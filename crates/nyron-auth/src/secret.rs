//! Secrets in memory and at rest (`PROJECT_BRIEF` 3.5, 10.1.5).
//!
//! [`SecretString`] masks itself in `Debug`/`Display`, so a token can never end up in a log by
//! accident. [`SecretStore`] seals bytes before they touch the disk; on Windows that is DPAPI
//! bound to the current user ([`DpapiStore`]).

use serde::{Deserialize, Serialize};

use crate::AuthError;

/// What secrets look like in logs and debug output.
pub const MASK: &str = "********";

/// A token or other secret. Only [`SecretString::expose`] reveals the value.
#[derive(Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(transparent)]
pub struct SecretString(String);

impl SecretString {
    pub fn new(value: impl Into<String>) -> Self {
        Self(value.into())
    }

    /// The plain value. Use it only to send it to the service it belongs to.
    pub fn expose(&self) -> &str {
        &self.0
    }

    pub fn is_empty(&self) -> bool {
        self.0.is_empty()
    }
}

impl std::fmt::Debug for SecretString {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.write_str(MASK)
    }
}

impl std::fmt::Display for SecretString {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.write_str(MASK)
    }
}

/// Seals and opens secret bytes for storage on disk.
pub trait SecretStore: Send + Sync + std::fmt::Debug {
    /// Encrypts `plain`.
    fn seal(&self, plain: &[u8]) -> Result<Vec<u8>, AuthError>;
    /// Decrypts what [`SecretStore::seal`] produced.
    fn open(&self, sealed: &[u8]) -> Result<Vec<u8>, AuthError>;
}

/// Windows DPAPI (`CryptProtectData`, current-user scope). Data sealed here can only be opened
/// by the same Windows user.
#[derive(Debug, Clone, Copy, Default)]
pub struct DpapiStore;

/// Additional entropy: scopes the blobs to Nyron, so other DPAPI users cannot be confused with
/// them. Not a secret.
#[cfg(windows)]
const ENTROPY: &[u8] = b"nyron-client/accounts/v1";

#[cfg(windows)]
impl SecretStore for DpapiStore {
    fn seal(&self, plain: &[u8]) -> Result<Vec<u8>, AuthError> {
        dpapi::protect(plain, ENTROPY).map_err(|err| AuthError::SecretStore(err.to_string()))
    }

    fn open(&self, sealed: &[u8]) -> Result<Vec<u8>, AuthError> {
        dpapi::unprotect(sealed, ENTROPY).map_err(|err| AuthError::SecretStore(err.to_string()))
    }
}

#[cfg(not(windows))]
impl SecretStore for DpapiStore {
    fn seal(&self, _plain: &[u8]) -> Result<Vec<u8>, AuthError> {
        Err(AuthError::SecretStore(
            "DPAPI is only available on Windows".to_owned(),
        ))
    }

    fn open(&self, _sealed: &[u8]) -> Result<Vec<u8>, AuthError> {
        Err(AuthError::SecretStore(
            "DPAPI is only available on Windows".to_owned(),
        ))
    }
}

/// The only unsafe code of the crate: two DPAPI calls and freeing their output buffer.
#[cfg(windows)]
#[allow(unsafe_code)]
mod dpapi {
    use std::io;

    use windows_sys::Win32::Foundation::LocalFree;
    use windows_sys::Win32::Security::Cryptography::{
        CRYPT_INTEGER_BLOB, CRYPTPROTECT_UI_FORBIDDEN, CryptProtectData, CryptUnprotectData,
    };

    fn blob(data: &[u8]) -> io::Result<CRYPT_INTEGER_BLOB> {
        let len = u32::try_from(data.len())
            .map_err(|_| io::Error::new(io::ErrorKind::InvalidInput, "data too large"))?;
        Ok(CRYPT_INTEGER_BLOB {
            cbData: len,
            // DPAPI only reads input blobs; the mutable pointer is an artefact of the C API.
            pbData: data.as_ptr().cast_mut(),
        })
    }

    /// Copies DPAPI's output into a `Vec` and frees the system buffer.
    fn take(ok: i32, out: &CRYPT_INTEGER_BLOB) -> io::Result<Vec<u8>> {
        if ok == 0 {
            return Err(io::Error::last_os_error());
        }
        let len = usize::try_from(out.cbData)
            .map_err(|_| io::Error::new(io::ErrorKind::InvalidData, "output too large"))?;
        // SAFETY: on success DPAPI sets `pbData` to a `LocalAlloc` buffer of `cbData` bytes that
        // we own until `LocalFree`; it is read once here and freed right after.
        let bytes = unsafe { std::slice::from_raw_parts(out.pbData, len) }.to_vec();
        // SAFETY: the buffer was allocated by DPAPI with `LocalAlloc` and is not used afterwards.
        unsafe { LocalFree(out.pbData.cast()) };
        Ok(bytes)
    }

    pub fn protect(plain: &[u8], entropy: &[u8]) -> io::Result<Vec<u8>> {
        let input = blob(plain)?;
        let extra = blob(entropy)?;
        let mut out = CRYPT_INTEGER_BLOB::default();
        // SAFETY: all pointers are valid for the duration of the call: `input` and `extra` point
        // into live slices, the description, reserved and prompt arguments are allowed to be
        // null, and `out` is a valid, writable blob.
        let ok = unsafe {
            CryptProtectData(
                &raw const input,
                std::ptr::null(),
                &raw const extra,
                std::ptr::null(),
                std::ptr::null(),
                CRYPTPROTECT_UI_FORBIDDEN,
                &raw mut out,
            )
        };
        take(ok, &out)
    }

    pub fn unprotect(sealed: &[u8], entropy: &[u8]) -> io::Result<Vec<u8>> {
        let input = blob(sealed)?;
        let extra = blob(entropy)?;
        let mut out = CRYPT_INTEGER_BLOB::default();
        // SAFETY: as in `protect`; the description out-pointer may be null.
        let ok = unsafe {
            CryptUnprotectData(
                &raw const input,
                std::ptr::null_mut(),
                &raw const extra,
                std::ptr::null(),
                std::ptr::null(),
                CRYPTPROTECT_UI_FORBIDDEN,
                &raw mut out,
            )
        };
        take(ok, &out)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn secrets_are_masked() {
        let secret = SecretString::new("eyJ-very-secret");
        assert_eq!(format!("{secret}"), MASK);
        assert_eq!(format!("{secret:?}"), MASK);
        assert_eq!(secret.expose(), "eyJ-very-secret");
        let wrapped = Some(secret);
        assert!(!format!("{wrapped:?}").contains("secret"));
    }

    #[cfg(windows)]
    #[test]
    fn dpapi_roundtrip() {
        let plain = b"refresh-token-value".repeat(200);
        let sealed = DpapiStore.seal(&plain).unwrap();
        assert!(!sealed.windows(19).any(|w| w == b"refresh-token-value"));
        assert_eq!(DpapiStore.open(&sealed).unwrap(), plain);
        assert!(DpapiStore.open(b"garbage").is_err());
    }
}

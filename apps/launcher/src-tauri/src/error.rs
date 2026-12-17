//! The single error type crossing the IPC boundary (`PROJECT_BRIEF` 5.4).
//!
//! The frontend translates `code` via the i18n key `errors.<code>`; `message` is a technical
//! English summary for logs and never contains secrets.

use nyron_core::CoreError;
use serde::Serialize;
use ts_rs::TS;

/// Stable, machine-readable error codes. Never rename a variant: translations depend on it.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, TS)]
pub enum ErrorCode {
    /// Unexpected internal failure.
    Internal,
    /// Reading or writing a file failed.
    Io,
    /// A command received invalid input.
    InvalidInput,
    /// Settings were rejected by validation.
    InvalidSettings,
    /// The operation is not permitted (e.g. URL scheme not allowed).
    NotAllowed,
    /// The OS could not open a folder or link.
    OpenFailed,
    /// A network request failed.
    Network,
    /// A required build-time configuration value is missing (e.g. `NYRON_CONTACT`).
    NotConfigured,
    /// The requested item (profile, group, file) does not exist (anymore).
    NotFound,
    /// The user cancelled a running operation.
    Cancelled,
    /// Mojang has not approved this build's Azure app for the Minecraft API yet.
    NotApproved,
    /// The user declined the sign-in at Microsoft.
    SignInDeclined,
    /// The sign-in code expired before it was used.
    SignInExpired,
    /// The browser sign-in did not come back within five minutes.
    SignInTimedOut,
    /// The browser sign-in could not be started (no local port); the code sign-in still works.
    BrowserSignInFailed,
    /// Microsoft, Xbox or Minecraft refused the sign-in for another reason (`details`).
    SignInFailed,
    /// The stored sign-in is no longer valid; the user has to sign in again.
    ReauthRequired,
    /// The account does not own Minecraft: Java Edition.
    NotOwned,
    /// The account has no Minecraft: Java Edition profile yet.
    NoMinecraftProfile,
    /// XSTS 2148916227.
    XboxBanned,
    /// XSTS 2148916233.
    XboxNoProfile,
    /// XSTS 2148916235.
    XboxCountryUnavailable,
    /// XSTS 2148916236 / 2148916237.
    XboxAgeVerification,
    /// XSTS 2148916238.
    XboxChildAccount,
    /// A service rate-limited us; `details` holds the seconds to wait when known.
    RateLimited,
    /// No Microsoft account is signed in (needed to start the game).
    NotSignedIn,
    /// The profile's game is already running.
    AlreadyRunning,
    /// This profile's loader cannot be installed (yet).
    Unsupported,
    /// The project has no file for the profile's Minecraft version and loader.
    NoCompatibleVersion,
    /// The author allows downloads only on the website; `details` holds the page URL.
    DistributionBlocked,
    /// Mods need a profile with a mod loader.
    NeedsModLoader,
    /// A data pack needs a world; `details` lists none or several.
    NeedsWorld,
}

/// Serializable error returned by every command.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
pub struct AppError {
    pub code: ErrorCode,
    pub message: String,
    pub details: Option<String>,
    pub retryable: bool,
}

impl AppError {
    pub fn new(code: ErrorCode, message: impl Into<String>) -> Self {
        Self {
            code,
            message: message.into(),
            details: None,
            retryable: false,
        }
    }

    #[must_use]
    pub fn with_details(mut self, details: impl Into<String>) -> Self {
        self.details = Some(details.into());
        self
    }

    #[must_use]
    pub fn retryable(mut self) -> Self {
        self.retryable = true;
        self
    }
}

impl std::fmt::Display for AppError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        write!(f, "{:?}: {}", self.code, self.message)
    }
}

impl std::error::Error for AppError {}

impl From<CoreError> for AppError {
    fn from(err: CoreError) -> Self {
        let code = match &err {
            CoreError::Io { .. } | CoreError::Json { .. } => ErrorCode::Io,
            CoreError::UnsafePath(_) => ErrorCode::InvalidInput,
            CoreError::InvalidSettings(_) | CoreError::UnsupportedSchema { .. } => {
                ErrorCode::InvalidSettings
            }
            CoreError::Http(_) => ErrorCode::Network,
            CoreError::NoDataDir | CoreError::Logging(_) => ErrorCode::Internal,
        };
        let error = Self::new(code, err.to_string());
        if code == ErrorCode::Network {
            error.retryable()
        } else {
            error
        }
    }
}

impl From<nyron_game::GameError> for AppError {
    fn from(err: nyron_game::GameError) -> Self {
        match err {
            nyron_game::GameError::Core(core) => core.into(),
            other => Self::new(ErrorCode::Network, other.to_string()).retryable(),
        }
    }
}

impl From<nyron_content::ContentError> for AppError {
    fn from(err: nyron_content::ContentError) -> Self {
        match err {
            nyron_content::ContentError::Core(core) => core.into(),
            other => Self::new(ErrorCode::Network, other.to_string()).retryable(),
        }
    }
}

impl From<nyron_profiles::ProfileError> for AppError {
    fn from(err: nyron_profiles::ProfileError) -> Self {
        use nyron_profiles::ProfileError;
        match err {
            ProfileError::Core(core) => core.into(),
            ProfileError::NotFound => Self::new(ErrorCode::NotFound, "not found"),
            ProfileError::Invalid(reason) => {
                Self::new(ErrorCode::InvalidInput, "invalid input").with_details(reason)
            }
            ProfileError::UnsafePath(path) => {
                Self::new(ErrorCode::InvalidInput, "unsafe path").with_details(path.to_string())
            }
            ProfileError::Trash(reason) => {
                Self::new(ErrorCode::Io, "could not move to the recycle bin").with_details(reason)
            }
        }
    }
}

impl From<nyron_loaders::LoaderError> for AppError {
    fn from(err: nyron_loaders::LoaderError) -> Self {
        match err {
            nyron_loaders::LoaderError::Core(core) => core.into(),
            other => Self::new(ErrorCode::Network, other.to_string()).retryable(),
        }
    }
}

impl From<nyron_auth::AuthError> for AppError {
    fn from(err: nyron_auth::AuthError) -> Self {
        use nyron_auth::{AuthError, XboxError};
        let message = err.to_string();
        match err {
            AuthError::Core(core) => core.into(),
            AuthError::NotConfigured => Self::new(ErrorCode::NotConfigured, message),
            AuthError::Cancelled => Self::new(ErrorCode::Cancelled, message),
            AuthError::Declined => Self::new(ErrorCode::SignInDeclined, message),
            AuthError::CodeExpired => Self::new(ErrorCode::SignInExpired, message),
            AuthError::TimedOut => Self::new(ErrorCode::SignInTimedOut, message),
            AuthError::BrowserFlow(reason) => {
                Self::new(ErrorCode::BrowserSignInFailed, message).with_details(reason)
            }
            AuthError::ReauthRequired => Self::new(ErrorCode::ReauthRequired, message),
            AuthError::NotApproved => Self::new(ErrorCode::NotApproved, message),
            AuthError::NotOwned => Self::new(ErrorCode::NotOwned, message),
            AuthError::NoProfile => Self::new(ErrorCode::NoMinecraftProfile, message),
            AuthError::Xbox(xbox) => match xbox {
                XboxError::Banned => Self::new(ErrorCode::XboxBanned, message),
                XboxError::NoXboxProfile => Self::new(ErrorCode::XboxNoProfile, message),
                XboxError::CountryUnavailable => {
                    Self::new(ErrorCode::XboxCountryUnavailable, message)
                }
                XboxError::AgeVerification => Self::new(ErrorCode::XboxAgeVerification, message),
                XboxError::ChildAccount => Self::new(ErrorCode::XboxChildAccount, message),
                // Already retried once by the chain; another attempt may still work.
                XboxError::ExpiredToken => Self::new(ErrorCode::SignInFailed, message).retryable(),
                XboxError::Other(code) => {
                    Self::new(ErrorCode::SignInFailed, message).with_details(format!("XErr {code}"))
                }
            },
            AuthError::RateLimited { retry_after, .. } => {
                let error = Self::new(ErrorCode::RateLimited, message).retryable();
                match retry_after {
                    Some(seconds) => error.with_details(seconds.to_string()),
                    None => error,
                }
            }
            AuthError::Microsoft(code) => {
                Self::new(ErrorCode::SignInFailed, message).with_details(code)
            }
            AuthError::Unexpected { status, .. } => {
                let error = Self::new(ErrorCode::SignInFailed, message)
                    .with_details(format!("HTTP {status}"));
                if status >= 500 {
                    error.retryable()
                } else {
                    error
                }
            }
            AuthError::InvalidResponse { .. } => {
                Self::new(ErrorCode::SignInFailed, message).retryable()
            }
            AuthError::UnknownAccount => Self::new(ErrorCode::NotFound, message),
            AuthError::StorageUnavailable | AuthError::SecretStore(_) => {
                Self::new(ErrorCode::Io, message)
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn auth_errors_map_to_codes() {
        use nyron_auth::{AuthError, XboxError};
        let cases = [
            (AuthError::NotApproved, ErrorCode::NotApproved),
            (AuthError::NotOwned, ErrorCode::NotOwned),
            (AuthError::NoProfile, ErrorCode::NoMinecraftProfile),
            (AuthError::ReauthRequired, ErrorCode::ReauthRequired),
            (
                AuthError::Xbox(XboxError::ChildAccount),
                ErrorCode::XboxChildAccount,
            ),
            (
                AuthError::Microsoft("x".to_owned()),
                ErrorCode::SignInFailed,
            ),
            (AuthError::TimedOut, ErrorCode::SignInTimedOut),
            (
                AuthError::BrowserFlow("no port".to_owned()),
                ErrorCode::BrowserSignInFailed,
            ),
        ];
        for (err, code) in cases {
            assert_eq!(AppError::from(err).code, code);
        }
        let limited = AppError::from(AuthError::RateLimited {
            service: "Xbox Live",
            retry_after: Some(30),
        });
        assert_eq!(limited.code, ErrorCode::RateLimited);
        assert_eq!(limited.details.as_deref(), Some("30"));
        assert!(limited.retryable);
    }

    #[test]
    fn core_errors_map_to_codes() {
        let err: AppError = CoreError::InvalidSettings("x".to_owned()).into();
        assert_eq!(err.code, ErrorCode::InvalidSettings);
        assert!(!err.retryable);
        let json = serde_json::to_value(&err).unwrap();
        assert_eq!(json["code"], "InvalidSettings");
    }
}

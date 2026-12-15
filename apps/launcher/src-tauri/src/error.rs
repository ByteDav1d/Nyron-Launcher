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

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn core_errors_map_to_codes() {
        let err: AppError = CoreError::InvalidSettings("x".to_owned()).into();
        assert_eq!(err.code, ErrorCode::InvalidSettings);
        assert!(!err.retryable);
        let json = serde_json::to_value(&err).unwrap();
        assert_eq!(json["code"], "InvalidSettings");
    }
}

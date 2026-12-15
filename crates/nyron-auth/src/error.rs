//! Errors of the sign-in chain (`PROJECT_BRIEF` 10.1.4).
//!
//! Messages are technical English for logs and never contain tokens.

use nyron_core::CoreError;

/// Known XSTS `XErr` codes.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum XboxError {
    /// 2148916227: the account is banned from Xbox.
    Banned,
    /// 2148916233: the account has no Xbox profile yet.
    NoXboxProfile,
    /// 2148916235: Xbox Live is not available in the account's country.
    CountryUnavailable,
    /// 2148916236 / 2148916237: age verification required (South Korea).
    AgeVerification,
    /// 2148916238: a child account that must be added to a family.
    ChildAccount,
    /// 2148916262: invalid request or expired Xbox token.
    ExpiredToken,
    /// Any other code.
    Other(u64),
}

impl XboxError {
    /// Maps an `XErr` value.
    pub fn from_code(code: u64) -> Self {
        match code {
            2_148_916_227 => Self::Banned,
            2_148_916_233 => Self::NoXboxProfile,
            2_148_916_235 => Self::CountryUnavailable,
            2_148_916_236 | 2_148_916_237 => Self::AgeVerification,
            2_148_916_238 => Self::ChildAccount,
            2_148_916_262 => Self::ExpiredToken,
            other => Self::Other(other),
        }
    }
}

impl std::fmt::Display for XboxError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Self::Banned => f.write_str("account banned from Xbox"),
            Self::NoXboxProfile => f.write_str("no Xbox profile"),
            Self::CountryUnavailable => f.write_str("Xbox Live not available in this country"),
            Self::AgeVerification => f.write_str("age verification required"),
            Self::ChildAccount => f.write_str("child account must join a family"),
            Self::ExpiredToken => f.write_str("Xbox token invalid or expired"),
            Self::Other(code) => write!(f, "XErr {code}"),
        }
    }
}

/// Every error of the sign-in chain and the account storage.
#[derive(Debug, thiserror::Error)]
pub enum AuthError {
    /// This build has no Microsoft client id (`NYRON_MSA_CLIENT_ID`).
    #[error("no Microsoft client id configured")]
    NotConfigured,
    /// The user cancelled the sign-in in the launcher.
    #[error("sign-in was cancelled")]
    Cancelled,
    /// The user declined the sign-in or the consent at Microsoft.
    #[error("sign-in was declined at Microsoft")]
    Declined,
    /// The device code expired before it was used.
    #[error("the device code expired")]
    CodeExpired,
    /// The browser sign-in did not come back within its time limit.
    #[error("the browser sign-in timed out")]
    TimedOut,
    /// The browser sign-in could not be started (no local port, no randomness).
    #[error("browser sign-in failed: {0}")]
    BrowserFlow(String),
    /// Microsoft answered with an OAuth error we cannot recover from.
    #[error("Microsoft rejected the request: {0}")]
    Microsoft(String),
    /// The stored sign-in is no longer valid (password changed, consent revoked, …).
    #[error("the sign-in has expired")]
    ReauthRequired,
    /// XSTS refused the account.
    #[error("Xbox refused the sign-in: {0}")]
    Xbox(XboxError),
    /// The Azure app is not (yet) approved for the Minecraft API (403 at `login_with_xbox`).
    #[error("this app is not approved for the Minecraft API")]
    NotApproved,
    /// The account does not own Minecraft: Java Edition.
    #[error("Minecraft: Java Edition is not owned")]
    NotOwned,
    /// The account has no Java Edition profile (e.g. never started the official launcher).
    #[error("no Minecraft: Java Edition profile")]
    NoProfile,
    /// A service rate-limited us.
    #[error("rate limited by {service}")]
    RateLimited {
        service: &'static str,
        /// Seconds to wait, when the service said so.
        retry_after: Option<u64>,
    },
    /// A service answered with a status we do not expect.
    #[error("unexpected status {status} from {service}")]
    Unexpected { service: &'static str, status: u16 },
    /// A service answered with a body we cannot read.
    #[error("invalid response from {service}: {reason}")]
    InvalidResponse {
        service: &'static str,
        reason: String,
    },
    /// No stored account has this id.
    #[error("unknown account")]
    UnknownAccount,
    /// The account storage could not be read at start-up; writing is refused to protect it.
    #[error("account storage is unavailable")]
    StorageUnavailable,
    /// Encrypting or decrypting the secrets failed.
    #[error("secret storage failed: {0}")]
    SecretStore(String),
    /// File or network error from the core.
    #[error(transparent)]
    Core(#[from] CoreError),
}

impl AuthError {
    /// Whether trying again later can succeed (network trouble, rate limits).
    pub fn is_transient(&self) -> bool {
        match self {
            Self::RateLimited { .. } | Self::Core(CoreError::Http(_)) => true,
            Self::Unexpected { status, .. } => *status >= 500,
            _ => false,
        }
    }

    pub(crate) fn invalid(service: &'static str, reason: impl std::fmt::Display) -> Self {
        Self::InvalidResponse {
            service,
            reason: reason.to_string(),
        }
    }
}

impl From<reqwest::Error> for AuthError {
    fn from(err: reqwest::Error) -> Self {
        Self::Core(CoreError::Http(err))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn xerr_codes_map() {
        assert_eq!(XboxError::from_code(2_148_916_227), XboxError::Banned);
        assert_eq!(
            XboxError::from_code(2_148_916_233),
            XboxError::NoXboxProfile
        );
        assert_eq!(
            XboxError::from_code(2_148_916_235),
            XboxError::CountryUnavailable
        );
        assert_eq!(
            XboxError::from_code(2_148_916_236),
            XboxError::AgeVerification
        );
        assert_eq!(
            XboxError::from_code(2_148_916_237),
            XboxError::AgeVerification
        );
        assert_eq!(XboxError::from_code(2_148_916_238), XboxError::ChildAccount);
        assert_eq!(XboxError::from_code(2_148_916_262), XboxError::ExpiredToken);
        assert_eq!(XboxError::from_code(7), XboxError::Other(7));
    }

    #[test]
    fn transient_errors() {
        assert!(
            AuthError::RateLimited {
                service: "x",
                retry_after: None
            }
            .is_transient()
        );
        assert!(
            AuthError::Unexpected {
                service: "x",
                status: 503
            }
            .is_transient()
        );
        assert!(!AuthError::NotOwned.is_transient());
        assert!(!AuthError::ReauthRequired.is_transient());
    }
}

//! `nyron-auth` – Microsoft sign-in and account storage (`PROJECT_BRIEF` 10.1).
//!
//! Modules:
//! - [`oauth`]: Microsoft OAuth 2.0 device code flow and token refresh.
//! - [`services`]: Xbox Live, XSTS and the Minecraft services (login, ownership, profile).
//! - [`flow`]: the whole chain from Microsoft tokens to a signed-in account.
//! - [`store`]: `accounts.json` (public data) and the encrypted secrets blob.
//! - [`secret`]: [`secret::SecretString`] and the [`secret::SecretStore`] trait (DPAPI on Windows).
//!
//! Tokens never leave this crate's callers in plain text: they are [`secret::SecretString`]s
//! whose `Debug`/`Display` print a mask, and they are only written to disk encrypted.

pub mod error;
pub mod flow;
pub mod model;
pub mod oauth;
pub mod secret;
pub mod services;
pub mod store;

pub use error::{AuthError, XboxError};
pub use flow::{LoginStep, MIN_TOKEN_LIFETIME, SignedIn, StepCallback};
pub use model::{
    Account, AccountSecrets, AccountStatus, AccountsSnapshot, CapeInfo, SkinInfo, SkinVariant,
};
pub use oauth::{AuthClient, DeviceCode, Endpoints, MsTokens};
pub use secret::{DpapiStore, SecretStore, SecretString};
pub use services::{MinecraftProfile, MinecraftToken, XboxToken};
pub use store::AccountStore;

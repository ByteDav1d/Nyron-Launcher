//! Account data (`PROJECT_BRIEF` 10.1.5).
//!
//! [`Account`] is public: it is stored in `accounts.json` and sent to the UI. [`AccountSecrets`]
//! holds the tokens; it is only ever written to disk sealed by a [`crate::SecretStore`].

use serde::{Deserialize, Serialize};
use time::OffsetDateTime;

use crate::secret::SecretString;

/// Arm model of a skin.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
#[serde(rename_all = "snake_case")]
pub enum SkinVariant {
    Classic,
    Slim,
}

/// A skin of the Minecraft profile (metadata only; textures are loaded later).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
pub struct SkinInfo {
    pub id: String,
    /// Texture URL on `textures.minecraft.net`.
    pub url: String,
    pub variant: SkinVariant,
    /// Whether the skin is the one currently worn.
    pub active: bool,
}

/// A cape the account owns.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
pub struct CapeInfo {
    pub id: String,
    /// Texture URL on `textures.minecraft.net`.
    pub url: String,
    /// Mojang's name of the cape, e.g. "Migrator".
    pub alias: Option<String>,
    /// Whether the cape is the one currently worn.
    pub active: bool,
}

/// Whether the stored sign-in still works.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
#[serde(rename_all = "snake_case")]
pub enum AccountStatus {
    /// Tokens are stored and were valid at the last check.
    Ready,
    /// The stored sign-in was rejected (password changed, consent revoked, secrets unreadable):
    /// the user has to sign in again. The account is kept until the user removes it.
    ReauthRequired,
}

/// Public data of a signed-in account. Never contains tokens or the e-mail address.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
pub struct Account {
    /// Minecraft profile id (32 hex digits, no dashes) – the account's key.
    pub uuid: String,
    /// Minecraft player name.
    pub name: String,
    pub skins: Vec<SkinInfo>,
    pub capes: Vec<CapeInfo>,
    pub status: AccountStatus,
    #[serde(with = "time::serde::rfc3339")]
    #[cfg_attr(feature = "ts", ts(type = "string"))]
    pub added_at: OffsetDateTime,
    /// Last successful sign-in or refresh.
    #[serde(with = "time::serde::rfc3339")]
    #[cfg_attr(feature = "ts", ts(type = "string"))]
    pub refreshed_at: OffsetDateTime,
}

/// The tokens of one account. Only serialised into the sealed secrets blob.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct AccountSecrets {
    /// Microsoft refresh token; rotates on every refresh.
    pub refresh_token: SecretString,
    /// Minecraft access token (valid about 24 hours).
    pub minecraft_token: SecretString,
    #[serde(with = "time::serde::rfc3339")]
    pub minecraft_expires_at: OffsetDateTime,
}

/// All accounts and the active one, as shown in the UI and sent with `accounts://changed`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, Default)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
pub struct AccountsSnapshot {
    pub accounts: Vec<Account>,
    /// `uuid` of the active account.
    pub active: Option<String>,
}

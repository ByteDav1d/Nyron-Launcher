//! The whole chain from Microsoft tokens to a signed-in account (`PROJECT_BRIEF` 10.1.2, 10.1.3).

use serde::{Deserialize, Serialize};
use time::OffsetDateTime;

use crate::AuthError;
use crate::error::XboxError;
use crate::model::{Account, AccountSecrets, AccountStatus};
use crate::oauth::{AuthClient, MsTokens};
use crate::secret::SecretString;
use crate::services::{MinecraftProfile, XboxToken};

/// A Minecraft token with less time left than this is renewed before it is used
/// (`PROJECT_BRIEF` 10.1.3).
pub const MIN_TOKEN_LIFETIME: time::Duration = time::Duration::hours(2);

/// Visible progress of a sign-in (`PROJECT_BRIEF` 9.11: Microsoft → Xbox → Minecraft → Profil).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "ts", derive(ts_rs::TS))]
#[serde(rename_all = "snake_case")]
pub enum LoginStep {
    Microsoft,
    Xbox,
    Minecraft,
    Profile,
}

/// Result of a successful sign-in or refresh: public account data plus its tokens.
#[derive(Debug, Clone)]
pub struct SignedIn {
    pub account: Account,
    pub secrets: AccountSecrets,
}

/// Receives the current step of a running sign-in.
pub type StepCallback<'a> = &'a (dyn Fn(LoginStep) + Send + Sync);

impl AuthClient {
    /// Xbox → XSTS → Minecraft → ownership → profile, starting from fresh Microsoft tokens.
    pub async fn complete_sign_in(
        &self,
        tokens: MsTokens,
        on_step: StepCallback<'_>,
    ) -> Result<SignedIn, AuthError> {
        on_step(LoginStep::Xbox);
        let xsts = self.xsts_chain(&tokens.access_token).await?;

        on_step(LoginStep::Minecraft);
        let minecraft = self.minecraft_login(&xsts).await?;
        if !self.owns_minecraft(&minecraft.access_token).await? {
            return Err(AuthError::NotOwned);
        }

        on_step(LoginStep::Profile);
        let profile = self
            .minecraft_profile(&minecraft.access_token)
            .await?
            .ok_or(AuthError::NoProfile)?;

        let now = OffsetDateTime::now_utc();
        Ok(SignedIn {
            account: account_from(profile, now),
            secrets: AccountSecrets {
                refresh_token: tokens.refresh_token,
                minecraft_token: minecraft.access_token,
                minecraft_expires_at: minecraft.expires_at,
            },
        })
    }

    /// Full renewal with the stored refresh token (which rotates: store the new one).
    pub async fn refresh_sign_in(
        &self,
        refresh_token: &SecretString,
        on_step: StepCallback<'_>,
    ) -> Result<SignedIn, AuthError> {
        on_step(LoginStep::Microsoft);
        let tokens = self.refresh(refresh_token).await?;
        self.complete_sign_in(tokens, on_step).await
    }

    /// Brings a stored account up to date. While the Minecraft token is valid for at least
    /// [`MIN_TOKEN_LIFETIME`], only the profile (name, skins, capes) is reloaded; otherwise the
    /// whole chain runs again.
    pub async fn refresh_account(
        &self,
        account: &Account,
        secrets: &AccountSecrets,
    ) -> Result<SignedIn, AuthError> {
        let now = OffsetDateTime::now_utc();
        if secrets.minecraft_expires_at - now > MIN_TOKEN_LIFETIME {
            match self.minecraft_profile(&secrets.minecraft_token).await {
                Ok(Some(profile)) if profile.id == account.uuid => {
                    return Ok(SignedIn {
                        account: account_from(profile, now),
                        secrets: secrets.clone(),
                    });
                }
                // Token revoked or profile gone: the full chain tells exactly why.
                Ok(_) | Err(AuthError::ReauthRequired) => {}
                Err(err) => return Err(err),
            }
        }
        let signed_in = self
            .refresh_sign_in(&secrets.refresh_token, &|_| {})
            .await?;
        if signed_in.account.uuid != account.uuid {
            return Err(AuthError::invalid(
                "Minecraft services",
                "the refreshed sign-in belongs to another profile",
            ));
        }
        Ok(signed_in)
    }

    /// Xbox Live + XSTS. `XErr` 2148916262 (invalid request / expired token) is retried once
    /// with a fresh Xbox token (`PROJECT_BRIEF` 10.1.4).
    async fn xsts_chain(&self, ms_access_token: &SecretString) -> Result<XboxToken, AuthError> {
        let mut retried = false;
        loop {
            let user_token = self.xbox_authenticate(ms_access_token).await?;
            match self.xsts_authorize(&user_token).await {
                Err(AuthError::Xbox(XboxError::ExpiredToken)) if !retried => retried = true,
                other => return other,
            }
        }
    }
}

fn account_from(profile: MinecraftProfile, now: OffsetDateTime) -> Account {
    Account {
        uuid: profile.id,
        name: profile.name,
        skins: profile.skins,
        capes: profile.capes,
        status: AccountStatus::Ready,
        added_at: now,
        refreshed_at: now,
    }
}

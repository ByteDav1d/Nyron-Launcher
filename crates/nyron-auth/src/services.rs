//! Xbox Live, XSTS and the Minecraft services (`PROJECT_BRIEF` 10.1.2, steps 2–6).
//!
//! Request and response shapes verified on 15.12.2026 against
//! <https://minecraft.wiki/w/Microsoft_authentication>; see `docs/integrations/microsoft-auth.md`.

use reqwest::{Response, StatusCode};
use serde::Deserialize;
use serde_json::json;
use time::OffsetDateTime;

use crate::AuthError;
use crate::error::XboxError;
use crate::model::{CapeInfo, SkinInfo, SkinVariant};
use crate::oauth::{AuthClient, retry_after_secs};
use crate::secret::SecretString;

const XBOX: &str = "Xbox Live";
const XSTS: &str = "XSTS";
const MINECRAFT: &str = "Minecraft services";

/// Relying party of the Minecraft: Java Edition services.
const MINECRAFT_RELYING_PARTY: &str = "rp://api.minecraftservices.com/";

/// An Xbox Live or XSTS token with its user hash.
#[derive(Debug, Clone)]
pub struct XboxToken {
    pub token: SecretString,
    /// `uhs` claim; not secret, but only needed to build the identity token.
    pub user_hash: String,
}

/// Minecraft access token.
#[derive(Debug, Clone)]
pub struct MinecraftToken {
    pub access_token: SecretString,
    pub expires_at: OffsetDateTime,
}

/// The Minecraft: Java Edition profile of an account.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct MinecraftProfile {
    /// 32 hex digits without dashes.
    pub id: String,
    pub name: String,
    pub skins: Vec<SkinInfo>,
    pub capes: Vec<CapeInfo>,
}

#[derive(Deserialize)]
#[serde(rename_all = "PascalCase")]
struct XboxResponse {
    token: String,
    display_claims: DisplayClaims,
}

#[derive(Deserialize)]
struct DisplayClaims {
    xui: Vec<XuiClaim>,
}

#[derive(Deserialize)]
struct XuiClaim {
    uhs: String,
}

#[derive(Deserialize)]
struct XstsErrorResponse {
    #[serde(rename = "XErr")]
    xerr: u64,
}

#[derive(Deserialize)]
struct LoginResponse {
    access_token: String,
    expires_in: u64,
}

#[derive(Deserialize)]
struct EntitlementsResponse {
    #[serde(default)]
    items: Vec<EntitlementItem>,
}

#[derive(Deserialize)]
struct EntitlementItem {
    name: String,
}

#[derive(Deserialize)]
struct ProfileResponse {
    id: String,
    name: String,
    #[serde(default)]
    skins: Vec<ProfileTexture>,
    #[serde(default)]
    capes: Vec<ProfileTexture>,
}

#[derive(Deserialize)]
struct ProfileTexture {
    id: String,
    url: String,
    #[serde(default)]
    state: String,
    variant: Option<String>,
    alias: Option<String>,
}

impl AuthClient {
    /// Step 2: Microsoft access token → Xbox Live user token.
    pub async fn xbox_authenticate(
        &self,
        ms_access_token: &SecretString,
    ) -> Result<XboxToken, AuthError> {
        let body = json!({
            "Properties": {
                "AuthMethod": "RPS",
                "SiteName": "user.auth.xboxlive.com",
                "RpsTicket": format!("d={}", ms_access_token.expose()),
            },
            "RelyingParty": "http://auth.xboxlive.com",
            "TokenType": "JWT",
        });
        let response = self
            .retry
            .send(|| {
                self.http
                    .post(&self.endpoints.xbox_user)
                    .header(reqwest::header::ACCEPT, "application/json")
                    .json(&body)
            })
            .await?;
        let response = ensure_success(XBOX, response)?;
        read_xbox_token(XBOX, response).await
    }

    /// Step 3: Xbox Live user token → XSTS token for the Minecraft services.
    pub async fn xsts_authorize(&self, user_token: &XboxToken) -> Result<XboxToken, AuthError> {
        let body = json!({
            "Properties": {
                "SandboxId": "RETAIL",
                "UserTokens": [user_token.token.expose()],
            },
            "RelyingParty": MINECRAFT_RELYING_PARTY,
            "TokenType": "JWT",
        });
        let response = self
            .retry
            .send(|| {
                self.http
                    .post(&self.endpoints.xsts)
                    .header(reqwest::header::ACCEPT, "application/json")
                    .json(&body)
            })
            .await?;
        if response.status() == StatusCode::UNAUTHORIZED {
            let status = response.status().as_u16();
            return Err(match response.json::<XstsErrorResponse>().await {
                Ok(body) => AuthError::Xbox(XboxError::from_code(body.xerr)),
                Err(_) => AuthError::Unexpected {
                    service: XSTS,
                    status,
                },
            });
        }
        let response = ensure_success(XSTS, response)?;
        read_xbox_token(XSTS, response).await
    }

    /// Step 4: XSTS token → Minecraft access token. A 403 means the Azure app is not approved
    /// for the Minecraft API yet (`PROJECT_BRIEF` 10.1.1).
    pub async fn minecraft_login(&self, xsts: &XboxToken) -> Result<MinecraftToken, AuthError> {
        let url = format!(
            "{}/authentication/login_with_xbox",
            self.endpoints.minecraft
        );
        let body = json!({
            "identityToken": format!("XBL3.0 x={};{}", xsts.user_hash, xsts.token.expose()),
        });
        let response = self.retry.send(|| self.http.post(&url).json(&body)).await?;
        if response.status() == StatusCode::FORBIDDEN {
            return Err(AuthError::NotApproved);
        }
        let response = ensure_success(MINECRAFT, response)?;
        let body: LoginResponse = response
            .json()
            .await
            .map_err(|err| AuthError::invalid(MINECRAFT, err))?;
        let expires_in = i64::try_from(body.expires_in).unwrap_or(i64::MAX);
        Ok(MinecraftToken {
            access_token: SecretString::new(body.access_token),
            expires_at: OffsetDateTime::now_utc()
                .saturating_add(time::Duration::seconds(expires_in)),
        })
    }

    /// Step 5: whether the account owns Minecraft. Owners (also through Game Pass) have at least
    /// one entitlement; an empty list means "not owned".
    pub async fn owns_minecraft(&self, access_token: &SecretString) -> Result<bool, AuthError> {
        let url = format!("{}/entitlements/mcstore", self.endpoints.minecraft);
        let response = self
            .retry
            .send(|| self.http.get(&url).bearer_auth(access_token.expose()))
            .await?;
        let response = ensure_success(MINECRAFT, response)?;
        let body: EntitlementsResponse = response
            .json()
            .await
            .map_err(|err| AuthError::invalid(MINECRAFT, err))?;
        Ok(body.items.iter().any(|item| !item.name.is_empty()))
    }

    /// Step 6: the Java Edition profile, or `None` when the account has none (404).
    pub async fn minecraft_profile(
        &self,
        access_token: &SecretString,
    ) -> Result<Option<MinecraftProfile>, AuthError> {
        let url = format!("{}/minecraft/profile", self.endpoints.minecraft);
        let response = self
            .retry
            .send(|| self.http.get(&url).bearer_auth(access_token.expose()))
            .await?;
        if response.status() == StatusCode::NOT_FOUND {
            return Ok(None);
        }
        if response.status() == StatusCode::UNAUTHORIZED {
            return Err(AuthError::ReauthRequired);
        }
        let response = ensure_success(MINECRAFT, response)?;
        let body: ProfileResponse = response
            .json()
            .await
            .map_err(|err| AuthError::invalid(MINECRAFT, err))?;
        to_profile(body).map(Some)
    }
}

/// Maps rate limits and other non-success statuses to errors.
fn ensure_success(service: &'static str, response: Response) -> Result<Response, AuthError> {
    let status = response.status();
    if status.is_success() {
        return Ok(response);
    }
    if status == StatusCode::TOO_MANY_REQUESTS {
        return Err(AuthError::RateLimited {
            service,
            retry_after: retry_after_secs(&response),
        });
    }
    Err(AuthError::Unexpected {
        service,
        status: status.as_u16(),
    })
}

async fn read_xbox_token(
    service: &'static str,
    response: Response,
) -> Result<XboxToken, AuthError> {
    let body: XboxResponse = response
        .json()
        .await
        .map_err(|err| AuthError::invalid(service, err))?;
    let user_hash = body
        .display_claims
        .xui
        .into_iter()
        .next()
        .map(|claim| claim.uhs)
        .filter(|uhs| !uhs.is_empty())
        .ok_or_else(|| AuthError::invalid(service, "no user hash"))?;
    if body.token.is_empty() {
        return Err(AuthError::invalid(service, "empty token"));
    }
    Ok(XboxToken {
        token: SecretString::new(body.token),
        user_hash,
    })
}

fn to_profile(body: ProfileResponse) -> Result<MinecraftProfile, AuthError> {
    let id = body.id.replace('-', "").to_ascii_lowercase();
    if id.len() != 32 || !id.chars().all(|c| c.is_ascii_hexdigit()) {
        return Err(AuthError::invalid(MINECRAFT, "malformed profile id"));
    }
    if body.name.is_empty() {
        return Err(AuthError::invalid(MINECRAFT, "empty profile name"));
    }
    let skins = body
        .skins
        .into_iter()
        .map(|skin| SkinInfo {
            id: skin.id,
            url: texture_url(&skin.url),
            variant: if skin.variant.as_deref() == Some("SLIM") {
                SkinVariant::Slim
            } else {
                SkinVariant::Classic
            },
            active: skin.state == "ACTIVE",
        })
        .collect();
    let capes = body
        .capes
        .into_iter()
        .map(|cape| CapeInfo {
            id: cape.id,
            url: texture_url(&cape.url),
            alias: cape.alias.filter(|alias| !alias.is_empty()),
            active: cape.state == "ACTIVE",
        })
        .collect();
    Ok(MinecraftProfile {
        id,
        name: body.name,
        skins,
        capes,
    })
}

/// Mojang still answers with `http://textures.minecraft.net/…`; the host serves HTTPS, and the
/// launcher only talks HTTPS.
fn texture_url(url: &str) -> String {
    match url.strip_prefix("http://textures.minecraft.net/") {
        Some(rest) => format!("https://textures.minecraft.net/{rest}"),
        None => url.to_owned(),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn texture_urls_use_https() {
        assert_eq!(
            texture_url("http://textures.minecraft.net/texture/abc"),
            "https://textures.minecraft.net/texture/abc"
        );
        assert_eq!(
            texture_url("https://textures.minecraft.net/texture/abc"),
            "https://textures.minecraft.net/texture/abc"
        );
    }

    #[test]
    fn profile_ids_are_normalised() {
        let profile = to_profile(ProfileResponse {
            id: "0123ABCD-0123-4567-89AB-0123456789AB".to_owned(),
            name: "Tester".to_owned(),
            skins: Vec::new(),
            capes: Vec::new(),
        })
        .unwrap();
        assert_eq!(profile.id, "0123abcd0123456789ab0123456789ab");
        assert!(
            to_profile(ProfileResponse {
                id: "nope".to_owned(),
                name: "Tester".to_owned(),
                skins: Vec::new(),
                capes: Vec::new(),
            })
            .is_err()
        );
    }
}

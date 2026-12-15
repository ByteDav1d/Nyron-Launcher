//! Microsoft OAuth 2.0 for public clients (`PROJECT_BRIEF` 10.1.2, step 1).
//!
//! Device code flow (RFC 8628) and refresh-token grant against the `consumers` tenant,
//! verified on 15.12.2026 against
//! <https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-device-code>.

use std::time::Duration;

use nyron_core::http::RetryPolicy;
use reqwest::{Response, StatusCode};
use serde::Deserialize;
use time::OffsetDateTime;
use tokio_util::sync::CancellationToken;

use crate::AuthError;
use crate::secret::SecretString;

/// Scopes Nyron asks for: Xbox sign-in plus a refresh token.
pub const SCOPE: &str = "XboxLive.signin offline_access";

/// Polling interval when Microsoft does not name one.
const DEFAULT_INTERVAL: Duration = Duration::from_secs(5);
/// Lower bound of the polling interval, so a broken answer cannot make us hammer the server.
const MIN_INTERVAL: Duration = Duration::from_secs(1);
/// Added to the interval when Microsoft answers `slow_down` (RFC 8628, 3.5).
const SLOW_DOWN_STEP: Duration = Duration::from_secs(5);

/// Base URLs of every service of the sign-in chain. Tests point them at a mock server.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Endpoints {
    /// OAuth base; `/devicecode` and `/token` are appended.
    pub microsoft: String,
    /// Xbox Live user authentication (full URL).
    pub xbox_user: String,
    /// XSTS authorisation (full URL).
    pub xsts: String,
    /// Minecraft services base; `/authentication/login_with_xbox` etc. are appended.
    pub minecraft: String,
}

impl Default for Endpoints {
    fn default() -> Self {
        Self {
            microsoft: "https://login.microsoftonline.com/consumers/oauth2/v2.0".to_owned(),
            xbox_user: "https://user.auth.xboxlive.com/user/authenticate".to_owned(),
            xsts: "https://xsts.auth.xboxlive.com/xsts/authorize".to_owned(),
            minecraft: "https://api.minecraftservices.com".to_owned(),
        }
    }
}

impl Endpoints {
    /// All services below one base URL (for tests with a single mock server).
    pub fn under(base: &str) -> Self {
        let base = base.trim_end_matches('/');
        Self {
            microsoft: format!("{base}/consumers/oauth2/v2.0"),
            xbox_user: format!("{base}/user/authenticate"),
            xsts: format!("{base}/xsts/authorize"),
            minecraft: base.to_owned(),
        }
    }
}

/// A device code waiting for the user. `user_code` and `verification_uri` are shown in the UI;
/// the device code itself stays in Rust.
#[derive(Debug, Clone)]
pub struct DeviceCode {
    /// The short code the user types in at `verification_uri`.
    pub user_code: String,
    /// Where to enter the code (from Microsoft's answer, never hard-coded).
    pub verification_uri: String,
    pub expires_at: OffsetDateTime,
    /// Time between two polls.
    pub interval: Duration,
    secret: SecretString,
}

/// Microsoft tokens after a successful sign-in or refresh.
#[derive(Debug, Clone)]
pub struct MsTokens {
    pub access_token: SecretString,
    /// Rotates on every refresh: always store the newest one.
    pub refresh_token: SecretString,
}

/// Client for the whole sign-in chain (OAuth here, Xbox/Minecraft in [`crate::services`]).
#[derive(Debug, Clone)]
pub struct AuthClient {
    pub(crate) http: reqwest::Client,
    client_id: String,
    pub(crate) endpoints: Endpoints,
    pub(crate) retry: RetryPolicy,
}

#[derive(Deserialize)]
struct DeviceCodeResponse {
    device_code: String,
    user_code: String,
    verification_uri: String,
    expires_in: u64,
    interval: Option<u64>,
}

#[derive(Deserialize)]
struct TokenResponse {
    access_token: String,
    refresh_token: Option<String>,
}

#[derive(Deserialize)]
struct OAuthErrorResponse {
    error: String,
}

/// Outcome of a token request that did not yield tokens.
enum TokenFailure {
    /// Microsoft answered with an OAuth error code (`authorization_pending`, `invalid_grant`, …).
    OAuth(String),
    Other(AuthError),
}

impl From<AuthError> for TokenFailure {
    fn from(err: AuthError) -> Self {
        Self::Other(err)
    }
}

impl AuthClient {
    /// Client for the production services. Fails with [`AuthError::NotConfigured`] when the
    /// build has no client id.
    pub fn new(http: reqwest::Client, client_id: &str) -> Result<Self, AuthError> {
        Self::with_endpoints(http, client_id, Endpoints::default())
    }

    pub fn with_endpoints(
        http: reqwest::Client,
        client_id: &str,
        endpoints: Endpoints,
    ) -> Result<Self, AuthError> {
        let client_id = client_id.trim();
        if client_id.is_empty() {
            return Err(AuthError::NotConfigured);
        }
        Ok(Self {
            http,
            client_id: client_id.to_owned(),
            endpoints,
            retry: RetryPolicy::default(),
        })
    }

    /// Replaces the retry policy (tests use one without delays).
    #[must_use]
    pub fn with_retry(mut self, retry: RetryPolicy) -> Self {
        self.retry = retry;
        self
    }

    /// Starts the device code flow.
    pub async fn request_device_code(&self) -> Result<DeviceCode, AuthError> {
        let url = format!("{}/devicecode", self.endpoints.microsoft);
        let form = [("client_id", self.client_id.as_str()), ("scope", SCOPE)];
        let response = self.retry.send(|| self.http.post(&url).form(&form)).await?;
        let status = response.status();
        if !status.is_success() {
            return Err(match oauth_error(response).await {
                Ok(code) => AuthError::Microsoft(code),
                Err(err) => err,
            });
        }
        let body: DeviceCodeResponse = response
            .json()
            .await
            .map_err(|err| AuthError::invalid(MICROSOFT, err))?;
        if body.user_code.is_empty() || body.device_code.is_empty() {
            return Err(AuthError::invalid(MICROSOFT, "empty device code"));
        }
        let expires_in = i64::try_from(body.expires_in).unwrap_or(i64::MAX);
        Ok(DeviceCode {
            user_code: body.user_code,
            verification_uri: body.verification_uri,
            expires_at: OffsetDateTime::now_utc()
                .saturating_add(time::Duration::seconds(expires_in)),
            interval: body
                .interval
                .map_or(DEFAULT_INTERVAL, Duration::from_secs)
                .max(MIN_INTERVAL),
            secret: SecretString::new(body.device_code),
        })
    }

    /// Polls until the user has signed in at Microsoft, the code expires or `cancel` fires.
    pub async fn poll_device_code(
        &self,
        code: &DeviceCode,
        cancel: &CancellationToken,
    ) -> Result<MsTokens, AuthError> {
        let mut interval = code.interval;
        loop {
            tokio::select! {
                () = cancel.cancelled() => return Err(AuthError::Cancelled),
                () = tokio::time::sleep(interval) => {}
            }
            if OffsetDateTime::now_utc() >= code.expires_at {
                return Err(AuthError::CodeExpired);
            }
            let form = [
                ("grant_type", "urn:ietf:params:oauth:grant-type:device_code"),
                ("client_id", self.client_id.as_str()),
                ("device_code", code.secret.expose()),
            ];
            let result = tokio::select! {
                () = cancel.cancelled() => return Err(AuthError::Cancelled),
                result = self.token_request(&form) => result,
            };
            match result {
                Ok(tokens) => return Ok(tokens),
                Err(TokenFailure::OAuth(error)) => match error.as_str() {
                    "authorization_pending" => {}
                    "slow_down" => interval += SLOW_DOWN_STEP,
                    "authorization_declined" | "access_denied" => {
                        return Err(AuthError::Declined);
                    }
                    "expired_token" | "code_expired" => return Err(AuthError::CodeExpired),
                    _ => return Err(AuthError::Microsoft(error)),
                },
                Err(TokenFailure::Other(err)) => return Err(err),
            }
        }
    }

    /// Exchanges a refresh token for new tokens. A rejected refresh token (password changed,
    /// consent revoked, expired) yields [`AuthError::ReauthRequired`].
    pub async fn refresh(&self, refresh_token: &SecretString) -> Result<MsTokens, AuthError> {
        let form = [
            ("grant_type", "refresh_token"),
            ("client_id", self.client_id.as_str()),
            ("refresh_token", refresh_token.expose()),
            ("scope", SCOPE),
        ];
        match self.token_request(&form).await {
            Ok(tokens) => Ok(tokens),
            Err(TokenFailure::OAuth(error)) => Err(match error.as_str() {
                "invalid_grant" | "interaction_required" | "consent_required" => {
                    AuthError::ReauthRequired
                }
                _ => AuthError::Microsoft(error),
            }),
            Err(TokenFailure::Other(err)) => Err(err),
        }
    }

    async fn token_request(&self, form: &[(&str, &str)]) -> Result<MsTokens, TokenFailure> {
        let url = format!("{}/token", self.endpoints.microsoft);
        let response = self
            .retry
            .send(|| self.http.post(&url).form(form))
            .await
            .map_err(AuthError::from)?;
        if !response.status().is_success() {
            return Err(match oauth_error(response).await {
                Ok(code) => TokenFailure::OAuth(code),
                Err(err) => TokenFailure::Other(err),
            });
        }
        let body: TokenResponse = response
            .json()
            .await
            .map_err(|err| AuthError::invalid(MICROSOFT, err))?;
        let refresh_token = body
            .refresh_token
            .filter(|token| !token.is_empty())
            .ok_or_else(|| AuthError::invalid(MICROSOFT, "no refresh token"))?;
        Ok(MsTokens {
            access_token: SecretString::new(body.access_token),
            refresh_token: SecretString::new(refresh_token),
        })
    }
}

/// Service name in errors and logs.
const MICROSOFT: &str = "Microsoft";

/// Reads the OAuth `error` code of a failed response; rate limits and unreadable bodies become
/// the matching [`AuthError`].
async fn oauth_error(response: Response) -> Result<String, AuthError> {
    let status = response.status();
    if status == StatusCode::TOO_MANY_REQUESTS {
        return Err(AuthError::RateLimited {
            service: MICROSOFT,
            retry_after: retry_after_secs(&response),
        });
    }
    match response.json::<OAuthErrorResponse>().await {
        Ok(body) if !body.error.is_empty() => Ok(body.error),
        _ => Err(AuthError::Unexpected {
            service: MICROSOFT,
            status: status.as_u16(),
        }),
    }
}

/// `Retry-After` in seconds, when present.
pub(crate) fn retry_after_secs(response: &Response) -> Option<u64> {
    response
        .headers()
        .get(reqwest::header::RETRY_AFTER)?
        .to_str()
        .ok()?
        .trim()
        .parse()
        .ok()
}

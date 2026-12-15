//! Microsoft accounts: device code sign-in, switching, signing out, skin textures
//! (`PROJECT_BRIEF` 10.1). Tokens never cross this boundary.

use std::path::PathBuf;

use nyron_auth::{Account, AccountStatus, AccountsSnapshot, AuthClient, AuthError, LoginStep};
use nyron_core::event::{emit, names};
use nyron_core::fs::atomic_write;
use serde::Serialize;
use tauri::ipc::Response;
use tauri::{AppHandle, Manager, State};
use time::format_description::well_known::Rfc3339;
use tokio_util::sync::CancellationToken;
use ts_rs::TS;

use crate::error::{AppError, ErrorCode};
use crate::state::AppState;

/// What the login dialog shows while the user signs in on another device or in the browser.
#[derive(Debug, Clone, Serialize, TS)]
pub struct DeviceCodeInfo {
    /// The code to enter, e.g. `ABCD-1234`.
    pub user_code: String,
    /// Where to enter it (from Microsoft's answer).
    pub verification_uri: String,
    /// RFC 3339 time at which the code expires.
    pub expires_at: String,
}

fn auth(state: &AppState) -> Result<&AuthClient, AppError> {
    state
        .auth
        .as_ref()
        .ok_or_else(|| AppError::from(AuthError::NotConfigured))
}

fn lock_login(state: &AppState) -> std::sync::MutexGuard<'_, crate::state::LoginSlot> {
    state
        .login
        .lock()
        .unwrap_or_else(std::sync::PoisonError::into_inner)
}

fn changed(state: &AppState, snapshot: &AccountsSnapshot) {
    emit(state.events.as_ref(), names::ACCOUNTS_CHANGED, snapshot);
}

#[tauri::command]
pub fn accounts_list(state: State<'_, AppState>) -> AccountsSnapshot {
    state.accounts.snapshot()
}

/// Step 1 of a sign-in: asks Microsoft for a device code. A sign-in still running is cancelled.
#[tauri::command]
pub async fn account_login_start(state: State<'_, AppState>) -> Result<DeviceCodeInfo, AppError> {
    let client = auth(&state)?;
    {
        let mut slot = lock_login(&state);
        if let Some(previous) = slot.cancel.take() {
            previous.cancel();
        }
        slot.pending = None;
    }
    let code = client.request_device_code().await?;
    let info = DeviceCodeInfo {
        user_code: code.user_code.clone(),
        verification_uri: code.verification_uri.clone(),
        expires_at: code
            .expires_at
            .format(&Rfc3339)
            .map_err(|err| AppError::new(ErrorCode::Internal, err.to_string()))?,
    };
    let mut slot = lock_login(&state);
    slot.pending = Some(code);
    slot.cancel = Some(CancellationToken::new());
    Ok(info)
}

/// Step 2: waits until the user has entered the code, then runs Xbox → Minecraft → profile and
/// stores the account as the active one. Progress arrives as `accounts://login-step`.
#[tauri::command]
pub async fn account_login_finish(state: State<'_, AppState>) -> Result<Account, AppError> {
    let client = auth(&state)?;
    let (code, cancel) = {
        let mut slot = lock_login(&state);
        match (slot.pending.take(), slot.cancel.clone()) {
            (Some(code), Some(cancel)) => (code, cancel),
            _ => {
                return Err(AppError::new(
                    ErrorCode::InvalidInput,
                    "no sign-in is in progress",
                ));
            }
        }
    };
    let step = |step: LoginStep| emit(state.events.as_ref(), names::ACCOUNTS_LOGIN_STEP, &step);

    step(LoginStep::Microsoft);
    let tokens = client.poll_device_code(&code, &cancel).await?;
    let signed_in = tokio::select! {
        () = cancel.cancelled() => return Err(AuthError::Cancelled.into()),
        result = client.complete_sign_in(tokens, &step) => result?,
    };
    let account = signed_in.account.clone();
    let snapshot = state.accounts.add(signed_in)?;
    tracing::info!("signed in as {}", account.name);
    changed(&state, &snapshot);
    Ok(account)
}

/// Cancels the running sign-in (the dialog was closed or "Cancel" pressed).
#[tauri::command]
pub fn account_login_cancel(state: State<'_, AppState>) {
    let mut slot = lock_login(&state);
    slot.pending = None;
    if let Some(cancel) = slot.cancel.take() {
        cancel.cancel();
    }
}

#[tauri::command]
pub fn account_set_active(
    state: State<'_, AppState>,
    uuid: String,
) -> Result<AccountsSnapshot, AppError> {
    let snapshot = state.accounts.set_active(&uuid)?;
    changed(&state, &snapshot);
    Ok(snapshot)
}

/// Signs out: removes the account and its tokens from this PC.
#[tauri::command]
pub fn account_remove(
    state: State<'_, AppState>,
    uuid: String,
) -> Result<AccountsSnapshot, AppError> {
    let snapshot = state.accounts.remove(&uuid)?;
    tracing::info!("removed an account");
    changed(&state, &snapshot);
    Ok(snapshot)
}

/// Host and path of every texture URL Mojang hands out.
const TEXTURE_PREFIX: &str = "https://textures.minecraft.net/texture/";
/// Skin and cape textures are a few KB; anything far larger is not a texture.
const MAX_TEXTURE_BYTES: usize = 1024 * 1024;
const PNG_SIGNATURE: &[u8] = b"\x89PNG\r\n\x1a\n";

/// The texture hash of a Mojang texture URL (cache key, `PROJECT_BRIEF` 10.1.6).
fn texture_hash(url: &str) -> Option<&str> {
    let hash = url.strip_prefix(TEXTURE_PREFIX)?;
    (!hash.is_empty() && hash.len() <= 128 && hash.chars().all(|c| c.is_ascii_hexdigit()))
        .then_some(hash)
}

/// Skin or cape texture (PNG bytes), cached under `cache\textures\`. Only Mojang texture URLs
/// are accepted.
#[tauri::command]
pub async fn account_skin_texture(
    state: State<'_, AppState>,
    url: String,
) -> Result<Response, AppError> {
    let hash = texture_hash(&url)
        .ok_or_else(|| AppError::new(ErrorCode::NotAllowed, "not a Minecraft texture URL"))?;
    let path: PathBuf = state
        .dirs
        .cache_dir()
        .join("textures")
        .join(format!("{hash}.png"));
    if let Ok(bytes) = tokio::fs::read(&path).await
        && bytes.starts_with(PNG_SIGNATURE)
    {
        return Ok(Response::new(bytes));
    }

    let response = state
        .http
        .get(&url)
        .send()
        .await
        .map_err(nyron_core::CoreError::from)?;
    if !response.status().is_success() {
        return Err(AppError::new(
            ErrorCode::Network,
            format!("texture download failed with {}", response.status()),
        )
        .retryable());
    }
    let bytes = response
        .bytes()
        .await
        .map_err(nyron_core::CoreError::from)?;
    if bytes.len() > MAX_TEXTURE_BYTES || !bytes.starts_with(PNG_SIGNATURE) {
        return Err(AppError::new(
            ErrorCode::Network,
            "texture is not a PNG image",
        ));
    }
    let bytes = bytes.to_vec();
    let write = bytes.clone();
    // A failed cache write only costs a download next time.
    if let Err(err) = tokio::task::spawn_blocking(move || atomic_write(&path, &write))
        .await
        .map_err(|err| err.to_string())
        .and_then(|result| result.map_err(|err| err.to_string()))
    {
        tracing::debug!("could not cache texture: {err}");
    }
    Ok(Response::new(bytes))
}

/// Silent refresh of all accounts at start-up (`PROJECT_BRIEF` 10.1.3): renews tokens that
/// expire soon and reloads names, skins and capes. Rejected sign-ins are marked, never deleted.
pub async fn refresh_all(app: AppHandle) {
    let state = app.state::<AppState>();
    let Some(client) = state.auth.as_ref() else {
        return;
    };
    for account in state.accounts.snapshot().accounts {
        if account.status != AccountStatus::Ready {
            continue;
        }
        let Some((account, Some(secrets))) = state.accounts.get(&account.uuid) else {
            continue;
        };
        let result = match client.refresh_account(&account, &secrets).await {
            Ok(signed_in) => state.accounts.update(signed_in),
            Err(AuthError::ReauthRequired) => {
                tracing::warn!("a stored sign-in was rejected; the user has to sign in again");
                state.accounts.mark_reauth_required(&account.uuid)
            }
            Err(err) => {
                tracing::warn!("could not refresh an account: {err}");
                continue;
            }
        };
        match result {
            Ok(snapshot) => changed(&state, &snapshot),
            Err(err) => tracing::warn!("could not store the refreshed account: {err}"),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_mojang_texture_urls_are_fetched() {
        assert_eq!(
            texture_hash("https://textures.minecraft.net/texture/0aF9"),
            Some("0aF9")
        );
        for url in [
            "http://textures.minecraft.net/texture/0af9",
            "https://textures.minecraft.net/texture/",
            "https://textures.minecraft.net/texture/../x",
            "https://textures.minecraft.net.evil.example/texture/0af9",
            "https://example.org/texture/0af9",
        ] {
            assert_eq!(texture_hash(url), None, "{url}");
        }
    }
}

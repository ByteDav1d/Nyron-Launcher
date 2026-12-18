//! The whole sign-in chain against a mock server: success and every error path of
//! `PROJECT_BRIEF` 10.1.4.

// Test helpers outside `#[test]` functions may fail loudly as well.
#![allow(clippy::unwrap_used)]

use std::collections::HashMap;
use std::sync::Mutex;
use std::time::Duration;

use base64::Engine as _;
use base64::engine::general_purpose::URL_SAFE_NO_PAD;
use nyron_auth::{
    AccountSecrets, AuthClient, AuthError, BrowserLogin, CallbackPages, Endpoints, LoginStep,
    SecretString, XboxError,
};
use nyron_core::http::RetryPolicy;
use serde_json::{Value, json};
use sha2::{Digest as _, Sha256};
use time::OffsetDateTime;
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::TcpStream;
use tokio_util::sync::CancellationToken;
use wiremock::matchers::{body_string_contains, header, method, path};
use wiremock::{Mock, MockServer, ResponseTemplate};

const TOKEN_PATH: &str = "/consumers/oauth2/v2.0/token";
const PROFILE_ID: &str = "0123abcd0123456789ab0123456789ab";

fn client(server: &MockServer) -> AuthClient {
    // Plain HTTP for the mock server; the launcher's real client is HTTPS-only.
    AuthClient::with_endpoints(
        reqwest::Client::new(),
        "test-client-id",
        Endpoints::under(&server.uri()),
    )
    .unwrap()
    .with_retry(RetryPolicy {
        max_attempts: 2,
        base_delay: Duration::from_millis(1),
        max_delay: Duration::from_millis(1),
    })
}

fn json_response(status: u16, body: &Value) -> ResponseTemplate {
    ResponseTemplate::new(status).set_body_json(body)
}

async fn mount_device_code(server: &MockServer) {
    Mock::given(method("POST"))
        .and(path("/consumers/oauth2/v2.0/devicecode"))
        .and(body_string_contains("client_id=test-client-id"))
        .and(body_string_contains("offline_access"))
        .respond_with(json_response(
            200,
            &json!({
                "device_code": "device-secret",
                "user_code": "ABCD-1234",
                "verification_uri": "https://www.microsoft.com/link",
                "expires_in": 900,
                "interval": 1,
                "message": "To sign in, …"
            }),
        ))
        .mount(server)
        .await;
}

async fn mount_token_success(server: &MockServer, refresh_token: &str) {
    Mock::given(method("POST"))
        .and(path(TOKEN_PATH))
        .respond_with(json_response(
            200,
            &json!({
                "token_type": "Bearer",
                "scope": "XboxLive.signin offline_access",
                "expires_in": 3600,
                "access_token": "ms-access",
                "refresh_token": refresh_token
            }),
        ))
        .mount(server)
        .await;
}

async fn mount_oauth_error(server: &MockServer, error: &str, times: u64) {
    Mock::given(method("POST"))
        .and(path(TOKEN_PATH))
        .respond_with(json_response(400, &json!({ "error": error })))
        .up_to_n_times(times)
        .mount(server)
        .await;
}

async fn mount_xbox(server: &MockServer) {
    Mock::given(method("POST"))
        .and(path("/user/authenticate"))
        .and(body_string_contains("d=ms-access"))
        .respond_with(json_response(
            200,
            &json!({ "Token": "xbl-token", "DisplayClaims": { "xui": [{ "uhs": "hash1" }] } }),
        ))
        .mount(server)
        .await;
}

async fn mount_xsts_ok(server: &MockServer) {
    Mock::given(method("POST"))
        .and(path("/xsts/authorize"))
        .and(body_string_contains("rp://api.minecraftservices.com/"))
        .respond_with(json_response(
            200,
            &json!({ "Token": "xsts-token", "DisplayClaims": { "xui": [{ "uhs": "hash1" }] } }),
        ))
        .mount(server)
        .await;
}

async fn mount_xsts_error(server: &MockServer, xerr: u64, times: u64) {
    Mock::given(method("POST"))
        .and(path("/xsts/authorize"))
        .respond_with(json_response(
            401,
            &json!({ "Identity": "0", "XErr": xerr, "Message": "", "Redirect": "" }),
        ))
        .up_to_n_times(times)
        .mount(server)
        .await;
}

async fn mount_login(server: &MockServer) {
    Mock::given(method("POST"))
        .and(path("/authentication/login_with_xbox"))
        .and(body_string_contains("XBL3.0 x=hash1;xsts-token"))
        .respond_with(json_response(
            200,
            &json!({
                "username": "service-id",
                "roles": [],
                "access_token": "mc-access",
                "token_type": "Bearer",
                "expires_in": 86400
            }),
        ))
        .mount(server)
        .await;
}

async fn mount_entitlements(server: &MockServer, items: &Value) {
    Mock::given(method("GET"))
        .and(path("/entitlements/mcstore"))
        .and(header("authorization", "Bearer mc-access"))
        .respond_with(json_response(
            200,
            &json!({ "items": items, "signature": "sig", "keyId": "1" }),
        ))
        .mount(server)
        .await;
}

fn owned() -> Value {
    json!([{ "name": "product_minecraft", "signature": "s" }, { "name": "game_minecraft", "signature": "s" }])
}

async fn mount_profile(server: &MockServer) {
    Mock::given(method("GET"))
        .and(path("/minecraft/profile"))
        .respond_with(json_response(
            200,
            &json!({
                "id": PROFILE_ID,
                "name": "Tester",
                "skins": [{
                    "id": "skin-1",
                    "state": "ACTIVE",
                    "url": "http://textures.minecraft.net/texture/00aa",
                    "variant": "SLIM"
                }],
                "capes": [{
                    "id": "cape-1",
                    "state": "INACTIVE",
                    "url": "http://textures.minecraft.net/texture/00bb",
                    "alias": "Test Cape"
                }]
            }),
        ))
        .mount(server)
        .await;
}

/// Mounts every service of a successful chain after the Microsoft step.
async fn mount_chain(server: &MockServer) {
    mount_xbox(server).await;
    mount_xsts_ok(server).await;
    mount_login(server).await;
    mount_entitlements(server, &owned()).await;
    mount_profile(server).await;
}

fn ms_tokens_via_refresh() -> SecretString {
    SecretString::new("stored-refresh")
}

#[derive(Default)]
struct Steps(Mutex<Vec<LoginStep>>);

impl Steps {
    fn record(&self, step: LoginStep) {
        self.0.lock().unwrap().push(step);
    }

    fn all(&self) -> Vec<LoginStep> {
        self.0.lock().unwrap().clone()
    }
}

#[tokio::test]
async fn device_code_sign_in_runs_the_whole_chain() {
    let server = MockServer::start().await;
    mount_device_code(&server).await;
    mount_oauth_error(&server, "authorization_pending", 1).await;
    mount_token_success(&server, "refresh-1").await;
    mount_chain(&server).await;
    let client = client(&server);

    let code = client.request_device_code().await.unwrap();
    assert_eq!(code.user_code, "ABCD-1234");
    assert_eq!(code.verification_uri, "https://www.microsoft.com/link");
    assert!(!format!("{code:?}").contains("device-secret"));

    let tokens = client
        .poll_device_code(&code, &CancellationToken::new())
        .await
        .unwrap();
    let steps = Steps::default();
    let signed_in = client
        .complete_sign_in(tokens, &|step| steps.record(step))
        .await
        .unwrap();

    assert_eq!(
        steps.all(),
        vec![LoginStep::Xbox, LoginStep::Minecraft, LoginStep::Profile]
    );
    let account = &signed_in.account;
    assert_eq!(account.uuid, PROFILE_ID);
    assert_eq!(account.name, "Tester");
    assert_eq!(
        account.skins[0].url,
        "https://textures.minecraft.net/texture/00aa"
    );
    assert_eq!(account.skins[0].variant, nyron_auth::SkinVariant::Slim);
    assert!(account.skins[0].active);
    assert_eq!(account.capes[0].alias.as_deref(), Some("Test Cape"));
    assert!(!account.capes[0].active);
    assert_eq!(signed_in.secrets.refresh_token.expose(), "refresh-1");
    assert_eq!(signed_in.secrets.minecraft_token.expose(), "mc-access");
    let lifetime = signed_in.secrets.minecraft_expires_at - OffsetDateTime::now_utc();
    assert!(lifetime > time::Duration::hours(23));
    // Tokens never show up in debug output (and so never in logs).
    let debug = format!("{signed_in:?}");
    for secret in ["refresh-1", "mc-access", "ms-access"] {
        assert!(!debug.contains(secret), "{secret} leaked");
    }
}

#[tokio::test]
async fn declined_and_expired_codes_stop_polling() {
    for (error, expected) in [
        ("authorization_declined", "declined"),
        ("expired_token", "expired"),
        ("bad_verification_code", "microsoft"),
    ] {
        let server = MockServer::start().await;
        mount_device_code(&server).await;
        mount_oauth_error(&server, error, 1).await;
        let client = client(&server);
        let code = client.request_device_code().await.unwrap();
        let err = client
            .poll_device_code(&code, &CancellationToken::new())
            .await
            .unwrap_err();
        let matched = match expected {
            "declined" => matches!(err, AuthError::Declined),
            "expired" => matches!(err, AuthError::CodeExpired),
            _ => matches!(err, AuthError::Microsoft(ref code) if code == error),
        };
        assert!(matched, "{error} gave {err:?}");
    }
}

#[tokio::test]
async fn polling_can_be_cancelled() {
    let server = MockServer::start().await;
    mount_device_code(&server).await;
    let client = client(&server);
    let code = client.request_device_code().await.unwrap();
    let cancel = CancellationToken::new();
    cancel.cancel();
    let err = client.poll_device_code(&code, &cancel).await.unwrap_err();
    assert!(matches!(err, AuthError::Cancelled));
}

#[tokio::test]
async fn device_code_errors_are_reported() {
    let server = MockServer::start().await;
    Mock::given(method("POST"))
        .and(path("/consumers/oauth2/v2.0/devicecode"))
        .respond_with(json_response(
            400,
            &json!({ "error": "unauthorized_client" }),
        ))
        .mount(&server)
        .await;
    let err = client(&server).request_device_code().await.unwrap_err();
    assert!(matches!(err, AuthError::Microsoft(ref code) if code == "unauthorized_client"));
}

#[tokio::test]
async fn xsts_errors_map_to_explanations() {
    for (xerr, expected) in [
        (2_148_916_227, XboxError::Banned),
        (2_148_916_233, XboxError::NoXboxProfile),
        (2_148_916_235, XboxError::CountryUnavailable),
        (2_148_916_236, XboxError::AgeVerification),
        (2_148_916_237, XboxError::AgeVerification),
        (2_148_916_238, XboxError::ChildAccount),
        (2_148_916_262, XboxError::ExpiredToken),
        (42, XboxError::Other(42)),
    ] {
        let server = MockServer::start().await;
        mount_token_success(&server, "refresh-1").await;
        mount_xbox(&server).await;
        mount_xsts_error(&server, xerr, 10).await;
        let err = client(&server)
            .refresh_sign_in(&ms_tokens_via_refresh(), &|_| {})
            .await
            .unwrap_err();
        assert!(
            matches!(err, AuthError::Xbox(ref got) if *got == expected),
            "{xerr} gave {err:?}"
        );
        assert!(!err.is_transient());
    }
}

#[tokio::test]
async fn expired_xbox_token_is_retried_once() {
    let server = MockServer::start().await;
    mount_token_success(&server, "refresh-1").await;
    mount_xsts_error(&server, 2_148_916_262, 1).await;
    mount_chain(&server).await;
    let signed_in = client(&server)
        .refresh_sign_in(&ms_tokens_via_refresh(), &|_| {})
        .await
        .unwrap();
    assert_eq!(signed_in.account.name, "Tester");
}

#[tokio::test]
async fn unapproved_app_gets_a_clear_error() {
    let server = MockServer::start().await;
    mount_token_success(&server, "refresh-1").await;
    mount_xbox(&server).await;
    mount_xsts_ok(&server).await;
    Mock::given(method("POST"))
        .and(path("/authentication/login_with_xbox"))
        .respond_with(json_response(
            403,
            &json!({
                "path": "/authentication/login_with_xbox",
                "errorMessage": "Invalid app registration, see https://aka.ms/AppRegInfo for more information"
            }),
        ))
        .mount(&server)
        .await;
    let err = client(&server)
        .refresh_sign_in(&ms_tokens_via_refresh(), &|_| {})
        .await
        .unwrap_err();
    assert!(matches!(err, AuthError::NotApproved));
}

#[tokio::test]
async fn ownership_is_required() {
    let server = MockServer::start().await;
    mount_token_success(&server, "refresh-1").await;
    mount_xbox(&server).await;
    mount_xsts_ok(&server).await;
    mount_login(&server).await;
    mount_entitlements(&server, &json!([])).await;
    mount_profile(&server).await;
    let err = client(&server)
        .refresh_sign_in(&ms_tokens_via_refresh(), &|_| {})
        .await
        .unwrap_err();
    assert!(matches!(err, AuthError::NotOwned));
}

#[tokio::test]
async fn missing_java_profile_is_explained() {
    let server = MockServer::start().await;
    mount_token_success(&server, "refresh-1").await;
    mount_xbox(&server).await;
    mount_xsts_ok(&server).await;
    mount_login(&server).await;
    mount_entitlements(
        &server,
        &json!([{ "name": "product_game_pass_pc", "signature": "s" }]),
    )
    .await;
    Mock::given(method("GET"))
        .and(path("/minecraft/profile"))
        .respond_with(json_response(
            404,
            &json!({ "path": "/minecraft/profile", "error": "NOT_FOUND", "errorMessage": "" }),
        ))
        .mount(&server)
        .await;
    let err = client(&server)
        .refresh_sign_in(&ms_tokens_via_refresh(), &|_| {})
        .await
        .unwrap_err();
    assert!(matches!(err, AuthError::NoProfile));
}

#[tokio::test]
async fn rate_limits_report_the_wait_time() {
    let server = MockServer::start().await;
    mount_token_success(&server, "refresh-1").await;
    mount_xbox(&server).await;
    mount_xsts_ok(&server).await;
    Mock::given(method("POST"))
        .and(path("/authentication/login_with_xbox"))
        .respond_with(ResponseTemplate::new(429).insert_header("Retry-After", "30"))
        .mount(&server)
        .await;
    let err = client(&server)
        .refresh_sign_in(&ms_tokens_via_refresh(), &|_| {})
        .await
        .unwrap_err();
    assert!(
        matches!(
            err,
            AuthError::RateLimited {
                retry_after: Some(30),
                ..
            }
        ),
        "{err:?}"
    );
    assert!(err.is_transient());
}

#[tokio::test]
async fn rejected_refresh_token_requires_a_new_sign_in() {
    let server = MockServer::start().await;
    mount_oauth_error(&server, "invalid_grant", 1).await;
    let steps = Steps::default();
    let err = client(&server)
        .refresh_sign_in(&ms_tokens_via_refresh(), &|step| steps.record(step))
        .await
        .unwrap_err();
    assert!(matches!(err, AuthError::ReauthRequired));
    assert_eq!(steps.all(), vec![LoginStep::Microsoft]);
}

#[tokio::test]
async fn refresh_rotates_the_refresh_token() {
    let server = MockServer::start().await;
    Mock::given(method("POST"))
        .and(path(TOKEN_PATH))
        .and(body_string_contains("grant_type=refresh_token"))
        .and(body_string_contains("refresh_token=stored-refresh"))
        .respond_with(json_response(
            200,
            &json!({ "access_token": "ms-access", "refresh_token": "rotated", "expires_in": 3600 }),
        ))
        .mount(&server)
        .await;
    mount_chain(&server).await;
    let signed_in = client(&server)
        .refresh_sign_in(&ms_tokens_via_refresh(), &|_| {})
        .await
        .unwrap();
    assert_eq!(signed_in.secrets.refresh_token.expose(), "rotated");
}

#[tokio::test]
async fn fresh_token_only_reloads_the_profile() {
    let server = MockServer::start().await;
    Mock::given(method("GET"))
        .and(path("/minecraft/profile"))
        .and(header("authorization", "Bearer still-valid"))
        .respond_with(json_response(
            200,
            &json!({ "id": PROFILE_ID, "name": "Renamed", "skins": [], "capes": [] }),
        ))
        .expect(1)
        .mount(&server)
        .await;
    // No token endpoint is mounted: a full refresh would fail.
    let client = client(&server);
    let old = stored_account();
    let secrets = AccountSecrets {
        refresh_token: SecretString::new("stored-refresh"),
        minecraft_token: SecretString::new("still-valid"),
        minecraft_expires_at: OffsetDateTime::now_utc() + time::Duration::hours(20),
    };
    let signed_in = client.refresh_account(&old, &secrets).await.unwrap();
    assert_eq!(signed_in.account.name, "Renamed");
    assert_eq!(signed_in.secrets, secrets);
}

#[tokio::test]
async fn expiring_token_runs_the_whole_chain() {
    let server = MockServer::start().await;
    mount_token_success(&server, "rotated").await;
    mount_chain(&server).await;
    let client = client(&server);
    let old = stored_account();
    let secrets = AccountSecrets {
        refresh_token: SecretString::new("stored-refresh"),
        minecraft_token: SecretString::new("almost-expired"),
        minecraft_expires_at: OffsetDateTime::now_utc() + time::Duration::minutes(30),
    };
    let signed_in = client.refresh_account(&old, &secrets).await.unwrap();
    assert_eq!(signed_in.secrets.refresh_token.expose(), "rotated");
    assert_eq!(signed_in.secrets.minecraft_token.expose(), "mc-access");
}

/// An account as stored after an earlier sign-in.
fn stored_account() -> nyron_auth::Account {
    let now = OffsetDateTime::now_utc();
    nyron_auth::Account {
        uuid: PROFILE_ID.to_owned(),
        name: "Tester".to_owned(),
        skins: Vec::new(),
        capes: Vec::new(),
        status: nyron_auth::AccountStatus::Ready,
        added_at: now,
        refreshed_at: now,
    }
}

#[tokio::test]
async fn network_errors_are_transient() {
    // A port nobody listens on (wiremock keeps dropped servers alive in a pool).
    let port = std::net::TcpListener::bind("127.0.0.1:0")
        .unwrap()
        .local_addr()
        .unwrap()
        .port();
    let client = AuthClient::with_endpoints(
        reqwest::Client::new(),
        "test-client-id",
        Endpoints::under(&format!("http://127.0.0.1:{port}")),
    )
    .unwrap()
    .with_retry(RetryPolicy {
        max_attempts: 1,
        ..RetryPolicy::default()
    });
    let err = client.request_device_code().await.unwrap_err();
    assert!(err.is_transient(), "{err:?}");
}

#[test]
fn missing_client_id_is_reported() {
    let err = AuthClient::new(reqwest::Client::new(), "  ").unwrap_err();
    assert!(matches!(err, AuthError::NotConfigured));
}

// ---- Browser sign-in (auth code + PKCE) ----

fn pages() -> CallbackPages {
    CallbackPages {
        success: "<p>signed in</p>".to_owned(),
        failure: "<p>failed</p>".to_owned(),
    }
}

/// The query parameters of Microsoft's sign-in URL.
fn authorize_params(login: &BrowserLogin) -> HashMap<String, String> {
    let url = reqwest::Url::parse(&login.authorize_url).unwrap();
    assert_eq!(url.path(), "/consumers/oauth2/v2.0/authorize");
    url.query_pairs().into_owned().collect()
}

/// Plays the browser: follows Microsoft's redirect to the local receiver and returns the page.
async fn redirect(redirect_uri: &str, query: &str) -> String {
    let port: u16 = redirect_uri
        .strip_prefix("http://localhost:")
        .unwrap()
        .parse()
        .unwrap();
    let mut stream = TcpStream::connect(("127.0.0.1", port)).await.unwrap();
    let request = format!("GET /?{query} HTTP/1.1\r\nHost: localhost:{port}\r\n\r\n");
    stream.write_all(request.as_bytes()).await.unwrap();
    let mut response = String::new();
    stream.read_to_string(&mut response).await.unwrap();
    response
}

fn form_value(body: &str, key: &str) -> Option<String> {
    reqwest::Url::parse(&format!("http://x/?{body}"))
        .unwrap()
        .query_pairs()
        .find(|(name, _)| name == key)
        .map(|(_, value)| value.into_owned())
}

#[tokio::test]
async fn browser_sign_in_runs_the_whole_chain() {
    let server = MockServer::start().await;
    mount_token_success(&server, "refresh-browser").await;
    mount_chain(&server).await;
    let client = client(&server);

    let login = client.start_browser_login(pages()).await.unwrap();
    let params = authorize_params(&login);
    assert_eq!(params["client_id"], "test-client-id");
    assert_eq!(params["response_type"], "code");
    assert_eq!(params["response_mode"], "query");
    assert_eq!(params["scope"], "XboxLive.signin offline_access");
    assert_eq!(params["code_challenge_method"], "S256");
    assert_eq!(params["prompt"], "select_account");
    let redirect_uri = params["redirect_uri"].clone();
    assert!(
        redirect_uri.starts_with("http://localhost:"),
        "{redirect_uri}"
    );
    // Checked below: the verifier never shows up in debug output.
    let debug = format!("{login:?}");

    let query = format!("code=auth-code-1&state={}", params["state"]);
    let cancel = CancellationToken::new();
    let (tokens, page) = tokio::join!(
        client.finish_browser_login(login, &cancel),
        redirect(&redirect_uri, &query),
    );
    assert!(page.starts_with("HTTP/1.1 200 OK"), "{page}");
    assert!(page.ends_with("<p>signed in</p>"), "{page}");

    // The code is redeemed with the verifier that belongs to the challenge.
    let requests = server.received_requests().await.unwrap();
    let redeem = requests
        .iter()
        .find(|request| request.url.path() == TOKEN_PATH)
        .unwrap();
    let body = String::from_utf8(redeem.body.clone()).unwrap();
    assert_eq!(
        form_value(&body, "grant_type").unwrap(),
        "authorization_code"
    );
    assert_eq!(form_value(&body, "code").unwrap(), "auth-code-1");
    assert_eq!(form_value(&body, "redirect_uri").unwrap(), redirect_uri);
    assert_eq!(form_value(&body, "client_id").unwrap(), "test-client-id");
    let verifier = form_value(&body, "code_verifier").unwrap();
    assert_eq!(verifier.len(), 43);
    assert_eq!(
        URL_SAFE_NO_PAD.encode(Sha256::digest(verifier.as_bytes())),
        params["code_challenge"]
    );
    assert!(!debug.contains(&verifier), "verifier leaked");
    assert!(redeem.headers.get("origin").is_none());

    let signed_in = client
        .complete_sign_in(tokens.unwrap(), &|_| {})
        .await
        .unwrap();
    assert_eq!(signed_in.account.uuid, PROFILE_ID);
    assert_eq!(signed_in.secrets.refresh_token.expose(), "refresh-browser");
}

#[tokio::test]
async fn browser_sign_in_reports_declines_and_bad_codes() {
    let server = MockServer::start().await;
    let client = client(&server);
    let login = client.start_browser_login(pages()).await.unwrap();
    let params = authorize_params(&login);
    let query = format!("error=access_denied&state={}", params["state"]);
    let cancel = CancellationToken::new();
    let (result, page) = tokio::join!(
        client.finish_browser_login(login, &cancel),
        redirect(&params["redirect_uri"], &query),
    );
    assert!(matches!(result, Err(AuthError::Declined)), "{result:?}");
    assert!(page.ends_with("<p>failed</p>"), "{page}");

    // An expired or replayed code is refused at redemption.
    mount_oauth_error(&server, "invalid_grant", 1).await;
    let login = client.start_browser_login(pages()).await.unwrap();
    let params = authorize_params(&login);
    let query = format!("code=used&state={}", params["state"]);
    let cancel = CancellationToken::new();
    let (result, _) = tokio::join!(
        client.finish_browser_login(login, &cancel),
        redirect(&params["redirect_uri"], &query),
    );
    assert!(
        matches!(result, Err(AuthError::Microsoft(ref code)) if code == "invalid_grant"),
        "{result:?}"
    );
}

#[tokio::test]
async fn browser_sign_in_times_out_and_can_be_cancelled() {
    let server = MockServer::start().await;
    let client = client(&server);
    let login = client
        .start_browser_login(pages())
        .await
        .unwrap()
        .with_timeout(Duration::from_millis(50));
    let err = client
        .finish_browser_login(login, &CancellationToken::new())
        .await
        .unwrap_err();
    assert!(matches!(err, AuthError::TimedOut), "{err:?}");

    let login = client.start_browser_login(pages()).await.unwrap();
    let cancel = CancellationToken::new();
    cancel.cancel();
    let err = client
        .finish_browser_login(login, &cancel)
        .await
        .unwrap_err();
    assert!(matches!(err, AuthError::Cancelled), "{err:?}");
    // Nothing reached Microsoft.
    assert_eq!(server.received_requests().await.unwrap().len(), 0);
}

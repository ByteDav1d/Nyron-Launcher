//! Local receiver for the browser sign-in redirect (`PROJECT_BRIEF` 10.1.2, 10.13).
//!
//! After the sign-in Microsoft sends the browser to `http://localhost:<port>`. Entra ignores the
//! port of `localhost` redirect URIs, so the single registration `http://localhost` (platform
//! "Mobile and desktop applications") covers every random port; the path has to match exactly,
//! so the redirect has none. Verified on 15.12.2026 against
//! <https://learn.microsoft.com/en-us/entra/identity-platform/reply-url>.
//!
//! The receiver listens on loopback only: on 127.0.0.1 and, where the PC has IPv6, on `[::1]`
//! with the same port, because browsers resolve `localhost` to either address. Nothing listens
//! on other interfaces, so Windows shows no firewall prompt.

use std::io;
use std::net::{Ipv4Addr, Ipv6Addr};
use std::sync::Arc;
use std::time::Duration;

use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::{TcpListener, TcpStream};
use tokio::sync::mpsc;
use tokio::task::JoinSet;
use tokio_util::sync::CancellationToken;

use crate::AuthError;

/// Largest request head we read; the redirect is far shorter.
const MAX_REQUEST: usize = 16 * 1024;
/// How long one connection may take to send its request or receive the page.
const IO_TIMEOUT: Duration = Duration::from_secs(10);
/// Attempts to find a port that is free on both loopback addresses.
const BIND_ATTEMPTS: usize = 8;
/// Longest OAuth error code we pass on; real ones are short `snake_case` words.
const MAX_ERROR_CODE: usize = 64;

/// The pages the browser shows after the redirect (complete HTML documents).
#[derive(Debug, Clone)]
pub struct CallbackPages {
    /// Shown when the authorization code arrived.
    pub success: String,
    /// Shown when Microsoft reported an error or the request was not ours.
    pub failure: String,
}

/// Listening sockets waiting for Microsoft's redirect.
#[derive(Debug)]
pub struct LoopbackReceiver {
    listeners: Vec<TcpListener>,
    port: u16,
}

/// A redirect that carried our `state`.
#[derive(Debug, Clone, PartialEq, Eq)]
enum Callback {
    Code(String),
    Error(String),
}

/// How the receiver answers one request.
#[derive(Debug, Clone, PartialEq, Eq)]
enum Route {
    /// The redirect: show a page and report the result.
    Callback(Callback),
    /// Our path, but not a valid redirect for this sign-in (stale tab, missing or foreign
    /// `state`): show the failure page and keep waiting.
    Invalid,
    NotFound,
    MethodNotAllowed,
}

impl LoopbackReceiver {
    /// Opens the listening sockets on a random free port.
    pub async fn bind() -> Result<Self, AuthError> {
        let mut attempt = 0;
        loop {
            attempt += 1;
            let v4 = TcpListener::bind((Ipv4Addr::LOCALHOST, 0))
                .await
                .map_err(|err| bind_failed(&err))?;
            let port = v4.local_addr().map_err(|err| bind_failed(&err))?.port();
            match TcpListener::bind((Ipv6Addr::LOCALHOST, port)).await {
                Ok(v6) => {
                    return Ok(Self {
                        listeners: vec![v4, v6],
                        port,
                    });
                }
                // The port is taken on IPv6 (or reserved by Windows): try another one.
                Err(err)
                    if attempt < BIND_ATTEMPTS
                        && matches!(
                            err.kind(),
                            io::ErrorKind::AddrInUse | io::ErrorKind::PermissionDenied
                        ) => {}
                // No IPv6 loopback on this PC: browsers then connect to 127.0.0.1.
                Err(err) => {
                    tracing::debug!("browser sign-in listens on IPv4 only: {err}");
                    return Ok(Self {
                        listeners: vec![v4],
                        port,
                    });
                }
            }
        }
    }

    /// The `redirect_uri` for Microsoft: `http://localhost:<port>`, no path.
    pub fn redirect_uri(&self) -> String {
        format!("http://localhost:{}", self.port)
    }

    /// Waits for the redirect carrying `state` and returns its authorization code.
    ///
    /// Requests without the right `state` get the failure page and are otherwise ignored, so a
    /// stale browser tab cannot end the sign-in. Microsoft's `access_denied` becomes
    /// [`AuthError::Declined`]; nothing within `timeout` gives [`AuthError::TimedOut`].
    pub async fn wait(
        self,
        state: &str,
        pages: &CallbackPages,
        timeout: Duration,
        cancel: &CancellationToken,
    ) -> Result<String, AuthError> {
        let (sender, mut receiver) = mpsc::channel(4);
        let expected: Arc<str> = Arc::from(state);
        let pages = Arc::new(pages.clone());
        let mut accept_loops = JoinSet::new();
        for listener in self.listeners {
            accept_loops.spawn(accept_loop(
                listener,
                Arc::clone(&expected),
                Arc::clone(&pages),
                sender.clone(),
            ));
        }
        drop(sender);

        let result = tokio::select! {
            () = cancel.cancelled() => Err(AuthError::Cancelled),
            () = tokio::time::sleep(timeout) => Err(AuthError::TimedOut),
            callback = receiver.recv() => match callback {
                Some(Callback::Code(code)) => Ok(code),
                Some(Callback::Error(error)) if error == "access_denied" => Err(AuthError::Declined),
                Some(Callback::Error(error)) => Err(AuthError::Microsoft(error)),
                None => Err(AuthError::BrowserFlow("the sign-in receiver stopped".to_owned())),
            },
        };
        // Close the port before returning, so nothing can reach it afterwards.
        accept_loops.shutdown().await;
        result
    }
}

fn bind_failed(err: &io::Error) -> AuthError {
    AuthError::BrowserFlow(format!("could not open a local port: {err}"))
}

/// Accepts connections until the task is aborted. Each connection is served on its own task,
/// so a browser's idle pre-connect cannot hold up the real redirect.
async fn accept_loop(
    listener: TcpListener,
    expected: Arc<str>,
    pages: Arc<CallbackPages>,
    sender: mpsc::Sender<Callback>,
) {
    // Aborted together with this task.
    let mut connections = JoinSet::new();
    loop {
        tokio::select! {
            accepted = listener.accept() => match accepted {
                Ok((stream, _)) => {
                    connections.spawn(serve(
                        stream,
                        Arc::clone(&expected),
                        Arc::clone(&pages),
                        sender.clone(),
                    ));
                }
                Err(err) => {
                    tracing::debug!("loopback accept failed: {err}");
                    tokio::time::sleep(Duration::from_millis(50)).await;
                }
            },
            Some(_) = connections.join_next(), if !connections.is_empty() => {}
        }
    }
}

/// Answers one connection. The page is written before the result is reported, so the browser
/// gets it even though the receiver shuts down right after the redirect.
async fn serve(
    mut stream: TcpStream,
    expected: Arc<str>,
    pages: Arc<CallbackPages>,
    sender: mpsc::Sender<Callback>,
) {
    let Ok(Some(request_line)) = tokio::time::timeout(IO_TIMEOUT, read_head(&mut stream)).await
    else {
        return;
    };
    let route = route(&request_line, &expected);
    let (status, body) = match &route {
        Route::Callback(Callback::Code(_)) => ("200 OK", pages.success.as_str()),
        Route::Callback(Callback::Error(_)) => ("200 OK", pages.failure.as_str()),
        Route::Invalid => ("400 Bad Request", pages.failure.as_str()),
        Route::NotFound => ("404 Not Found", ""),
        Route::MethodNotAllowed => ("405 Method Not Allowed", ""),
    };
    if let Err(err) = tokio::time::timeout(IO_TIMEOUT, respond(&mut stream, status, body)).await {
        tracing::debug!("loopback response timed out: {err}");
    }
    if let Route::Callback(callback) = route {
        // The receiver is gone when another redirect was faster; nothing left to do then.
        let _ = sender.send(callback).await;
    }
}

/// Reads the request head and returns its first line. `None` for oversized or broken requests.
async fn read_head(stream: &mut TcpStream) -> Option<String> {
    let mut head = Vec::with_capacity(2048);
    let mut chunk = [0_u8; 2048];
    // The whole head is read (not just the first line): closing a socket with unread data makes
    // Windows reset the connection, and the browser would show an error instead of our page.
    while !head.windows(4).any(|window| window == b"\r\n\r\n") {
        let read = stream.read(&mut chunk).await.ok()?;
        if read == 0 {
            break;
        }
        head.extend_from_slice(chunk.get(..read)?);
        if head.len() > MAX_REQUEST {
            return None;
        }
    }
    let line = head.split(|byte| *byte == b'\n').next()?;
    let line = std::str::from_utf8(line).ok()?.trim_end();
    (!line.is_empty()).then(|| line.to_owned())
}

/// Decides how to answer a request line such as `GET /?code=…&state=… HTTP/1.1`.
fn route(request_line: &str, expected_state: &str) -> Route {
    let mut parts = request_line.split(' ');
    let (Some(method), Some(target)) = (parts.next(), parts.next()) else {
        return Route::Invalid;
    };
    if method != "GET" {
        return Route::MethodNotAllowed;
    }
    if !target.starts_with('/') {
        return Route::NotFound;
    }
    let Ok(url) = reqwest::Url::parse(&format!("http://localhost{target}")) else {
        return Route::Invalid;
    };
    if url.path() != "/" {
        return Route::NotFound;
    }

    let (mut code, mut state, mut error) = (None, None, None);
    for (key, value) in url.query_pairs() {
        let slot = match key.as_ref() {
            "code" => &mut code,
            "state" => &mut state,
            "error" => &mut error,
            _ => continue,
        };
        if slot.is_some() {
            // A repeated parameter is never part of a genuine redirect.
            return Route::Invalid;
        }
        *slot = Some(value.into_owned());
    }
    if state.as_deref() != Some(expected_state) {
        return Route::Invalid;
    }
    if let Some(error) = error {
        return Route::Callback(Callback::Error(sanitize_error_code(&error)));
    }
    match code {
        Some(code) if !code.is_empty() => Route::Callback(Callback::Code(code)),
        _ => Route::Invalid,
    }
}

/// Keeps an OAuth error code readable in logs and the UI.
fn sanitize_error_code(error: &str) -> String {
    let valid = !error.is_empty()
        && error.len() <= MAX_ERROR_CODE
        && error
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || c == '_' || c == '-');
    if valid {
        error.to_owned()
    } else {
        "invalid_error_code".to_owned()
    }
}

async fn respond(stream: &mut TcpStream, status: &str, body: &str) -> io::Result<()> {
    let head = format!(
        "HTTP/1.1 {status}\r\n\
         Content-Type: text/html; charset=utf-8\r\n\
         Content-Length: {}\r\n\
         Cache-Control: no-store\r\n\
         Connection: close\r\n\
         Content-Security-Policy: default-src 'none'; img-src data:; font-src data:; style-src 'unsafe-inline'\r\n\
         Referrer-Policy: no-referrer\r\n\
         X-Content-Type-Options: nosniff\r\n\
         X-Frame-Options: DENY\r\n\r\n",
        body.len()
    );
    stream.write_all(head.as_bytes()).await?;
    stream.write_all(body.as_bytes()).await?;
    stream.flush().await?;
    stream.shutdown().await
}

#[cfg(test)]
mod tests {
    use pretty_assertions::assert_eq;

    use super::*;

    const STATE: &str = "expected-state";

    fn get(target: &str) -> String {
        format!("GET {target} HTTP/1.1")
    }

    #[test]
    fn the_redirect_yields_its_code() {
        assert_eq!(
            route(&get("/?code=M.C1_abc%2B%3D&state=expected-state"), STATE),
            Route::Callback(Callback::Code("M.C1_abc+=".to_owned()))
        );
    }

    #[test]
    fn microsoft_errors_are_reported() {
        assert_eq!(
            route(
                &get(
                    "/?error=access_denied&error_description=The+user+said+no&state=expected-state"
                ),
                STATE
            ),
            Route::Callback(Callback::Error("access_denied".to_owned()))
        );
        assert_eq!(
            route(&get("/?error=%3Cscript%3E&state=expected-state"), STATE),
            Route::Callback(Callback::Error("invalid_error_code".to_owned()))
        );
    }

    #[test]
    fn requests_without_our_state_are_ignored() {
        for target in [
            "/?code=abc",
            "/?code=abc&state=other",
            "/?error=access_denied",
            "/?error=access_denied&state=other",
            "/?code=abc&state=expected-state&state=expected-state",
            "/?code=abc&code=def&state=expected-state",
            "/?code=&state=expected-state",
            "/?state=expected-state",
        ] {
            assert_eq!(route(&get(target), STATE), Route::Invalid, "{target}");
        }
    }

    #[test]
    fn other_paths_and_methods_are_refused() {
        assert_eq!(route(&get("/favicon.ico"), STATE), Route::NotFound);
        assert_eq!(
            route(&get("//evil.example/?code=a&state=expected-state"), STATE),
            Route::NotFound
        );
        assert_eq!(
            route(
                &get("http://evil.example/?code=a&state=expected-state"),
                STATE
            ),
            Route::NotFound
        );
        assert_eq!(
            route("POST /?code=a&state=expected-state HTTP/1.1", STATE),
            Route::MethodNotAllowed
        );
        assert_eq!(route("garbage", STATE), Route::Invalid);
    }

    fn pages() -> CallbackPages {
        CallbackPages {
            success: "<p>done</p>".to_owned(),
            failure: "<p>failed</p>".to_owned(),
        }
    }

    /// Sends one raw request like a browser would and returns the whole response.
    async fn browse(port: u16, target: &str) -> String {
        let mut stream = TcpStream::connect((Ipv4Addr::LOCALHOST, port))
            .await
            .unwrap();
        let request = format!("GET {target} HTTP/1.1\r\nHost: localhost:{port}\r\n\r\n");
        stream.write_all(request.as_bytes()).await.unwrap();
        let mut response = String::new();
        stream.read_to_string(&mut response).await.unwrap();
        response
    }

    async fn open_receiver() -> (LoopbackReceiver, u16) {
        let receiver = LoopbackReceiver::bind().await.unwrap();
        let port = receiver.port;
        assert_eq!(receiver.redirect_uri(), format!("http://localhost:{port}"));
        (receiver, port)
    }

    #[tokio::test]
    async fn receives_the_code_and_shows_the_page() {
        let (receiver, port) = open_receiver().await;
        let cancel = CancellationToken::new();
        let pages = pages();
        let wait = receiver.wait(STATE, &pages, Duration::from_secs(10), &cancel);
        let browser = async {
            // An idle pre-connect must not block the real redirect.
            let _idle = TcpStream::connect((Ipv4Addr::LOCALHOST, port)).await;
            let stale = browse(port, "/?code=old&state=stale").await;
            assert!(stale.starts_with("HTTP/1.1 400"), "{stale}");
            assert!(stale.ends_with("<p>failed</p>"), "{stale}");
            let missing = browse(port, "/favicon.ico").await;
            assert!(missing.starts_with("HTTP/1.1 404"), "{missing}");
            let done = browse(port, "/?code=fresh&state=expected-state").await;
            assert!(done.starts_with("HTTP/1.1 200 OK"), "{done}");
            assert!(done.contains("Cache-Control: no-store"), "{done}");
            assert!(done.ends_with("<p>done</p>"), "{done}");
        };
        let (code, ()) = tokio::join!(wait, browser);
        assert_eq!(code.ok().as_deref(), Some("fresh"));
    }

    #[tokio::test]
    async fn declining_at_microsoft_ends_the_wait() {
        let (receiver, port) = open_receiver().await;
        let cancel = CancellationToken::new();
        let pages = pages();
        let wait = receiver.wait(STATE, &pages, Duration::from_secs(10), &cancel);
        let browser = browse(port, "/?error=access_denied&state=expected-state");
        let (result, page) = tokio::join!(wait, browser);
        assert!(matches!(result, Err(AuthError::Declined)), "{result:?}");
        assert!(page.ends_with("<p>failed</p>"), "{page}");
    }

    #[tokio::test]
    async fn waiting_stops_on_timeout_and_cancel() {
        let (receiver, _) = open_receiver().await;
        let cancel = CancellationToken::new();
        let result = receiver
            .wait(STATE, &pages(), Duration::from_millis(50), &cancel)
            .await;
        assert!(matches!(result, Err(AuthError::TimedOut)), "{result:?}");

        let (receiver, port) = open_receiver().await;
        cancel.cancel();
        let result = receiver
            .wait(STATE, &pages(), Duration::from_secs(10), &cancel)
            .await;
        assert!(matches!(result, Err(AuthError::Cancelled)), "{result:?}");
        // The port is closed once the wait is over.
        assert!(
            TcpStream::connect((Ipv4Addr::LOCALHOST, port))
                .await
                .is_err()
        );
    }

    #[tokio::test]
    async fn oversized_requests_are_dropped() {
        let (receiver, port) = open_receiver().await;
        let cancel = CancellationToken::new();
        let pages = pages();
        let wait = receiver.wait(STATE, &pages, Duration::from_millis(500), &cancel);
        let browser = async {
            let mut stream = TcpStream::connect((Ipv4Addr::LOCALHOST, port))
                .await
                .unwrap();
            let request = format!("GET /?pad={} HTTP/1.1\r\n\r\n", "a".repeat(MAX_REQUEST));
            // The receiver may close the connection before everything is written.
            let _ = stream.write_all(request.as_bytes()).await;
            let mut response = Vec::new();
            let _ = stream.read_to_end(&mut response).await;
            assert_eq!(response, Vec::<u8>::new());
        };
        let (result, ()) = tokio::join!(wait, browser);
        assert!(matches!(result, Err(AuthError::TimedOut)), "{result:?}");
    }
}

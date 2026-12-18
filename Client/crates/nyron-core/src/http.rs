//! HTTP client factory and retry policy (`PROJECT_BRIEF` 4.2, 10.4.2).
//!
//! Every network access of the launcher goes through a client built here, so User-Agent,
//! timeouts and TLS settings are identical everywhere.

use std::time::Duration;

use reqwest::{RequestBuilder, Response, StatusCode};

use crate::CoreError;

/// Product token used in the User-Agent.
pub const PRODUCT_NAME: &str = "NyronClient";

/// Identifies the launcher towards third-party APIs (Modrinth requires a unique User-Agent).
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct UserAgent {
    app_version: String,
    contact: Option<String>,
}

impl UserAgent {
    /// `contact` is an e-mail address or URL; blank values are ignored.
    pub fn new(app_version: impl Into<String>, contact: Option<&str>) -> Self {
        Self {
            app_version: app_version.into(),
            contact: contact
                .map(str::trim)
                .filter(|value| !value.is_empty())
                .map(str::to_owned),
        }
    }

    /// Whether a contact is configured (Modrinth asks for one).
    pub fn has_contact(&self) -> bool {
        self.contact.is_some()
    }

    /// The header value, e.g. `NyronClient/0.1.0 (dev@example.org)`.
    pub fn header_value(&self) -> String {
        match &self.contact {
            Some(contact) => format!("{PRODUCT_NAME}/{} ({contact})", self.app_version),
            None => format!("{PRODUCT_NAME}/{}", self.app_version),
        }
    }
}

/// Timeouts of the shared client.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct HttpTimeouts {
    pub connect: Duration,
    /// Timeout without any data received on a connection.
    pub read: Duration,
}

impl Default for HttpTimeouts {
    fn default() -> Self {
        Self {
            connect: Duration::from_secs(10),
            read: Duration::from_secs(30),
        }
    }
}

/// Builds the shared HTTP client (rustls, gzip, User-Agent, timeouts).
pub fn build_client(
    user_agent: &UserAgent,
    timeouts: HttpTimeouts,
) -> Result<reqwest::Client, CoreError> {
    Ok(reqwest::Client::builder()
        .user_agent(user_agent.header_value())
        .connect_timeout(timeouts.connect)
        .read_timeout(timeouts.read)
        .https_only(true)
        .build()?)
}

/// Exponential backoff for transient failures (timeouts, 408, 429, 5xx).
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct RetryPolicy {
    /// Total attempts including the first one.
    pub max_attempts: u32,
    pub base_delay: Duration,
    pub max_delay: Duration,
}

impl Default for RetryPolicy {
    fn default() -> Self {
        Self {
            max_attempts: 4,
            base_delay: Duration::from_millis(500),
            max_delay: Duration::from_secs(8),
        }
    }
}

impl RetryPolicy {
    /// Delay before retry number `retry` (1-based): `base * 2^(retry-1)`, capped at `max_delay`.
    pub fn delay_for(&self, retry: u32) -> Duration {
        let factor = 2u32.saturating_pow(retry.saturating_sub(1));
        self.base_delay.saturating_mul(factor).min(self.max_delay)
    }

    /// Whether a response status is worth retrying.
    pub fn is_retryable_status(status: StatusCode) -> bool {
        status == StatusCode::TOO_MANY_REQUESTS
            || status == StatusCode::REQUEST_TIMEOUT
            || status.is_server_error()
    }

    /// Whether a transport error is worth retrying.
    pub fn is_retryable_error(err: &reqwest::Error) -> bool {
        err.is_timeout() || err.is_connect() || err.is_request()
    }

    /// Sends the request produced by `make_request`, retrying transient failures. Honours a
    /// `Retry-After` header (in seconds) for 429/503, capped at `max_delay`. The final response
    /// is returned as-is (including non-success statuses) so callers can map them precisely.
    pub async fn send(
        &self,
        make_request: impl Fn() -> RequestBuilder,
    ) -> Result<Response, CoreError> {
        let mut attempt = 1;
        loop {
            let last_attempt = attempt >= self.max_attempts;
            match make_request().send().await {
                Ok(response) if !last_attempt && Self::is_retryable_status(response.status()) => {
                    let delay = retry_after(&response)
                        .map_or_else(|| self.delay_for(attempt), |d| d.min(self.max_delay));
                    tracing::debug!(
                        "retrying {} after status {} in {delay:?}",
                        response.url(),
                        response.status()
                    );
                    tokio::time::sleep(delay).await;
                }
                Ok(response) => return Ok(response),
                Err(err) if !last_attempt && Self::is_retryable_error(&err) => {
                    let delay = self.delay_for(attempt);
                    tracing::debug!("retrying after transport error in {delay:?}: {err}");
                    tokio::time::sleep(delay).await;
                }
                Err(err) => return Err(err.into()),
            }
            attempt += 1;
        }
    }
}

fn retry_after(response: &Response) -> Option<Duration> {
    response
        .headers()
        .get(reqwest::header::RETRY_AFTER)?
        .to_str()
        .ok()?
        .trim()
        .parse::<u64>()
        .ok()
        .map(Duration::from_secs)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn user_agent_with_and_without_contact() {
        assert_eq!(
            UserAgent::new("0.1.0", None).header_value(),
            "NyronClient/0.1.0"
        );
        assert_eq!(
            UserAgent::new("0.1.0", Some("  ")).header_value(),
            "NyronClient/0.1.0"
        );
        let ua = UserAgent::new("0.1.0", Some("dev@example.org"));
        assert!(ua.has_contact());
        assert_eq!(ua.header_value(), "NyronClient/0.1.0 (dev@example.org)");
    }

    #[test]
    fn backoff_grows_and_is_capped() {
        let policy = RetryPolicy::default();
        assert_eq!(policy.delay_for(1), Duration::from_millis(500));
        assert_eq!(policy.delay_for(2), Duration::from_secs(1));
        assert_eq!(policy.delay_for(3), Duration::from_secs(2));
        assert_eq!(policy.delay_for(10), Duration::from_secs(8));
        assert_eq!(policy.delay_for(u32::MAX), Duration::from_secs(8));
    }

    #[test]
    fn retryable_statuses() {
        assert!(RetryPolicy::is_retryable_status(
            StatusCode::TOO_MANY_REQUESTS
        ));
        assert!(RetryPolicy::is_retryable_status(StatusCode::BAD_GATEWAY));
        assert!(RetryPolicy::is_retryable_status(
            StatusCode::REQUEST_TIMEOUT
        ));
        assert!(!RetryPolicy::is_retryable_status(StatusCode::NOT_FOUND));
        assert!(!RetryPolicy::is_retryable_status(StatusCode::FORBIDDEN));
        assert!(!RetryPolicy::is_retryable_status(StatusCode::OK));
    }

    #[test]
    fn client_builds() {
        build_client(&UserAgent::new("0.1.0", None), HttpTimeouts::default()).unwrap();
    }
}

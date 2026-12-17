//! Application state shared by all commands.

use std::collections::HashMap;
use std::sync::Arc;
use std::time::{Duration, Instant};

use nyron_auth::{AccountStore, AuthClient, BrowserLogin, DeviceCode, DpapiStore};
use nyron_content::curseforge::{self, CurseForgeClient};
use nyron_content::modrinth::{Category, ModrinthClient, SearchQuery, SearchResponse};
use nyron_core::event::EventSink;
use nyron_core::logging::LogGuard;
use nyron_core::paths::DataDirs;
use nyron_core::settings::SettingsStore;
use nyron_core::task::TaskManager;
use nyron_game::manifest::LoadedManifest;
use nyron_game::process::InstanceManager;
use nyron_loaders::LoaderVersion;
use nyron_loaders::meta::{LoaderFamily, LoaderMeta};
use tokio::sync::Mutex;
use tokio_util::sync::CancellationToken;

/// How long the version manifest is reused before asking Mojang again.
pub const MANIFEST_TTL: Duration = Duration::from_mins(10);
/// How long a Modrinth search page is reused (rate limit, `PROJECT_BRIEF` 3.7).
pub const SEARCH_TTL: Duration = Duration::from_mins(5);
/// Upper bound of cached search pages.
const SEARCH_CACHE_CAPACITY: usize = 64;

/// Services and configuration available to every command via `tauri::State<AppState>`.
#[derive(Debug)]
pub struct AppState {
    pub dirs: DataDirs,
    pub settings: SettingsStore,
    pub events: Arc<dyn EventSink>,
    /// Installations and repairs shown in the UI.
    pub tasks: TaskManager,
    /// Running (and recently ended) games.
    pub instances: InstanceManager,
    /// One lock per version id, so two profiles never install the same files at once.
    install_locks: std::sync::Mutex<HashMap<String, Arc<Mutex<()>>>>,
    /// Shared HTTP client (User-Agent, timeouts).
    pub http: reqwest::Client,
    /// Modrinth client; `None` without a configured contact (`NYRON_CONTACT`).
    pub modrinth: Option<ModrinthClient>,
    /// `CurseForge` client; `None` without an API key (`NYRON_CURSEFORGE_API_KEY`).
    pub curseforge: Option<CurseForgeClient>,
    pub caches: Caches,
    pub profiles: nyron_profiles::ProfileStore,
    pub loader_meta: LoaderMeta,
    /// Signed-in accounts (tokens DPAPI-encrypted on disk).
    pub accounts: AccountStore,
    /// Microsoft sign-in; `None` without a client id (`NYRON_MSA_CLIENT_ID`).
    pub auth: Option<AuthClient>,
    /// The sign-in in progress, if any.
    pub login: std::sync::Mutex<LoginSlot>,
    _log_guard: Option<LogGuard>,
}

/// A started sign-in: it waits in `pending` until `account_login_finish` takes it; `cancel`
/// stops it at any point.
#[derive(Debug, Default)]
pub struct LoginSlot {
    pub pending: Option<PendingLogin>,
    pub cancel: Option<CancellationToken>,
}

/// The two ways to sign in (`PROJECT_BRIEF` 10.1.2).
#[derive(Debug)]
pub enum PendingLogin {
    /// Code entered on another device (fallback).
    DeviceCode(DeviceCode),
    /// Auth code + PKCE in the system browser (primary).
    Browser(BrowserLogin),
}

/// Cached loader version lists.
pub type LoaderCache = HashMap<(LoaderFamily, String), (Instant, Arc<Vec<LoaderVersion>>)>;

/// In-memory caches of remote data.
#[derive(Debug, Default)]
pub struct Caches {
    pub manifest: Mutex<Option<(Instant, Arc<LoadedManifest>)>>,
    pub search: Mutex<HashMap<SearchQuery, (Instant, Arc<SearchResponse>)>>,
    pub categories: Mutex<Option<Arc<Vec<Category>>>>,
    /// `CurseForge` search pages (same lifetime as Modrinth pages).
    pub curseforge_search:
        Mutex<HashMap<curseforge::SearchQuery, (Instant, Arc<curseforge::SearchPage>)>>,
    /// Loader version lists per (loader, Minecraft version).
    pub loaders: Mutex<LoaderCache>,
}

impl Caches {
    /// Returns a fresh cached search page.
    pub async fn search_get(&self, query: &SearchQuery) -> Option<Arc<SearchResponse>> {
        let cache = self.search.lock().await;
        cache
            .get(query)
            .filter(|(at, _)| at.elapsed() < SEARCH_TTL)
            .map(|(_, page)| Arc::clone(page))
    }

    /// Stores a search page, dropping expired entries (or everything) when full.
    pub async fn search_put(&self, query: SearchQuery, page: Arc<SearchResponse>) {
        let mut cache = self.search.lock().await;
        if cache.len() >= SEARCH_CACHE_CAPACITY {
            cache.retain(|_, (at, _)| at.elapsed() < SEARCH_TTL);
            if cache.len() >= SEARCH_CACHE_CAPACITY {
                cache.clear();
            }
        }
        cache.insert(query, (Instant::now(), page));
    }
}

impl AppState {
    pub fn new(
        dirs: DataDirs,
        settings: SettingsStore,
        events: Arc<dyn EventSink>,
        http: reqwest::Client,
        contact_configured: bool,
        log_guard: Option<LogGuard>,
    ) -> Self {
        let tasks = TaskManager::new(Arc::clone(&events));
        let instances = InstanceManager::new(Arc::clone(&events));
        let modrinth = contact_configured.then(|| ModrinthClient::new(http.clone()));
        let curseforge = CurseForgeClient::new(http.clone(), env!("NYRON_CURSEFORGE_API_KEY"));
        let profiles = nyron_profiles::ProfileStore::new(dirs.clone());
        let loader_meta = LoaderMeta::new(http.clone());
        let accounts = AccountStore::load(&dirs, Arc::new(DpapiStore));
        let auth = match AuthClient::new(http.clone(), env!("NYRON_MSA_CLIENT_ID")) {
            Ok(client) => Some(client),
            Err(err) => {
                tracing::warn!("Microsoft sign-in disabled: {err}");
                None
            }
        };
        Self {
            dirs,
            settings,
            events,
            tasks,
            instances,
            install_locks: std::sync::Mutex::default(),
            http,
            modrinth,
            curseforge,
            caches: Caches::default(),
            profiles,
            loader_meta,
            accounts,
            auth,
            login: std::sync::Mutex::default(),
            _log_guard: log_guard,
        }
    }
}

impl AppState {
    /// The lock that serialises installs of one version id.
    pub fn install_lock(&self, key: &str) -> Arc<Mutex<()>> {
        let mut locks = self
            .install_locks
            .lock()
            .unwrap_or_else(std::sync::PoisonError::into_inner);
        Arc::clone(locks.entry(key.to_owned()).or_default())
    }
}

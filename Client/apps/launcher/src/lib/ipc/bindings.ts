// GENERATED FILE - DO NOT EDIT BY HAND.
// Source: apps/launcher/src-tauri/src/bindings.rs (ts-rs). Regenerate with `pnpm bindings`.
/* eslint-disable */

// ---- Settings ----
export type Language = "system" | "de" | "en";
export type CloseBehavior = "exit" | "minimize_to_tray";
export type AnimationMode = "full" | "reduced" | "off";
export type BackgroundEffect = "grid" | "particles" | "plain" | "off";
export type EffectQuality = "low" | "medium" | "high";
export type CustomBackground = { 
/**
 * File name inside the `backgrounds` folder; `None` = no own background.
 */
file: string | null, 
/**
 * Opacity in percent.
 */
opacity: number, 
/**
 * Blur in px.
 */
blur: number, 
/**
 * Show it only on the play page.
 */
play_only: boolean, 
/**
 * Hide the effect layer while it is visible.
 */
hides_effect: boolean, };
export type Appearance = { 
/**
 * Accent colour as `#RRGGBB`.
 */
accent_color: string, 
/**
 * Corner radius of controls and panels in px.
 */
corner_radius: number, 
/**
 * Frosted-glass blur behind panels. Off renders opaque panels (faster on weak GPUs).
 */
glass_blur: boolean, 
/**
 * Text labels under the sidebar icons.
 */
show_nav_labels: boolean, 
/**
 * Animated layer behind the pages.
 */
background_effect: BackgroundEffect, 
/**
 * Quality level of the background effect.
 */
effect_quality: EffectQuality, 
/**
 * The user's own background image.
 */
custom_background: CustomBackground, };
export type Settings = { schema_version: number, language: Language, close_behavior: CloseBehavior, animations: AnimationMode, pause_animations_while_playing: boolean, concurrent_downloads: number, appearance: Appearance, };

// ---- Tasks ----
export type TaskKind = "install_version" | "install_content" | "import_modpack" | "repair";
export type TaskState = { "state": "queued" } | { "state": "running" } | { "state": "completed" } | { "state": "failed", error: string, } | { "state": "cancelled" };
export type Progress = { 
/**
 * i18n key of the current stage, e.g. `tasks.stage.assets`.
 */
stage: string | null, current: number, total: number | null, bytes_done: number, bytes_total: number | null, };
export type TaskInfo = { id: string, kind: TaskKind, title_key: string, title_args: { [key in string]: string }, state: TaskState, progress: Progress, cancellable: boolean, started_at: string, };

// ---- Accounts ----
export type SkinVariant = "classic" | "slim";
export type SkinInfo = { id: string, 
/**
 * Texture URL on `textures.minecraft.net`.
 */
url: string, variant: SkinVariant, 
/**
 * Whether the skin is the one currently worn.
 */
active: boolean, };
export type CapeInfo = { id: string, 
/**
 * Texture URL on `textures.minecraft.net`.
 */
url: string, 
/**
 * Mojang's name of the cape, e.g. "Migrator".
 */
alias: string | null, 
/**
 * Whether the cape is the one currently worn.
 */
active: boolean, };
export type AccountStatus = "ready" | "reauth_required";
export type Account = { 
/**
 * Minecraft profile id (32 hex digits, no dashes) – the account's key.
 */
uuid: string, 
/**
 * Minecraft player name.
 */
name: string, skins: Array<SkinInfo>, capes: Array<CapeInfo>, status: AccountStatus, added_at: string, 
/**
 * Last successful sign-in or refresh.
 */
refreshed_at: string, };
export type AccountsSnapshot = { accounts: Array<Account>, 
/**
 * `uuid` of the active account.
 */
active: string | null, };
export type LoginStep = "microsoft" | "xbox" | "minecraft" | "profile";
export type DeviceCodeInfo = { 
/**
 * The code to enter, e.g. `ABCD-1234`.
 */
user_code: string, 
/**
 * Where to enter it (from Microsoft's answer).
 */
verification_uri: string, 
/**
 * RFC 3339 time at which the code expires.
 */
expires_at: string, };
export type BrowserLoginInfo = { 
/**
 * Microsoft's sign-in page, for "open again" and copying.
 */
authorize_url: string, 
/**
 * Whether the system browser could be opened.
 */
browser_opened: boolean, };
export type SignInPageTexts = { 
/**
 * Language of the texts, e.g. `de`.
 */
lang: string, success_title: string, success_message: string, failure_title: string, failure_message: string, };

// ---- App / system ----
export type AppInfo = { name: string, version: string, 
/**
 * RFC 3339 build timestamp (UTC).
 */
build_date: string | null, debug_build: boolean, identifier: string, os: string, arch: string, webview_version: string | null, data_dir: string, logs_dir: string, 
/**
 * Whether a contact for the HTTP User-Agent was configured at build time.
 */
user_agent_contact_configured: boolean, 
/**
 * Whether this build has a Microsoft client id (`NYRON_MSA_CLIENT_ID`), i.e. can sign in.
 */
sign_in_configured: boolean, };
export type OpenTarget = "data_dir" | "logs_dir";
export type SystemInfo = { os_name: string | null, os_version: string | null, cpu_name: string | null, cpu_threads: number, cpu_cores: number | null, 
/**
 * Bytes.
 */
memory_total: number, 
/**
 * Bytes.
 */
memory_available: number, 
/**
 * Drive that holds the data folder, e.g. `C:\`.
 */
data_drive: string | null, 
/**
 * Bytes.
 */
data_drive_total: number | null, 
/**
 * Bytes.
 */
data_drive_available: number | null, };

// ---- Minecraft versions ----
export type MinecraftVersionKind = "release" | "snapshot" | "old_beta" | "old_alpha" | "unknown";
export type MinecraftVersion = { id: string, kind: MinecraftVersionKind, 
/**
 * RFC 3339 release timestamp.
 */
release_time: string, };
export type MinecraftVersions = { latest_release: string, latest_snapshot: string, versions: Array<MinecraftVersion>, 
/**
 * Unix seconds of the last successful contact with Mojang.
 */
fetched_at: number, 
/**
 * `true` when Mojang was unreachable and a cached list is shown.
 */
stale: boolean, };

// ---- Profiles ----
export type LoaderKind = "vanilla" | "fabric" | "quilt" | "neoforge" | "forge";
export type Loader = { kind: LoaderKind, version: string | null, };
export type JavaSetting = { "mode": "auto" } | { "mode": "custom", path: string, };
export type Resolution = { width: number, height: number, fullscreen: boolean, };
export type Profile = { schema_version: number, id: string, name: string, 
/**
 * Opaque Minecraft version id from the manifest (never parsed as a number).
 */
minecraft_version: string, loader: Loader, group_id: string | null, 
/**
 * Share the game folder with the other profiles of the same group.
 */
shared_game_dir: boolean, 
/**
 * `true` when the user picked an own image (`icon.png` next to `profile.json`).
 */
custom_icon: boolean, 
/**
 * Block texture shown as icon (see `apps/launcher/src/assets/blocks`); `None` picks one from
 * the id. Ignored while `custom_icon` is set.
 */
icon_block: string | null, 
/**
 * Maximum heap in MiB; `None` uses the recommendation.
 */
memory_mb: number | null, java: JavaSetting, 
/**
 * Extra JVM arguments as typed by the user.
 */
jvm_args: string, resolution: Resolution | null, created_at: string, last_played_at: string | null, 
/**
 * Total play time in seconds.
 */
play_time_secs: number, };
export type ProfileEntry = { 
/**
 * Custom image, if any (shown via the asset protocol).
 */
icon_path: string | null, game_dir: string, schema_version: number, id: string, name: string, 
/**
 * Opaque Minecraft version id from the manifest (never parsed as a number).
 */
minecraft_version: string, loader: Loader, group_id: string | null, 
/**
 * Share the game folder with the other profiles of the same group.
 */
shared_game_dir: boolean, 
/**
 * `true` when the user picked an own image (`icon.png` next to `profile.json`).
 */
custom_icon: boolean, 
/**
 * Block texture shown as icon (see `apps/launcher/src/assets/blocks`); `None` picks one from
 * the id. Ignored while `custom_icon` is set.
 */
icon_block: string | null, 
/**
 * Maximum heap in MiB; `None` uses the recommendation.
 */
memory_mb: number | null, java: JavaSetting, 
/**
 * Extra JVM arguments as typed by the user.
 */
jvm_args: string, resolution: Resolution | null, created_at: string, last_played_at: string | null, 
/**
 * Total play time in seconds.
 */
play_time_secs: number, };
export type NewProfile = { name: string, minecraft_version: string, loader: Loader, group_id: string | null, shared_game_dir: boolean, memory_mb: number | null, };
export type ProfilePatch = { name?: string, minecraft_version?: string, loader?: Loader, 
/**
 * `Some(None)` removes the group.
 */
group_id?: string | null, shared_game_dir?: boolean, 
/**
 * `Some(None)` returns to the block picked from the id.
 */
icon_block?: string | null, 
/**
 * `Some(None)` returns to the recommendation.
 */
memory_mb?: number | null, java?: JavaSetting, jvm_args?: string, 
/**
 * `Some(None)` returns to the default window size.
 */
resolution?: Resolution | null, };
export type Group = { id: string, name: string, };
export type ProfilesChanged = { profile_id: string | null, };
export type ProfileFolder = "game" | "mods" | "resource_packs" | "shader_packs" | "saves" | "screenshots" | "logs";
export type ContentKind = "mod" | "resource_pack" | "shader_pack" | "data_pack";
export type ContentFile = { kind: ContentKind, 
/**
 * File name on disk (with `.disabled` if disabled).
 */
file_name: string, 
/**
 * Name from the mod metadata, otherwise the file name without extension.
 */
name: string, version: string | null, description: string | null, enabled: boolean, is_dir: boolean, size: number, modified: string | null, 
/**
 * World folder for data packs.
 */
world: string | null, };
export type ImportSkip = "unknown" | "exists" | "needs_world" | "failed";
export type ImportedFile = { file_name: string, kind: ContentKind | null, 
/**
 * `None` when the file was added.
 */
skipped: ImportSkip | null, };
export type World = { folder: string, last_played: string | null, size: number, icon: string | null, datapack_count: number, };
export type Screenshot = { file_name: string, path: string, taken_at: string | null, size: number, };
export type LogKind = "log" | "crash_report";
export type LogFile = { kind: LogKind, file_name: string, modified: string | null, size: number, };
export type LoaderVersion = { 
/**
 * Exact version as the loader's metadata names it (e.g. `0.20.1`, `26.4-67.0.5`).
 */
id: string, 
/**
 * Short form for display (e.g. `67.0.5` for Forge).
 */
display: string, 
/**
 * `false` for betas/alphas.
 */
stable: boolean, 
/**
 * The loader's own recommendation for this Minecraft version.
 */
recommended: boolean, };

// ---- Game (install, instances) ----
export type InstallStatus = { 
/**
 * `false` when the profile's loader cannot be installed (e.g. missing loader version).
 */
supported: boolean, installed: boolean, };
export type InstanceState = "running" | "exited" | "crashed";
export type InstanceInfo = { id: string, profile_id: string, profile_name: string, version: string, pid: number | null, started_at: string, state: InstanceState, exit_code: number | null, };
export type LogLevel = "trace" | "debug" | "info" | "warn" | "error" | "fatal" | "plain";
export type LogLine = { level: LogLevel, 
/**
 * Milliseconds since the Unix epoch (from log4j), if known.
 */
time_ms: number | null, thread: string | null, text: string, };
export type InstanceLogBatch = { instance_id: string, lines: Array<LogLine>, };

// ---- Content (Modrinth) ----
export type ContentProvider = "modrinth" | "curseforge";
export type ContentType = "mod" | "modpack" | "resourcepack" | "shader" | "datapack";
export type ContentSort = "relevance" | "downloads" | "follows" | "newest" | "updated";
export type ContentSearchRequest = { provider: ContentProvider, query: string, content_type: ContentType, sort: ContentSort, offset: number, limit: number, game_version: string | null, loader: string | null, categories: Array<string>, };
export type ContentHit = { provider: ContentProvider, id: string, slug: string, content_type: string, title: string, author: string, description: string, categories: Array<string>, 
/**
 * Newest supported Minecraft version, if any.
 */
newest_game_version: string | null, downloads: number, follows: number, icon_url: string | null, 
/**
 * RFC 3339 timestamp of the last update.
 */
updated: string, client_side: string | null, server_side: string | null, 
/**
 * Project page on modrinth.com or curseforge.com.
 */
page_url: string, 
/**
 * `false` when the author allows downloads only on the website (`CurseForge`).
 */
downloadable: boolean, };
export type ContentSearchResult = { hits: Array<ContentHit>, offset: number, limit: number, total_hits: number, };
export type ContentCategory = { name: string, content_type: string, header: string, };
export type ContentInstallRequest = { profile_id: string, provider: ContentProvider, project_id: string, content_type: ContentType, 
/**
 * Shown in the task list.
 */
title: string, 
/**
 * World folder for data packs; `None` picks the only world.
 */
world: string | null, };
export type ContentInstallResult = { 
/**
 * File names written (the project first, then its dependencies).
 */
files: Array<string>, 
/**
 * How many of them are dependencies.
 */
dependencies: number, };
export type InstalledContent = { 
/**
 * `modrinth` or `curseforge`.
 */
provider: string, project_id: string, version_id: string, kind: ContentKind, world: string | null, file_name: string, };

// ---- Errors ----
export type ErrorCode = "Internal" | "Io" | "InvalidInput" | "InvalidSettings" | "NotAllowed" | "OpenFailed" | "Network" | "NotConfigured" | "NotFound" | "Cancelled" | "NotApproved" | "SignInDeclined" | "SignInExpired" | "SignInTimedOut" | "BrowserSignInFailed" | "SignInFailed" | "ReauthRequired" | "NotOwned" | "NoMinecraftProfile" | "XboxBanned" | "XboxNoProfile" | "XboxCountryUnavailable" | "XboxAgeVerification" | "XboxChildAccount" | "RateLimited" | "NotSignedIn" | "AlreadyRunning" | "Unsupported" | "NoCompatibleVersion" | "DistributionBlocked" | "NeedsModLoader" | "NeedsWorld";
export type AppError = { code: ErrorCode, message: string, details: string | null, retryable: boolean, };

// ---- Event names (nyron_core::event::names) ----
export const EVENTS = {
  TASK_UPDATED: "task://updated",
  ACCOUNTS_CHANGED: "accounts://changed",
  ACCOUNTS_LOGIN_STEP: "accounts://login-step",
  PROFILES_CHANGED: "profiles://changed",
  INSTANCES_CHANGED: "instances://changed",
  INSTANCE_LOG: "instance://log",
  NOTIFICATIONS_NEW: "notifications://new",
  SETTINGS_CHANGED: "settings://changed",
  NETWORK_STATUS: "network://status",
} as const;
export type EventName = (typeof EVENTS)[keyof typeof EVENTS];

// ---- Feature flags (src-tauri/src/features.rs) ----
export const FEATURES = {
  accounts: { enabled: true, phase: 1 },
  browser_sign_in: { enabled: true, phase: 1 },
  profiles: { enabled: true, phase: 2 },
  launch: { enabled: true, phase: 2 },
  instances: { enabled: true, phase: 2 },
  launch_behavior: { enabled: false, phase: 2 },
  game_defaults: { enabled: false, phase: 2 },
  downloads_settings: { enabled: false, phase: 2 },
  profile_import: { enabled: false, phase: 4 },
  content: { enabled: true, phase: 4 },
  skins: { enabled: false, phase: 5 },
  capes: { enabled: false, phase: 5 },
  servers: { enabled: false, phase: 6 },
  screenshots: { enabled: false, phase: 6 },
  notifications: { enabled: false, phase: 6 },
  curseforge: { enabled: true, phase: 8 },
  cache_management: { enabled: false, phase: 9 },
  diagnostics_export: { enabled: false, phase: 9 },
  tray: { enabled: true, phase: 0 },
} as const;
export type FeatureKey = keyof typeof FEATURES;

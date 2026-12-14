// GENERATED FILE - DO NOT EDIT BY HAND.
// Source: apps/launcher/src-tauri/src/bindings.rs (ts-rs). Regenerate with `pnpm bindings`.
/* eslint-disable */

// ---- Settings ----
export type Language = "system" | "de" | "en";
export type CloseBehavior = "exit" | "minimize_to_tray";
export type AnimationMode = "full" | "reduced" | "off";
export type Settings = { schema_version: number, language: Language, close_behavior: CloseBehavior, animations: AnimationMode, pause_animations_while_playing: boolean, concurrent_downloads: number, };

// ---- Tasks ----
export type TaskKind = "install_version" | "install_content" | "import_modpack" | "repair";
export type TaskState = { "state": "queued" } | { "state": "running" } | { "state": "completed" } | { "state": "failed", error: string, } | { "state": "cancelled" };
export type Progress = { 
/**
 * i18n key of the current stage, e.g. `tasks.stage.assets`.
 */
stage: string | null, current: number, total: number | null, bytes_done: number, bytes_total: number | null, };
export type TaskInfo = { id: string, kind: TaskKind, title_key: string, title_args: { [key in string]: string }, state: TaskState, progress: Progress, cancellable: boolean, started_at: string, };

// ---- App / system ----
export type AppInfo = { name: string, version: string, 
/**
 * RFC 3339 build timestamp (UTC).
 */
build_date: string | null, debug_build: boolean, identifier: string, os: string, arch: string, webview_version: string | null, data_dir: string, logs_dir: string, 
/**
 * Whether a contact for the HTTP User-Agent was configured at build time.
 */
user_agent_contact_configured: boolean, };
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

// ---- Content (Modrinth) ----
export type ContentType = "mod" | "modpack" | "resourcepack" | "shader" | "datapack";
export type ContentSort = "relevance" | "downloads" | "follows" | "newest" | "updated";
export type ContentSearchRequest = { query: string, content_type: ContentType, sort: ContentSort, offset: number, limit: number, game_version: string | null, loader: string | null, categories: Array<string>, };
export type ContentHit = { id: string, slug: string, content_type: string, title: string, author: string, description: string, categories: Array<string>, 
/**
 * Newest supported Minecraft version, if any.
 */
newest_game_version: string | null, downloads: number, follows: number, icon_url: string | null, 
/**
 * RFC 3339 timestamp of the last update.
 */
updated: string, client_side: string | null, server_side: string | null, 
/**
 * Project page on modrinth.com.
 */
page_url: string, };
export type ContentSearchResult = { hits: Array<ContentHit>, offset: number, limit: number, total_hits: number, };
export type ContentCategory = { name: string, content_type: string, header: string, };

// ---- Errors ----
export type ErrorCode = "Internal" | "Io" | "InvalidInput" | "InvalidSettings" | "NotAllowed" | "OpenFailed" | "Network" | "NotConfigured";
export type AppError = { code: ErrorCode, message: string, details: string | null, retryable: boolean, };

// ---- Event names (nyron_core::event::names) ----
export const EVENTS = {
  TASK_UPDATED: "task://updated",
  ACCOUNTS_CHANGED: "accounts://changed",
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
  accounts: { enabled: false, phase: 1 },
  profiles: { enabled: false, phase: 2 },
  launch: { enabled: false, phase: 2 },
  instances: { enabled: false, phase: 2 },
  launch_behavior: { enabled: false, phase: 2 },
  game_defaults: { enabled: false, phase: 2 },
  downloads_settings: { enabled: false, phase: 2 },
  profile_import: { enabled: false, phase: 4 },
  content: { enabled: false, phase: 4 },
  skins: { enabled: false, phase: 5 },
  capes: { enabled: false, phase: 5 },
  servers: { enabled: false, phase: 6 },
  screenshots: { enabled: false, phase: 6 },
  notifications: { enabled: false, phase: 6 },
  curseforge: { enabled: false, phase: 8 },
  cache_management: { enabled: false, phase: 9 },
  diagnostics_export: { enabled: false, phase: 9 },
  tray: { enabled: true, phase: 0 },
} as const;
export type FeatureKey = keyof typeof FEATURES;

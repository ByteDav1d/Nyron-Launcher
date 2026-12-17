/**
 * Typed wrappers around Tauri commands. This is the ONLY place `invoke` is used.
 * Every rejection is normalised to an `AppError` (see bindings.ts).
 */
import { getVersion } from "@tauri-apps/api/app";
import { invoke } from "@tauri-apps/api/core";

import type {
  Account,
  AccountsSnapshot,
  BrowserLoginInfo,
  DeviceCodeInfo,
  AppError,
  AppInfo,
  ContentCategory,
  ContentInstallRequest,
  ContentInstallResult,
  InstalledContent,
  ContentSearchRequest,
  ContentFile,
  ContentKind,
  ImportedFile,
  InstallStatus,
  InstanceInfo,
  LogLine,
  TaskInfo,
  ContentSearchResult,
  ErrorCode,
  Group,
  LoaderKind,
  LoaderVersion,
  LogFile,
  LogKind,
  NewProfile,
  ProfileEntry,
  ProfileFolder,
  ProfilePatch,
  Screenshot,
  World,
  MinecraftVersions,
  OpenTarget,
  Settings,
  SignInPageTexts,
  SystemInfo,
} from "./bindings";

const ERROR_CODES: readonly ErrorCode[] = [
  "Internal",
  "Io",
  "InvalidInput",
  "InvalidSettings",
  "NotAllowed",
  "OpenFailed",
  "Network",
  "NotConfigured",
  "NotFound",
  "Cancelled",
  "NotApproved",
  "SignInDeclined",
  "SignInExpired",
  "SignInTimedOut",
  "BrowserSignInFailed",
  "SignInFailed",
  "ReauthRequired",
  "NotOwned",
  "NoMinecraftProfile",
  "XboxBanned",
  "XboxNoProfile",
  "XboxCountryUnavailable",
  "XboxAgeVerification",
  "XboxChildAccount",
  "RateLimited",
  "NotSignedIn",
  "AlreadyRunning",
  "Unsupported",
  "NoCompatibleVersion",
  "DistributionBlocked",
  "NeedsModLoader",
  "NeedsWorld",
];

function isErrorCode(value: unknown): value is ErrorCode {
  return typeof value === "string" && (ERROR_CODES as readonly string[]).includes(value);
}

/** Converts anything thrown across IPC into an `AppError`. */
export function toAppError(error: unknown): AppError {
  if (typeof error === "object" && error !== null && "code" in error) {
    const candidate = error as Partial<AppError>;
    if (isErrorCode(candidate.code)) {
      return {
        code: candidate.code,
        message: typeof candidate.message === "string" ? candidate.message : "",
        details: typeof candidate.details === "string" ? candidate.details : null,
        retryable: candidate.retryable === true,
      };
    }
  }
  const message = error instanceof Error ? error.message : String(error);
  return { code: "Internal", message, details: null, retryable: false };
}

async function call<T>(command: string, args?: Record<string, unknown>): Promise<T> {
  try {
    return await invoke<T>(command, args);
  } catch (error) {
    // Rejecting with a typed AppError is intended: callers render it via errors.<code>.
    // eslint-disable-next-line @typescript-eslint/only-throw-error
    throw toAppError(error);
  }
}

export const commands = {
  appInfo: () => call<AppInfo>("app_info"),
  appVersion: () => getVersion(),
  settingsGet: () => call<Settings>("settings_get"),
  settingsUpdate: (settings: Settings) => call<Settings>("settings_update", { settings }),
  appearanceSetBackground: (path: string | null) =>
    call<Settings>("appearance_set_background", { path }),
  appearanceBackgroundPath: () => call<string | null>("appearance_background_path"),
  openPath: (target: OpenTarget) => call<null>("system_open_path", { target }),
  openUrl: (url: string) => call<null>("system_open_url", { url }),
  systemInfo: () => call<SystemInfo>("system_info"),
  minecraftVersions: (refresh = false) =>
    call<MinecraftVersions>("minecraft_versions", { refresh }),
  contentSearch: (request: ContentSearchRequest) =>
    call<ContentSearchResult>("content_search", { request }),
  contentCategories: () => call<ContentCategory[]>("content_categories"),
  /** Installs a project with its required dependencies into a profile. */
  contentInstall: (request: ContentInstallRequest) =>
    call<ContentInstallResult>("content_install", { request }),
  contentInstalled: (profileId: string) =>
    call<InstalledContent[]>("content_installed", { profileId }),
  loaderVersions: (loader: LoaderKind, minecraftVersion: string) =>
    call<LoaderVersion[]>("loader_versions", { loader, minecraftVersion }),

  profilesList: () => call<ProfileEntry[]>("profiles_list"),
  profileGet: (id: string) => call<ProfileEntry>("profile_get", { id }),
  profileCreate: (profile: NewProfile, groupName: string | null) =>
    call<ProfileEntry>("profile_create", { profile, groupName }),
  profileUpdate: (id: string, patch: ProfilePatch) =>
    call<ProfileEntry>("profile_update", { id, patch }),
  profileDuplicate: (id: string, name: string) =>
    call<ProfileEntry>("profile_duplicate", { id, name }),
  profileDelete: (id: string) => call<null>("profile_delete", { id }),
  profileSetIcon: (id: string, path: string | null) =>
    call<ProfileEntry>("profile_set_icon", { id, path }),
  profileOpenFolder: (id: string, folder: ProfileFolder) =>
    call<null>("profile_open_folder", { id, folder }),
  profileGroups: () => call<Group[]>("profile_groups"),
  profileGroupCreate: (name: string) => call<Group>("profile_group_create", { name }),
  profileGroupRename: (id: string, name: string) =>
    call<Group>("profile_group_rename", { id, name }),
  profileGroupDelete: (id: string) => call<null>("profile_group_delete", { id }),
  profileContent: (id: string, kind: ContentKind) =>
    call<ContentFile[]>("profile_content", { id, kind }),
  profileContentToggle: (
    id: string,
    kind: ContentKind,
    world: string | null,
    fileName: string,
    enabled: boolean,
  ) => call<string>("profile_content_toggle", { id, kind, world, fileName, enabled }),
  profileContentRemove: (id: string, kind: ContentKind, world: string | null, fileName: string) =>
    call<null>("profile_content_remove", { id, kind, world, fileName }),
  profileContentAddFiles: (id: string, kind: ContentKind, world: string | null, paths: string[]) =>
    call<string[]>("profile_content_add_files", { id, kind, world, paths }),
  profileContentClassify: (paths: string[]) =>
    call<(ContentKind | null)[]>("profile_content_classify", { paths }),
  profileContentImport: (id: string, paths: string[], world: string | null) =>
    call<ImportedFile[]>("profile_content_import", { id, paths, world }),
  profileWorlds: (id: string) => call<World[]>("profile_worlds", { id }),
  profileScreenshots: (id: string) => call<Screenshot[]>("profile_screenshots", { id }),
  profileScreenshotOpen: (id: string, fileName: string) =>
    call<null>("profile_screenshot_open", { id, fileName }),
  profileLogs: (id: string) => call<LogFile[]>("profile_logs", { id }),
  profileLogRead: (id: string, kind: LogKind, fileName: string) =>
    call<string>("profile_log_read", { id, kind, fileName }),

  profileInstallStatus: (id: string) => call<InstallStatus>("profile_install_status", { id }),
  /** Starts installing (or repairing) in the background; progress arrives as task events. */
  profileInstall: (id: string, repair: boolean) => call<null>("profile_install", { id, repair }),
  /** Installs if needed, then starts the game with the active account. */
  profileLaunch: (id: string, server: string | null = null) =>
    call<InstanceInfo>("profile_launch", { id, server }),
  tasksList: () => call<TaskInfo[]>("tasks_list"),
  taskCancel: (id: string) => call<boolean>("task_cancel", { id }),
  instancesList: () => call<InstanceInfo[]>("instances_list"),
  instanceLog: (id: string) => call<LogLine[]>("instance_log", { id }),
  instanceKill: (id: string) => call<boolean>("instance_kill", { id }),
  instancesClear: () => call<null>("instances_clear"),

  accountsList: () => call<AccountsSnapshot>("accounts_list"),
  /** Opens Microsoft's sign-in page in the system browser (primary sign-in). */
  accountBrowserLoginStart: (texts: SignInPageTexts) =>
    call<BrowserLoginInfo>("account_browser_login_start", { texts }),
  /** Requests a code for the sign-in on another device (fallback). */
  accountLoginStart: () => call<DeviceCodeInfo>("account_login_start"),
  /** Resolves once the user signed in at Microsoft (browser or code) and the whole chain succeeded. */
  accountLoginFinish: () => call<Account>("account_login_finish"),
  accountLoginCancel: () => call<null>("account_login_cancel"),
  accountSetActive: (uuid: string) => call<AccountsSnapshot>("account_set_active", { uuid }),
  accountRemove: (uuid: string) => call<AccountsSnapshot>("account_remove", { uuid }),
  accountReorder: (uuids: string[]) => call<AccountsSnapshot>("account_reorder", { uuids }),
  /** PNG bytes of a skin or cape texture (cached by the backend). */
  accountSkinTexture: (url: string) => call<ArrayBuffer>("account_skin_texture", { url }),
};

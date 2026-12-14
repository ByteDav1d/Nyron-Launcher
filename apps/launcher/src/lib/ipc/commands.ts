/**
 * Typed wrappers around Tauri commands. This is the ONLY place `invoke` is used.
 * Every rejection is normalised to an `AppError` (see bindings.ts).
 */
import { getVersion } from "@tauri-apps/api/app";
import { invoke } from "@tauri-apps/api/core";

import type { AppError, AppInfo, ErrorCode, OpenTarget, Settings } from "./bindings";

const ERROR_CODES: readonly ErrorCode[] = [
  "Internal",
  "Io",
  "InvalidInput",
  "InvalidSettings",
  "NotAllowed",
  "OpenFailed",
  "Network",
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
  openPath: (target: OpenTarget) => call<null>("system_open_path", { target }),
  openUrl: (url: string) => call<null>("system_open_url", { url }),
};

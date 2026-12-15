import i18n from "@/i18n";

import { toAppError } from "./ipc/commands";

/** Translated, user-facing text for anything thrown by a command (errors.<code>). */
export function errorMessage(error: unknown): string {
  return i18n.t(`errors:${toAppError(error).code}`);
}

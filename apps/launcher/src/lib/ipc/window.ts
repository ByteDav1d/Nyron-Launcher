/** Window controls for the frameless main window (Tauri window API, permission-gated). */
import { getCurrentWindow } from "@tauri-apps/api/window";

export const appWindow = {
  minimize: () => getCurrentWindow().minimize(),
  toggleMaximize: () => getCurrentWindow().toggleMaximize(),
  /** Triggers the Rust close handler (which honours the "close behaviour" setting). */
  close: () => getCurrentWindow().close(),
  isMaximized: () => getCurrentWindow().isMaximized(),
  onResized: (handler: () => void) => getCurrentWindow().onResized(handler),
};

/** Whether the frontend runs inside Tauri (false in unit tests and plain browsers). */
export function isTauri(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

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

/** What the OS reports while files are dragged over the window (positions in CSS pixels). */
export type FileDrag =
  | { type: "enter"; paths: string[]; x: number; y: number }
  | { type: "over"; x: number; y: number }
  | { type: "drop"; paths: string[]; x: number; y: number }
  | { type: "leave" };

/** Files dragged from Explorer onto the window. Returns the unsubscribe function. */
export async function onFileDrag(handler: (drag: FileDrag) => void): Promise<() => void> {
  const { getCurrentWebview } = await import("@tauri-apps/api/webview");
  return getCurrentWebview().onDragDropEvent((event) => {
    const payload = event.payload;
    if (payload.type === "leave") {
      handler({ type: "leave" });
      return;
    }
    const scale = window.devicePixelRatio || 1;
    const x = payload.position.x / scale;
    const y = payload.position.y / scale;
    if (payload.type === "over") handler({ type: "over", x, y });
    else handler({ type: payload.type, paths: payload.paths, x, y });
  });
}

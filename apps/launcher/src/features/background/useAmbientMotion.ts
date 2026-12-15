import { useSyncExternalStore } from "react";

import { usePageVisible } from "@/features/ui/usePageVisible";
import { useUiStore } from "@/features/ui/ui-store";

function subscribeFocus(onChange: () => void) {
  window.addEventListener("focus", onChange);
  window.addEventListener("blur", onChange);
  return () => {
    window.removeEventListener("focus", onChange);
    window.removeEventListener("blur", onChange);
  };
}

/** False while another window has the keyboard focus. */
export function useWindowFocused(): boolean {
  return useSyncExternalStore(
    subscribeFocus,
    () => document.hasFocus(),
    () => true,
  );
}

/**
 * Whether looping background animation may run: window focused and visible, and motion set to
 * "full" (design kit 12 – pause on blur, respect the setting and the OS preference).
 */
export function useAmbientMotion(): boolean {
  const focused = useWindowFocused();
  const visible = usePageVisible();
  const motion = useUiStore((state) => state.motion);
  return focused && visible && motion === "full";
}

import { useEffect } from "react";
import { useNavigate } from "react-router";

import { MAIN_NAV } from "@/app/routes";
import { useSettingsModal } from "@/features/settings/settings-modal-store";

/** Mouse buttons "back" (3) and "forward" (4) as reported by MouseEvent.button. */
const MOUSE_BACK = 3;
const MOUSE_FORWARD = 4;

/**
 * Ctrl+1…5 (main pages), Ctrl+, (settings), Alt+←/→ and mouse buttons 4/5 (history).
 */
export function useGlobalShortcuts(goBack: () => void, goForward: () => void) {
  const navigate = useNavigate();
  const openSettings = useSettingsModal((state) => state.openSettings);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && !event.altKey && !event.shiftKey) {
        if (event.key === ",") {
          event.preventDefault();
          openSettings();
          return;
        }
        const digit = Number.parseInt(event.key, 10);
        const target = Number.isNaN(digit) ? undefined : MAIN_NAV[digit - 1];
        if (target) {
          event.preventDefault();
          void navigate(target.path);
        }
        return;
      }
      if (event.altKey && !event.ctrlKey && !event.shiftKey) {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          goBack();
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          goForward();
        }
      }
    };
    const swallow = (event: MouseEvent) => {
      if (event.button === MOUSE_BACK || event.button === MOUSE_FORWARD) event.preventDefault();
    };
    const onMouseUp = (event: MouseEvent) => {
      if (event.button === MOUSE_BACK) {
        event.preventDefault();
        goBack();
      } else if (event.button === MOUSE_FORWARD) {
        event.preventDefault();
        goForward();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("mousedown", swallow);
    window.addEventListener("mouseup", onMouseUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mousedown", swallow);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [navigate, openSettings, goBack, goForward]);
}

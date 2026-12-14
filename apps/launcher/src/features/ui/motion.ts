import type { AnimationMode } from "@/lib/ipc/bindings";

import type { Motion } from "./ui-store";

/**
 * Combines the animation setting with the OS "reduce motion" preference. The OS preference
 * always wins and turns animations off (PROJECT_BRIEF 8.4).
 */
export function effectiveMotion(setting: AnimationMode, osPrefersReduced: boolean): Motion {
  if (osPrefersReduced) return "off";
  return setting;
}

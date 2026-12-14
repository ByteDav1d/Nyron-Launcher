/**
 * Feature flags (PROJECT_BRIEF 3.1). The flags themselves live in Rust
 * (src-tauri/src/features.rs) and arrive here through the generated bindings.
 *
 * - enabled          → feature is usable
 * - disabled (dev)   → visible but disabled, tooltip "Not available yet (Phase X)"
 * - hidden (release) → not rendered at all
 */
import { FEATURES, type FeatureKey } from "./ipc/bindings";

export type { FeatureKey };
export type FeatureVisibility = "enabled" | "disabled" | "hidden";

export function featureVisibility(
  key: FeatureKey,
  isDev: boolean = import.meta.env.DEV,
): FeatureVisibility {
  if (FEATURES[key].enabled) return "enabled";
  return isDev ? "disabled" : "hidden";
}

export function featurePhase(key: FeatureKey): number {
  return FEATURES[key].phase;
}

export function isFeatureEnabled(key: FeatureKey): boolean {
  return FEATURES[key].enabled;
}

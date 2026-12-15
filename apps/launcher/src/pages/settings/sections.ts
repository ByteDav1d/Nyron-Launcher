import type { FeatureKey } from "@/lib/features";

export type SettingsSectionKey =
  | "general"
  | "appearance"
  | "game"
  | "accounts"
  | "downloads"
  | "storage"
  | "content"
  | "advanced"
  | "about";

/** Settings sub-navigation. `feature` gates sections whose functionality lands later. */
export const SETTINGS_SECTIONS: readonly { key: SettingsSectionKey; feature?: FeatureKey }[] = [
  { key: "general" },
  { key: "appearance" },
  { key: "game", feature: "game_defaults" },
  { key: "accounts", feature: "accounts" },
  { key: "downloads", feature: "downloads_settings" },
  { key: "storage" },
  { key: "content", feature: "content" },
  { key: "advanced" },
  { key: "about" },
];

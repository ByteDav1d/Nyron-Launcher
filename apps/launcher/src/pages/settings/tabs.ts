import type { FeatureKey } from "@/lib/features";

export type SettingsTabId =
  | "general"
  | "appearance"
  | "game"
  | "accounts"
  | "downloads"
  | "storage"
  | "content"
  | "advanced"
  | "about";

/** Sections inside the tabs (anchor ids and `settings:sub.*` keys). */
export type SettingsSectionId =
  | "language"
  | "accent"
  | "behaviour"
  | "interface"
  | "background"
  | "customBackground"
  | "dataDir"
  | "logs"
  | "devKit"
  | "about"
  | "legal"
  | "licenses"
  | "accountList";

export interface SettingsTabDef {
  id: SettingsTabId;
  icon: string;
  /** Gates tabs whose functionality lands later. */
  feature?: FeatureKey;
  /** Sections inside the tab (anchors for the sub-navigation). */
  sections: readonly SettingsSectionId[];
}

/** Tabs of the settings dialog, in sidebar order. */
export const SETTINGS_TABS: readonly SettingsTabDef[] = [
  {
    id: "general",
    icon: "solar:settings-bold",
    sections: ["language", "accent", "behaviour", "interface"],
  },
  { id: "appearance", icon: "solar:palette-bold", sections: ["background", "customBackground"] },
  { id: "game", icon: "solar:gamepad-bold", feature: "game_defaults", sections: [] },
  {
    id: "accounts",
    icon: "solar:user-circle-bold",
    feature: "accounts",
    sections: ["accountList"],
  },
  {
    id: "downloads",
    icon: "solar:download-minimalistic-bold",
    feature: "downloads_settings",
    sections: [],
  },
  { id: "storage", icon: "solar:folder-bold", sections: ["dataDir"] },
  { id: "content", icon: "solar:widget-bold", feature: "content", sections: [] },
  {
    id: "advanced",
    icon: "solar:tuning-bold",
    sections: import.meta.env.DEV ? (["logs", "devKit"] as const) : (["logs"] as const),
  },
  { id: "about", icon: "solar:document-text-bold", sections: ["about", "legal", "licenses"] },
];

/** Tabs whose content the settings search covers. */
export const SEARCHABLE_TABS: readonly SettingsTabId[] = [
  "general",
  "appearance",
  "accounts",
  "storage",
  "advanced",
];

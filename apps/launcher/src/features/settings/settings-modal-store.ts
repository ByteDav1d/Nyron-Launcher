import { create } from "zustand";

import type { SettingsTabId } from "@/pages/settings/tabs";

interface SettingsModalState {
  open: boolean;
  /** Tab shown when the dialog opens. */
  tab: SettingsTabId;
  openSettings: (tab?: SettingsTabId) => void;
  closeSettings: () => void;
}

/** Settings are a dialog over the current page (reference layout), not a route. */
export const useSettingsModal = create<SettingsModalState>()((set) => ({
  open: false,
  tab: "general",
  openSettings: (tab) => {
    set((state) => ({ open: true, tab: tab ?? state.tab }));
  },
  closeSettings: () => {
    set({ open: false });
  },
}));

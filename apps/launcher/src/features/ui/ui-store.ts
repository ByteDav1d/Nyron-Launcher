import { create } from "zustand";

/** Effective motion level after combining the setting with the OS preference. */
export type Motion = "full" | "reduced" | "off";

interface UiState {
  motion: Motion;
  setMotion: (motion: Motion) => void;
  loginOpen: boolean;
  setLoginOpen: (open: boolean) => void;
}

/** Small client-only UI state. Server/IPC state belongs in TanStack Query. */
export const useUiStore = create<UiState>((set) => ({
  motion: "full",
  setMotion: (motion) => {
    set({ motion });
  },
  loginOpen: false,
  setLoginOpen: (loginOpen) => {
    set({ loginOpen });
  },
}));

import { create } from "zustand";

/** Effective motion level after combining the setting with the OS preference. */
export type Motion = "full" | "reduced" | "off";

interface UiState {
  motion: Motion;
  setMotion: (motion: Motion) => void;
  loginOpen: boolean;
  /** Name of the account whose sign-in expired, when the dialog was opened to renew it. */
  loginReauthName: string | null;
  setLoginOpen: (open: boolean, reauthName?: string | null) => void;
}

/** Small client-only UI state. Server/IPC state belongs in TanStack Query. */
export const useUiStore = create<UiState>((set) => ({
  motion: "full",
  setMotion: (motion) => {
    set({ motion });
  },
  loginOpen: false,
  loginReauthName: null,
  setLoginOpen: (loginOpen, reauthName = null) => {
    set({ loginOpen, loginReauthName: loginOpen ? reauthName : null });
  },
}));

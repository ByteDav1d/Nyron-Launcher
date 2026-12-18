import { create } from "zustand";
import { persist } from "zustand/middleware";

interface WelcomeState {
  /** The user chose "continue without an account"; the screen stays away until reset. */
  dismissed: boolean;
  dismiss: () => void;
}

export const useWelcomeStore = create<WelcomeState>()(
  persist(
    (set) => ({
      dismissed: false,
      dismiss: () => {
        set({ dismissed: true });
      },
    }),
    { name: "nyron-welcome" },
  ),
);

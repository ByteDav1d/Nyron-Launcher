import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ProfileSort = "last_played" | "name" | "created" | "version";

/** "all" or a group id. */
export type GroupFilter = "all" | (string & {});

interface ProfileUiState {
  /** Profile the play button starts (remembered across restarts). */
  selectedProfileId: string | null;
  selectProfile: (id: string | null) => void;
  groupFilter: GroupFilter;
  setGroupFilter: (filter: GroupFilter) => void;
  sort: ProfileSort;
  setSort: (sort: ProfileSort) => void;
  query: string;
  setQuery: (query: string) => void;
  createOpen: boolean;
  setCreateOpen: (open: boolean) => void;
  layout: "list" | "grid" | "compact";
  setLayout: (layout: "list" | "grid" | "compact") => void;
}

/** Client-only state around profiles; the profiles themselves live in TanStack Query. */
export const useProfileUi = create<ProfileUiState>()(
  persist(
    (set) => ({
      selectedProfileId: null,
      selectProfile: (selectedProfileId) => {
        set({ selectedProfileId });
      },
      groupFilter: "all",
      setGroupFilter: (groupFilter) => {
        set({ groupFilter });
      },
      sort: "last_played",
      setSort: (sort) => {
        set({ sort });
      },
      query: "",
      setQuery: (query) => {
        set({ query });
      },
      createOpen: false,
      setCreateOpen: (createOpen) => {
        set({ createOpen });
      },
      layout: "list",
      setLayout: (layout) => {
        set({ layout });
      },
    }),
    {
      name: "nyron.profiles",
      partialize: (state) => ({
        selectedProfileId: state.selectedProfileId,
        sort: state.sort,
        layout: state.layout,
      }),
    },
  ),
);

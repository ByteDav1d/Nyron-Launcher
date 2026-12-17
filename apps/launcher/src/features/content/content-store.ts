import { create } from "zustand";

import type { ContentProvider, ContentSort, ContentType, ProfileEntry } from "@/lib/ipc/bindings";

/** Filter state of the content browser, shared by the page and its filter column. */
interface ContentFilters {
  provider: ContentProvider;
  /** Profile that "Install" writes to; its version and loader become the filters. */
  targetProfileId: string | null;
  contentType: ContentType;
  query: string;
  sort: ContentSort;
  gameVersion: string | null;
  loader: string | null;
  categories: string[];
  setProvider: (provider: ContentProvider) => void;
  setTarget: (profile: ProfileEntry | null) => void;
  setContentType: (contentType: ContentType) => void;
  setQuery: (query: string) => void;
  setSort: (sort: ContentSort) => void;
  setGameVersion: (gameVersion: string | null) => void;
  setLoader: (loader: string | null) => void;
  toggleCategory: (category: string) => void;
  resetFilters: () => void;
}

export const useContentFilters = create<ContentFilters>((set) => ({
  provider: "modrinth",
  targetProfileId: null,
  contentType: "modpack",
  query: "",
  sort: "relevance",
  gameVersion: null,
  loader: null,
  categories: [],
  // Category tags differ per provider.
  setProvider: (provider) => set({ provider, categories: [] }),
  setTarget: (profile) =>
    set(
      profile === null
        ? { targetProfileId: null }
        : {
            targetProfileId: profile.id,
            gameVersion: profile.minecraft_version,
            loader: profile.loader.kind === "vanilla" ? null : profile.loader.kind,
          },
    ),
  // Categories differ per content type, so switching the type clears them. The loader of a
  // target profile stays.
  setContentType: (contentType) =>
    set((state) => ({
      contentType,
      categories: [],
      loader: state.targetProfileId === null ? null : state.loader,
    })),
  setQuery: (query) => set({ query }),
  setSort: (sort) => set({ sort }),
  setGameVersion: (gameVersion) => set({ gameVersion }),
  setLoader: (loader) => set({ loader }),
  toggleCategory: (category) =>
    set((state) => ({
      categories: state.categories.includes(category)
        ? state.categories.filter((c) => c !== category)
        : [...state.categories, category],
    })),
  resetFilters: () => set({ gameVersion: null, loader: null, categories: [] }),
}));

/** Loaders Modrinth tags mods and modpacks with (real Modrinth slugs). */
export const LOADERS = ["fabric", "quilt", "neoforge", "forge"] as const;

export function supportsLoaders(contentType: ContentType): boolean {
  return contentType === "mod" || contentType === "modpack";
}

/** Modrinth tags data packs as mods, so their category list is the mod list. */
export function categoryTypeOf(contentType: ContentType): string {
  return contentType === "datapack" ? "mod" : contentType;
}

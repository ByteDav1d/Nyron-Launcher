import type { ContentKind, ContentSearchRequest, LoaderKind, LogKind } from "./ipc/bindings";

/** Central TanStack Query keys – never inline key arrays elsewhere. */
export const queryKeys = {
  appInfo: ["app", "info"] as const,
  appVersion: ["app", "version"] as const,
  accounts: ["accounts"] as const,
  skinTexture: (url: string) => ["accounts", "texture", url] as const,
  settings: ["settings"] as const,
  backgroundPath: (file: string | null) => ["settings", "background", file] as const,
  systemInfo: ["system", "info"] as const,
  minecraftVersions: ["minecraft", "versions"] as const,
  contentSearch: (request: Omit<ContentSearchRequest, "offset">) =>
    ["content", "search", request] as const,
  contentCategories: ["content", "categories"] as const,
  /** Below `profilesRoot`, so `profiles://changed` refreshes it. */
  contentInstalled: (profileId: string) => ["profiles", "content-installed", profileId] as const,
  loaderVersions: (loader: LoaderKind, minecraftVersion: string) =>
    ["loaders", loader, minecraftVersion] as const,
  /** Prefix of everything that belongs to profiles (invalidated on `profiles://changed`). */
  tasks: ["game", "tasks"] as const,
  instances: ["game", "instances"] as const,
  instanceLog: (id: string) => ["game", "instance-log", id] as const,
  installStatus: (profileId: string) => ["game", "install-status", profileId] as const,
  profilesRoot: ["profiles"] as const,
  profiles: ["profiles", "list"] as const,
  profileGroups: ["profiles", "groups"] as const,
  profile: (id: string) => ["profiles", "one", id] as const,
  profileContent: (id: string, kind: ContentKind) => ["profiles", "content", id, kind] as const,
  profileWorlds: (id: string) => ["profiles", "worlds", id] as const,
  profileScreenshots: (id: string) => ["profiles", "screenshots", id] as const,
  profileLogs: (id: string) => ["profiles", "logs", id] as const,
  profileLog: (id: string, kind: LogKind, fileName: string) =>
    ["profiles", "log", id, kind, fileName] as const,
};

import type { ContentSearchRequest } from "./ipc/bindings";

/** Central TanStack Query keys – never inline key arrays elsewhere. */
export const queryKeys = {
  appInfo: ["app", "info"] as const,
  appVersion: ["app", "version"] as const,
  settings: ["settings"] as const,
  systemInfo: ["system", "info"] as const,
  minecraftVersions: ["minecraft", "versions"] as const,
  contentSearch: (request: Omit<ContentSearchRequest, "offset">) =>
    ["content", "search", request] as const,
  contentCategories: ["content", "categories"] as const,
};

import { useInfiniteQuery, useMutation, useQuery } from "@tanstack/react-query";

import type { ContentInstallRequest, ContentSearchRequest } from "@/lib/ipc/bindings";
import { commands } from "@/lib/ipc/commands";
import { queryKeys } from "@/lib/query-keys";

export const PAGE_SIZE = 20;

/** Paged search on Modrinth or CurseForge; Rust caches each page for 5 minutes. */
export function useContentSearch(request: Omit<ContentSearchRequest, "offset" | "limit">) {
  const base = { ...request, limit: PAGE_SIZE };
  return useInfiniteQuery({
    queryKey: queryKeys.contentSearch(base),
    queryFn: ({ pageParam }) => commands.contentSearch({ ...base, offset: pageParam }),
    initialPageParam: 0,
    getNextPageParam: (last) => {
      const next = last.offset + last.hits.length;
      return last.hits.length > 0 && next < last.total_hits ? next : undefined;
    },
    staleTime: 5 * 60 * 1000,
    retry: (count, error) =>
      count < 2 &&
      !(typeof error === "object" && "code" in error && error.code === "NotConfigured"),
  });
}

/** Category tags of all content types (cached for the app lifetime in Rust). */
export function useContentCategories() {
  return useQuery({
    queryKey: queryKeys.contentCategories,
    queryFn: commands.contentCategories,
    staleTime: Infinity,
  });
}

/** What a profile got from Modrinth or CurseForge (for "installed" marks). */
export function useContentInstalled(profileId: string | null) {
  return useQuery({
    queryKey: queryKeys.contentInstalled(profileId ?? ""),
    queryFn: () => commands.contentInstalled(profileId ?? ""),
    enabled: profileId !== null,
  });
}

/** Installs one project; the backend reports `profiles://changed` afterwards. */
export function useInstallContent() {
  return useMutation({
    mutationFn: (request: ContentInstallRequest) => commands.contentInstall(request),
  });
}

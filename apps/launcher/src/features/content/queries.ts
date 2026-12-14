import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

import type { ContentSearchRequest } from "@/lib/ipc/bindings";
import { commands } from "@/lib/ipc/commands";
import { queryKeys } from "@/lib/query-keys";

export const PAGE_SIZE = 20;

/** Paged Modrinth search; Rust caches each page for 5 minutes. */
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

import { useQuery } from "@tanstack/react-query";

import { commands } from "@/lib/ipc/commands";
import { queryKeys } from "@/lib/query-keys";

export function useAppInfo() {
  return useQuery({ queryKey: queryKeys.appInfo, queryFn: commands.appInfo, staleTime: Infinity });
}

/** The real app version (Tauri `getVersion()`), e.g. "0.1.0". */
export function useAppVersion() {
  return useQuery({
    queryKey: queryKeys.appVersion,
    queryFn: commands.appVersion,
    staleTime: Infinity,
  });
}

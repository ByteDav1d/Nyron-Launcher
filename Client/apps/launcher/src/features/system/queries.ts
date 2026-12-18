import { useQuery } from "@tanstack/react-query";

import { commands } from "@/lib/ipc/commands";
import { queryKeys } from "@/lib/query-keys";

const GIB = 1024 ** 3;

/** Hardware facts of this PC; memory is refreshed every 30 s while visible. */
export function useSystemInfo() {
  return useQuery({
    queryKey: queryKeys.systemInfo,
    queryFn: commands.systemInfo,
    refetchInterval: 30_000,
  });
}

/**
 * RAM recommendation for Minecraft in GiB: a quarter of the installed memory, at least 2 and at
 * most 8 (more rarely helps and starves the OS). A rule of thumb, labelled as such in the UI.
 */
export function recommendedMemoryGib(totalBytes: number): number {
  const quarter = Math.floor(totalBytes / GIB / 4);
  return Math.min(8, Math.max(2, quarter));
}

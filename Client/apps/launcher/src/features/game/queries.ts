import { useQuery, useQueryClient } from "@tanstack/react-query";

import type { MinecraftVersion, MinecraftVersions } from "@/lib/ipc/bindings";
import { commands } from "@/lib/ipc/commands";
import { queryKeys } from "@/lib/query-keys";

/** All Minecraft versions from Mojang's manifest (cached in Rust, offline fallback). */
export function useMinecraftVersions() {
  return useQuery({
    queryKey: queryKeys.minecraftVersions,
    queryFn: () => commands.minecraftVersions(false),
    staleTime: 10 * 60 * 1000,
  });
}

/** Forces a fresh request to Mojang (bypasses the in-memory cache). */
export function useRefreshMinecraftVersions() {
  const client = useQueryClient();
  return async () => {
    const fresh = await commands.minecraftVersions(true);
    client.setQueryData(queryKeys.minecraftVersions, fresh);
  };
}

export function releasesOf(data: MinecraftVersions): MinecraftVersion[] {
  return data.versions.filter((version) => version.kind === "release");
}

export function findVersion(data: MinecraftVersions, id: string): MinecraftVersion | undefined {
  return data.versions.find((version) => version.id === id);
}

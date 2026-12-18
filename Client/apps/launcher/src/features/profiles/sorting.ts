import type { MinecraftVersion, ProfileEntry } from "@/lib/ipc/bindings";

import type { GroupFilter, ProfileSort } from "./profile-store";

function time(value: string | null): number {
  return value === null ? 0 : Date.parse(value);
}

/**
 * Filters by group and search text, then sorts. Minecraft versions are ordered by their
 * release time from the manifest – version ids are never compared as numbers.
 */
export function arrangeProfiles(
  profiles: readonly ProfileEntry[],
  options: {
    group: GroupFilter;
    query: string;
    sort: ProfileSort;
    versions?: readonly MinecraftVersion[];
  },
): ProfileEntry[] {
  const query = options.query.trim().toLowerCase();
  const releaseTime = new Map(options.versions?.map((v) => [v.id, Date.parse(v.release_time)]));
  return profiles
    .filter((p) => options.group === "all" || p.group_id === options.group)
    .filter(
      (p) =>
        query === "" ||
        p.name.toLowerCase().includes(query) ||
        p.minecraft_version.toLowerCase().includes(query) ||
        p.loader.kind.includes(query),
    )
    .sort((a, b) => {
      switch (options.sort) {
        case "name":
          return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
        case "created":
          return time(b.created_at) - time(a.created_at);
        case "version":
          return (
            (releaseTime.get(b.minecraft_version) ?? 0) -
            (releaseTime.get(a.minecraft_version) ?? 0)
          );
        case "last_played":
          return (
            time(b.last_played_at) - time(a.last_played_at) ||
            time(b.created_at) - time(a.created_at)
          );
      }
    });
}

/** Up to `limit` profiles that were played at least once, most recent first. */
export function recentlyPlayed(profiles: readonly ProfileEntry[], limit = 3): ProfileEntry[] {
  return profiles
    .filter((p) => p.last_played_at !== null)
    .sort((a, b) => time(b.last_played_at) - time(a.last_played_at))
    .slice(0, limit);
}

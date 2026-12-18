import type { ProfileEntry } from "@/lib/ipc/bindings";

import { useProfileUi } from "./profile-store";
import { useProfiles } from "./queries";
import { arrangeProfiles } from "./sorting";

/**
 * Profile the play action uses: the remembered choice if it still exists, otherwise the most
 * recently played (or newest) profile. `null` when there are no profiles.
 */
export function useSelectedProfile(): ProfileEntry | null {
  const profiles = useProfiles();
  const selectedId = useProfileUi((s) => s.selectedProfileId);
  const list = profiles.data ?? [];
  return (
    list.find((p) => p.id === selectedId) ??
    arrangeProfiles(list, { group: "all", query: "", sort: "last_played" })[0] ??
    null
  );
}

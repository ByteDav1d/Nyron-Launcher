import type { LoaderKind, NewProfile } from "@/lib/ipc/bindings";

/** Everything the wizard collects before the profile is created. */
export interface ProfileDraft {
  minecraftVersion: string | null;
  loader: LoaderKind;
  loaderVersion: string | null;
  name: string;
  /** `false` while the name still follows the suggestion. */
  nameTouched: boolean;
  groupName: string;
  sharedFolder: boolean;
  /** `null` keeps the recommendation. */
  memoryMb: number | null;
}

export const EMPTY_DRAFT: ProfileDraft = {
  minecraftVersion: null,
  loader: "vanilla",
  loaderVersion: null,
  name: "",
  nameTouched: false,
  groupName: "",
  sharedFolder: false,
  memoryMb: null,
};

/** Whether the version step is complete. */
export function versionStepDone(draft: ProfileDraft): boolean {
  return (
    draft.minecraftVersion !== null && (draft.loader === "vanilla" || draft.loaderVersion !== null)
  );
}

/** Request for `profile_create`, or `null` while incomplete. */
export function toNewProfile(draft: ProfileDraft): NewProfile | null {
  if (!versionStepDone(draft) || draft.minecraftVersion === null) return null;
  const name = draft.name.trim();
  if (name === "") return null;
  return {
    name,
    minecraft_version: draft.minecraftVersion,
    loader: {
      kind: draft.loader,
      version: draft.loader === "vanilla" ? null : draft.loaderVersion,
    },
    group_id: null,
    shared_game_dir: draft.sharedFolder && draft.groupName.trim() !== "",
    memory_mb: draft.memoryMb,
  };
}

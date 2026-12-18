import { describe, expect, it } from "vitest";

import { EMPTY_DRAFT, toNewProfile, versionStepDone } from "./draft";

describe("profile draft", () => {
  it("needs a version, a loader version for modded profiles and a name", () => {
    expect(versionStepDone(EMPTY_DRAFT)).toBe(false);
    const vanilla = { ...EMPTY_DRAFT, minecraftVersion: "26.4", name: " Minecraft 26.4 " };
    expect(versionStepDone(vanilla)).toBe(true);
    expect(toNewProfile(vanilla)).toMatchObject({
      name: "Minecraft 26.4",
      loader: { kind: "vanilla", version: null },
    });
    const fabric = { ...vanilla, loader: "fabric" as const };
    expect(versionStepDone(fabric)).toBe(false);
    expect(toNewProfile({ ...fabric, loaderVersion: "0.20.1" })?.loader).toEqual({
      kind: "fabric",
      version: "0.20.1",
    });
    expect(toNewProfile({ ...vanilla, name: "  " })).toBeNull();
  });

  it("only shares the folder inside a group", () => {
    const base = { ...EMPTY_DRAFT, minecraftVersion: "26.4", name: "A", sharedFolder: true };
    expect(toNewProfile(base)?.shared_game_dir).toBe(false);
    expect(toNewProfile({ ...base, groupName: "PvP" })?.shared_game_dir).toBe(true);
  });
});

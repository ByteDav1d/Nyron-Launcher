import { describe, expect, it } from "vitest";

import { BLOCK_NAMES, blockFor, blockUrl } from "./blocks";

describe("profile blocks", () => {
  it("finds every rendered block", () => {
    expect(BLOCK_NAMES.length).toBeGreaterThanOrEqual(10);
    for (const name of BLOCK_NAMES) expect(blockUrl(name)).toBeTruthy();
    expect(BLOCK_NAMES.slice(0, 2)).toEqual(["stone", "cobble"]);
  });

  it("keeps a chosen block and derives one otherwise", () => {
    const names = ["stone", "sand", "bricks"];
    expect(blockFor("a", "sand", names)).toBe("sand");
    const derived = blockFor("3f2a", null, names);
    expect(names).toContain(derived);
    expect(blockFor("3f2a", null, names)).toBe(derived);
    expect(blockFor("3f2a", "door", names)).toBe(derived);
  });
});

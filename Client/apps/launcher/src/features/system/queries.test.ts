import { describe, expect, it } from "vitest";

import { recommendedMemoryGib } from "./queries";

const GIB = 1024 ** 3;

describe("recommendedMemoryGib", () => {
  it("uses a quarter of the memory within 2–8 GiB", () => {
    expect(recommendedMemoryGib(4 * GIB)).toBe(2);
    expect(recommendedMemoryGib(16 * GIB)).toBe(4);
    expect(recommendedMemoryGib(24 * GIB)).toBe(6);
    expect(recommendedMemoryGib(64 * GIB)).toBe(8);
  });
});

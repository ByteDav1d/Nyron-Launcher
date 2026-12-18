import { describe, expect, it } from "vitest";

import { effectiveMotion } from "./motion";

describe("effectiveMotion", () => {
  it("follows the setting", () => {
    expect(effectiveMotion("full", false)).toBe("full");
    expect(effectiveMotion("reduced", false)).toBe("reduced");
    expect(effectiveMotion("off", false)).toBe("off");
  });

  it("turns motion off when Windows asks for reduced motion", () => {
    expect(effectiveMotion("full", true)).toBe("off");
  });
});

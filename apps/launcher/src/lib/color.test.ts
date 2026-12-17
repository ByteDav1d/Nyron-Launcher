import { describe, expect, it } from "vitest";

import { lighten } from "./color";

describe("lighten", () => {
  it("keeps the colour at 0, gives white at 1 and mixes in between", () => {
    expect(lighten("#C45FF0", 0)).toBe("#c45ff0");
    expect(lighten("#C45FF0", 1)).toBe("#ffffff");
    expect(lighten("#000000", 0.5)).toBe("#808080");
  });

  it("clamps the amount", () => {
    expect(lighten("#102030", 7)).toBe("#ffffff");
    expect(lighten("#102030", -3)).toBe("#102030");
  });
});

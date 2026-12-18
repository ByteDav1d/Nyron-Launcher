import { describe, expect, it } from "vitest";

import { toneAttr } from "./tone";

describe("toneAttr", () => {
  it("omits the attribute for the accent so the default skin applies", () => {
    expect(toneAttr("accent")).toBeUndefined();
  });

  it("passes other tones through as data-tone values", () => {
    expect(toneAttr("neutral")).toBe("neutral");
    expect(toneAttr("danger")).toBe("danger");
  });
});

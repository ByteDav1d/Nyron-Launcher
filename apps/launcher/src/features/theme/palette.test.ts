import { describe, expect, it } from "vitest";

import {
  accentShades,
  brighter,
  darker,
  parseRgb,
  rgba,
  tintedBase,
  toHex,
  towardsWhite,
} from "./palette";

describe("palette", () => {
  it("parses six-digit hex with or without #", () => {
    expect(parseRgb("#C45FF0")).toEqual([196, 95, 240]);
    expect(parseRgb("c45ff0")).toEqual([196, 95, 240]);
    expect(parseRgb("#C45")).toBeNull();
    expect(parseRgb("purple")).toBeNull();
  });

  it("derives the accent shades", () => {
    const shades = accentShades("#c45ff0", "#000000");
    expect(shades.base).toBe("#C45FF0");
    expect(shades.hover).toBe("#b055d8");
    expect(shades.light).toBe("#cf7ff3");
    expect(shades.dark).toBe("#9c4cc0");
    expect(shades.glow).toBe("rgba(196, 95, 240, 0.5)");
    expect(accentShades("nope", "#C45FF0").base).toBe("#C45FF0");
  });

  it("rounds shades down", () => {
    expect(toHex(darker([10, 255, 1], 0.1))).toBe("#09e500");
    expect(toHex(brighter([0, 254, 128], 0.5))).toBe("#7ffebf");
  });

  it("mixes towards white with rounding and clamping", () => {
    expect(towardsWhite("#000000", 0.55)).toBe("#8c8c8c");
    expect(towardsWhite("#000000", 0.5)).toBe("#808080");
    expect(towardsWhite("#C45FF0", 0)).toBe("#c45ff0");
    expect(towardsWhite("#C45FF0", 2)).toBe("#ffffff");
    expect(towardsWhite("#C45FF0", -1)).toBe("#c45ff0");
  });

  it("builds the tinted base and alpha colours", () => {
    expect(tintedBase("#C45FF0")).toBe("rgba(19, 9, 24, 1)");
    expect(tintedBase("#FFFFFF", 0.3)).toBe("rgba(25, 25, 25, 0.3)");
    expect(rgba("#C45FF0", 0.4)).toBe("rgba(196, 95, 240, 0.4)");
    expect(rgba("bad", 1)).toBe("rgba(34, 34, 34, 1)");
  });
});

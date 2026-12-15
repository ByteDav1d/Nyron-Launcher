import { describe, expect, it } from "vitest";

import {
  ACCENT_PRESETS,
  DEFAULT_ACCENT,
  applyAppearance,
  isHexColor,
  normalizeHex,
  onAccentColor,
  presetFor,
} from "./accent";

describe("accent presets", () => {
  it("start with the Nyron default and are unique, valid colours", () => {
    expect(ACCENT_PRESETS[0]?.color).toBe(DEFAULT_ACCENT);
    expect(ACCENT_PRESETS.length).toBeGreaterThanOrEqual(12);
    expect(ACCENT_PRESETS.length).toBeLessThanOrEqual(17);
    const colors = ACCENT_PRESETS.map((preset) => preset.color);
    expect(new Set(colors).size).toBe(colors.length);
    for (const color of colors) expect(isHexColor(color)).toBe(true);
  });

  it("finds a preset case-insensitively", () => {
    expect(presetFor("#c45ff0")).toBe("nyron");
    expect(presetFor("#123456")).toBeUndefined();
  });
});

describe("normalizeHex", () => {
  it("accepts 3 and 6 digits with or without #", () => {
    expect(normalizeHex("c45ff0")).toBe("#C45FF0");
    expect(normalizeHex(" #abc ")).toBe("#AABBCC");
  });

  it("rejects everything else", () => {
    for (const bad of ["", "#12", "#12345", "#1234567", "#ggg", "purple"]) {
      expect(normalizeHex(bad)).toBeNull();
    }
  });
});

describe("onAccentColor", () => {
  it("picks dark text on light accents and white on dark ones", () => {
    expect(onAccentColor("#E8C547")).toBe("#14091F");
    expect(onAccentColor("#3A1060")).toBe("#FFFFFF");
  });
});

describe("applyAppearance", () => {
  it("writes variables and the blur fallback class", () => {
    const root = document.createElement("div");
    applyAppearance(
      { accent_color: "#34c77b", corner_radius: 40, glass_blur: false, show_nav_labels: true },
      root,
    );
    expect(root.style.getPropertyValue("--nyr-primary")).toBe("#34C77B");
    expect(root.style.getPropertyValue("--nyr-radius")).toBe("32px");
    expect(root.classList.contains("no-backdrop-blur")).toBe(true);

    applyAppearance(
      { accent_color: "broken", corner_radius: 2, glass_blur: true, show_nav_labels: true },
      root,
    );
    expect(root.style.getPropertyValue("--nyr-primary")).toBe(DEFAULT_ACCENT);
    expect(root.classList.contains("no-backdrop-blur")).toBe(false);
  });
});

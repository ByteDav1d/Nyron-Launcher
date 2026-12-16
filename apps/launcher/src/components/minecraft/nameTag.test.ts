import { describe, expect, it } from "vitest";

import { layoutNameTag, NAME_TAG_METRICS } from "./nameTag";

describe("layoutNameTag", () => {
  const { height, paddingX, icon, gap } = NAME_TAG_METRICS;

  it("pads the name on both sides", () => {
    const layout = layoutNameTag(200, false);
    expect(layout).toMatchObject({ width: 200 + 2 * paddingX, height, textX: paddingX });
  });

  it("puts the logo left of the name, centred vertically", () => {
    const layout = layoutNameTag(200, true);
    expect(layout.width).toBe(200 + 2 * paddingX + icon + gap);
    expect(layout.iconX).toBe(paddingX);
    expect(layout.iconY).toBe((height - icon) / 2);
    expect(layout.textX).toBe(paddingX + icon + gap);
  });

  it("rounds up to whole pixels and never goes below the padding", () => {
    expect(layoutNameTag(100.2, false).width).toBe(101 + 2 * paddingX);
    expect(layoutNameTag(-5, false).width).toBe(2 * paddingX);
  });
});

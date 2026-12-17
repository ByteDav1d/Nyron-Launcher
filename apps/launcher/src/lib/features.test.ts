import { describe, expect, it } from "vitest";

import { featurePhase, featureVisibility, isFeatureEnabled } from "./features";
import { FEATURES, type FeatureKey } from "./ipc/bindings";

describe("feature flags", () => {
  it("shows unfinished features disabled in development builds", () => {
    expect(featureVisibility("skins", true)).toBe("disabled");
  });

  it("hides unfinished features in release builds", () => {
    expect(featureVisibility("skins", false)).toBe("hidden");
  });

  it("treats enabled features the same in every build", () => {
    expect(featureVisibility("tray", true)).toBe("enabled");
    expect(featureVisibility("tray", false)).toBe("enabled");
    expect(isFeatureEnabled("tray")).toBe(true);
  });

  it("reports the roadmap phase", () => {
    expect(featurePhase("accounts")).toBe(1);
    expect(featurePhase("skins")).toBe(5);
  });

  it("enables only delivered features", () => {
    const enabled = Object.entries(FEATURES)
      .filter(([, flag]) => flag.enabled)
      .map(([key]) => key as FeatureKey);
    expect(enabled.sort()).toEqual([
      "accounts",
      "browser_sign_in",
      "content",
      "curseforge",
      "instances",
      "launch",
      "profiles",
      "tray",
    ]);
  });
});

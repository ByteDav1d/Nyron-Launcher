import { describe, expect, it } from "vitest";

import {
  derivePlayButtonState,
  isPlayButtonActionable,
  type PlayButtonInput,
} from "./playButtonState";

const profile = { name: "Test profile", version: "test-version", installed: true };

const base: PlayButtonInput = {
  signedIn: true,
  profile,
  installProgress: null,
  instance: null,
  errorKey: null,
};

describe("derivePlayButtonState", () => {
  it("asks to sign in first, whatever else is known", () => {
    expect(derivePlayButtonState({ ...base, signedIn: false })).toEqual({ kind: "sign_in" });
  });

  it("asks to create a profile when none exists", () => {
    expect(derivePlayButtonState({ ...base, profile: null })).toEqual({ kind: "create_profile" });
  });

  it("is ready to play", () => {
    expect(derivePlayButtonState(base)).toEqual({ kind: "play", profile });
  });

  it("shows install progress as a clamped percentage", () => {
    expect(derivePlayButtonState({ ...base, installProgress: 0.426 })).toEqual({
      kind: "preparing",
      percent: 43,
    });
    expect(derivePlayButtonState({ ...base, installProgress: 1.7 })).toEqual({
      kind: "preparing",
      percent: 100,
    });
  });

  it("prefers a running instance over everything else", () => {
    const state = derivePlayButtonState({
      ...base,
      installProgress: 0.5,
      errorKey: "x",
      instance: { status: "running", startedAt: 42 },
    });
    expect(state).toEqual({ kind: "running", startedAt: 42 });
  });

  it("shows launching", () => {
    expect(derivePlayButtonState({ ...base, instance: { status: "launching" } })).toEqual({
      kind: "launching",
    });
  });

  it("offers a retry after an error", () => {
    expect(derivePlayButtonState({ ...base, errorKey: "launch.failed" })).toEqual({
      kind: "error",
      errorKey: "launch.failed",
    });
  });
});

describe("isPlayButtonActionable", () => {
  it("blocks the button while work is in progress", () => {
    expect(isPlayButtonActionable({ kind: "launching" })).toBe(false);
    expect(isPlayButtonActionable({ kind: "preparing", percent: 10 })).toBe(false);
    expect(isPlayButtonActionable({ kind: "running", startedAt: 0 })).toBe(false);
    expect(isPlayButtonActionable({ kind: "sign_in" })).toBe(true);
  });
});

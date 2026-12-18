import { describe, expect, it } from "vitest";

import type { AppError, ErrorCode } from "@/lib/ipc/bindings";

import { formatCountdown, loginErrorView } from "./login-errors";

function error(code: ErrorCode, details: string | null = null): AppError {
  return { code, message: "", details, retryable: false };
}

describe("loginErrorView", () => {
  it("explains a missing game with a link to buy it", () => {
    const view = loginErrorView(error("NotOwned"));
    expect(view.messageCode).toBe("NotOwned");
    expect(view.link?.url).toBe("https://www.minecraft.net/");
    expect(view.canRetry).toBe(true);
  });

  it("does not offer a retry where none can help", () => {
    expect(loginErrorView(error("NotApproved")).canRetry).toBe(false);
    expect(loginErrorView(error("XboxBanned")).canRetry).toBe(false);
    expect(loginErrorView(error("NotConfigured")).canRetry).toBe(false);
  });

  it("reads the wait time of a rate limit", () => {
    expect(loginErrorView(error("RateLimited", "30")).waitSeconds).toBe(30);
    expect(loginErrorView(error("RateLimited")).waitSeconds).toBeNull();
    expect(loginErrorView(error("RateLimited", "soon")).waitSeconds).toBeNull();
  });

  it("explains browser sign-in problems and allows another attempt", () => {
    for (const code of ["SignInTimedOut", "BrowserSignInFailed"] as const) {
      const view = loginErrorView(error(code));
      expect(view.messageCode).toBe(code);
      expect(view.canRetry).toBe(true);
    }
  });

  it("falls back to a generic message", () => {
    expect(loginErrorView(error("Io")).messageCode).toBeNull();
  });
});

describe("formatCountdown", () => {
  it("formats minutes and seconds", () => {
    expect(formatCountdown(900_000)).toBe("15:00");
    expect(formatCountdown(61_500)).toBe("1:02");
    expect(formatCountdown(-5)).toBe("0:00");
  });
});

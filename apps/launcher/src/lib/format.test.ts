import { describe, expect, it } from "vitest";

import {
  formatBytes,
  formatDateTime,
  formatDuration,
  formatNumber,
  formatRelativeTime,
} from "./format";

describe("formatNumber", () => {
  it("uses the locale's grouping", () => {
    expect(formatNumber(1234567, "de")).toBe("1.234.567");
    expect(formatNumber(1234567, "en")).toBe("1,234,567");
  });
});

describe("formatBytes", () => {
  it("picks a binary unit", () => {
    expect(formatBytes(512, "en")).toBe("512 byte");
    expect(formatBytes(1536, "en")).toBe("1.5 kB");
    expect(formatBytes(5 * 1024 * 1024, "de")).toBe("5 MB");
  });

  it("clamps negative values to zero", () => {
    expect(formatBytes(-10, "en")).toBe("0 byte");
  });
});

describe("formatRelativeTime", () => {
  const now = new Date("2026-01-10T12:00:00Z");

  it("formats past times", () => {
    expect(formatRelativeTime(new Date("2026-01-10T10:00:00Z"), "en", now)).toBe("2 hr. ago");
  });

  it("uses words for yesterday", () => {
    expect(formatRelativeTime(new Date("2026-01-09T12:00:00Z"), "de", now)).toBe("gestern");
  });
});

describe("formatDuration", () => {
  it("formats as HH:MM:SS", () => {
    expect(formatDuration(0)).toBe("00:00:00");
    expect(formatDuration(3723)).toBe("01:02:03");
    expect(formatDuration(-5)).toBe("00:00:00");
  });
});

describe("formatDateTime", () => {
  it("returns the input for invalid dates", () => {
    expect(formatDateTime("not a date", "de")).toBe("not a date");
  });

  it("formats valid timestamps", () => {
    expect(formatDateTime("2026-03-05T08:30:00Z", "en")).toMatch(/2026/);
  });
});

import { describe, expect, it } from "vitest";

import { isHolidaySeason, showcasesFor } from "./showcase";

const on = (month: number, day: number) => new Date(2026, month - 1, day, 12);

describe("showcase season", () => {
  it("runs from 1 December to 6 January", () => {
    expect(isHolidaySeason(on(11, 30))).toBe(false);
    expect(isHolidaySeason(on(12, 1))).toBe(true);
    expect(isHolidaySeason(on(12, 31))).toBe(true);
    expect(isHolidaySeason(on(1, 6))).toBe(true);
    expect(isHolidaySeason(on(1, 7))).toBe(false);
    expect(isHolidaySeason(on(7, 15))).toBe(false);
  });

  it("always shows the welcome card, with the holiday strip above it in season", () => {
    expect(showcasesFor(on(12, 16)).map((s) => s.id)).toEqual(["holiday", "welcome"]);
    expect(showcasesFor(on(3, 2)).map((s) => s.id)).toEqual(["welcome"]);
  });

  it("only uses art drawn for the 300 px rail slot", () => {
    for (const date of [on(12, 16), on(3, 2)]) {
      for (const showcase of showcasesFor(date)) expect(showcase.width).toBe(300);
    }
  });
});

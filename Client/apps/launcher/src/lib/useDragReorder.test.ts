import { describe, expect, it } from "vitest";

import { moveKey, targetIndex } from "./useDragReorder";

const slots = [
  { top: 0, height: 40 },
  { top: 44, height: 40 },
  { top: 88, height: 40 },
];

describe("drag reorder", () => {
  it("stays put until the centre crosses a neighbour's middle", () => {
    expect(targetIndex(slots, 0, 0)).toBe(0);
    expect(targetIndex(slots, 0, 40)).toBe(0);
    expect(targetIndex(slots, 0, 50)).toBe(1);
    expect(targetIndex(slots, 0, 120)).toBe(2);
    expect(targetIndex(slots, 2, -50)).toBe(1);
    expect(targetIndex(slots, 2, -500)).toBe(0);
    expect(targetIndex(slots, 1, 500)).toBe(2);
  });

  it("moves one key and keeps the rest in order", () => {
    expect(moveKey(["a", "b", "c"], 0, 2)).toEqual(["b", "c", "a"]);
    expect(moveKey(["a", "b", "c"], 2, 0)).toEqual(["c", "a", "b"]);
    expect(moveKey(["a", "b", "c"], 1, 1)).toEqual(["a", "b", "c"]);
  });
});

import { describe, expect, it } from "vitest";

import { toAppError } from "./commands";

describe("toAppError", () => {
  it("keeps a well-formed backend error", () => {
    const error = { code: "Io", message: "disk full", details: "C:\\x", retryable: true };
    expect(toAppError(error)).toEqual(error);
  });

  it("fills missing fields of a backend error", () => {
    expect(toAppError({ code: "Network" })).toEqual({
      code: "Network",
      message: "",
      details: null,
      retryable: false,
    });
  });

  it("maps unknown codes and plain errors to Internal", () => {
    expect(toAppError({ code: "Bogus", message: "x" }).code).toBe("Internal");
    expect(toAppError(new Error("boom"))).toEqual({
      code: "Internal",
      message: "boom",
      details: null,
      retryable: false,
    });
    expect(toAppError("text").message).toBe("text");
  });
});

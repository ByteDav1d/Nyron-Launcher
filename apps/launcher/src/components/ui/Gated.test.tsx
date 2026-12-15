import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EmptyState } from "./EmptyState";
import { Gated } from "./Gated";
import { TooltipProvider } from "./Tooltip";

describe("Gated", () => {
  it("disables an unfinished feature in development builds", () => {
    render(
      <TooltipProvider>
        <Gated feature="accounts">
          <button type="button">Sign in</button>
        </Gated>
      </TooltipProvider>,
    );
    expect(screen.getByRole("button", { name: "Sign in" })).toBeDisabled();
  });

  it("leaves enabled features untouched", () => {
    render(
      <TooltipProvider>
        <Gated feature="tray">
          <button type="button">Tray</button>
        </Gated>
      </TooltipProvider>,
    );
    expect(screen.getByRole("button", { name: "Tray" })).toBeEnabled();
  });
});

describe("EmptyState", () => {
  it("renders title, description and, after its short delay, the action", async () => {
    render(
      <EmptyState
        title="Nothing here"
        description="Add something"
        action={<button type="button">Add</button>}
      />,
    );
    expect(screen.getByText("Nothing here")).toBeInTheDocument();
    expect(screen.getByText("Add something")).toBeInTheDocument();
    expect(await screen.findByRole("button", { name: "Add" })).toBeInTheDocument();
  });
});

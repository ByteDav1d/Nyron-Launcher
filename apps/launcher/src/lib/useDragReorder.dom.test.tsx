import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu";

import { useDragReorder } from "./useDragReorder";

function Menu({
  keys,
  onReorder,
  onSelect,
}: {
  keys: string[];
  onReorder: (k: string[]) => void;
  onSelect: (k: string) => void;
}) {
  const sorting = useDragReorder(keys, onReorder);
  return (
    <DropdownMenu open>
      <DropdownMenuTrigger>open</DropdownMenuTrigger>
      <DropdownMenuContent>
        {keys.map((key) => (
          <DropdownMenuItem
            key={key}
            {...sorting.itemProps(key)}
            onSelect={(event) => {
              if (sorting.consumeClick()) {
                event.preventDefault();
                return;
              }
              onSelect(key);
            }}
          >
            {key}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

describe("drag reorder in a menu", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
      this: HTMLElement,
    ) {
      const index = ["a", "b", "c"].indexOf(this.textContent);
      return {
        top: index * 40,
        height: 40,
        left: 0,
        width: 100,
        right: 100,
        bottom: index * 40 + 40,
        x: 0,
        y: index * 40,
        toJSON: () => ({}),
      };
    });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("moves the held entry down", () => {
    const onReorder = vi.fn();
    const onSelect = vi.fn();
    render(<Menu keys={["a", "b", "c"]} onReorder={onReorder} onSelect={onSelect} />);
    const item = screen.getByText("a");
    fireEvent.pointerDown(item, {
      pointerId: 1,
      button: 0,
      clientX: 10,
      clientY: 20,
      pointerType: "mouse",
    });
    act(() => {
      vi.advanceTimersByTime(300);
    });
    fireEvent.pointerMove(item, { pointerId: 1, clientX: 10, clientY: 70, pointerType: "mouse" });
    fireEvent.pointerUp(item, { pointerId: 1, clientX: 10, clientY: 70, pointerType: "mouse" });
    fireEvent.click(item);
    expect(onReorder).toHaveBeenCalledWith(["b", "a", "c"]);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("starts at once when the entry is pulled straight down", () => {
    const onReorder = vi.fn();
    const onSelect = vi.fn();
    render(<Menu keys={["a", "b", "c"]} onReorder={onReorder} onSelect={onSelect} />);
    const item = screen.getByText("a");
    fireEvent.pointerDown(item, {
      pointerId: 1,
      button: 0,
      clientX: 10,
      clientY: 20,
      pointerType: "mouse",
    });
    fireEvent.pointerMove(item, { pointerId: 1, clientX: 11, clientY: 40, pointerType: "mouse" });
    fireEvent.pointerMove(item, { pointerId: 1, clientX: 11, clientY: 110, pointerType: "mouse" });
    fireEvent.pointerUp(item, { pointerId: 1, clientX: 11, clientY: 110, pointerType: "mouse" });
    fireEvent.click(item);
    expect(onReorder).toHaveBeenCalledWith(["b", "c", "a"]);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("leaves a plain click alone", () => {
    const onReorder = vi.fn();
    const onSelect = vi.fn();
    render(<Menu keys={["a", "b", "c"]} onReorder={onReorder} onSelect={onSelect} />);
    const item = screen.getByText("b");
    fireEvent.pointerDown(item, {
      pointerId: 1,
      button: 0,
      clientX: 10,
      clientY: 60,
      pointerType: "mouse",
    });
    fireEvent.pointerUp(item, { pointerId: 1, clientX: 10, clientY: 60, pointerType: "mouse" });
    fireEvent.click(item);
    expect(onReorder).not.toHaveBeenCalled();
    expect(onSelect).toHaveBeenCalledWith("b");
  });
});

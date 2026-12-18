/*
 * Reordering of a vertical list without handles or buttons: press an entry and either hold it
 * briefly or move straight up or down – it lifts and follows the pointer, the other entries slide
 * aside. A sideways move cancels (a normal click or hover). Alt + arrow keys move the focused
 * entry for keyboard users.
 */
import {
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";

/** How long a press has to rest before it turns into a drag. */
const HOLD_MS = 220;
/** A press turns into a drag once it moved this far up or down (sideways: cancels). */
const SLOP_PX = 5;

export interface Slot {
  top: number;
  height: number;
}

/** Index the slot `from` lands on after being dragged by `dy` pixels. */
export function targetIndex(slots: readonly Slot[], from: number, dy: number): number {
  const dragged = slots[from];
  if (dragged === undefined) return from;
  const center = dragged.top + dragged.height / 2 + dy;
  let index = from;
  for (let i = from + 1; i < slots.length; i++) {
    const slot = slots[i];
    if (slot !== undefined && center > slot.top + slot.height / 2) index = i;
  }
  for (let i = from - 1; i >= 0; i--) {
    const slot = slots[i];
    if (slot !== undefined && center < slot.top + slot.height / 2) index = i;
  }
  return index;
}

/** `keys` with the entry at `from` moved to position `to`. */
export function moveKey(keys: readonly string[], from: number, to: number): string[] {
  const next = [...keys];
  const [moved] = next.splice(from, 1);
  if (moved === undefined) return next;
  next.splice(Math.max(0, Math.min(to, next.length)), 0, moved);
  return next;
}

interface Press {
  key: string;
  pointerId: number;
  startX: number;
  startY: number;
  lastY: number;
  timer: number;
  element: HTMLElement;
}

interface Drag {
  key: string;
  from: number;
  to: number;
  dy: number;
  slots: Slot[];
  /** Distance between two neighbouring entries (height + gap). */
  stride: number;
}

export interface DragReorder {
  /** Spread onto every entry. */
  itemProps: (key: string) => {
    ref: (element: HTMLElement | null) => void;
    onPointerDown: (event: ReactPointerEvent<HTMLElement>) => void;
    onPointerMove: (event: ReactPointerEvent<HTMLElement>) => void;
    onPointerUp: (event: ReactPointerEvent<HTMLElement>) => void;
    onPointerCancel: () => void;
    onKeyDown: (event: ReactKeyboardEvent<HTMLElement>) => void;
    style: CSSProperties;
    "data-dragging"?: true;
  };
  /** True once right after a drag ended: the click that follows must not select the entry. */
  consumeClick: () => boolean;
  draggingKey: string | null;
}

/** `keys` in display order; `onReorder` receives the new order after a drop. */
export function useDragReorder(
  keys: readonly string[],
  onReorder: (keys: string[]) => void,
): DragReorder {
  const elements = useRef(new Map<string, HTMLElement>());
  const press = useRef<Press | null>(null);
  const dragRef = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  const [drag, setDragState] = useState<Drag | null>(null);

  const setDrag = (next: Drag | null) => {
    dragRef.current = next;
    setDragState(next);
  };

  const clearPress = () => {
    if (press.current !== null) window.clearTimeout(press.current.timer);
    press.current = null;
  };

  const finish = (commit: boolean) => {
    const current = dragRef.current;
    const pressed = press.current;
    clearPress();
    if (current === null) return;
    if (pressed?.element.hasPointerCapture(pressed.pointerId) === true) {
      pressed.element.releasePointerCapture(pressed.pointerId);
    }
    suppressClick.current = true;
    setDrag(null);
    if (commit && current.to !== current.from) onReorder(moveKey(keys, current.from, current.to));
  };

  // Escape drops the entry back where it was.
  useEffect(() => {
    if (drag === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") finish(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
    };
  });

  useEffect(() => clearPress, []);

  const lift = () => {
    const pressed = press.current;
    if (pressed === null) return;
    const from = keys.indexOf(pressed.key);
    if (from < 0 || keys.length < 2) return;
    const slots = keys.map((key) => {
      const rect = elements.current.get(key)?.getBoundingClientRect();
      return { top: rect?.top ?? 0, height: rect?.height ?? 0 };
    });
    const first = slots[0];
    const second = slots[1];
    const stride =
      first !== undefined && second !== undefined
        ? second.top - first.top
        : (slots[from]?.height ?? 0);
    try {
      pressed.element.setPointerCapture(pressed.pointerId);
    } catch {
      // The pointer is already gone; the next pointerup ends the drag anyway.
    }
    setDrag({
      key: pressed.key,
      from,
      to: from,
      dy: pressed.lastY - pressed.startY,
      slots,
      stride,
    });
  };

  const itemProps = (key: string) => {
    const index = keys.indexOf(key);
    let style: CSSProperties = { touchAction: drag === null ? undefined : "none" };
    if (drag !== null) {
      if (key === drag.key) {
        style = {
          ...style,
          position: "relative",
          zIndex: 2,
          transform: `translateY(${String(drag.dy)}px) scale(1.03)`,
          boxShadow: "0 10px 24px -10px rgb(0 0 0 / 0.8), inset 0 0 0 1px var(--nyr-primary)",
          backgroundColor: "var(--nyr-primary-a25)",
          cursor: "grabbing",
          transition: "box-shadow 150ms, background-color 150ms",
        };
      } else {
        let shift = 0;
        if (drag.from < drag.to && index > drag.from && index <= drag.to) shift = -drag.stride;
        if (drag.from > drag.to && index < drag.from && index >= drag.to) shift = drag.stride;
        style = {
          ...style,
          transform: shift === 0 ? undefined : `translateY(${String(shift)}px)`,
          transition: "transform 160ms var(--nyr-ease)",
        };
      }
    }
    return {
      ref: (element: HTMLElement | null) => {
        if (element === null) elements.current.delete(key);
        else elements.current.set(key, element);
      },
      onPointerDown: (event: ReactPointerEvent<HTMLElement>) => {
        suppressClick.current = false;
        if (event.button !== 0 || keys.length < 2) return;
        clearPress();
        press.current = {
          key,
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          lastY: event.clientY,
          element: event.currentTarget,
          timer: window.setTimeout(lift, HOLD_MS),
        };
      },
      onPointerMove: (event: ReactPointerEvent<HTMLElement>) => {
        const pressed = press.current;
        if (pressed === null || pressed.pointerId !== event.pointerId) return;
        pressed.lastY = event.clientY;
        if (dragRef.current === null) {
          const dx = Math.abs(event.clientX - pressed.startX);
          const dy = Math.abs(event.clientY - pressed.startY);
          if (dy > SLOP_PX && dy >= dx) {
            window.clearTimeout(pressed.timer);
            lift();
          } else if (dx > SLOP_PX) {
            clearPress();
          }
        }
        const current = dragRef.current;
        if (current === null) return;
        event.preventDefault();
        const dy = event.clientY - pressed.startY;
        setDrag({ ...current, dy, to: targetIndex(current.slots, current.from, dy) });
      },
      onPointerUp: () => {
        if (dragRef.current === null) clearPress();
        else finish(true);
      },
      onPointerCancel: () => {
        finish(false);
      },
      onKeyDown: (event: ReactKeyboardEvent<HTMLElement>) => {
        if (!event.altKey || (event.key !== "ArrowUp" && event.key !== "ArrowDown")) return;
        event.preventDefault();
        event.stopPropagation();
        const to = index + (event.key === "ArrowUp" ? -1 : 1);
        if (index < 0 || to < 0 || to >= keys.length) return;
        onReorder(moveKey(keys, index, to));
      },
      style,
      ...(drag?.key === key ? { "data-dragging": true as const } : {}),
    };
  };

  return {
    itemProps,
    consumeClick: () => {
      const value = suppressClick.current;
      suppressClick.current = false;
      return value;
    },
    draggingKey: drag?.key ?? null,
  };
}

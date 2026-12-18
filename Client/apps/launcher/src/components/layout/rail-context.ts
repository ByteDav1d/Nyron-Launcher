import { createContext, useContext } from "react";

export interface RailSlot {
  /** Scrolling top part of the rail (`RailPanel`). */
  target: HTMLElement | null;
  /** Strip above page and rail (`RailHeader`). */
  headerTarget: HTMLElement | null;
}

export const RailContext = createContext<RailSlot>({ target: null, headerTarget: null });

export function useRailSlot(): RailSlot {
  return useContext(RailContext);
}

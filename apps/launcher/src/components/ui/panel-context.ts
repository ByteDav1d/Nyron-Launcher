import { createContext, useContext } from "react";

/**
 * `section`: the panel sits inside an already framed column (right panel) and renders as a
 * plain section with a small label header, like the reference's side column.
 */
export type PanelMode = "card" | "section";

export const PanelModeContext = createContext<PanelMode>("card");

export function usePanelMode(): PanelMode {
  return useContext(PanelModeContext);
}

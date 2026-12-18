/*
 * Page area with a fixed-width rail on the right. Pages put context panels into the rail's
 * scrolling top part (`RailPanel`) and tabs into a strip above both (`RailHeader`); the bottom
 * of the rail shows the recently played profiles.
 */
import { type ReactNode, useState } from "react";
import { createPortal } from "react-dom";

import { PanelModeContext } from "@/components/ui/panel-context";

import { RailContext, useRailSlot } from "./rail-context";
import { RailWidgetSlot } from "./RailWidgets";

/** Rail geometry in px: the widget box, padding and frame around it, gap to the window edge. */
const WIDGET = { width: 300, height: 250 } as const;
const FRAME = 2;
const INSET = 12;
const GAP = 12;
const RAIL = WIDGET.width + 2 * INSET + 2 * FRAME;

const RAIL_BOX = {
  width: RAIL,
  border: `${String(FRAME)}px solid var(--accent-a40)`,
  background: "linear-gradient(180deg, var(--accent-a1f), var(--accent-a0a)), rgba(0, 0, 0, 0.3)",
} as const;

interface RailLayoutProps {
  children: ReactNode;
  /** Pages that need the full width hide the rail. */
  hidden?: boolean;
}

export function RailLayout({ children, hidden = false }: RailLayoutProps) {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const [headerTarget, setHeaderTarget] = useState<HTMLElement | null>(null);
  return (
    <RailContext value={{ target, headerTarget }}>
      <div className="flex h-full flex-col">
        <div ref={setHeaderTarget} className="shrink-0" />
        <div className="relative min-h-0 flex-1">
          <main
            className="absolute inset-0 flex flex-col overflow-hidden"
            style={hidden ? undefined : { paddingRight: `${String(RAIL + GAP)}px` }}
          >
            {children}
          </main>
          {!hidden && (
            <aside
              className="absolute top-0 right-0 bottom-0 z-20 py-3"
              style={{ paddingRight: GAP }}
            >
              <div
                style={RAIL_BOX}
                className="flex h-full flex-col overflow-hidden rounded-lg backdrop-blur-lg"
              >
                <div
                  ref={setTarget}
                  className="custom-scrollbar flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-2.5"
                />
                <div className="flex shrink-0 flex-col gap-2 p-3 pt-0">
                  <RailWidgetSlot {...WIDGET} />
                </div>
              </div>
            </aside>
          )}
        </div>
      </div>
    </RailContext>
  );
}

/** Renders `children` into the top (scrolling) part of the rail while mounted. */
export function RailPanel({ children }: { children: ReactNode }) {
  const { target } = useRailSlot();
  if (target === null) return null;
  return createPortal(
    <PanelModeContext value="section">
      <div className="animate-fade-in-200 flex flex-col gap-2">{children}</div>
    </PanelModeContext>,
    target,
  );
}

/** Renders `children` in a full-width strip above page and rail (e.g. page tabs). */
export function RailHeader({ children }: { children: ReactNode }) {
  const { headerTarget } = useRailSlot();
  if (headerTarget === null) return null;
  return createPortal(children, headerTarget);
}

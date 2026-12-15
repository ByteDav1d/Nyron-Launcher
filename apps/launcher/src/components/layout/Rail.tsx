/*
 * Page area with the rail on the right.
 * Adapted from the NoRisk Client launcher (src/components/ads/AdRail.tsx, GPL-3.0,
 * https://github.com/NoRiskClient/noriskclient-launcher) without advertising: the bottom slot
 * holds the widget carousel instead.
 */
import { useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { PanelModeContext } from "@/components/ui/panel-context";
import { useThemeStore } from "@/features/theme/theme-store";

import { RailContext, useRailSlot } from "./rail-context";
import { RailWidgetSlot } from "./RailWidgets";

const RAIL_BORDER = 2;
const RAIL_PADDING = 12;
const RAIL_GAP = 12;
const RAIL_SLOT = { width: 300, height: 250 };
const RAIL_WIDTH = RAIL_SLOT.width + RAIL_PADDING * 2 + RAIL_BORDER * 2;

export function RailLayout({
  children,
  hidden = false,
}: {
  children: ReactNode;
  hidden?: boolean;
}) {
  const accent = useThemeStore((state) => state.accentColor.value);
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const [headerTarget, setHeaderTarget] = useState<HTMLElement | null>(null);

  return (
    <RailContext value={{ target, headerTarget }}>
      <div className="flex h-full flex-col">
        <div ref={setHeaderTarget} className="shrink-0" />
        <div
          className="relative min-h-0 flex-1"
          style={{ ["--ad-rail-width" as string]: `${String(RAIL_WIDTH + RAIL_GAP)}px` }}
        >
          <main
            className="absolute inset-0 flex flex-col overflow-hidden"
            style={{ paddingRight: hidden ? undefined : "var(--ad-rail-width)" }}
          >
            {children}
          </main>
          {!hidden && (
            <aside
              className="absolute top-0 right-0 bottom-0 z-20 py-3"
              style={{ paddingRight: RAIL_GAP }}
            >
              <div
                className="flex h-full flex-col overflow-hidden rounded-lg backdrop-blur-lg"
                style={{
                  width: RAIL_WIDTH,
                  border: `${String(RAIL_BORDER)}px solid ${accent}40`,
                  background: `linear-gradient(180deg, ${accent}1f, ${accent}0a), rgba(0, 0, 0, 0.3)`,
                }}
              >
                <div
                  ref={setTarget}
                  className="custom-scrollbar flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-2.5"
                />
                <div className="flex shrink-0 flex-col gap-2 p-3 pt-0">
                  <RailWidgetSlot {...RAIL_SLOT} />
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
  return headerTarget === null ? null : createPortal(children, headerTarget);
}

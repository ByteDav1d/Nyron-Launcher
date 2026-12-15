import { useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { PanelModeContext } from "@/components/ui/panel-context";
import { cn } from "@/lib/cn";

import { QuickJoinPanel } from "./QuickJoinPanel";
import { RailContext, useRailSlot } from "./rail-context";

/**
 * Page area with the framed rail on the right (design kit 3). The page gets
 * `padding-right: var(--nyr-rail-space)` and stays fully usable; the rail floats above the
 * backdrop. Pages put their own contextual content into the rail via `<RailPanel>`;
 * quick join is pinned to the bottom. `hidden` drops the rail (settings).
 */
export function RailLayout({
  children,
  hidden = false,
}: {
  children: ReactNode;
  hidden?: boolean;
}) {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const [headerTarget, setHeaderTarget] = useState<HTMLElement | null>(null);

  return (
    <RailContext value={{ target, headerTarget }}>
      <div className="flex h-full flex-col">
        <div ref={setHeaderTarget} className="shrink-0" />
        <div className="relative min-h-0 flex-1">
          <main
            className={cn(
              "absolute inset-0 flex flex-col overflow-hidden",
              !hidden && "pr-(--nyr-rail-space)",
            )}
          >
            {children}
          </main>
          {!hidden && (
            <aside className="absolute inset-y-0 right-0 z-(--nyr-z-rail) py-3 pr-(--nyr-rail-gap)">
              <div className="glass-panel flex h-full w-(--nyr-aside-width) flex-col overflow-hidden rounded-md border-2 border-primary/25 bg-black/30 bg-(image:--nyr-rail-bg)">
                <div
                  ref={setTarget}
                  className="scrollbar-hover flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-2.5"
                />
                <div className="shrink-0 p-3 pt-0">
                  <div className="border-t border-hairline pt-2.5">
                    <PanelModeContext value="section">
                      <QuickJoinPanel />
                    </PanelModeContext>
                  </div>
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
      <div className="animate-fade-in flex flex-col gap-4">{children}</div>
    </PanelModeContext>,
    target,
  );
}

/** Renders `children` in a full-width strip above page and rail (e.g. page tabs). */
export function RailHeader({ children }: { children: ReactNode }) {
  const { headerTarget } = useRailSlot();
  return headerTarget === null ? null : createPortal(children, headerTarget);
}

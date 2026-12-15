import type { ComponentType } from "react";

import { PanelModeContext } from "@/components/ui/panel-context";

import { QuickJoinPanel } from "./QuickJoinPanel";

/**
 * Right column: one framed box (reference layout) with the page's contextual sections on top
 * and quick join pinned to the bottom.
 */
export function RightPanel({ top: Top }: { top: ComponentType | undefined }) {
  return (
    <aside className="flex w-(--nyr-aside-width) shrink-0 p-2.5 pl-0">
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-sm border border-primary/40 bg-linear-to-b from-bg-2/95 to-bg-1/95 shadow-[inset_0_1px_0_var(--nyr-highlight),var(--nyr-shadow-panel)]">
        <PanelModeContext value="section">
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-3">
            {Top !== undefined && <Top />}
          </div>
          <div className="shrink-0 border-t border-border p-3 pt-2.5">
            <QuickJoinPanel />
          </div>
        </PanelModeContext>
      </div>
    </aside>
  );
}

import type { ComponentType } from "react";

import { QuickJoinPanel } from "./QuickJoinPanel";

/** Right column: contextual panel of the current page on top, quick join below. */
export function RightPanel({ top: Top }: { top: ComponentType | undefined }) {
  return (
    <aside className="flex w-(--nyr-aside-width) shrink-0 flex-col gap-3 overflow-y-auto border-l border-border bg-bg-1/80 p-3">
      {Top !== undefined && <Top />}
      <QuickJoinPanel />
    </aside>
  );
}

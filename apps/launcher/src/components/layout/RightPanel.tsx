import type { ComponentType } from "react";

import { QuickJoinPanel } from "./QuickJoinPanel";

/** Right column: contextual panel of the current page on top, quick join below. */
export function RightPanel({ top: Top }: { top: ComponentType | undefined }) {
  return (
    <aside className="flex w-(--nyr-aside-width) shrink-0 flex-col gap-3 overflow-y-auto border-l border-border bg-linear-to-b from-bg-1 to-bg-0 p-3">
      {Top !== undefined && <Top />}
      <QuickJoinPanel />
    </aside>
  );
}

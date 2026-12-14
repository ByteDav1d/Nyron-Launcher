import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

/** Scrollable page body with the standard padding. */
export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "animate-fade-in flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-5",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Row above the page content: search on the left, actions on the right. */
export function PageToolbar({ children }: { children: ReactNode }) {
  return <div className="flex shrink-0 flex-wrap items-center gap-2">{children}</div>;
}

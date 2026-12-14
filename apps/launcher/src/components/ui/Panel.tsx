import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

export interface PanelProps {
  title?: string;
  /** Icon before the title (16 px). */
  icon?: ReactNode;
  /** Controls at the right of the title row. */
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
  bodyClassName?: string;
  /** Render without own frame (inside an already framed container). */
  bare?: boolean;
}

/** Framed surface with an optional uppercase title row. */
export function Panel({
  title,
  icon,
  actions,
  children,
  className,
  bodyClassName,
  bare = false,
}: PanelProps) {
  return (
    <section
      className={cn(
        "flex min-h-0 flex-col",
        !bare && "rounded-sm border border-border bg-bg-2",
        className,
      )}
    >
      {(title !== undefined || actions !== undefined) && (
        <header className="flex h-10 shrink-0 items-center gap-2 px-3">
          {icon !== undefined && <span className="text-primary">{icon}</span>}
          {title !== undefined && (
            <h2 className="text-label flex-1 truncate text-text-2">{title}</h2>
          )}
          {actions}
        </header>
      )}
      <div className={cn("min-h-0 flex-1 px-3 pb-3", bodyClassName)}>{children}</div>
    </section>
  );
}

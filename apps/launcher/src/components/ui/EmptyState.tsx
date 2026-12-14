import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

export interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  /** Compact variant for side panels. */
  compact?: boolean;
  className?: string;
}

/** Honest "nothing here (yet)" state with an optional next action. */
export function EmptyState({
  icon,
  title,
  description,
  action,
  compact = false,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center",
        compact ? "gap-2 px-3 py-5" : "gap-3 px-6 py-14",
        className,
      )}
    >
      {icon !== undefined && (
        <div
          aria-hidden="true"
          className={cn(
            "flex items-center justify-center rounded-sm border border-border bg-bg-2 text-primary",
            compact ? "size-10" : "size-14",
          )}
        >
          {icon}
        </div>
      )}
      <p className={cn("font-display text-text-1", compact ? "text-[14px]" : "text-[17px]")}>
        {title}
      </p>
      {description !== undefined && (
        <p className={cn("max-w-md text-text-2", compact ? "text-small" : "text-body")}>
          {description}
        </p>
      )}
      {action !== undefined && <div className="mt-1">{action}</div>}
    </div>
  );
}

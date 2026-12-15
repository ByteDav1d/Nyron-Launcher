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

/**
 * Honest "nothing here (yet)" state with an optional next action (DESIGN-SPEC 10): large
 * white icon, pixel title, muted description, all centred.
 */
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
        "animate-fade-in flex flex-col items-center justify-center text-center",
        compact ? "gap-1.5 px-3 py-5" : "gap-2 px-6 py-14",
        className,
      )}
    >
      {icon !== undefined && (
        <div
          aria-hidden="true"
          className={cn(
            "flex items-center justify-center text-white drop-shadow-[0_2px_0_rgb(0_0_0/0.4)] [&>svg]:size-full",
            compact ? "mb-1 size-8" : "mb-3 size-14",
          )}
        >
          {icon}
        </div>
      )}
      <p
        className={cn(
          "font-display tracking-wide text-white text-shadow-hard-sm",
          compact ? "text-[15px]" : "text-2xl",
        )}
      >
        {title}
      </p>
      {description !== undefined && (
        <p className={cn("max-w-md text-white/70", compact ? "text-small" : "text-body")}>
          {description}
        </p>
      )}
      {action !== undefined && <div className={compact ? "mt-2" : "mt-4"}>{action}</div>}
    </div>
  );
}

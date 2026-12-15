import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

import { usePanelMode } from "./panel-context";

export interface PanelProps {
  title?: string;
  /** Icon before the title (16 px). */
  icon?: ReactNode;
  /** Controls at the right of the title row. */
  actions?: ReactNode;
  /** Row below the body, e.g. a "show all" link. */
  footer?: ReactNode;
  children?: ReactNode;
  className?: string;
  bodyClassName?: string;
  /** Render without own frame (inside an already framed container). */
  bare?: boolean;
}

/**
 * Framed surface: gradient body, top highlight, brand accent in the corner and a separated
 * title band with an icon tile.
 */
export function Panel({
  title,
  icon,
  actions,
  footer,
  children,
  className,
  bodyClassName,
  bare = false,
}: PanelProps) {
  const mode = usePanelMode();
  const hasHeader = title !== undefined || actions !== undefined;
  if (mode === "section") {
    return (
      <section className={cn("relative flex min-h-0 flex-col gap-2", className)}>
        {hasHeader && (
          <header className="flex h-7 shrink-0 items-center gap-2">
            {icon !== undefined && (
              <span aria-hidden="true" className="flex shrink-0 text-primary">
                {icon}
              </span>
            )}
            {title !== undefined && (
              <h2 className="text-label flex-1 truncate text-text-2">{title}</h2>
            )}
            {actions}
          </header>
        )}
        <div className={cn("min-h-0 flex-1", bodyClassName)}>{children}</div>
        {footer !== undefined && <footer className="flex shrink-0 items-center">{footer}</footer>}
      </section>
    );
  }
  return (
    <section
      className={cn(
        "relative flex min-h-0 flex-col",
        !bare &&
          "overflow-hidden rounded-sm border border-border bg-linear-to-b from-bg-2 to-bg-1 shadow-[inset_0_1px_0_var(--nyr-highlight),var(--nyr-shadow-panel)]",
        className,
      )}
    >
      {!bare && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 h-px w-14 bg-primary"
        />
      )}
      {hasHeader && (
        <header
          className={cn(
            "flex h-10 shrink-0 items-center gap-2 px-3",
            !bare && "border-b border-border/70 bg-bg-3/30",
          )}
        >
          {icon !== undefined && (
            <span
              aria-hidden="true"
              className="grid size-6 shrink-0 place-items-center rounded-sm bg-primary-soft text-primary"
            >
              {icon}
            </span>
          )}
          {title !== undefined && (
            <h2 className="text-label flex-1 truncate text-text-1">{title}</h2>
          )}
          {actions}
        </header>
      )}
      <div className={cn("min-h-0 flex-1 p-3", bodyClassName)}>{children}</div>
      {footer !== undefined && (
        <footer className="flex shrink-0 items-center border-t border-border/70 px-3 py-2">
          {footer}
        </footer>
      )}
    </section>
  );
}

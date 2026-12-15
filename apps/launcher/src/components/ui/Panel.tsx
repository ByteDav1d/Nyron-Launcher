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
 * Framed surface (a flat `nyr-card`) with a separated title band and an icon tile. Inside the
 * rail (`PanelModeContext` "section") it renders as a plain section with a label header.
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
      data-variant={bare ? undefined : "flat"}
      className={cn("relative flex min-h-0 flex-col", !bare && "nyr-card", className)}
    >
      {hasHeader && (
        <header
          className={cn(
            "flex h-10 shrink-0 items-center gap-2 px-3",
            !bare && "border-b border-primary/25 bg-primary/10",
          )}
        >
          {icon !== undefined && (
            <span
              aria-hidden="true"
              className="grid size-6 shrink-0 place-items-center rounded-sm bg-primary/25 text-white"
            >
              {icon}
            </span>
          )}
          {title !== undefined && (
            <h2 className="text-label flex-1 truncate text-white text-shadow-hard-sm">{title}</h2>
          )}
          {actions}
        </header>
      )}
      <div className={cn("min-h-0 flex-1 p-3", bodyClassName)}>{children}</div>
      {footer !== undefined && (
        <footer className="flex shrink-0 items-center border-t border-hairline px-3 py-2">
          {footer}
        </footer>
      )}
    </section>
  );
}

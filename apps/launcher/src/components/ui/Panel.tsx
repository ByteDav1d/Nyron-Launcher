import type { ReactNode } from "react";

import { useThemeStore } from "@/features/theme/theme-store";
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
 * Section surface in the reference look: dark glass card with a hairline frame and a small-caps
 * title. Inside the rail (`PanelModeContext` "section") it renders as a plain section with the
 * rail header (accent icon + muted small-caps title), like the reference side column.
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
  const accent = useThemeStore((state) => state.accentColor.value);
  const hasHeader = title !== undefined || actions !== undefined;
  if (mode === "section") {
    return (
      <section className={cn("relative flex min-h-0 flex-col gap-2", className)}>
        {hasHeader && (
          <header className="flex h-7 shrink-0 items-center gap-2">
            {icon !== undefined && (
              <span
                aria-hidden="true"
                className="flex h-4 w-4 shrink-0 items-center justify-center [&>svg]:h-4 [&>svg]:w-4"
                style={{ color: accent }}
              >
                {icon}
              </span>
            )}
            {title !== undefined && (
              <h2 className="flex-1 truncate font-smallcaps text-base text-white/70">{title}</h2>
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
        !bare && "rounded-lg border border-white/10 bg-black/20 backdrop-blur-sm",
        className,
      )}
    >
      {hasHeader && (
        <header
          className={cn(
            "flex min-h-12 shrink-0 items-center gap-2.5 px-4 py-2",
            !bare && "border-b border-white/10",
          )}
        >
          {icon !== undefined && (
            <span
              aria-hidden="true"
              className="flex h-5 w-5 shrink-0 items-center justify-center [&>svg]:h-5 [&>svg]:w-5"
              style={{ color: accent }}
            >
              {icon}
            </span>
          )}
          {title !== undefined && (
            <h2 className="flex-1 truncate font-smallcaps text-lg text-white text-shadow-sm">
              {title}
            </h2>
          )}
          {actions}
        </header>
      )}
      <div className={cn("min-h-0 flex-1 p-4", bodyClassName)}>{children}</div>
      {footer !== undefined && (
        <footer className="flex shrink-0 items-center border-t border-white/10 px-4 py-2">
          {footer}
        </footer>
      )}
    </section>
  );
}

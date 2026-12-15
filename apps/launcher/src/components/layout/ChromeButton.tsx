import type { ComponentPropsWithRef, ReactNode } from "react";

import { cn } from "@/lib/cn";

export interface ChromeButtonProps extends ComponentPropsWithRef<"button"> {
  icon?: ReactNode;
  /** Visible text; omit for a square icon box (then pass `aria-label`). */
  children?: ReactNode;
  /** Small counter badge at the top right corner. */
  badge?: number;
}

/**
 * Boxed button of the title bar (reference: framed boxes for instances, account, friends).
 * Works as a Radix trigger (`asChild`), so it forwards ref and props.
 */
export function ChromeButton({ icon, children, badge, className, ...props }: ChromeButtonProps) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "relative flex h-10 shrink-0 items-center gap-2.5 rounded-sm border border-primary/40 bg-chrome text-text-1 shadow-[inset_0_1px_0_var(--nyr-highlight)] transition-colors duration-(--nyr-dur-hover) ease-nyr outline-none hover:border-primary hover:bg-sidebar-active/60 focus-visible:border-primary data-[state=open]:border-primary disabled:pointer-events-none disabled:opacity-50",
        children === undefined ? "w-10 justify-center" : "px-4",
        className,
      )}
    >
      {icon}
      {children !== undefined && (
        <span className="text-[11px] font-display tracking-wider whitespace-nowrap uppercase">
          {children}
        </span>
      )}
      {badge !== undefined && badge > 0 && (
        <span className="absolute -top-1.5 -right-1.5 grid h-4 min-w-4 place-items-center rounded-sm bg-danger px-1 font-display text-[10px] text-white">
          {badge}
        </span>
      )}
    </button>
  );
}

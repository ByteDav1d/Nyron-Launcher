import type { ComponentPropsWithRef, ReactNode } from "react";

import { cn } from "@/lib/cn";

export interface ChromeButtonProps extends ComponentPropsWithRef<"button"> {
  icon?: ReactNode;
  /** Visible text; omit for a square icon box (then pass `aria-label`). */
  children?: ReactNode;
  /** Small counter badge at the top right corner (hidden at 0). */
  badge?: number;
  /** `ghost`: no box, only the icon (camera, bell in the reference header). */
  variant?: "flat" | "ghost";
}

/**
 * Flat header button (design kit 5, reference variant `flat`): 40 px, accent 20 % fill,
 * accent 50 % frame with a darker 2 px bottom edge that lights up on hover.
 * Works as a Radix trigger (`asChild`), so it forwards ref and props.
 */
export function ChromeButton({
  icon,
  children,
  badge,
  variant = "flat",
  className,
  ...props
}: ChromeButtonProps) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "relative flex h-10 shrink-0 items-center gap-2.5 rounded-md text-white transition-[border-color,background-color,color,transform,filter] duration-(--nyr-dur-press) ease-nyr outline-none text-shadow-hard-sm active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-50",
        variant === "flat"
          ? "border border-b-2 border-primary/50 border-b-primary-dark bg-primary/20 hover:border-b-primary-light hover:brightness-110 data-[state=open]:border-b-primary-light data-[state=open]:bg-primary/30"
          : "text-white/85 hover:text-white data-[state=open]:text-white",
        children === undefined ? "w-10 justify-center" : "px-4",
        className,
      )}
    >
      {icon}
      {children !== undefined && (
        <span className="font-display text-[12px] tracking-wider whitespace-nowrap uppercase">
          {children}
        </span>
      )}
      {badge !== undefined && badge > 0 && (
        <span className="absolute -top-1.5 -right-1.5 grid h-4 min-w-4 place-items-center rounded-sm bg-danger px-1 font-display text-[10px] text-white [text-shadow:none]">
          {badge}
        </span>
      )}
    </button>
  );
}

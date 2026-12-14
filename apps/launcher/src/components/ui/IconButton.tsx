import type { ComponentPropsWithRef, ReactNode } from "react";

import { cn } from "@/lib/cn";

export interface IconButtonProps extends Omit<ComponentPropsWithRef<"button">, "aria-label"> {
  /** Accessible name – icon buttons have no visible text. */
  label: string;
  icon: ReactNode;
  /** Unread/attention count. Only pass real data; 0 or undefined hides the badge. */
  badge?: number;
  active?: boolean;
}

/** Square 36 px icon button with optional count badge. */
export function IconButton({
  label,
  icon,
  badge,
  active = false,
  className,
  type = "button",
  ...rest
}: IconButtonProps) {
  const showBadge = badge !== undefined && badge > 0;
  return (
    <button
      type={type}
      aria-label={label}
      className={cn(
        "relative inline-flex size-9 shrink-0 items-center justify-center rounded-sm border text-text-2 transition-[background-color,border-color,color] duration-(--nyr-dur-hover) ease-nyr disabled:cursor-not-allowed disabled:opacity-45",
        active
          ? "border-primary bg-primary-soft text-text-1"
          : "border-transparent enabled:hover:border-border-strong enabled:hover:bg-bg-3 enabled:hover:text-text-1",
        className,
      )}
      {...rest}
    >
      {icon}
      {showBadge && (
        <span className="absolute -top-1.5 -right-1.5 min-w-4.5 rounded-sm bg-danger px-1 text-center font-display text-[10px] leading-4.5 text-bg-0">
          {badge > 99 ? "99+" : badge}
        </span>
      )}
    </button>
  );
}

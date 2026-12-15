import type { ComponentPropsWithRef, ReactNode } from "react";

import { cn } from "@/lib/cn";

import { type ControlSize, type Tone, type Variant, toneAttr } from "./tone";

export interface IconButtonProps extends Omit<ComponentPropsWithRef<"button">, "aria-label"> {
  /** Accessible name – icon buttons have no visible text. */
  label: string;
  icon: ReactNode;
  /** Unread/attention count. Only pass real data; 0 or undefined hides the badge. */
  badge?: number;
  /** Pressed/selected look (e.g. active filter, open panel). */
  active?: boolean;
  variant?: Variant;
  tone?: Tone;
  size?: ControlSize;
}

/**
 * Square button with the Button skin (DESIGN-SPEC 10). Default `ghost` so toolbars and panel
 * headers stay calm; pass `variant` for framed or raised icon buttons.
 */
export function IconButton({
  label,
  icon,
  badge,
  active = false,
  variant = "ghost",
  tone = "accent",
  size = "xs",
  className,
  type = "button",
  ...rest
}: IconButtonProps) {
  const showBadge = badge !== undefined && badge > 0;
  return (
    <button
      type={type}
      aria-label={label}
      aria-pressed={active || undefined}
      data-variant={variant}
      data-tone={toneAttr(tone)}
      data-size={size}
      data-square="true"
      data-active={active || undefined}
      className={cn("nyr-btn overflow-visible", className)}
      {...rest}
    >
      <span className="nyr-btn-content">{icon}</span>
      {showBadge && (
        <span className="absolute -top-1.5 -right-1.5 min-w-4.5 rounded-sm bg-danger px-1 text-center font-display text-[10px] leading-4.5 text-white [text-shadow:none]">
          {badge > 99 ? "99+" : badge}
        </span>
      )}
    </button>
  );
}

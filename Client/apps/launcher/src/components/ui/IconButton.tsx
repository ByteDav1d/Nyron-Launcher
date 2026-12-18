import type { ComponentPropsWithRef, ReactNode } from "react";

import { cn } from "@/lib/cn";

import { GLYPH, ICON_CONTROL } from "./control-sizes";
import type { ControlSize, Tone, Variant } from "./tone";

export interface IconButtonProps extends Omit<ComponentPropsWithRef<"button">, "aria-label"> {
  /** Accessible name – icon buttons have no visible text. */
  label: string;
  icon: ReactNode;
  /** Unread/attention count. Only pass real data; 0 or undefined hides the badge. */
  badge?: number;
  /** Selected look (e.g. active filter, open panel). */
  active?: boolean;
  variant?: Variant;
  tone?: Tone;
  size?: ControlSize;
  /** Height class used instead of the size's height (e.g. "h-20" next to the launch button). */
  heightClassName?: string;
}

/** Square button with an icon; look and hover states come from `styles/controls.css`. */
export function IconButton({
  label,
  icon,
  badge,
  active = false,
  variant = "ghost",
  tone = "accent",
  size = "xs",
  heightClassName,
  className,
  disabled,
  type = "button",
  ...rest
}: IconButtonProps) {
  const sizing = ICON_CONTROL[size];
  return (
    <button
      type={type}
      aria-label={label}
      aria-pressed={active || undefined}
      disabled={disabled}
      data-tone={tone}
      data-variant={variant}
      data-lit={active && disabled !== true ? "" : undefined}
      className={cn(
        "control control-icon",
        heightClassName ?? sizing.height,
        sizing.rest,
        className,
      )}
      {...rest}
    >
      {variant === "3d" && <span className="control-crest" />}
      <span
        aria-hidden="true"
        className={cn(
          "control-grow relative z-10 flex items-center justify-center [&>svg]:h-full [&>svg]:w-full",
          GLYPH[size],
        )}
      >
        {icon}
      </span>
      {badge !== undefined && badge > 0 && <CountBadge count={badge} />}
    </button>
  );
}

/** Red counter in the top right corner; shows "99+" above 99. */
export function CountBadge({ count }: { count: number }) {
  return (
    <span className="pointer-events-none absolute -top-1.5 -right-1.5 z-20 flex h-4 min-w-4 items-center justify-center bg-red-500 px-1 font-minecraft text-[10px] leading-none text-white">
      {count > 99 ? "99+" : count}
    </span>
  );
}

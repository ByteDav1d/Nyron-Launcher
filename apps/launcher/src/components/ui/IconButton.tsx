/*
 * Adapted from the NoRisk Client launcher (src/components/ui/buttons/IconButton.tsx, GPL-3.0,
 * https://github.com/NoRiskClient/noriskclient-launcher).
 */
import { type ComponentPropsWithRef, type ReactNode, useState } from "react";

import { useThemeStore } from "@/features/theme/theme-store";
import { cn } from "@/lib/cn";

import {
  colorsFor,
  controlBorderClasses,
  controlShadow,
  controlSurface,
  ICON_BUTTON_SIZE,
  ICON_SIZE,
} from "./design-system";
import type { ControlSize, Tone, Variant } from "./tone";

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
  /** Replaces the height of `size` (e.g. "h-20" next to the launch button). */
  heightClassName?: string;
}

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
  style,
  onMouseEnter,
  onMouseLeave,
  ...rest
}: IconButtonProps) {
  const accent = useThemeStore((state) => state.accentColor);
  const [hovered, setHovered] = useState(false);
  const hover = (hovered || active) && disabled !== true;
  const colors = colorsFor(tone, accent);
  const surface = controlSurface({ variant, colors, hovered: hover });
  const showBadge = badge !== undefined && badge > 0;

  return (
    <button
      type={type}
      aria-label={label}
      aria-pressed={active || undefined}
      disabled={disabled}
      className={cn(
        "relative flex items-center justify-center overflow-visible font-smallcaps tracking-wider text-white backdrop-blur-md text-shadow-sm transition-all duration-200",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30 disabled:cursor-not-allowed disabled:opacity-50",
        heightClassName === undefined
          ? ICON_BUTTON_SIZE[size]
          : ICON_BUTTON_SIZE[size].replace(/h-\[\d+px\]/, heightClassName),
        controlBorderClasses(variant),
        className,
      )}
      style={{
        ...surface,
        boxShadow: controlShadow(variant, colors, false),
        color: variant === "ghost" ? undefined : colors.text,
        filter: hover ? "brightness(1.1)" : "brightness(1)",
        ...style,
      }}
      onMouseEnter={(event) => {
        setHovered(true);
        onMouseEnter?.(event);
      }}
      onMouseLeave={(event) => {
        setHovered(false);
        onMouseLeave?.(event);
      }}
      {...rest}
    >
      {variant === "3d" && (
        <span
          className="absolute inset-x-0 top-0 h-[2px] transition-colors duration-200"
          style={{ backgroundColor: hover ? colors.light : `${colors.light}80` }}
        />
      )}
      <span
        aria-hidden="true"
        className={cn(
          "relative z-10 flex items-center justify-center transition-transform duration-200 [&>svg]:h-full [&>svg]:w-full",
          ICON_SIZE[size],
        )}
        style={{ transform: hover ? "scale(1.05)" : "scale(1)" }}
      >
        {icon}
      </span>
      {showBadge && <NotificationBadge count={badge} />}
    </button>
  );
}

/** Small red counter at the top right corner (reference NotificationBadge). */
export function NotificationBadge({ count }: { count: number }) {
  return (
    <span className="pointer-events-none absolute -top-1.5 -right-1.5 z-20 flex h-4 min-w-4 items-center justify-center bg-red-500 px-1 font-minecraft text-[10px] leading-none text-white">
      {count > 99 ? "99+" : count}
    </span>
  );
}

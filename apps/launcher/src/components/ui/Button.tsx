/*
 * Adapted from the NoRisk Client launcher (src/components/ui/buttons/Button.tsx, GPL-3.0,
 * https://github.com/NoRiskClient/noriskclient-launcher). GSAP hover shadow replaced by a CSS
 * transition with the same values.
 */
import { type ComponentPropsWithRef, type ReactNode, useState } from "react";

import { useThemeStore } from "@/features/theme/theme-store";
import { cn } from "@/lib/cn";

import {
  BUTTON_SIZE,
  colorsFor,
  controlBorderClasses,
  controlShadow,
  controlSurface,
} from "./design-system";
import { Icon } from "./Icon";
import type { ControlSize, Tone, Variant } from "./tone";

export interface ButtonProps extends ComponentPropsWithRef<"button"> {
  /** Shape: `default` thin frame, `flat`, `3d` raised with hard shadow, `ghost` frameless. */
  variant?: Variant;
  /** Colour family; `accent` follows the user's accent colour. */
  tone?: Tone;
  size?: ControlSize;
  icon?: ReactNode;
  iconPosition?: "left" | "right";
  loading?: boolean;
  /** Classes for the label span (e.g. two-line content). */
  contentClassName?: string;
  /** Replaces the height of `size` (e.g. "h-20" for the launch button). */
  heightClassName?: string;
}

export function Button({
  variant = "default",
  tone = "accent",
  size = "sm",
  icon,
  iconPosition = "left",
  loading = false,
  disabled,
  className,
  contentClassName,
  heightClassName,
  children,
  type = "button",
  style,
  onMouseEnter,
  onMouseLeave,
  onMouseDown,
  onMouseUp,
  ...rest
}: ButtonProps) {
  const accent = useThemeStore((state) => state.accentColor);
  const animate = useThemeStore((state) => state.isBackgroundAnimationEnabled);
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const isDisabled = disabled === true || loading;
  const hover = hovered && !isDisabled;
  const colors = colorsFor(tone, accent);
  const surface = controlSurface({ variant, colors, hovered: hover });
  const lead = loading ? <Icon icon="svg-spinners:ring-resize" className="h-4 w-4" /> : icon;
  const scale = { transform: hover ? "scale(1.05)" : "scale(1)" };

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={cn(
        "relative flex items-center justify-center gap-2 overflow-hidden font-smallcaps whitespace-nowrap backdrop-blur-md transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30",
        heightClassName === undefined
          ? BUTTON_SIZE[size]
          : BUTTON_SIZE[size].replace(/h-\[\d+px\]/, heightClassName),
        controlBorderClasses(variant),
        isDisabled && "cursor-not-allowed opacity-50",
        className,
      )}
      style={{
        ...surface,
        boxShadow: controlShadow(variant, colors, hover && animate),
        color: variant === "ghost" ? "#ffffff" : colors.text,
        transform: pressed ? "translateY(1px)" : "translateY(0)",
        filter: hover ? "brightness(1.1)" : undefined,
        ...style,
      }}
      onMouseEnter={(event) => {
        setHovered(true);
        onMouseEnter?.(event);
      }}
      onMouseLeave={(event) => {
        setHovered(false);
        setPressed(false);
        onMouseLeave?.(event);
      }}
      onMouseDown={(event) => {
        if (!isDisabled) setPressed(true);
        onMouseDown?.(event);
      }}
      onMouseUp={(event) => {
        setPressed(false);
        onMouseUp?.(event);
      }}
      {...rest}
    >
      {lead !== undefined && iconPosition === "left" && (
        <span className="flex items-center transition-transform duration-200" style={scale}>
          {lead}
        </span>
      )}
      {children !== undefined && (
        <span
          className={cn("min-w-0 transition-transform duration-200", contentClassName)}
          style={scale}
        >
          {children}
        </span>
      )}
      {lead !== undefined && iconPosition === "right" && (
        <span className="flex items-center transition-transform duration-200" style={scale}>
          {lead}
        </span>
      )}
    </button>
  );
}

import type { ComponentPropsWithRef, ReactNode } from "react";

import { cn } from "@/lib/cn";

import { TEXT_CONTROL } from "./control-sizes";
import { Icon } from "./Icon";
import type { ControlSize, Tone, Variant } from "./tone";

export interface ButtonProps extends ComponentPropsWithRef<"button"> {
  /** Shape: `default` thin frame, `flat` calm fill, `3d` raised, `ghost` frameless. */
  variant?: Variant;
  /** Colour family; `accent` follows the user's accent colour. */
  tone?: Tone;
  size?: ControlSize;
  icon?: ReactNode;
  iconPosition?: "left" | "right";
  /** Shows a spinner in place of the icon and blocks the button. */
  loading?: boolean;
  /** Classes for the label (e.g. two-line content). */
  contentClassName?: string;
  /** Height class used instead of the size's height (e.g. "h-20" for the launch button). */
  heightClassName?: string;
}

/** Text button of the launcher; look and hover states come from `styles/controls.css`. */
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
  ...rest
}: ButtonProps) {
  const sizing = TEXT_CONTROL[size];
  const glyph = loading ? <Icon icon="svg-spinners:ring-resize" className="h-4 w-4" /> : icon;
  const glyphPart =
    glyph === undefined ? null : <span className="control-grow flex items-center">{glyph}</span>;

  return (
    <button
      type={type}
      disabled={disabled === true || loading}
      aria-busy={loading || undefined}
      data-tone={tone}
      data-variant={variant}
      className={cn(
        "control control-button",
        heightClassName ?? sizing.height,
        sizing.rest,
        className,
      )}
      {...rest}
    >
      {iconPosition === "left" && glyphPart}
      {children !== undefined && (
        <span className={cn("control-grow min-w-0", contentClassName)}>{children}</span>
      )}
      {iconPosition === "right" && glyphPart}
    </button>
  );
}

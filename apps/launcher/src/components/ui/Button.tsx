import type { ComponentPropsWithRef, ReactNode } from "react";

import { cn } from "@/lib/cn";

import { Spinner } from "./Spinner";
import { type ControlSize, type Tone, type Variant, toneAttr } from "./tone";

export interface ButtonProps extends ComponentPropsWithRef<"button"> {
  /** Shape: `default` thin frame, `flat`, `3d` raised with hard shadow, `ghost` frameless. */
  variant?: Variant;
  /** Colour family; `accent` follows the user's accent colour. */
  tone?: Tone;
  size?: ControlSize;
  /** Icon shown next to the label. */
  icon?: ReactNode;
  iconPosition?: "left" | "right";
  loading?: boolean;
}

const SPINNER: Record<ControlSize, number> = { xs: 14, sm: 16, md: 18, lg: 20, xl: 22 };

/**
 * Button of the design kit (DESIGN-SPEC 10): accent glass with a darker bottom edge, the
 * content grows on hover, presses down 1 px. Disabled at 50 %. Labels are upper-case pixel
 * type from CSS, i18n texts stay normal.
 */
export function Button({
  variant = "default",
  tone = "accent",
  size = "sm",
  icon,
  iconPosition = "left",
  loading = false,
  disabled,
  className,
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  const lead = loading ? <Spinner size={SPINNER[size]} className="text-current" /> : icon;
  return (
    <button
      type={type}
      disabled={disabled === true || loading}
      aria-busy={loading || undefined}
      data-variant={variant}
      data-tone={toneAttr(tone)}
      data-size={size}
      className={cn("nyr-btn", className)}
      {...rest}
    >
      <span className="nyr-btn-content">
        {iconPosition === "left" && lead}
        {children !== undefined && (
          <span className="flex min-w-0 items-center gap-1.5">{children}</span>
        )}
        {iconPosition === "right" && lead}
      </span>
    </button>
  );
}

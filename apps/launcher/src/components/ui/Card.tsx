import type { ComponentPropsWithRef } from "react";

import { cn } from "@/lib/cn";

import { type Tone, type Variant, toneAttr } from "./tone";

export interface CardProps extends ComponentPropsWithRef<"div"> {
  /** `default`: frame + 2 px bottom edge · `flat`: quieter fill · `3d`: raised with hard shadow. */
  variant?: Exclude<Variant, "ghost">;
  tone?: Tone;
  /**
   * Clickable card: hover brightens and lights the bottom edge, press sinks 1 px. Pass
   * `onClick` and keyboard handling stays with the caller's element; prefer a real button or
   * link inside for actions.
   */
  interactive?: boolean;
}

/** Accent glass surface (DESIGN-SPEC 10): main 19 % fill, 50 % frame, accent bottom edge. */
export function Card({
  variant = "default",
  tone = "accent",
  interactive = false,
  className,
  ...rest
}: CardProps) {
  return (
    <div
      data-variant={variant}
      data-tone={toneAttr(tone)}
      data-interactive={interactive || undefined}
      className={cn("nyr-card", className)}
      {...rest}
    />
  );
}

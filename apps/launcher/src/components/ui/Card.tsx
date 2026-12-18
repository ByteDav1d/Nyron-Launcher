import type { ComponentPropsWithRef } from "react";

import { cn } from "@/lib/cn";

import type { Tone, Variant } from "./tone";

export interface CardProps extends ComponentPropsWithRef<"div"> {
  /** `default`: frame with a 2 px bottom edge · `flat`: same frame · `3d`: raised with shadow. */
  variant?: Exclude<Variant, "ghost">;
  tone?: Tone;
  /** Clickable card: hover brightens it and lights the bottom edge. */
  interactive?: boolean;
}

/** Framed, tinted surface; look comes from `styles/controls.css`. */
export function Card({
  variant = "default",
  tone = "accent",
  interactive = false,
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <div
      data-tone={tone}
      data-variant={variant}
      data-interactive={interactive ? "" : undefined}
      className={cn("surface-card rounded-lg", className)}
      {...rest}
    >
      {variant === "3d" && <span className="surface-card-crest" />}
      {children}
    </div>
  );
}

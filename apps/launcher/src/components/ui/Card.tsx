/*
 * Adapted from the NoRisk Client launcher (src/components/ui/Card.tsx, GPL-3.0,
 * https://github.com/NoRiskClient/noriskclient-launcher).
 */
import { type ComponentPropsWithRef, useState } from "react";

import { useThemeStore } from "@/features/theme/theme-store";
import { cn } from "@/lib/cn";

import { colorsFor } from "./design-system";
import type { Tone, Variant } from "./tone";

export interface CardProps extends ComponentPropsWithRef<"div"> {
  /** `default`: frame + 2 px bottom edge · `flat`: quieter fill · `3d`: raised with hard shadow. */
  variant?: Exclude<Variant, "ghost">;
  tone?: Tone;
  /** Clickable card: hover brightens and lights the bottom edge. */
  interactive?: boolean;
}

export function Card({
  variant = "default",
  tone = "accent",
  interactive = false,
  className,
  style,
  children,
  onMouseEnter,
  onMouseLeave,
  ...rest
}: CardProps) {
  const accent = useThemeStore((state) => state.accentColor);
  const [hovered, setHovered] = useState(false);
  const colors = colorsFor(tone, accent);
  const hover = interactive && hovered;
  const raised = variant === "3d";

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-lg backdrop-blur-md",
        raised ? "border-2 border-b-4" : "border border-b-2",
        interactive && "cursor-pointer",
        className,
      )}
      style={{
        backgroundColor: `${colors.main}30`,
        borderColor: `${colors.main}80`,
        borderBottomColor: hover ? colors.light : colors.main,
        boxShadow: raised
          ? `0 8px 0 rgba(0,0,0,0.3), 0 10px 15px rgba(0,0,0,0.35), inset 0 1px 0 ${colors.light}40, inset 0 0 0 1px ${colors.main}20`
          : "none",
        filter: hover ? "brightness(1.1)" : undefined,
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
      {raised && (
        <span
          className="absolute inset-x-0 top-0 h-[2px]"
          style={{ backgroundColor: "rgba(156, 163, 175, 0.8)" }}
        />
      )}
      {children}
    </div>
  );
}

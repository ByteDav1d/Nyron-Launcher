import { Icon } from "@/components/ui/Icon";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

import { type Tone, toneAttr } from "./tone";

/** `primary` is the accent; kept as name because call sites read "primary badge". */
export type BadgeTone = "neutral" | "primary" | "success" | "warning" | "danger";

export interface BadgeProps {
  tone?: BadgeTone;
  /** `soft`: tinted fill only · `outline`: tinted fill with frame (filters, tags). */
  variant?: "soft" | "outline";
  size?: "sm" | "md" | "lg";
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}

function toTone(tone: BadgeTone): Tone {
  return tone === "primary" ? "accent" : tone;
}

/** Small upper-case pixel marker (INSTALLIERT, UPDATE, loader names, groups …). */
export function Badge({
  tone = "neutral",
  variant = "soft",
  size = "sm",
  icon,
  children,
  className,
}: BadgeProps) {
  return (
    <span
      data-tone={toneAttr(toTone(tone))}
      data-variant={variant}
      data-size={size}
      className={cn("nyr-badge", className)}
    >
      {icon !== undefined && (
        <span aria-hidden="true" className="flex shrink-0">
          {icon}
        </span>
      )}
      {children}
    </span>
  );
}

export interface TagBadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  icon?: ReactNode;
  /** Active tags (selected filter) get the stronger fill. */
  active?: boolean;
  /** Shows a remove button with this accessible name. */
  removeLabel?: string;
  onRemove?: () => void;
  className?: string;
}

/** Removable tag (active filters, selected categories) – outline badge with an × button. */
export function TagBadge({
  children,
  tone = "primary",
  icon,
  active = false,
  removeLabel,
  onRemove,
  className,
}: TagBadgeProps) {
  return (
    <span
      data-tone={toneAttr(toTone(tone))}
      data-variant="outline"
      data-size="md"
      className={cn("nyr-badge", active && "bg-(--t)/35 text-white", className)}
    >
      {icon !== undefined && (
        <span aria-hidden="true" className="flex shrink-0">
          {icon}
        </span>
      )}
      {children}
      {onRemove !== undefined && (
        <button
          type="button"
          aria-label={removeLabel}
          onClick={onRemove}
          className="-mr-1 ml-0.5 grid size-4 place-items-center rounded-sm text-current opacity-70 transition-opacity duration-(--nyr-dur-hover) hover:opacity-100"
        >
          <Icon icon="solar:close-circle-bold" width={12} height={12} />
        </button>
      )}
    </span>
  );
}

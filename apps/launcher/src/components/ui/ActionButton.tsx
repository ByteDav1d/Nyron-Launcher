import type { MouseEvent } from "react";

import { cn } from "@/lib/cn";

import { Icon } from "./Icon";

export type ActionButtonVariant =
  "primary" | "secondary" | "icon-only" | "destructive" | "highlight";

export interface ActionButtonProps {
  label?: string;
  /** Iconify name. */
  icon: string;
  variant?: ActionButtonVariant;
  size?: "sm" | "md" | "lg";
  /** Native tooltip; also the accessible name when there is no label. */
  tooltip?: string;
  disabled?: boolean;
  className?: string;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
}

type Shape = "labelled" | "square";

/** Padding and text size, then the icon box, per size and shape. */
const METRICS: Record<NonNullable<ActionButtonProps["size"]>, Record<Shape, [string, string]>> = {
  sm: { labelled: ["px-2 py-0.5 text-sm", "h-3 w-3"], square: ["p-1.5 text-sm", "h-4 w-4"] },
  md: {
    labelled: ["px-3 py-1 text-base", "h-4 w-4"],
    square: ["p-[0.57rem] text-base", "h-5 w-5"],
  },
  lg: { labelled: ["px-4 py-1.5 text-lg", "h-5 w-5"], square: ["p-[0.57rem] text-lg", "h-6 w-6"] },
};

/** Calm dark chip used by secondary and icon-only actions and by toolbar buttons. */
const QUIET =
  "border-white/10 bg-black/30 text-white/70 hover:border-white/20 hover:bg-black/40 hover:text-white";

const LOOK: Record<ActionButtonVariant, string> = {
  primary:
    "text-white bg-(--accent-a20) border-(--accent-a60) enabled:hover:bg-(--accent-a30) enabled:hover:border-(--accent-a80)",
  secondary: QUIET,
  "icon-only": cn(QUIET, "justify-center"),
  destructive:
    "border-red-500/30 bg-red-600/20 text-white hover:border-red-500/50 hover:bg-red-600/30",
  highlight:
    "bg-transparent text-(--accent) enabled:hover:bg-(--accent-a20) enabled:hover:[text-shadow:0_0_8px_var(--accent-a40)]",
};

/** Label nudged up a little so small caps sit centred next to the icon. */
const LABEL_LIFT = { transform: "translateY(-0.075em)" } as const;

/** Small action in lists and cards; clicks do not reach the surrounding row. */
export function ActionButton({
  label,
  icon,
  variant = "secondary",
  size = "md",
  tooltip,
  disabled = false,
  className,
  onClick,
}: ActionButtonProps) {
  const hasLabel = label !== undefined && label !== "";
  const look: ActionButtonVariant = !hasLabel && variant !== "highlight" ? "icon-only" : variant;
  const [padding, glyph] = METRICS[size][look === "icon-only" ? "square" : "labelled"];

  return (
    <button
      type="button"
      title={tooltip}
      aria-label={look === "icon-only" ? tooltip : undefined}
      disabled={disabled}
      onClick={(event) => {
        event.stopPropagation();
        onClick?.(event);
      }}
      className={cn(
        "flex items-center gap-2 rounded-lg font-smallcaps transition-all duration-200",
        look !== "highlight" && "border hover:scale-105",
        padding,
        LOOK[look],
        disabled && "cursor-not-allowed opacity-50 hover:scale-100",
        className,
      )}
    >
      <span className={cn("flex items-center justify-center", glyph)}>
        <Icon icon={icon} className={glyph} />
      </span>
      {look !== "icon-only" && <span style={LABEL_LIFT}>{label}</span>}
    </button>
  );
}

export interface ToolbarButtonProps {
  label?: string;
  icon: string;
  tooltip?: string;
  disabled?: boolean;
  onClick?: () => void;
}

/** Quiet button for toolbars above lists; square when it has no label. */
export function ToolbarButton({ label, icon, tooltip, disabled, onClick }: ToolbarButtonProps) {
  const hasLabel = label !== undefined && label !== "";
  return (
    <button
      type="button"
      title={tooltip}
      aria-label={hasLabel ? undefined : tooltip}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex items-center rounded-lg border font-smallcaps text-base transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50",
        QUIET,
        hasLabel ? "gap-2 px-4 py-2" : "h-8 w-8 justify-center p-[1em]",
      )}
    >
      <span className="flex h-4 w-4 items-center justify-center">
        <Icon icon={icon} className="h-4 w-4" />
      </span>
      {hasLabel && <span style={LABEL_LIFT}>{label}</span>}
    </button>
  );
}

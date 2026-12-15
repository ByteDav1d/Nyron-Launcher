/*
 * Small toolbar/card action button.
 * Adapted from the NoRisk Client launcher (src/components/ui/ActionButton.tsx and
 * ActionButtons.tsx, GPL-3.0, https://github.com/NoRiskClient/noriskclient-launcher).
 */
import { type MouseEvent, useState } from "react";

import { useThemeStore } from "@/features/theme/theme-store";
import { cn } from "@/lib/cn";

import { Icon } from "./Icon";

export type ActionButtonVariant =
  "primary" | "secondary" | "icon-only" | "destructive" | "highlight";

export interface ActionButtonProps {
  label?: string;
  icon: string;
  variant?: ActionButtonVariant;
  size?: "sm" | "md" | "lg";
  tooltip?: string;
  disabled?: boolean;
  className?: string;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
}

const SIZE = {
  sm: { text: "px-2 py-0.5 text-sm", icon: "py-1.5 px-1.5 text-sm" },
  md: { text: "px-3 py-1 text-base", icon: "py-[0.57rem] px-[0.57rem] text-base" },
  lg: { text: "px-4 py-1.5 text-lg", icon: "py-[0.57rem] px-[0.57rem] text-lg" },
} as const;

const ICON = {
  sm: { text: "w-3 h-3", icon: "w-4 h-4" },
  md: { text: "w-4 h-4", icon: "w-5 h-5" },
  lg: { text: "w-5 h-5", icon: "w-6 h-6" },
} as const;

const NEUTRAL =
  "bg-black/30 hover:bg-black/40 text-white/70 hover:text-white border-white/10 hover:border-white/20";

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
  const accent = useThemeStore((state) => state.accentColor.value);
  const [hovered, setHovered] = useState(false);
  const effective =
    (label === undefined || label === "") && variant !== "highlight" ? "icon-only" : variant;
  const kind = effective === "icon-only" ? "icon" : "text";

  return (
    <button
      type="button"
      title={tooltip}
      aria-label={effective === "icon-only" ? tooltip : undefined}
      disabled={disabled}
      onClick={(event) => {
        event.stopPropagation();
        onClick?.(event);
      }}
      onMouseEnter={() => {
        setHovered(true);
      }}
      onMouseLeave={() => {
        setHovered(false);
      }}
      className={cn(
        "flex items-center gap-2 rounded-lg font-smallcaps transition-all duration-200",
        effective !== "highlight" && "border hover:scale-105",
        SIZE[size][kind],
        effective === "primary" && "text-white",
        (effective === "secondary" || effective === "icon-only") && NEUTRAL,
        effective === "icon-only" && "justify-center",
        effective === "destructive" &&
          "border-red-500/30 bg-red-600/20 text-white hover:border-red-500/50 hover:bg-red-600/30",
        disabled && "cursor-not-allowed opacity-50 hover:scale-100",
        className,
      )}
      style={
        effective === "primary"
          ? {
              backgroundColor: `${accent}${hovered && !disabled ? "30" : "20"}`,
              borderColor: `${accent}${hovered && !disabled ? "80" : "60"}`,
              color: "white",
            }
          : effective === "highlight"
            ? {
                backgroundColor: hovered && !disabled ? `${accent}20` : "transparent",
                color: accent,
                textShadow: hovered && !disabled ? `0 0 8px ${accent}40` : undefined,
              }
            : undefined
      }
    >
      <span className={cn("flex items-center justify-center", ICON[size][kind])}>
        <Icon icon={icon} className={ICON[size][kind]} />
      </span>
      {effective !== "icon-only" && (
        <span style={{ transform: "translateY(-0.075em)" }}>{label}</span>
      )}
    </button>
  );
}

/** Toolbar button of the page headers (CREATE, IMPORT, ADD SKIN …). */
export function ToolbarButton({
  label,
  icon,
  tooltip,
  disabled,
  onClick,
}: {
  label?: string;
  icon: string;
  tooltip?: string;
  disabled?: boolean;
  onClick?: () => void;
}) {
  const iconOnly = label === undefined || label === "";
  return (
    <button
      type="button"
      title={tooltip}
      aria-label={iconOnly ? tooltip : undefined}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex items-center rounded-lg border border-white/10 bg-black/30 font-smallcaps text-base text-white/70 transition-all duration-200 hover:border-white/20 hover:bg-black/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-50",
        iconOnly ? "h-8 w-8 justify-center p-[1em]" : "gap-2 px-4 py-2",
      )}
    >
      <span className="flex h-4 w-4 items-center justify-center">
        <Icon icon={icon} className="h-4 w-4" />
      </span>
      {!iconOnly && <span style={{ transform: "translateY(-0.075em)" }}>{label}</span>}
    </button>
  );
}

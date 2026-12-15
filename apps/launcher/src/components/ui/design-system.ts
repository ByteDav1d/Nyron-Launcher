/*
 * Colour and size rules shared by the controls.
 * Adapted from the NoRisk Client launcher (src/components/ui/design-system.ts, GPL-3.0,
 * https://github.com/NoRiskClient/noriskclient-launcher). Nyron keeps colour (`tone`) and
 * shape (`variant`) as separate props; `colorsFor` maps them onto the reference palette.
 */
import type { AccentColor } from "@/features/theme/theme-store";

import type { ControlSize, Tone, Variant } from "./tone";

export interface ColorTokens {
  main: string;
  light: string;
  dark: string;
  text: string;
}

const FIXED: Record<Exclude<Tone, "accent">, ColorTokens> = {
  warning: { main: "#f59e0b", light: "#fbbf24", dark: "#d97706", text: "#fef3c7" },
  danger: { main: "#ef4444", light: "#f87171", dark: "#dc2626", text: "#fee2e2" },
  success: { main: "#10b981", light: "#34d399", dark: "#059669", text: "#d1fae5" },
  neutral: { main: "#6b7280", light: "#9ca3af", dark: "#4b5563", text: "#f3f4f6" },
};

export function colorsFor(tone: Tone, accent: AccentColor): ColorTokens {
  if (tone !== "accent") return FIXED[tone];
  return { main: accent.value, light: accent.hoverValue, dark: accent.value, text: "#ffffff" };
}

export const BUTTON_SIZE: Record<ControlSize, string> = {
  xs: "h-[36px] px-5 py-2 text-xs",
  sm: "h-[42px] px-6 py-2 text-sm",
  md: "h-[50px] px-8 py-2.5 text-sm",
  lg: "h-[58px] px-10 py-3 text-base",
  xl: "h-[66px] px-12 py-4 text-lg",
};

export const ICON_BUTTON_SIZE: Record<ControlSize, string> = {
  xs: "h-[36px] w-[36px] p-2 text-xs",
  sm: "h-[42px] w-[42px] p-2.5 text-xs",
  md: "h-[50px] w-[50px] p-3 text-sm",
  lg: "h-[58px] w-[58px] p-3.5 text-base",
  xl: "h-[66px] w-[66px] p-4 text-base",
};

export const ICON_SIZE: Record<ControlSize, string> = {
  xs: "w-4 h-4",
  sm: "w-5 h-5",
  md: "w-6 h-6",
  lg: "w-7 h-7",
  xl: "w-8 h-8",
};

interface SurfaceInput {
  variant: Variant;
  colors: ColorTokens;
  hovered: boolean;
}

/** Fill, frame and bottom edge of a control (reference Button/IconButton). */
export function controlSurface({ variant, colors, hovered }: SurfaceInput) {
  if (variant === "ghost") {
    return {
      backgroundColor: hovered ? "rgba(255, 255, 255, 0.1)" : "transparent",
      borderColor: "transparent",
      borderBottomColor: "transparent",
    };
  }
  if (variant === "flat") {
    return {
      backgroundColor: `${colors.main}30`,
      borderColor: `${colors.main}80`,
      borderBottomColor: hovered ? colors.light : colors.dark,
    };
  }
  return {
    backgroundColor: `${colors.main}${hovered ? "50" : "30"}`,
    borderColor: hovered ? colors.light : `${colors.main}80`,
    borderBottomColor: hovered ? colors.light : colors.dark,
  };
}

export function controlBorderClasses(variant: Variant): string {
  if (variant === "ghost") return "";
  if (variant === "3d") return "border-2 border-b-4";
  return "border border-b-2";
}

/** Hard 3D shadow (`short` depth of the reference); `hovered` is the lifted state. */
export function controlShadow(variant: Variant, colors: ColorTokens, hovered: boolean): string {
  if (variant !== "3d") return "none";
  const base = hovered
    ? "0 6px 0 rgba(0,0,0,0.25), 0 8px 12px rgba(0,0,0,0.4)"
    : "0 4px 0 rgba(0,0,0,0.3), 0 6px 10px rgba(0,0,0,0.35)";
  return `${base}, inset 0 1px 0 ${colors.light}40, inset 0 0 0 1px ${colors.main}20`;
}

export const MENU_PANEL_CLASSES =
  "bg-black/90 backdrop-blur-sm border border-white/20 rounded-lg shadow-xl z-50 overflow-hidden";

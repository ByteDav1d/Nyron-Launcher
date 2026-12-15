/*
 * Accent/radius state for the launcher chrome.
 * Adapted from the NoRisk Client launcher (src/store/useThemeStore.ts, GPL-3.0,
 * https://github.com/NoRiskClient/noriskclient-launcher): colour variant maths and the DOM
 * variables. Values come from Nyron's settings (Rust), not from localStorage.
 */
import { create } from "zustand";

import type { Appearance } from "@/lib/ipc/bindings";

export interface AccentColor {
  value: string;
  hoverValue: string;
  shadowValue: string;
  light: string;
  dark: string;
}

export const DEFAULT_ACCENT_HEX = "#C45FF0";
export const DEFAULT_BORDER_RADIUS = 0;

function parseHex(hex: string): { r: number; g: number; b: number } | null {
  const match = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!match?.[1] || !match[2] || !match[3]) return null;
  return {
    r: Number.parseInt(match[1], 16),
    g: Number.parseInt(match[2], 16),
    b: Number.parseInt(match[3], 16),
  };
}

function toHex(r: number, g: number, b: number): string {
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function darken(hex: string, amount: number): string {
  const rgb = parseHex(hex);
  if (!rgb) return hex;
  return toHex(
    Math.max(0, Math.floor(rgb.r * (1 - amount))),
    Math.max(0, Math.floor(rgb.g * (1 - amount))),
    Math.max(0, Math.floor(rgb.b * (1 - amount))),
  );
}

function lighten(hex: string, amount: number): string {
  const rgb = parseHex(hex);
  if (!rgb) return hex;
  return toHex(
    Math.min(255, Math.floor(rgb.r + (255 - rgb.r) * amount)),
    Math.min(255, Math.floor(rgb.g + (255 - rgb.g) * amount)),
    Math.min(255, Math.floor(rgb.b + (255 - rgb.b) * amount)),
  );
}

/** Hover/light/dark/shadow variants of one accent (same maths as the reference). */
export function calculateColorVariants(baseColor: string): AccentColor {
  const value = (parseHex(baseColor) ? baseColor : DEFAULT_ACCENT_HEX).toUpperCase();
  const rgb = parseHex(value) ?? { r: 0, g: 0, b: 0 };
  return {
    value,
    hoverValue: darken(value, 0.1),
    shadowValue: `rgba(${String(rgb.r)}, ${String(rgb.g)}, ${String(rgb.b)}, 0.5)`,
    light: lighten(value, 0.2),
    dark: darken(value, 0.2),
  };
}

interface ThemeState {
  accentColor: AccentColor;
  borderRadius: number;
  showNavLabels: boolean;
  /** Hover shadow animation of 3D buttons (reference: "background animation"). */
  isBackgroundAnimationEnabled: boolean;
  syncAppearance: (appearance: Appearance, animationsOn: boolean) => void;
}

function applyToDom(accent: AccentColor, radius: number): void {
  const root = document.documentElement;
  const rgb = parseHex(accent.value);
  root.style.setProperty("--accent", accent.value);
  root.style.setProperty("--accent-hover", accent.hoverValue);
  root.style.setProperty("--accent-shadow", accent.shadowValue);
  root.style.setProperty("--accent-light", accent.light);
  root.style.setProperty("--accent-dark", accent.dark);
  if (rgb) {
    root.style.setProperty("--accent-rgb", `${String(rgb.r)}, ${String(rgb.g)}, ${String(rgb.b)}`);
  }
  root.style.setProperty("--border-radius", `${String(radius)}px`);
  root.setAttribute("data-border-radius", String(radius));
  root.classList.toggle("radius-flat", radius === 0);
}

const initialAccent = calculateColorVariants(DEFAULT_ACCENT_HEX);

export const useThemeStore = create<ThemeState>((set) => ({
  accentColor: initialAccent,
  borderRadius: DEFAULT_BORDER_RADIUS,
  showNavLabels: true,
  isBackgroundAnimationEnabled: true,
  syncAppearance: (appearance, animationsOn) => {
    const accentColor = calculateColorVariants(appearance.accent_color);
    const borderRadius = Math.max(0, Math.min(32, Math.round(appearance.corner_radius)));
    applyToDom(accentColor, borderRadius);
    set({
      accentColor,
      borderRadius,
      showNavLabels: appearance.show_nav_labels,
      isBackgroundAnimationEnabled: animationsOn,
    });
  },
}));

/** Applies the defaults before the settings arrive (first paint, browser preview). */
export function applyDefaultTheme(): void {
  applyToDom(initialAccent, DEFAULT_BORDER_RADIUS);
}

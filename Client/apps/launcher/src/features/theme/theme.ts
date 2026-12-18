/**
 * Runtime theme of the launcher chrome: accent shades, corner radius and navigation labels.
 *
 * The values come from Nyron's settings (Rust). Besides the store for components that compute
 * colours in script, the theme writes CSS variables on `<html>` so stylesheets can follow the
 * accent without re-rendering:
 * - `--accent`, `--accent-hover`, `--accent-light`, `--accent-dark`, `--accent-shadow`,
 *   `--accent-rgb` (`r, g, b`), `--border-radius`,
 * - exact alpha steps of the accent (`--accent-a0a` … `--accent-acc`, two hex digits like a colour
 *   suffix) and of its hover shade (`--accent-hover-a40`, `--accent-hover-a80`), written as
 *   `#RRGGBBAA`, so a style can say `var(--accent-a30)` where it means "accent at 0x30".
 */
import { create } from "zustand";

import type { Appearance } from "@/lib/ipc/bindings";

import { type AccentShades, accentShades } from "./palette";

export const DEFAULT_ACCENT = "#C45FF0";
export const DEFAULT_RADIUS = 0;
const MAX_RADIUS = 32;

/** Alpha steps (two hex digits) of the accent that stylesheets and components use. */
const ACCENT_STEPS = [
  "0a",
  "10",
  "12",
  "15",
  "1a",
  "1f",
  "20",
  "26",
  "30",
  "33",
  "40",
  "50",
  "59",
  "5c",
  "60",
  "66",
  "70",
  "80",
  "90",
  "b3",
  "cc",
] as const;
const HOVER_STEPS = ["40", "80"] as const;

interface Theme {
  accent: AccentShades;
  radius: number;
  navLabels: boolean;
  /** Settings were applied with animations on (raised controls lift on hover). */
  motion: boolean;
  apply: (appearance: Appearance, motion: boolean) => void;
}

function clampRadius(value: number): number {
  return Math.min(MAX_RADIUS, Math.max(0, Math.round(value)));
}

function writeVariables(accent: AccentShades, radius: number): void {
  const root = document.documentElement;
  const set = (name: string, value: string) => {
    root.style.setProperty(name, value);
  };
  set("--accent", accent.base);
  set("--accent-hover", accent.hover);
  set("--accent-light", accent.light);
  set("--accent-dark", accent.dark);
  set("--accent-shadow", accent.glow);
  set("--accent-rgb", accent.rgb.join(", "));
  for (const step of ACCENT_STEPS) set(`--accent-a${step}`, `${accent.base}${step}`);
  for (const step of HOVER_STEPS) set(`--accent-hover-a${step}`, `${accent.hover}${step}`);
  set("--border-radius", `${String(radius)}px`);
  root.dataset.borderRadius = String(radius);
  root.classList.toggle("radius-flat", radius === 0);
}

const defaultAccent = accentShades(DEFAULT_ACCENT, DEFAULT_ACCENT);

export const useTheme = create<Theme>((set) => ({
  accent: defaultAccent,
  radius: DEFAULT_RADIUS,
  navLabels: true,
  motion: true,
  apply: (appearance, motion) => {
    const accent = accentShades(appearance.accent_color, DEFAULT_ACCENT);
    const radius = clampRadius(appearance.corner_radius);
    writeVariables(accent, radius);
    set({ accent, radius, navLabels: appearance.show_nav_labels, motion });
  },
}));

/** Writes the default theme before the settings arrive (first paint, browser preview). */
export function writeDefaultTheme(): void {
  writeVariables(defaultAccent, DEFAULT_RADIUS);
}

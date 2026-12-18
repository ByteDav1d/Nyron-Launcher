/**
 * Accent colour: presets, validation and the runtime switch. The whole palette derives from
 * `--nyr-primary` via `color-mix()` in tokens.css, so applying an accent is one CSS variable
 * plus the readable text colour on top of it.
 */

/** Nyron default accent (PROJECT_BRIEF 3.4). */
export const DEFAULT_ACCENT = "#C45FF0";

/** Default corner radius in px (pixel look, PROJECT_BRIEF 8.4). */
export const DEFAULT_RADIUS = 0;
export const RADIUS_MIN = 0;
export const RADIUS_MAX = 32;

export type AccentPresetKey =
  | "nyron"
  | "violet"
  | "orchid"
  | "magenta"
  | "sakura"
  | "rose"
  | "crimson"
  | "coral"
  | "amber"
  | "gold"
  | "lime"
  | "emerald"
  | "mint"
  | "teal"
  | "dusk"
  | "graphite";

/**
 * Selectable accents. Deliberately without blue tones: the launcher's identity is purple and
 * a blue preset would move it towards other launchers' colour worlds (PROJECT_BRIEF 3.3).
 * Any colour stays reachable through "custom".
 */
export const ACCENT_PRESETS: readonly { key: AccentPresetKey; color: string }[] = [
  { key: "nyron", color: "#C45FF0" },
  { key: "violet", color: "#9B6BFF" },
  { key: "orchid", color: "#E070D8" },
  { key: "magenta", color: "#F050C8" },
  { key: "sakura", color: "#F29AC4" },
  { key: "rose", color: "#F2557A" },
  { key: "crimson", color: "#E84545" },
  { key: "coral", color: "#FF7A59" },
  { key: "amber", color: "#F5A524" },
  { key: "gold", color: "#E8C547" },
  { key: "lime", color: "#9BD34A" },
  { key: "emerald", color: "#34C77B" },
  { key: "mint", color: "#4FD1A5" },
  { key: "teal", color: "#2BB6A8" },
  { key: "dusk", color: "#8C84B4" },
  { key: "graphite", color: "#80808C" },
];

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

/** `true` for `#RRGGBB` (the only form the backend accepts). */
export function isHexColor(value: string): boolean {
  return HEX_COLOR.test(value);
}

/** Upper-case `#RRGGBB`, or `null` when `value` is not a 3- or 6-digit hex colour. */
export function normalizeHex(value: string): string | null {
  const trimmed = value.trim().replace(/^#?/, "#");
  if (/^#[0-9a-f]{3}$/i.test(trimmed)) {
    const [, r = "", g = "", b = ""] = trimmed;
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return isHexColor(trimmed) ? trimmed.toUpperCase() : null;
}

/** The preset matching `color` (case-insensitive), if any. */
export function presetFor(color: string): AccentPresetKey | undefined {
  const upper = color.toUpperCase();
  return ACCENT_PRESETS.find((preset) => preset.color === upper)?.key;
}

function channels(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 0xff, (value >> 8) & 0xff, value & 0xff];
}

/** WCAG relative luminance of `#RRGGBB`. */
export function relativeLuminance(hex: string): number {
  const [r, g, b] = channels(hex).map((channel) => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const DARK_TEXT = "#14091F";
const LIGHT_TEXT = "#FFFFFF";

/** Text colour for solid accent fills: whichever of near-black/white contrasts better. */
export function onAccentColor(hex: string): string {
  const luminance = relativeLuminance(hex);
  const contrastWhite = 1.05 / (luminance + 0.05);
  const contrastDark = (luminance + 0.05) / (relativeLuminance(DARK_TEXT) + 0.05);
  return contrastDark >= contrastWhite ? DARK_TEXT : LIGHT_TEXT;
}

export interface AppearanceValues {
  accent_color: string;
  corner_radius: number;
  glass_blur: boolean;
  show_nav_labels: boolean;
}

/** Writes the appearance into CSS variables / classes on `root` (default: `<html>`). */
export function applyAppearance(
  appearance: AppearanceValues,
  root: HTMLElement = document.documentElement,
): void {
  const accent = normalizeHex(appearance.accent_color) ?? DEFAULT_ACCENT;
  const radius = Math.min(RADIUS_MAX, Math.max(RADIUS_MIN, Math.round(appearance.corner_radius)));
  root.style.setProperty("--nyr-primary", accent);
  root.style.setProperty("--nyr-on-primary", onAccentColor(accent));
  root.style.setProperty("--nyr-radius", `${String(radius)}px`);
  root.classList.toggle("no-backdrop-blur", !appearance.glass_blur);
}

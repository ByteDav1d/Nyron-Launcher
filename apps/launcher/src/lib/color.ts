/*
 * Adapted from the NoRisk Client launcher (src/lib/color.ts and
 * src/components/layout/LauncherBackdrop.tsx, GPL-3.0).
 */

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const match = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!match?.[1] || !match[2] || !match[3]) return { r: 34, g: 34, b: 34 };
  return {
    r: Number.parseInt(match[1], 16),
    g: Number.parseInt(match[2], 16),
    b: Number.parseInt(match[3], 16),
  };
}

export function withAlpha(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${String(r)}, ${String(g)}, ${String(b)}, ${String(alpha)})`;
}

const MAX_BASE_CHANNEL = 30;

/** Near-black launcher surface tinted by the accent: every channel × 0.1, capped at 30. */
export function launcherBaseColor(accentHex: string, alpha = 1): string {
  const { r, g, b } = hexToRgb(accentHex);
  const channel = (value: number) => Math.min(Math.floor(value * 0.1), MAX_BASE_CHANNEL);
  return `rgba(${String(channel(r))}, ${String(channel(g))}, ${String(channel(b))}, ${String(alpha)})`;
}

/** `#RRGGBB` mixed towards white by `amount` (0 = unchanged, 1 = white). */
export function lighten(hex: string, amount: number): string {
  const { r, g, b } = hexToRgb(hex);
  const channel = (value: number) =>
    Math.round(value + (255 - value) * Math.min(1, Math.max(0, amount)))
      .toString(16)
      .padStart(2, "0");
  return `#${channel(r)}${channel(g)}${channel(b)}`;
}

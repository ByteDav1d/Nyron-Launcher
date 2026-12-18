/**
 * Colour arithmetic for the launcher chrome: shades of the accent, alpha steps and the dark
 * surface tint. Everything works on `#RRGGBB`; values that do not parse fall back to a fixed
 * dark grey instead of throwing, because they only ever change how something looks.
 */

/** Red, green and blue, 0–255. */
export type Rgb = readonly [number, number, number];

const SIX_DIGIT_HEX = /^#?([0-9a-f]{6})$/i;
const FALLBACK: Rgb = [34, 34, 34];

/** Channels of `#RRGGBB` (the `#` is optional), `null` for anything else. */
export function parseRgb(hex: string): Rgb | null {
  const digits = SIX_DIGIT_HEX.exec(hex)?.[1];
  if (digits === undefined) return null;
  const packed = Number.parseInt(digits, 16);
  return [packed >> 16, (packed >> 8) & 0xff, packed & 0xff];
}

/** Channels of `hex`, or the fallback grey. */
export function rgbOrGrey(hex: string): Rgb {
  return parseRgb(hex) ?? FALLBACK;
}

/** Lower-case `#rrggbb`. */
export function toHex(rgb: Rgb): string {
  return `#${rgb.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}

/** `rgba(r, g, b, alpha)` of `hex`. */
export function rgba(hex: string, alpha: number): string {
  return `rgba(${rgbOrGrey(hex).join(", ")}, ${String(alpha)})`;
}

const each = (rgb: Rgb, step: (channel: number) => number): Rgb => [
  step(rgb[0]),
  step(rgb[1]),
  step(rgb[2]),
];

/** Each channel scaled down by `share` (0.1 = ten percent darker), rounded down. */
export function darker(rgb: Rgb, share: number): Rgb {
  return each(rgb, (channel) => Math.floor(channel * (1 - share)));
}

/** Each channel moved `share` of the way to white, rounded down. */
export function brighter(rgb: Rgb, share: number): Rgb {
  return each(rgb, (channel) => Math.floor(channel + (255 - channel) * share));
}

/** Like {@link brighter} with rounding to nearest and `share` clamped to 0–1 (star colours). */
export function towardsWhite(hex: string, share: number): string {
  const amount = Math.min(1, Math.max(0, share));
  return toHex(each(rgbOrGrey(hex), (channel) => Math.round(channel + (255 - channel) * amount)));
}

/** Near-black surface carrying a trace of the accent: a tenth of each channel, at most 30. */
export function tintedBase(accentHex: string, alpha = 1): string {
  const [r, g, b] = each(rgbOrGrey(accentHex), (channel) => Math.min(Math.floor(channel / 10), 30));
  return `rgba(${String(r)}, ${String(g)}, ${String(b)}, ${String(alpha)})`;
}

/** The shades every control derives from one accent colour. */
export interface AccentShades {
  /** The accent itself, upper case. */
  base: string;
  /** Ten percent darker: hover fills and the accent's "light" edge. */
  hover: string;
  /** Twenty percent towards white. */
  light: string;
  /** Twenty percent darker. */
  dark: string;
  /** Half-transparent accent for glows. */
  glow: string;
  rgb: Rgb;
}

/** Shades of `hex`; an unparsable value uses `fallback` instead. */
export function accentShades(hex: string, fallback: string): AccentShades {
  const base = (parseRgb(hex) === null ? fallback : hex).toUpperCase();
  const rgb = parseRgb(base) ?? FALLBACK;
  return {
    base,
    hover: toHex(darker(rgb, 0.1)),
    light: toHex(brighter(rgb, 0.2)),
    dark: toHex(darker(rgb, 0.2)),
    glow: `rgba(${rgb.join(", ")}, 0.5)`,
    rgb,
  };
}

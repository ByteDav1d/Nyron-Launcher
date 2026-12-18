// Shared colour maths for tools/contrast.mjs: evaluates the color-mix() tokens of tokens.css for the
// fixed accent #C45FF0 (sRGB interpolation, as the CSS spec defines for "in srgb").

export const PRIMARY = '#c45ff0';

export function hex(value) {
  const v = value.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16)).concat(1);
}

export const WHITE = [255, 255, 255, 1];
export const BLACK = [0, 0, 0, 1];
export const TRANSPARENT = [0, 0, 0, 0];

// color-mix(in srgb, a p%, b): premultiplied interpolation, then un-premultiply.
export function mix(a, p, b) {
  const wa = p / 100;
  const wb = 1 - wa;
  const alpha = a[3] * wa + b[3] * wb;
  if (alpha === 0) return [0, 0, 0, 0];
  const ch = (i) => (a[i] * a[3] * wa + b[i] * b[3] * wb) / alpha;
  return [ch(0), ch(1), ch(2), alpha];
}

// Paint a (possibly transparent) colour over an opaque background.
export function over(fg, bg) {
  const a = fg[3];
  return [0, 1, 2].map((i) => fg[i] * a + bg[i] * (1 - a)).concat(1);
}

export function toHex(c) {
  return '#' + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
}

export function toCss(c) {
  if (c[3] >= 0.999) return toHex(c);
  const [r, g, b] = c.slice(0, 3).map((v) => Math.round(v));
  return `rgb(${r} ${g} ${b} / ${Math.round(c[3] * 1000) / 1000})`;
}

function lin(v) {
  const s = v / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function luminance(c) {
  return 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
}

export function contrast(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

const P = hex(PRIMARY);
const NEUTRAL = hex('#07060a');

// The tokens that tokens.css derives with color-mix(), evaluated.
export function tokens() {
  const t = {};
  t['primary'] = P;
  t['primary-light'] = mix(P, 80, WHITE);
  t['primary-dark'] = mix(P, 80, BLACK);
  for (const a of [5, 10, 15, 20, 25, 30, 40, 50, 60, 70, 80]) {
    t[`primary-a${String(a).padStart(2, '0')}`] = mix(P, a, TRANSPARENT);
  }
  t['primary-light-a25'] = mix(t['primary-light'], 25, TRANSPARENT);
  t['primary-glow'] = mix(P, 45, TRANSPARENT);
  t['base'] = mix(P, 10, BLACK);
  t['bg-0'] = mix(P, 3, NEUTRAL);
  t['bg-1'] = mix(P, 6, NEUTRAL);
  t['bg-2'] = mix(P, 10, NEUTRAL);
  t['bg-3'] = mix(P, 15, NEUTRAL);
  t['chrome'] = mix(P, 9, NEUTRAL);
  t['glass-solid'] = mix(P, 14, hex('#0c0b10'));
  t['hero-fade'] = mix(t['bg-0'], 92, TRANSPARENT);
  t['art-scrim'] = mix(NEUTRAL, 70, TRANSPARENT);
  t['border'] = mix(P, 22, hex('#100e16'));
  t['border-strong'] = mix(P, 34, hex('#100e16'));
  t['warning-light'] = mix(hex('#fbbf24'), 75, WHITE);
  t['warning-dark'] = mix(hex('#fbbf24'), 75, BLACK);
  t['danger-light'] = mix(hex('#f26363'), 75, WHITE);
  t['success-light'] = mix(hex('#4ade80'), 75, WHITE);
  t['success-dark'] = mix(hex('#4ade80'), 65, BLACK);
  return t;
}

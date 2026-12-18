/*
 * Pixel-art building blocks for backgrounds. Everything draws on a low-resolution "art" raster
 * (one pixel = one art pixel) that the scene upscales at the end, and everything random takes a
 * seeded generator so a scene renders the same every time.
 */
import { Raster, type Rgba, mix, withAlpha } from "./raster.ts";

export type Rng = () => number;

/** mulberry32: small, fast, deterministic. */
export function createRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** Ordered-dither threshold in [0, 1) for a pixel. */
export function bayer(x: number, y: number): number {
  return ((BAYER[(y & 3) * 4 + (x & 3)] ?? 0) + 0.5) / 16;
}

export interface Stop {
  at: number;
  color: Rgba;
}

function colorAt(stops: Stop[], t: number, levels: number, threshold: number): Rgba {
  const first = stops[0];
  if (!first) return [0, 0, 0, 0];
  let lower = first;
  let upper = first;
  for (const stop of stops) {
    if (stop.at <= t) lower = stop;
    if (stop.at >= t) {
      upper = stop;
      break;
    }
  }
  const span = upper.at - lower.at;
  const f = span > 0 ? (t - lower.at) / span : 0;
  const scaled = f * levels;
  const step = Math.floor(scaled) + (scaled - Math.floor(scaled) > threshold ? 1 : 0);
  return mix(lower.color, upper.color, step / levels);
}

/** Vertical gradient in a few colour bands with ordered dithering between them. */
export function verticalGradient(
  r: Raster,
  stops: Stop[],
  levels = 4,
  y0 = 0,
  y1 = r.height,
): void {
  for (let y = y0; y < y1; y++) {
    const t = (y - y0) / Math.max(1, y1 - y0 - 1);
    for (let x = 0; x < r.width; x++) r.set(x, y, colorAt(stops, t, levels, bayer(x, y)));
  }
}

/** Radial light added on top (stepped and dithered, so it stays pixel art). */
export function glow(
  r: Raster,
  cx: number,
  cy: number,
  radius: number,
  color: Rgba,
  strength: number,
  levels = 5,
): void {
  const x0 = Math.floor(cx - radius);
  const y0 = Math.floor(cy - radius);
  for (let y = y0; y <= cy + radius; y++) {
    for (let x = x0; x <= cx + radius; x++) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / radius;
      if (d >= 1) continue;
      const falloff = (1 - d) * (1 - d);
      const scaled = falloff * levels;
      const step = Math.floor(scaled) + (scaled - Math.floor(scaled) > bayer(x, y) ? 1 : 0);
      r.add(x, y, color, (step / levels) * strength);
    }
  }
}

/** Darkens the edges in dithered steps. */
export function vignette(r: Raster, strength: number, color: Rgba = [0, 0, 0, 255]): void {
  for (let y = 0; y < r.height; y++) {
    for (let x = 0; x < r.width; x++) {
      const dx = (x + 0.5) / r.width - 0.5;
      const dy = (y + 0.5) / r.height - 0.5;
      const d = Math.min(1, Math.max(0, (Math.hypot(dx * 1.1, dy * 1.4) - 0.35) / 0.4));
      const scaled = d * 4;
      const step = Math.floor(scaled) + (scaled - Math.floor(scaled) > bayer(x, y) ? 1 : 0);
      if (step > 0) r.blend(x, y, withAlpha(color, (step / 4) * strength * 255));
    }
  }
}

/** Single star or a plus-shaped sparkle of arm length `size`. */
export function sparkle(
  r: Raster,
  x: number,
  y: number,
  size: number,
  color: Rgba,
  core?: Rgba,
): void {
  r.blend(x, y, core ?? color);
  for (let i = 1; i <= size; i++) {
    const fade = withAlpha(color, color[3] * (1 - (i - 1) / (size + 1)));
    r.blend(x + i, y, fade);
    r.blend(x - i, y, fade);
    r.blend(x, y + i, fade);
    r.blend(x, y - i, fade);
  }
}

export function stars(
  r: Raster,
  rng: Rng,
  count: number,
  colors: Rgba[],
  area?: [number, number, number, number],
): void {
  const [ax, ay, aw, ah] = area ?? [0, 0, r.width, r.height];
  for (let i = 0; i < count; i++) {
    const x = Math.floor(ax + rng() * aw);
    const y = Math.floor(ay + rng() * ah);
    const color = colors[Math.floor(rng() * colors.length)] ?? [255, 255, 255, 255];
    const roll = rng();
    if (roll > 0.96) sparkle(r, x, y, 2, withAlpha(color, 200), [255, 255, 255, 255]);
    else if (roll > 0.85) sparkle(r, x, y, 1, withAlpha(color, 150), color);
    else r.blend(x, y, withAlpha(color, 90 + rng() * 165));
  }
}

/** Crescent moon: lit disc minus an offset disc, with a soft halo. */
export function moon(
  r: Raster,
  cx: number,
  cy: number,
  radius: number,
  lit: Rgba,
  shade: Rgba,
  phase = 0.45,
): void {
  glow(r, cx, cy, radius * 3.2, lit, 0.18);
  for (let y = Math.floor(cy - radius); y <= cy + radius; y++) {
    for (let x = Math.floor(cx - radius); x <= cx + radius; x++) {
      const inside = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) <= radius;
      if (!inside) continue;
      const cut =
        Math.hypot(x + 0.5 - (cx + radius * phase * 1.6), y + 0.5 - (cy - radius * phase)) <=
        radius * 0.92;
      r.set(x, y, cut ? mix(shade, lit, 0.12) : lit);
    }
  }
  // a few darker craters on the lit part
  r.set(Math.round(cx - radius * 0.45), Math.round(cy + radius * 0.1), mix(lit, shade, 0.35));
  r.set(Math.round(cx - radius * 0.2), Math.round(cy + radius * 0.5), mix(lit, shade, 0.35));
}

/** 1-D midpoint-displacement height line across the raster width. */
export function ridgeLine(
  rng: Rng,
  width: number,
  base: number,
  amplitude: number,
  roughness = 0.55,
): number[] {
  let size = 1;
  while (size < width) size *= 2;
  const h = new Array<number>(size + 1).fill(base);
  h[0] = base + (rng() - 0.5) * amplitude;
  h[size] = base + (rng() - 0.5) * amplitude;
  let step = size;
  let amp = amplitude;
  while (step > 1) {
    const half = step / 2;
    for (let i = half; i < size; i += step) {
      h[i] = ((h[i - half] ?? base) + (h[i + half] ?? base)) / 2 + (rng() - 0.5) * amp;
    }
    amp *= roughness;
    step = half;
  }
  return h.slice(0, width).map((v) => Math.round(v));
}

/**
 * Skyline of overlapping triangles over a base height: `spread` 0.3 gives distant conifers,
 * 1.2–1.6 gives mountain peaks.
 */
export function peakLine(
  rng: Rng,
  width: number,
  baseY: number,
  minH: number,
  maxH: number,
  density = 0.35,
  spread = 0.32,
): number[] {
  const line = new Array<number>(width).fill(baseY);
  const margin = Math.ceil(maxH * spread);
  for (let x = -margin; x < width + margin; x++) {
    if (rng() > density) continue;
    const height = minH + rng() * (maxH - minH);
    const half = height * spread;
    for (let dx = -Math.ceil(half); dx <= Math.ceil(half); dx++) {
      const xx = x + dx;
      if (xx < 0 || xx >= width) continue;
      const top = Math.round(baseY - height * (1 - Math.abs(dx) / (half + 0.5)));
      line[xx] = Math.min(line[xx] ?? baseY, top);
    }
  }
  return line;
}

/** Mountain range: snowy tops fading (dithered) into the dark body over `capDepth` pixels. */
export function mountains(
  r: Raster,
  line: number[],
  body: Rgba,
  cap: Rgba,
  capDepth: number,
): void {
  for (let x = 0; x < r.width; x++) {
    const top = line[x] ?? r.height;
    const rising = (line[x - 1] ?? top) > top || (line[x + 1] ?? top) < top;
    for (let y = Math.max(0, top); y < r.height; y++) {
      const f = (y - top) / capDepth;
      const lit = rising ? 0.15 : 0;
      r.set(x, y, f + lit < bayer(x, y) ? mix(cap, body, f * 0.6) : body);
    }
  }
}

/** Fills everything below a height line; optional snow on the top `cap` pixels. */
export function fillBelow(
  r: Raster,
  line: number[],
  color: Rgba,
  cap?: { color: Rgba; depth: number },
): void {
  for (let x = 0; x < r.width; x++) {
    const top = line[x] ?? r.height;
    for (let y = Math.max(0, top); y < r.height; y++) {
      const snowy = cap !== undefined && y - top < cap.depth;
      r.set(x, y, snowy ? cap.color : color);
    }
  }
}

export interface PineColors {
  dark: Rgba;
  mid: Rgba;
  snow: Rgba;
  trunk?: Rgba;
}

/** Stylised pine: stacked, slightly drooping tiers with snow on their tops. */
export function pine(
  r: Raster,
  cx: number,
  baseY: number,
  height: number,
  colors: PineColors,
  rng: Rng,
): void {
  const trunkH = Math.max(1, Math.round(height * 0.12));
  if (colors.trunk) r.fillRect(cx - 1, baseY - trunkH, 2, trunkH, colors.trunk);
  const top = baseY - height;
  const tiers = Math.max(2, Math.round(height / 7));
  const tierH = (height - trunkH) / tiers;
  for (let t = 0; t < tiers; t++) {
    const ty0 = Math.round(top + t * tierH * 0.85);
    const ty1 = Math.round(top + (t + 1) * tierH + tierH * 0.2);
    const maxHalf = Math.max(1.5, (height * 0.34 * (t + 1.4)) / (tiers + 0.4));
    for (let y = ty0; y <= ty1; y++) {
      const f = (y - ty0) / Math.max(1, ty1 - ty0);
      const half = Math.round(0.5 + f * maxHalf);
      for (let x = cx - half; x <= cx + half - 1; x++) {
        const rightSide = x >= cx;
        let c = rightSide ? colors.dark : colors.mid;
        if (y - ty0 < 1 + (t === 0 ? 0 : 1) && Math.abs(x - cx) < half - 1) c = colors.snow;
        else if (y === ty1 && rng() > 0.55) c = colors.snow;
        r.set(x, y, c);
      }
    }
  }
  r.set(cx - 1, top, colors.snow);
  r.set(cx, top, colors.snow);
}

export interface Flake {
  x: number;
  y: number;
  size: number;
  alpha: number;
}

/** Snowflakes for one frame; `size` 1 = dot, 2 = block, 3 = small plus. */
export function snowflakes(
  rng: Rng,
  count: number,
  width: number,
  height: number,
  maxSize = 3,
): Flake[] {
  const flakes: Flake[] = [];
  for (let i = 0; i < count; i++) {
    const roll = rng();
    const size = roll > 0.93 && maxSize >= 3 ? 3 : roll > 0.7 && maxSize >= 2 ? 2 : 1;
    flakes.push({
      x: Math.floor(rng() * width),
      y: Math.floor(rng() * height),
      size,
      alpha: 120 + rng() * 135,
    });
  }
  return flakes;
}

export function drawFlakes(r: Raster, flakes: Flake[], color: Rgba): void {
  for (const f of flakes) {
    const c = withAlpha(color, f.alpha);
    if (f.size === 1) r.blend(f.x, f.y, c);
    else if (f.size === 2) r.fillRect(f.x, f.y, 2, 2, c);
    else sparkle(r, f.x, f.y, 1, withAlpha(color, f.alpha * 0.7), c);
  }
}

/**
 * Curtain of light: a bright lower edge along a wavy line, vertical streaks rising from it and
 * fading upwards. `colors` = [lower edge, top].
 */
export function aurora(
  r: Raster,
  rng: Rng,
  edgeY: number,
  length: number,
  colors: [Rgba, Rgba],
  strength: number,
): void {
  const phase = rng() * Math.PI * 2;
  const phase2 = rng() * Math.PI * 2;
  let streak = 0.6;
  for (let x = 0; x < r.width; x++) {
    streak = Math.min(1, Math.max(0.25, streak + (rng() - 0.5) * 0.5));
    const wave =
      Math.sin(x * 0.04 + phase) * length * 0.35 + Math.sin(x * 0.11 + phase2) * length * 0.12;
    const bottom = Math.round(edgeY + wave);
    const intensity = (0.45 + 0.55 * Math.max(0, Math.sin(x * 0.05 + phase2 * 2))) * streak;
    const height = Math.round(length * (0.6 + 0.6 * streak));
    for (let i = 0; i < height; i++) {
      const f = i / height;
      const level = intensity * Math.pow(1 - f, 1.6) * (i === 0 ? 1.3 : 1);
      const scaled = level * 4;
      const step =
        Math.floor(scaled) + (scaled - Math.floor(scaled) > bayer(x, bottom - i) ? 1 : 0);
      if (step <= 0) continue;
      r.add(x, bottom - i, mix(colors[0], colors[1], f), (step / 4) * strength);
    }
  }
}

/** Draws a 1-pixel outline around the opaque pixels of `layer` (behind it). */
export function outline(layer: Raster, color: Rgba): Raster {
  const out = new Raster(layer.width, layer.height);
  const m = layer.mask(128);
  for (let y = 0; y < layer.height; y++) {
    for (let x = 0; x < layer.width; x++) {
      if (m[y * layer.width + x]) continue;
      const near =
        (x > 0 && m[y * layer.width + x - 1]) ||
        (x < layer.width - 1 && m[y * layer.width + x + 1]) ||
        (y > 0 && m[(y - 1) * layer.width + x]) ||
        (y < layer.height - 1 && m[(y + 1) * layer.width + x]);
      if (near) out.set(x, y, color);
    }
  }
  out.draw(layer, 0, 0);
  return out;
}

/**
 * Light seam around a sprite: dithered accent pixels fading out over `radius` pixels, drawn
 * behind it, so a dark figure separates from a dark background.
 */
export function halo(layer: Raster, color: Rgba, radius: number, strength: number): Raster {
  const { width, height } = layer;
  const m = layer.mask(128);
  const dist = new Float32Array(width * height).fill(Infinity);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!m[y * width + x]) continue;
      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          const xx = x + dx;
          const yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= width || yy >= height) continue;
          const d = Math.hypot(dx, dy);
          const i = yy * width + xx;
          if (d < (dist[i] ?? Infinity)) dist[i] = d;
        }
      }
    }
  }
  const out = new Raster(width, height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const d = dist[y * width + x] ?? Infinity;
      if (d === 0 || d > radius) continue;
      // whole-pixel rings with stepped opacity: soft, but no blur
      const ring = Math.ceil(d);
      const level = (1 - (ring - 1) / radius) * strength;
      out.set(x, y, withAlpha(color, 255 * level));
    }
  }
  return out;
}

/** Wrapped present: box, darker side, ribbon cross and a bow. */
export function gift(
  r: Raster,
  x: number,
  baseY: number,
  w: number,
  h: number,
  box: Rgba,
  ribbon: Rgba,
): void {
  const y = baseY - h;
  r.fillRect(x, y, w, h, box);
  r.fillRect(x + Math.ceil(w * 0.6), y, Math.floor(w * 0.4), h, mix(box, [0, 0, 0, 255], 0.3));
  r.fillRect(x, y, w, 1, mix(box, [255, 255, 255, 255], 0.25));
  const rx = x + Math.floor(w / 2);
  r.fillRect(rx, y, 1, h, ribbon);
  r.fillRect(x, y + Math.floor(h / 2), w, 1, ribbon);
  r.set(rx - 1, y - 1, ribbon);
  r.set(rx + 1, y - 1, ribbon);
  r.set(rx - 2, y - 2, ribbon);
  r.set(rx + 2, y - 2, ribbon);
}

/** Bresenham line, one pixel wide. */
export function line(r: Raster, x0: number, y0: number, x1: number, y1: number, color: Rgba): void {
  let x = Math.round(x0);
  let y = Math.round(y0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const dx = Math.abs(tx - x);
  const dy = -Math.abs(ty - y);
  const sx = x < tx ? 1 : -1;
  const sy = y < ty ? 1 : -1;
  let err = dx + dy;
  for (;;) {
    r.blend(x, y, color);
    if (x === tx && y === ty) return;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y += sy;
    }
  }
}

/** Soft drop shadow ellipse on the ground. */
export function groundShadow(
  r: Raster,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: Rgba,
): void {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const d = Math.hypot((x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry);
      if (d > 1) continue;
      const level = d < 0.6 ? 1 : d < 0.85 ? 0.6 : 0.3;
      if (level >= 1 || bayer(x, y) < level) r.blend(x, y, color);
    }
  }
}

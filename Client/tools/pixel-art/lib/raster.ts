/* RGBA image buffer with the few drawing operations the pixel-art scenes need. */

export type Rgba = readonly [number, number, number, number];

export function hex(value: string, alpha = 255): Rgba {
  const match = /^#?([0-9a-f]{6})$/i.exec(value);
  if (match?.[1] === undefined) throw new Error(`bad colour ${value}`);
  const n = Number.parseInt(match[1], 16);
  return [(n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff, alpha];
}

export function mix(a: Rgba, b: Rgba, t: number): Rgba {
  const k = Math.min(1, Math.max(0, t));
  return [
    Math.round(a[0] + (b[0] - a[0]) * k),
    Math.round(a[1] + (b[1] - a[1]) * k),
    Math.round(a[2] + (b[2] - a[2]) * k),
    Math.round(a[3] + (b[3] - a[3]) * k),
  ];
}

export function withAlpha(color: Rgba, alpha: number): Rgba {
  return [color[0], color[1], color[2], Math.round(Math.min(255, Math.max(0, alpha)))];
}

export function scale(color: Rgba, factor: number): Rgba {
  const c = (v: number) => Math.round(Math.min(255, Math.max(0, v * factor)));
  return [c(color[0]), c(color[1]), c(color[2]), color[3]];
}

export class Raster {
  readonly width: number;
  readonly height: number;
  readonly data: Uint8ClampedArray;

  constructor(width: number, height: number, fill?: Rgba) {
    this.width = width;
    this.height = height;
    this.data = new Uint8ClampedArray(width * height * 4);
    if (fill) this.fill(fill);
  }

  inside(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < this.width && y < this.height;
  }

  get(x: number, y: number): Rgba {
    if (!this.inside(x, y)) return [0, 0, 0, 0];
    const i = (y * this.width + x) * 4;
    const d = this.data;
    return [d[i] ?? 0, d[i + 1] ?? 0, d[i + 2] ?? 0, d[i + 3] ?? 0];
  }

  set(x: number, y: number, color: Rgba): void {
    if (!this.inside(x, y)) return;
    this.data.set(color, (y * this.width + x) * 4);
  }

  /** Source-over blend of `color` onto the pixel (straight alpha). */
  blend(x: number, y: number, color: Rgba): void {
    if (!this.inside(x, y) || color[3] <= 0) return;
    if (color[3] >= 255) {
      this.set(x, y, color);
      return;
    }
    const i = (y * this.width + x) * 4;
    const d = this.data;
    const sa = color[3] / 255;
    const da = (d[i + 3] ?? 0) / 255;
    const oa = sa + da * (1 - sa);
    if (oa <= 0) return;
    for (let c = 0; c < 3; c++) {
      d[i + c] = (color[c] ?? 0) * (sa / oa) + (d[i + c] ?? 0) * ((da * (1 - sa)) / oa);
    }
    d[i + 3] = oa * 255;
  }

  /** Adds light: `color` × `strength` on top of the pixel, keeping its alpha. */
  add(x: number, y: number, color: Rgba, strength: number): void {
    if (!this.inside(x, y) || strength <= 0) return;
    const i = (y * this.width + x) * 4;
    const d = this.data;
    for (let c = 0; c < 3; c++) d[i + c] = (d[i + c] ?? 0) + (color[c] ?? 0) * strength;
  }

  fill(color: Rgba): void {
    for (let i = 0; i < this.width * this.height; i++) this.data.set(color, i * 4);
  }

  fillRect(x: number, y: number, w: number, h: number, color: Rgba): void {
    for (let yy = Math.max(0, y); yy < Math.min(this.height, y + h); yy++) {
      for (let xx = Math.max(0, x); xx < Math.min(this.width, x + w); xx++)
        this.blend(xx, yy, color);
    }
  }

  /** Composites `src` at (dx, dy). */
  draw(src: Raster, dx: number, dy: number, opacity = 1): void {
    for (let y = 0; y < src.height; y++) {
      for (let x = 0; x < src.width; x++) {
        const p = src.get(x, y);
        if (p[3] === 0) continue;
        this.blend(dx + x, dy + y, opacity >= 1 ? p : withAlpha(p, p[3] * opacity));
      }
    }
  }

  /** Nearest-neighbour upscale by an integer factor. */
  upscale(factor: number): Raster {
    const out = new Raster(this.width * factor, this.height * factor);
    for (let y = 0; y < out.height; y++) {
      for (let x = 0; x < out.width; x++) {
        out.set(x, y, this.get(Math.floor(x / factor), Math.floor(y / factor)));
      }
    }
    return out;
  }

  /** Average-downscale by an integer factor (used for supersampled layers). */
  downscale(factor: number): Raster {
    const out = new Raster(Math.floor(this.width / factor), Math.floor(this.height / factor));
    const n = factor * factor;
    for (let y = 0; y < out.height; y++) {
      for (let x = 0; x < out.width; x++) {
        let r = 0;
        let g = 0;
        let b = 0;
        let a = 0;
        for (let yy = 0; yy < factor; yy++) {
          for (let xx = 0; xx < factor; xx++) {
            const p = this.get(x * factor + xx, y * factor + yy);
            const w = p[3] / 255;
            r += p[0] * w;
            g += p[1] * w;
            b += p[2] * w;
            a += p[3];
          }
        }
        const wa = a / 255;
        out.set(x, y, wa > 0 ? [r / wa, g / wa, b / wa, a / n] : [0, 0, 0, 0]);
      }
    }
    return out;
  }

  clone(): Raster {
    const out = new Raster(this.width, this.height);
    out.data.set(this.data);
    return out;
  }

  /** Alpha mask of the layer, as 0/1 per pixel. */
  mask(threshold = 1): Uint8Array {
    const out = new Uint8Array(this.width * this.height);
    for (let i = 0; i < out.length; i++) out[i] = (this.data[i * 4 + 3] ?? 0) >= threshold ? 1 : 0;
    return out;
  }
}

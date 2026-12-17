/*
 * Nyron's own 16 × 16 block textures for profile icons. Every texture is generated here from
 * noise, cells and stripes with fixed seeds – no game texture is copied or traced (PROJECT_BRIEF
 * 3.6). Only plain full blocks: stone, wood, ores, sand … no doors, buttons or other items.
 */
import { Raster, type Rgba, hex, mix } from "../lib/raster.ts";
import { createRng, type Rng } from "../lib/scenery.ts";

export const SIZE = 16;

export interface Block {
  /** File name and id stored in a profile (`[a-z_]+`). */
  name: string;
  draw: (r: Raster, rng: Rng) => void;
}

type Ramp = readonly Rgba[];

const ramp = (...colors: string[]): Ramp => colors.map((c) => hex(c));

/** Colour from a dark-to-light ramp for t in [0, 1]. */
function pick(colors: Ramp, t: number): Rgba {
  const i = Math.max(0, Math.min(colors.length - 1, Math.round(t * (colors.length - 1))));
  return colors[i] ?? [0, 0, 0, 255];
}

/** Smooth value noise on the 16 × 16 grid: random field, blurred `passes` times, wraps around. */
function field(rng: Rng, passes = 1): number[] {
  let values = Array.from({ length: SIZE * SIZE }, () => rng());
  for (let p = 0; p < passes; p++) {
    const next: number[] = [];
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        let sum = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const xx = (x + dx + SIZE) % SIZE;
            const yy = (y + dy + SIZE) % SIZE;
            sum += values[yy * SIZE + xx] ?? 0;
          }
        }
        next.push(sum / 9);
      }
    }
    values = next;
  }
  // stretch back to [0, 1]
  const min = Math.min(...values);
  const max = Math.max(...values);
  return values.map((v) => (v - min) / Math.max(1e-6, max - min));
}

/** Fills the block from a noise field mixed with per-pixel grain. */
function noisy(r: Raster, rng: Rng, colors: Ramp, grain = 0.35, passes = 1): void {
  const f = field(rng, passes);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const t = (f[y * SIZE + x] ?? 0) * (1 - grain) + rng() * grain;
      r.set(x, y, pick(colors, t));
    }
  }
}

/** Small mineral clusters (ores): a few blobs with a dark rim, body and a highlight pixel. */
function ore(r: Raster, rng: Rng, gem: Ramp, clusters: number): void {
  const spots: [number, number][] = [];
  for (let c = 0; c < clusters; c++) {
    let cx = 0;
    let cy = 0;
    for (let tries = 0; tries < 30; tries++) {
      cx = 2 + Math.floor(rng() * 12);
      cy = 2 + Math.floor(rng() * 12);
      if (spots.every(([x, y]) => Math.abs(x - cx) + Math.abs(y - cy) > 5)) break;
    }
    spots.push([cx, cy]);
    const cells: [number, number][] = [
      [cx, cy],
      [cx + 1, cy],
      [cx, cy + 1],
    ];
    if (rng() > 0.4) cells.push([cx + 1, cy + 1]);
    if (rng() > 0.5) cells.push([cx - 1, cy]);
    if (rng() > 0.6) cells.push([cx, cy - 1]);
    const shadow = gem[0] ?? [0, 0, 0, 255];
    for (const [x, y] of cells) {
      r.set(x + 1, y + 1, mix(r.get(x + 1, y + 1), shadow, 0.65));
    }
    for (const [x, y] of cells) r.set(x, y, pick(gem, 0.45 + rng() * 0.3));
    r.set(cx, cy, pick(gem, 1));
  }
}

const STONE = ramp("#4a4752", "#5d5a66", "#6e6b77", "#7d7a86", "#8e8b97");

export const BLOCKS: Block[] = [
  {
    name: "stone",
    draw: (r, rng) => {
      noisy(r, rng, STONE, 0.3);
      for (let i = 0; i < 4; i++) {
        let x = Math.floor(rng() * SIZE);
        const y = Math.floor(rng() * SIZE);
        const len = 2 + Math.floor(rng() * 3);
        for (let k = 0; k < len; k++, x++) r.set(x % SIZE, y, pick(STONE, 0));
      }
    },
  },
  {
    name: "cobble",
    draw: (r, rng) => {
      const seeds = Array.from({ length: 8 }, () => [rng() * SIZE, rng() * SIZE, rng()] as const);
      for (let y = 0; y < SIZE; y++) {
        for (let x = 0; x < SIZE; x++) {
          const d = seeds
            .map(([sx, sy, tone]) => {
              const dx = Math.min(Math.abs(x + 0.5 - sx), SIZE - Math.abs(x + 0.5 - sx));
              const dy = Math.min(Math.abs(y + 0.5 - sy), SIZE - Math.abs(y + 0.5 - sy));
              return { dist: Math.hypot(dx, dy), tone, up: y + 0.5 - sy, left: x + 0.5 - sx };
            })
            .sort((a, b) => a.dist - b.dist);
          const [first, second] = d;
          if (first === undefined || second === undefined) continue;
          if (second.dist - first.dist < 0.7) {
            r.set(x, y, pick(STONE, 0));
            continue;
          }
          const lit = first.up < -1.2 || first.left < -1.6 ? 0.25 : first.up > 1.4 ? -0.2 : 0;
          r.set(x, y, pick(STONE, 0.4 + first.tone * 0.4 + lit + (rng() - 0.5) * 0.15));
        }
      }
    },
  },
  {
    name: "planks",
    draw: (r, rng) => {
      const wood = ramp("#5c3a1e", "#7a4f2a", "#93633a", "#a8794a", "#bb8d58");
      for (let board = 0; board < 4; board++) {
        const base = 0.45 + (rng() - 0.5) * 0.2;
        const seam = board % 2 === 0 ? 4 + Math.floor(rng() * 3) : 10 + Math.floor(rng() * 3);
        for (let y = board * 4; y < board * 4 + 4; y++) {
          for (let x = 0; x < SIZE; x++) {
            let t = base + (rng() - 0.5) * 0.18;
            if (y === board * 4 + 3) t = 0.05;
            else if (y === board * 4) t += 0.18;
            if (x === seam && y !== board * 4 + 3) t = 0.12;
            r.set(x, y, pick(wood, t));
          }
        }
        // grain streaks
        for (let g = 0; g < 2; g++) {
          const y = board * 4 + 1 + Math.floor(rng() * 2);
          const x0 = Math.floor(rng() * 12);
          for (let x = x0; x < x0 + 3 + Math.floor(rng() * 3); x++) {
            if (x !== seam) r.set(x % SIZE, y, pick(wood, base - 0.22));
          }
        }
      }
    },
  },
  {
    name: "log",
    draw: (r, rng) => {
      const ring = ramp("#7a5232", "#9a6c42", "#b88a58", "#cfa36b");
      const bark = ramp("#2e1d12", "#3f2918", "#523621");
      for (let y = 0; y < SIZE; y++) {
        for (let x = 0; x < SIZE; x++) {
          const edge = Math.min(x, y, SIZE - 1 - x, SIZE - 1 - y);
          if (edge === 0) {
            r.set(x, y, pick(bark, rng()));
            continue;
          }
          const d =
            Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)) * 0.7 +
            Math.hypot(x - 7.5, y - 7.5) * 0.3;
          const band = Math.floor(d) % 2 === 0;
          r.set(x, y, pick(ring, (band ? 0.75 : 0.35) + (rng() - 0.5) * 0.25));
        }
      }
    },
  },
  {
    name: "dirt",
    draw: (r, rng) => {
      noisy(r, rng, ramp("#4a3020", "#5e3d27", "#704a30", "#82593b", "#94693f"), 0.45);
      for (let i = 0; i < 6; i++) {
        r.set(Math.floor(rng() * SIZE), Math.floor(rng() * SIZE), hex("#a37c58"));
      }
    },
  },
  {
    name: "grass",
    draw: (r, rng) => {
      noisy(r, rng, ramp("#3f6b2c", "#4c7d33", "#5a903b", "#68a344", "#7ab650"), 0.5, 1);
      for (let i = 0; i < 8; i++) {
        r.set(Math.floor(rng() * SIZE), Math.floor(rng() * SIZE), hex("#8fcb5f"));
      }
    },
  },
  {
    name: "sand",
    draw: (r, rng) => {
      noisy(r, rng, ramp("#c9b37c", "#d6c088", "#dfca94", "#e7d4a0", "#efdeb0"), 0.55, 1);
    },
  },
  {
    name: "snow",
    draw: (r, rng) => {
      noisy(r, rng, ramp("#d9d4e6", "#e4e0ef", "#eeebf6", "#f6f4fb", "#ffffff"), 0.3, 2);
    },
  },
  {
    name: "bricks",
    draw: (r, rng) => {
      const brick = ramp("#6e2f26", "#86392d", "#9c4535", "#b0533f");
      const mortar = ramp("#8f8794", "#a29ba6", "#b3adb6");
      for (let y = 0; y < SIZE; y++) {
        const row = Math.floor(y / 4);
        const offset = row % 2 === 0 ? 0 : 4;
        for (let x = 0; x < SIZE; x++) {
          const inRow = y % 4;
          const inBrick = (x + offset) % 8;
          if (inRow === 3 || inBrick === 7) {
            r.set(x, y, pick(mortar, rng()));
          } else {
            const lit = inRow === 0 ? 0.2 : inRow === 2 ? -0.15 : 0;
            r.set(x, y, pick(brick, 0.5 + lit + (rng() - 0.5) * 0.35));
          }
        }
      }
    },
  },
  {
    name: "iron_block",
    draw: (r, rng) => {
      const metal = ramp("#8a8794", "#a6a3ae", "#bebbc6", "#d4d2da", "#e8e6ee");
      for (let y = 0; y < SIZE; y++) {
        for (let x = 0; x < SIZE; x++) {
          let t = 0.55 + (rng() - 0.5) * 0.1;
          if (x === 0 || y === 0) t = 1;
          else if (x === SIZE - 1 || y === SIZE - 1) t = 0;
          else if (x === 1 || y === 1) t = 0.8;
          else if (x === SIZE - 2 || y === SIZE - 2) t = 0.25;
          r.set(x, y, pick(metal, t));
        }
      }
      for (const [x, y] of [
        [3, 3],
        [12, 3],
        [3, 12],
        [12, 12],
      ] as const) {
        r.set(x, y, pick(metal, 0.15));
        r.set(x - 1, y - 1, pick(metal, 0.95));
      }
    },
  },
  {
    name: "obsidian",
    draw: (r, rng) => {
      noisy(r, rng, ramp("#0c0814", "#140d22", "#1c1230", "#26183f", "#33204f"), 0.35, 1);
      for (let i = 0; i < 6; i++) {
        const x = Math.floor(rng() * 14);
        const y = Math.floor(rng() * 14);
        r.set(x, y, hex("#6b3f9e"));
        r.set(x + 1, y, hex("#4a2a70"));
        r.set(x, y + 1, hex("#3a2158"));
      }
    },
  },
  {
    name: "amethyst",
    draw: (r, rng) => {
      const purple = ramp("#4a2470", "#6a3596", "#8a4cbf", "#a966de", "#c98cf2", "#e7c4fb");
      for (let y = 0; y < SIZE; y++) {
        for (let x = 0; x < SIZE; x++) {
          const facet = ((x + y * 2) % 7) / 6;
          const shard = ((x * 2 - y + 32) % 9) / 8;
          const t = 0.15 + facet * 0.35 + shard * 0.3 + (rng() - 0.5) * 0.12;
          r.set(x, y, pick(purple, t));
        }
      }
      for (let i = 0; i < 5; i++) {
        r.set(Math.floor(rng() * SIZE), Math.floor(rng() * SIZE), pick(purple, 1));
      }
    },
  },
  {
    name: "diamond_ore",
    draw: (r, rng) => {
      noisy(r, rng, STONE, 0.3);
      ore(r, rng, ramp("#1d5d63", "#2fa3ab", "#53d6dd", "#9ef2f3", "#e8ffff"), 4);
    },
  },
  {
    name: "gold_ore",
    draw: (r, rng) => {
      noisy(r, rng, STONE, 0.3);
      ore(r, rng, ramp("#6b4a10", "#b8861c", "#e5b52e", "#f7d65a", "#fff2a8"), 5);
    },
  },
  {
    name: "emerald_ore",
    draw: (r, rng) => {
      noisy(r, rng, STONE, 0.3);
      ore(r, rng, ramp("#0f4a26", "#178a43", "#22c260", "#6ee89a", "#d2ffe2"), 3);
    },
  },
];

/** Renders one block (seeded by its position in the list, so it never changes by accident). */
export function renderBlock(block: Block): Raster {
  const r = new Raster(SIZE, SIZE);
  const seed = [...block.name].reduce(
    (h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619),
    2166136261,
  );
  block.draw(r, createRng(seed >>> 0));
  return r;
}

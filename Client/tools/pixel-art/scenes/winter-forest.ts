/* Founder waving in a snowy violet night forest next to a lit pine with presents. */
import { compose } from "../lib/compose.ts";
import { PALETTE as P } from "../lib/palette.ts";
import { FOUNDER_NIGHT_LIGHT, renderPlayers } from "../lib/player.ts";
import { Raster, mix, withAlpha } from "../lib/raster.ts";
import { DENSITY, type Scene } from "../lib/scene.ts";
import {
  aurora,
  createRng,
  drawFlakes,
  fillBelow,
  peakLine,
  gift,
  glow,
  groundShadow,
  halo,
  moon,
  mountains,
  outline,
  pine,
  ridgeLine,
  snowflakes,
  sparkle,
  stars,
  verticalGradient,
  vignette,
} from "../lib/scenery.ts";

const W = 300;
const H = 170;
/** Background grid: 2 CSS px per art pixel. */
const BG = 2;

function lightedPine(r: Raster, cx: number, baseY: number, height: number, seed: number): void {
  const rng = createRng(seed);
  pine(
    r,
    cx,
    baseY,
    height,
    { dark: P.pineDark, mid: P.pineMid, snow: P.snowShade, trunk: P.trunk },
    rng,
  );
  const bulbs = [P.gold, P.pink, P.accentLight, P.mint, P.red];
  for (let i = 0; i < 18; i++) {
    const t = 0.16 + (i / 18) * 0.74;
    const y = Math.round(baseY - height + t * height * 0.86);
    const half = Math.max(1, Math.floor(t * height * 0.3));
    const x = cx - half + 1 + Math.floor(rng() * (half * 2 - 1));
    const color = bulbs[i % bulbs.length] ?? P.gold;
    glow(r, x + 0.5, y + 0.5, 3.5, color, 0.5, 3);
    r.set(x, y, color);
  }
  const top = baseY - height - 2;
  glow(r, cx, top + 0.5, 8, P.gold, 0.55);
  sparkle(r, cx, top, 2, withAlpha(P.gold, 235), P.white);
}

export const winterForest: Scene = {
  name: "winter-forest",
  description: "Founder waving in a snowy violet night forest next to a lit pine with presents",
  width: W,
  height: H,
  render({ skin }) {
    const w = W / BG;
    const h = H / BG;
    const bg = new Raster(w, h);
    const rng = createRng(2026_12);

    verticalGradient(bg, [
      { at: 0, color: P.night0 },
      { at: 0.35, color: P.night1 },
      { at: 0.62, color: P.night3 },
      { at: 0.8, color: P.night4 },
      { at: 1, color: P.night4 },
    ]);
    stars(bg, rng, 70, [P.snow, P.accentPale, P.accentLight], [0, 0, w, 48]);
    aurora(bg, rng, 30, 22, [P.mint, P.accent], 0.42);
    aurora(bg, rng, 22, 16, [P.pink, P.accentDeep], 0.3);
    moon(bg, 128, 15, 6, P.accentPale, P.night2);

    mountains(
      bg,
      peakLine(createRng(4), w, 58, 8, 26, 0.05, 1.5),
      mix(P.night2, P.night3, 0.6),
      mix(P.snowDeep, P.accentPale, 0.3),
      8,
    );
    fillBelow(bg, peakLine(createRng(7), w, 64, 7, 16, 0.3), P.night2);
    fillBelow(bg, peakLine(createRng(8), w, 69, 4, 12, 0.4), P.pineDark);

    const ground = ridgeLine(rng, w, 71, 3, 0.4);
    for (let x = 0; x < w; x++) {
      const top = ground[x] ?? 71;
      for (let y = top; y < h; y++) {
        const t = Math.min(1, ((y - 68) / (h - 68)) * 1.3);
        bg.set(x, y, y === top ? P.snow : mix(P.snowDeep, P.snowShade, t));
      }
    }
    const drift = createRng(12);
    for (let i = 0; i < 26; i++) {
      const y = 73 + Math.floor(drift() * (h - 73));
      const x = Math.floor(drift() * w);
      const len = 3 + Math.floor(drift() * 9);
      bg.fillRect(x, y, len, 1, withAlpha(drift() > 0.5 ? P.snow : P.snowDeep, 150));
    }
    for (let i = 0; i < 30; i++) {
      bg.set(Math.floor(drift() * w), 72 + Math.floor(drift() * (h - 72)), P.white);
    }
    glow(bg, 44, 60, 44, P.accent, 0.28);

    const near = createRng(99);
    const nearColors = { dark: P.night0, mid: P.pineDark, snow: P.snowDeep, trunk: P.night0 };
    pine(bg, 4, 90, 60, nearColors, near);
    pine(bg, 146, 90, 50, nearColors, near);

    lightedPine(bg, 17, 78, 36, 5);
    gift(bg, 22, 80, 6, 5, P.accentDark, P.gold);
    gift(bg, 8, 81, 5, 4, P.magenta, P.snow);
    groundShadow(bg, 44, 79.5, 11, 2.2, withAlpha(P.accentDeep, 170));

    // Player on the 1-CSS-px grid: three pixels per skin texel.
    const figure = renderPlayers(skin, {
      width: W,
      height: H,
      camera: { yaw: 0, pitch: 5, scale: 3 },
      lighting: FOUNDER_NIGHT_LIGHT,
      innerLine: withAlpha(P.outline, 220),
      figures: [
        {
          at: [88, 159],
          turn: 24,
          pose: {
            parts: {
              head: { pitch: 6, yaw: 10 },
              leftArm: { roll: 140, pitch: 18 },
              rightArm: { roll: -6, pitch: 10 },
              rightLeg: { pitch: 7 },
              leftLeg: { pitch: -6 },
            },
          },
        },
      ],
    });

    const fx = new Raster(w, h);
    drawFlakes(fx, snowflakes(createRng(31), 80, w, h, 3), P.snow);
    const shade = new Raster(w, h);
    vignette(shade, 0.55, P.night0);

    return compose(W * DENSITY, H * DENSITY, [
      { raster: bg, factor: BG * DENSITY },
      { raster: halo(figure, P.accentLight, 5, 0.55), factor: DENSITY },
      { raster: outline(figure, P.outline), factor: DENSITY },
      { raster: fx, factor: BG * DENSITY },
      { raster: shade, factor: BG * DENSITY },
    ]);
  },
};

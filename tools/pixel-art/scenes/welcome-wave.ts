/*
 * Welcome card: the founder waves from a hill on the right under a violet evening sky; the left
 * half stays calm for the launcher's caption ("Willkommen" / "beim Nyron Client").
 */
import { compose } from "../lib/compose.ts";
import { PALETTE as P } from "../lib/palette.ts";
import { FOUNDER_NIGHT_LIGHT, renderPlayers } from "../lib/player.ts";
import { Raster, mix, withAlpha } from "../lib/raster.ts";
import { DENSITY, type Scene } from "../lib/scene.ts";
import {
  aurora,
  createRng,
  fillBelow,
  glow,
  groundShadow,
  halo,
  mountains,
  outline,
  peakLine,
  ridgeLine,
  sparkle,
  stars,
  verticalGradient,
  vignette,
} from "../lib/scenery.ts";

const W = 300;
const H = 150;
/** Background grid: 2 CSS px per art pixel. */
const BG = 2;
/** Where the founder stands (CSS px, feet). */
const FEET_X = 222;
const FEET_Y = 128;

export const welcomeWave: Scene = {
  name: "welcome-wave",
  description:
    "Founder waving from a hill under a violet evening sky, calm left half for a caption",
  width: W,
  height: H,
  render({ skin }) {
    const w = W / BG;
    const h = H / BG;
    const bg = new Raster(w, h);

    verticalGradient(bg, [
      { at: 0, color: P.night0 },
      { at: 0.4, color: P.night1 },
      { at: 0.7, color: P.night3 },
      { at: 0.88, color: mix(P.night4, P.accentDeep, 0.6) },
      { at: 1, color: P.accentDeep },
    ]);
    stars(bg, createRng(11), 46, [P.snow, P.accentPale, P.accentLight], [0, 0, w, 44]);
    aurora(bg, createRng(3), 20, 16, [P.pink, P.accent], 0.4);
    // the evening light sits behind the founder, the caption side stays darker
    glow(bg, FEET_X / BG, 56, 52, P.pink, 0.2);
    sparkle(bg, 122, 10, 2, withAlpha(P.accentPale, 235), P.white);
    sparkle(bg, 40, 6, 1, withAlpha(P.accentLight, 220), P.white);

    mountains(
      bg,
      peakLine(createRng(4), w, 62, 5, 16, 0.04, 1.6),
      mix(P.night2, P.night3, 0.7),
      mix(P.night4, P.accentDark, 0.5),
      4,
    );
    fillBelow(bg, ridgeLine(createRng(8), w, 63, 5, 0.45), P.night2);

    // the founder's hill: a soft mound under the feet, lit rim along the top
    const peakX = FEET_X / BG;
    const peakY = FEET_Y / BG;
    const base = ridgeLine(createRng(21), w, 70, 2, 0.4);
    const hill = base.map((y, x) => {
      const d = Math.min(1, Math.abs(x - peakX) / 44);
      const mound = peakY + (1 - Math.cos(d * Math.PI)) * 0.5 * (72 - peakY);
      return Math.round(Math.min(y, mound));
    });
    for (let x = 0; x < w; x++) {
      const top = hill[x] ?? 70;
      for (let y = top; y < h; y++) {
        const depth = y - top;
        const body = mix(P.night2, P.night0, Math.min(1, depth / 8));
        bg.set(x, y, depth === 0 ? P.accentLight : depth === 1 ? P.accentDark : body);
      }
    }
    groundShadow(bg, FEET_X / BG, FEET_Y / BG - 0.5, 9, 1.6, withAlpha(P.night0, 200));

    // Player on the 1-CSS-px grid: three pixels per skin texel.
    const figure = renderPlayers(skin, {
      width: W,
      height: H,
      camera: { yaw: 0, pitch: 5, scale: 3 },
      lighting: FOUNDER_NIGHT_LIGHT,
      innerLine: withAlpha(P.outline, 220),
      figures: [
        {
          at: [FEET_X, FEET_Y],
          turn: -22,
          pose: {
            parts: {
              head: { pitch: 6, yaw: -10, roll: 4 },
              rightArm: { roll: -148, pitch: 16 },
              leftArm: { roll: 8, pitch: 8 },
              rightLeg: { pitch: 6 },
              leftLeg: { pitch: -5 },
            },
          },
        },
      ],
    });

    // two small arcs beside the waving hand: "(" shapes on the background grid
    const strokes = new Raster(w, h);
    const arcs: [number, number, number][] = [
      [91, 17, 4],
      [88, 15, 7],
    ];
    for (const [x, y, len] of arcs) {
      for (let i = 0; i < len; i++) {
        const bend = i === 0 || i === len - 1 ? 1 : 0;
        strokes.set(x + bend, y + i, withAlpha(P.accentPale, 230));
      }
    }

    const shade = new Raster(w, h);
    vignette(shade, 0.5, P.night0);

    return compose(W * DENSITY, H * DENSITY, [
      { raster: bg, factor: BG * DENSITY },
      { raster: halo(figure, P.accentLight, 4, 0.5), factor: DENSITY },
      { raster: outline(figure, P.outline), factor: DENSITY },
      { raster: strokes, factor: BG * DENSITY },
      { raster: shade, factor: BG * DENSITY },
    ]);
  },
};

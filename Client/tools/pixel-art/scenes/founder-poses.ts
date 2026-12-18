/* The founder four times – waving, jumping, pointing, cheering – on a neon stage over a grid. */
import { compose } from "../lib/compose.ts";
import { PALETTE as P } from "../lib/palette.ts";
import { type Figure, type Lighting, renderPlayers } from "../lib/player.ts";
import { Raster, type Rgba, mix, withAlpha } from "../lib/raster.ts";
import { DENSITY, type Scene } from "../lib/scene.ts";
import {
  bayer,
  createRng,
  drawFlakes,
  glow,
  halo,
  line,
  outline,
  snowflakes,
  stars,
  verticalGradient,
  vignette,
} from "../lib/scenery.ts";

const W = 300;
const H = 150;
const BG = 2;

const STAGE_LIGHT: Lighting = {
  key: [-0.4, 0.8, 0.6],
  ambient: 0.55,
  rim: { direction: [0.7, 0.3, -0.6], color: [255, 111, 207, 255], strength: 0.55 },
  shadowLift: [50, 34, 70, 255],
  steps: 10,
};

/** Perspective floor grid below the horizon, converging on the centre. */
function gridFloor(r: Raster, horizon: number, color: Rgba): void {
  const cx = Math.floor(r.width / 2);
  const depth = r.height - horizon;
  // rows bunch up towards the horizon
  for (let k = 1; k <= 7; k++) {
    const y = horizon + Math.round(depth * Math.pow(k / 7, 1.9));
    const fade = withAlpha(color, 70 + 150 * (k / 7));
    for (let x = 0; x < r.width; x++) r.blend(x, y, fade);
  }
  // columns fan out from the vanishing point
  for (let k = -9; k <= 9; k++) {
    line(r, cx + k * 3, horizon, cx + k * 22, r.height + 6, withAlpha(color, 150));
  }
  for (let x = 0; x < r.width; x++) r.blend(x, horizon, withAlpha(P.accentLight, 220));
}

/** Low slab with a glowing front edge, centred, top face from y0 to y1. */
function stage(r: Raster, x0: number, x1: number, y0: number, y1: number, depth: number): void {
  for (let y = y0; y <= y1; y++) {
    const f = (y - y0) / Math.max(1, y1 - y0);
    const inset = Math.round((1 - f) * 6);
    for (let x = x0 + inset; x <= x1 - inset; x++) {
      const checker = ((x >> 2) + (y >> 1)) % 2 === 0;
      r.set(x, y, mix(P.night2, P.night3, checker ? 0.55 : 0.3 + f * 0.3));
    }
  }
  for (let x = x0; x <= x1; x++) {
    const t = (x - x0) / (x1 - x0);
    const edge = mix(P.accent, P.pink, t);
    r.set(x, y1, mix(edge, P.white, 0.35));
    for (let y = y1 + 1; y <= y1 + depth; y++) {
      r.set(x, y, mix(P.night1, edge, bayer(x, y) < 0.25 ? 0.35 : 0.12));
    }
  }
  glow(r, (x0 + x1) / 2, y1, (x1 - x0) * 0.55, P.accent, 0.35);
}

export const founderPoses: Scene = {
  name: "founder-poses",
  description:
    "The founder four times (waving, jumping, pointing, cheering) on a neon stage over a grid",
  width: W,
  height: H,
  render({ skin }) {
    const w = W / BG;
    const h = H / BG;
    const bg = new Raster(w, h);
    const horizon = 44;

    verticalGradient(
      bg,
      [
        { at: 0, color: P.night0 },
        { at: 0.5, color: P.night2 },
        { at: 0.75, color: mix(P.night4, P.accentDeep, 0.5) },
        { at: 1, color: P.accentDeep },
      ],
      4,
      0,
      horizon,
    );
    verticalGradient(
      bg,
      [
        { at: 0, color: P.night2 },
        { at: 1, color: P.night0 },
      ],
      4,
      horizon,
      h,
    );
    stars(bg, createRng(5), 40, [P.snow, P.accentPale, P.pink], [0, 0, w, horizon - 6]);
    glow(bg, w / 2, horizon, 60, P.pink, 0.22);
    gridFloor(bg, horizon, P.accent);
    stage(bg, 14, w - 14, 58, 64, 4);

    const at = (x: number): [number, number] => [x, 123];
    const figures: Figure[] = [
      {
        at: at(62),
        turn: 18,
        pose: {
          parts: {
            leftArm: { roll: 150, pitch: 15 },
            rightArm: { roll: -8 },
            head: { yaw: 10, pitch: 5 },
          },
        },
      },
      {
        at: at(122),
        turn: -6,
        pose: {
          lift: [0, 7, 0],
          parts: {
            rightArm: { roll: -148, pitch: 6 },
            leftArm: { roll: 148, pitch: 6 },
            rightLeg: { pitch: 28 },
            leftLeg: { pitch: -18, roll: 6 },
            head: { pitch: 12 },
          },
        },
      },
      {
        at: at(180),
        turn: -22,
        pose: {
          body: { roll: -3 },
          parts: {
            rightArm: { pitch: 95, yaw: -10 },
            leftArm: { roll: 25, pitch: -10 },
            head: { yaw: -12, roll: 6 },
            leftLeg: { roll: 8 },
          },
        },
      },
      {
        at: at(238),
        turn: -30,
        pose: {
          parts: {
            rightArm: { roll: -110 },
            leftArm: { roll: 110 },
            head: { pitch: 8, roll: -8 },
            rightLeg: { roll: -6 },
            leftLeg: { roll: 6 },
          },
        },
      },
    ];
    const players = renderPlayers(skin, {
      width: W,
      height: H,
      camera: { yaw: 0, pitch: 6, scale: 2 },
      lighting: STAGE_LIGHT,
      innerLine: withAlpha(P.outline, 220),
      figures,
    });

    const fx = new Raster(w, h);
    drawFlakes(fx, snowflakes(createRng(9), 34, w, h, 2), P.accentPale);
    const shade = new Raster(w, h);
    vignette(shade, 0.5, P.night0);

    return compose(W * DENSITY, H * DENSITY, [
      { raster: bg, factor: BG * DENSITY },
      { raster: halo(players, P.pink, 3, 0.45), factor: DENSITY },
      { raster: outline(players, P.outline), factor: DENSITY },
      { raster: fx, factor: BG * DENSITY },
      { raster: shade, factor: BG * DENSITY },
    ]);
  },
};

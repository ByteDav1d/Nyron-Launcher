/* Slim seasonal strip: string lights, a snow bank, the founder waving from the left edge. */
import { compose } from "../lib/compose.ts";
import { PALETTE as P } from "../lib/palette.ts";
import { FOUNDER_NIGHT_LIGHT, renderPlayers } from "../lib/player.ts";
import { Raster, type Rgba, mix, withAlpha } from "../lib/raster.ts";
import { DENSITY, type Scene } from "../lib/scene.ts";
import {
  createRng,
  drawFlakes,
  gift,
  glow,
  halo,
  outline,
  pine,
  snowflakes,
  stars,
  verticalGradient,
  vignette,
} from "../lib/scenery.ts";

const W = 300;
const H = 60;
const BG = 2;

/** Garland between hooks with coloured bulbs hanging from the wire. */
function stringLights(r: Raster, top: number, hooks: number[], sag: number, colors: Rgba[]): void {
  const wire = mix(P.night3, P.snowDeep, 0.25);
  let bulb = 0;
  for (let i = 0; i + 1 < hooks.length; i++) {
    const x0 = hooks[i] ?? 0;
    const x1 = hooks[i + 1] ?? r.width;
    for (let x = x0; x <= x1; x++) {
      const f = (x - x0) / Math.max(1, x1 - x0);
      const y = Math.round(top + sag * 4 * f * (1 - f));
      r.set(x, y, wire);
      if ((x - x0) % 6 === 3 && x < x1 - 1) {
        const color = colors[bulb % colors.length] ?? P.gold;
        bulb++;
        glow(r, x + 0.5, y + 3, 5, color, 0.55, 3);
        r.set(x, y + 1, mix(wire, P.snow, 0.3));
        r.fillRect(x, y + 2, 1, 2, color);
        r.set(x, y + 2, mix(color, P.white, 0.55));
      }
    }
  }
}

export const holidayStrip: Scene = {
  name: "holiday-strip",
  description:
    "Seasonal strip with string lights, a snow bank and the founder waving from the left",
  width: W,
  height: H,
  render({ skin }) {
    const w = W / BG;
    const h = H / BG;
    const bg = new Raster(w, h);
    const rng = createRng(1224);

    verticalGradient(
      bg,
      [
        { at: 0, color: P.night1 },
        { at: 0.6, color: P.night2 },
        { at: 1, color: P.night4 },
      ],
      4,
    );
    stars(bg, rng, 26, [P.snow, P.accentPale], [0, 4, w, 18]);
    glow(bg, 22, 18, 26, P.accent, 0.3);

    const treeRng = createRng(3);
    const treeColors = { dark: P.pineDark, mid: P.pineMid, snow: P.snowShade, trunk: P.trunk };
    pine(bg, 132, 27, 17, treeColors, treeRng);
    pine(bg, 143, 28, 22, treeColors, treeRng);
    gift(bg, 122, 27, 5, 4, P.accentDark, P.gold);

    // snow bank along the bottom edge
    for (let x = 0; x < w; x++) {
      const top = 25 + Math.round(Math.sin(x * 0.11) * 1.2 + Math.sin(x * 0.31) * 0.6);
      for (let y = top; y < h; y++) {
        bg.set(x, y, y === top ? P.snow : mix(P.snowShade, P.snowDeep, (y - top) / 4));
      }
    }

    stringLights(bg, 1, [-4, 24, 52, 80, 108, 136, 156], 4, [
      P.gold,
      P.pink,
      P.mint,
      P.accentLight,
      P.red,
    ]);

    const figure = renderPlayers(skin, {
      width: W,
      height: H,
      camera: { yaw: 0, pitch: 4, scale: 3 },
      lighting: FOUNDER_NIGHT_LIGHT,
      innerLine: withAlpha(P.outline, 220),
      figures: [
        {
          at: [46, 112],
          turn: 16,
          pose: {
            parts: {
              head: { pitch: 4, yaw: 6, roll: -4 },
              leftArm: { roll: 150, pitch: 10 },
              rightArm: { roll: -10 },
            },
          },
        },
      ],
    });

    const fx = new Raster(w, h);
    drawFlakes(fx, snowflakes(createRng(77), 26, w, h, 2), P.snow);
    const shade = new Raster(w, h);
    vignette(shade, 0.35, P.night0);

    return compose(W * DENSITY, H * DENSITY, [
      { raster: bg, factor: BG * DENSITY },
      { raster: halo(figure, P.accentLight, 4, 0.5), factor: DENSITY },
      { raster: outline(figure, P.outline), factor: DENSITY },
      { raster: fx, factor: BG * DENSITY },
      { raster: shade, factor: BG * DENSITY },
    ]);
  },
};

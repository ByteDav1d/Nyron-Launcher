/*
 * Welcome card (300×150 CSS, 600×300 PNG): big "WELCOME" lettering with "NYRON LAUNCHER" below
 * on the left, the founder waving on a hill on the right, aurora night sky behind.
 * Render: node ~/.claude/skills/byte-nyron-launcher-art/scripts/render.mjs tools/pixel-art/motifs/welcome-banner.mjs
 *   --out apps/launcher/src/assets/art --skins tools/pixel-art/skins
 */
const SKIN = "ByteDav1d";
const TITLE = "WELCOME";
const SUBTITLE = "Nyron Launcher";
/** The launcher's own faces (apps/launcher/src/styles/fonts.css), read from the .woff files. */
const FONTS = "/../../../apps/launcher/node_modules/@fontsource/";
const W = 300;
const H = 150;
const BG = 2;
const OUT = 2;
const FEET = [236, 128]; // figure grid

const WAVE = {
  parts: {
    leftArm: { roll: 150, pitch: 15 },
    rightArm: { roll: -8 },
    head: { yaw: -8, pitch: 5 },
  },
};

export default async (px, ctx) => {
  const skin = await ctx.skin(SKIN);
  const accent = px.ramp("#c45ff0", 7);
  const rim = accent[5]; // Nyron violet only (tokens.css), no second hue
  const ink = px.hex("#0d0716");
  const night = [
    px.hex("#07040c"),
    px.hex("#120a1d"),
    px.hex("#1f1031"),
    px.hex("#2e1748"),
    px.hex("#45215f"),
  ];

  // background, coarse grid
  const w = W / BG;
  const h = H / BG;
  const rng = px.createRng(21);
  const bg = new px.Raster(w, h);
  px.verticalGradient(
    bg,
    [
      { at: 0, color: night[0] },
      { at: 0.45, color: night[2] },
      { at: 0.8, color: night[4] },
      { at: 1, color: accent[1] },
    ],
    4,
    0,
    h,
  );
  px.stars(bg, rng, 45, [px.hex("#f4eefb"), accent[6], px.hex("#bbadcf")], [0, 0, w, 40]);
  px.aurora(bg, rng, 26, 20, [accent[6], accent[3]], 0.8);
  px.aurora(bg, rng, 36, 12, [accent[4], accent[1]], 0.5);
  px.moon(bg, 132, 11, 4.5, px.hex("#f4eefb"), night[3]);

  const far = px.peakLine(rng, w, 56, 6, 18, 0.07, 1.4);
  px.mountains(
    bg,
    far,
    px.mix(night[1], night[2], 0.5),
    px.mix(night[4], accent[4], 0.45),
    3,
  ); // darker than the sky behind
  const near = px.ridgeLine(rng, w, 62, 5, 0.5);
  px.fillBelow(bg, near, night[0], {
    color: px.mix(night[3], accent[3], 0.5),
    depth: 1,
  });
  // hill the figure stands on (right), rising above the near ridge
  for (let x = 80; x < w; x++) {
    const top = Math.round(
      FEET[1] / BG + Math.pow(x - FEET[0] / BG, 2) * 0.012,
    ); // crest under the feet
    for (let y = Math.max(0, top); y < h; y++)
      bg.set(
        x,
        y,
        y === top
          ? px.mix(night[3], accent[4], 0.6)
          : px.mix(night[0], night[1], 0.5),
      );
  }
  px.groundShadow(bg, FEET[0] / BG, FEET[1] / BG, 6, 1, px.withAlpha(ink, 170));
  px.glow(bg, FEET[0] / BG, FEET[1] / BG - 16, 24, accent[4], 0.12);

  // founder, fine grid
  const players = px.renderPlayers(skin, {
    width: W,
    height: H,
    camera: { yaw: 0, pitch: 6, scale: 2 },
    lighting: px.nightLight(rim),
    innerLine: px.withAlpha(ink, 220),
    figures: [{ at: FEET, turn: -20, pose: WAVE }],
  });

  // lettering, fine grid: 3D title with a subtitle underneath
  const text = new px.Raster(W, H);
  const display = px.loadFont(ctx.dir + FONTS + "silkscreen/files/silkscreen-latin-700-normal.woff");
  const body = px.loadFont(ctx.dir + FONTS + "monocraft/files/monocraft-latin-400-normal.woff");
  let title = px.fontText(display, TITLE, { scale: 4 });
  title = px.gradientFill(title, [accent[6], accent[5], accent[4]], false);
  title = px.bevel(title, px.hex("#ffffff"), accent[2], 0.35);
  title = px.extrude(title, 4, accent[2], accent[0]);
  title = px.stroke(title, ink, 1);
  title = px.dropShadow(title, 0, 3, px.withAlpha(ink, 150));
  const sub = px.stroke(px.fontText(body, SUBTITLE, { scale: 1, color: px.hex("#f4eefb") }), ink, 1);
  const tx = 18;
  const ty = 34;
  text.draw(title, tx, ty);
  text.draw(
    sub,
    tx + Math.round((title.width - sub.width) / 2),
    ty + title.height + 5,
  );

  const shade = new px.Raster(w, h);
  px.vignette(shade, 0.45, night[0]);

  return {
    "welcome-banner.png": px.compose(W * OUT, H * OUT, [
      { raster: bg, factor: BG * OUT },
      { raster: px.halo(players, rim, 3, 0.45), factor: OUT },
      { raster: px.outline(players, ink), factor: OUT },
      { raster: shade, factor: BG * OUT },
      { raster: text, factor: OUT },
    ]),
  };
};

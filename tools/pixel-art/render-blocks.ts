/*
 * Renders the block textures for profile icons. Usage:
 *   node tools/pixel-art/render-blocks.ts               16 × 16 PNGs into apps/launcher/src/assets/blocks
 *   node tools/pixel-art/render-blocks.ts --out <dir>   somewhere else, plus sheet.png (all blocks, 8× zoom)
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { BLOCKS, SIZE, renderBlock } from "./blocks/blocks.ts";
import { encodePng } from "./lib/png.ts";
import { Raster } from "./lib/raster.ts";

const here = dirname(fileURLToPath(import.meta.url));
const ZOOM = 8;
const GAP = 4;

function main(): void {
  const args = process.argv.slice(2);
  const at = args.indexOf("--out");
  const preview = at >= 0;
  const outDir = preview
    ? resolve(args[at + 1] ?? ".")
    : join(here, "..", "..", "apps", "launcher", "src", "assets", "blocks");
  mkdirSync(outDir, { recursive: true });

  const columns = 5;
  const rows = Math.ceil(BLOCKS.length / columns);
  const cell = SIZE * ZOOM + GAP;
  const sheet = new Raster(columns * cell + GAP, rows * cell + GAP, [12, 9, 18, 255]);
  BLOCKS.forEach((block, index) => {
    const image = renderBlock(block);
    writeFileSync(join(outDir, `${block.name}.png`), encodePng(image));
    const ox = GAP + (index % columns) * cell;
    const oy = GAP + Math.floor(index / columns) * cell;
    for (let y = 0; y < SIZE * ZOOM; y++) {
      for (let x = 0; x < SIZE * ZOOM; x++) {
        sheet.set(ox + x, oy + y, image.get(Math.floor(x / ZOOM), Math.floor(y / ZOOM)));
      }
    }
  });
  if (preview) writeFileSync(join(outDir, "sheet.png"), encodePng(sheet));
  console.log(`${String(BLOCKS.length)} blocks -> ${outDir}`);
}

try {
  main();
} catch (error: unknown) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}

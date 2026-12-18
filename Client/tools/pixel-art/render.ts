/*
 * Renders Nyron's pixel artwork. Usage:
 *   node tools/pixel-art/render.ts            all scenes
 *   node tools/pixel-art/render.ts <name>…    only these
 *   --out <folder>                            target (default apps/launcher/src/assets/art)
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { loadFounderSkin } from "./lib/founder.ts";
import { encodePng } from "./lib/png.ts";
import { DENSITY } from "./lib/scene.ts";
import { SCENES } from "./scenes/index.ts";

const here = dirname(fileURLToPath(import.meta.url));

function main(): void {
  const args = process.argv.slice(2);
  let outDir = join(here, "..", "..", "apps", "launcher", "src", "assets", "art");
  const names: string[] = [];
  for (let i = 0; i < args.length; i++) {
    const arg = args[i] ?? "";
    if (arg === "--out") {
      outDir = resolve(args[i + 1] ?? ".");
      i++;
    } else names.push(arg);
  }
  const wanted = names.length > 0 ? SCENES.filter((s) => names.includes(s.name)) : SCENES;
  if (names.length > 0 && wanted.length !== names.length) {
    const known = SCENES.map((s) => s.name).join(", ");
    throw new Error(`unknown scene in ${names.join(", ")} (known: ${known})`);
  }
  const skin = loadFounderSkin();
  mkdirSync(outDir, { recursive: true });
  for (const scene of wanted) {
    const started = Date.now();
    const image = scene.render({ skin });
    const expected = [scene.width * DENSITY, scene.height * DENSITY];
    if (image.width !== expected[0] || image.height !== expected[1]) {
      throw new Error(
        `${scene.name}: got ${String(image.width)}x${String(image.height)}, expected ${expected.join("x")}`,
      );
    }
    const file = join(outDir, `${scene.name}.png`);
    writeFileSync(file, encodePng(image));
    console.log(
      `${scene.name}: ${String(image.width)}x${String(image.height)} in ${String(Date.now() - started)} ms -> ${file}`,
    );
  }
}

try {
  main();
} catch (error: unknown) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}

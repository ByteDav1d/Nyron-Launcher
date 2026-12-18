// Copies the Blockbench-exported player animations from assets/animations/Alle Animationen
// into src/assets/animations with plain ASCII names and without pretty-printing (the clips are
// loaded lazily, one chunk each, so their size matters). Source files are never modified.
// Run: pnpm --filter @nyron/launcher animations
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const sourceDir = join(root, "..", "..", "assets", "animations", "Alle Animationen");
const outDir = join(root, "src", "assets", "animations");

/** Source file (German title) → output file. */
const FILES = {
  "Ruhig stehen und atmen.nyron.json": "idle.json",
  "Begrüßung mit Sprung und Winken.nyron.json": "welcome.json",
  "Umschauen.nyron.json": "glance.json",
  "Buch lesen im Lehnstuhl.nyron.json": "reading.json",
  "Buch lesen im Lehnstuhl.rig.json": "reading.rig.json",
  "Entspannen auf der Sonnenliege.nyron.json": "sunbreak.json",
  "Entspannen auf der Sonnenliege.rig.json": "sunbreak.rig.json",
  "Handyspiel.nyron.json": "phone.json",
  "Handyspiel.rig.json": "phone.rig.json",
  "Liegestütze.nyron.json": "pushups.json",
  "Liegestütze.rig.json": "pushups.rig.json",
};

mkdirSync(outDir, { recursive: true });
let total = 0;
for (const [from, to] of Object.entries(FILES)) {
  const text = JSON.stringify(JSON.parse(readFileSync(join(sourceDir, from), "utf8")));
  writeFileSync(join(outDir, to), `${text}\n`);
  total += text.length;
  console.log(`${to.padEnd(20)} ${(text.length / 1024).toFixed(1)} KiB`);
}
console.log(`total ${(total / 1024).toFixed(1)} KiB`);

// Packs the animations the website uses from the launcher's animation folder into resources/media/anim
// (docs/integrations/animationen.md, docs/integrations/medien.md). Clips are reduced to what the player reads,
// prop textures become PNG data, models and sprites are taken unchanged. Every file is gzip-compressed and
// scrambled (public/assets/js/anim/vault.js reverses it), so a copy saved from the browser is no usable
// model, clip or picture. Usage:
//   node tools/anim-assets.mjs <launcher>/assets/animations
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const source = process.argv[2];
if (!source) {
  console.error('Usage: node tools/anim-assets.mjs <launcher>/assets/animations');
  process.exit(2);
}
const target = join(import.meta.dirname, '..', 'resources', 'media', 'anim');
const all = join(source, 'Alle Animationen');
const web = join(source, 'we-animations', 'Website');
mkdirSync(target, { recursive: true });
for (const old of readdirSync(target).filter((name) => name.endsWith('.bin'))) rmSync(join(target, old));

/** Same salt and generator as vault.js. Changing either needs both files and a new run of this script. */
const SALT = 'nyron-media-1';

function seedOf(name) {
  let h = 0x811c9dc5;
  for (const ch of SALT + name) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

/** XOR with a mulberry32 key stream; applying it twice gives the input back. */
function scramble(bytes, name) {
  let state = seedOf(name);
  for (let i = 0; i < bytes.length; i += 4) {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    t = (t ^ (t >>> 14)) >>> 0;
    for (let k = 0; k < 4 && i + k < bytes.length; k++) bytes[i + k] ^= (t >>> (k * 8)) & 255;
  }
  return bytes;
}

let written = 0;
/** Writes resources/media/anim/<name>.bin, where name is the file name the player asks for (idle.json). */
function put(name, data) {
  if (!/^[a-z0-9-]+\.(json|png|glb)$/.test(name)) throw new Error(`Invalid media name ${name}`);
  const packed = scramble(new Uint8Array(gzipSync(data, { level: 9 })), name);
  writeFileSync(join(target, `${name}.bin`), packed);
  written += 1;
}

const BONES = ['root', 'body', 'head', 'rightArm', 'leftArm', 'rightLeg', 'leftLeg'];
const MIRROR = { rightArm: 'leftArm', leftArm: 'rightArm', rightLeg: 'leftLeg', leftLeg: 'rightLeg' };

/** Figure clips: id, source file, mirrored (left and right swapped, so the figure points to the left). */
const CLIPS = [
  ['idle', join(all, 'Ruhig stehen und atmen.nyron.json'), false],
  ['welcome', join(all, 'Begrüßung mit Sprung und Winken.nyron.json'), false],
  ['glance', join(all, 'Umschauen.nyron.json'), false],
  ['point', join(web, 'Figur', 'Auf den Knopf zeigen.nyron.json'), true],
  ['cheer', join(web, 'Figur', 'Freuen nach dem Download.nyron.json'), false],
  ['lost', join(web, 'Figur', 'Verlaufen mit Karte.nyron.json'), false],
  ['repair', join(web, 'Figur', 'Werkbank-Hämmern.nyron.json'), false],
  ['search', join(web, 'Figur', 'Suchen mit Lupe.nyron.json'), false],
  ['unbox', join(web, 'Figur', 'Paket auspacken.nyron.json'), false],
];

const FILES = [
  [join(web, 'Objekte', 'Schwebende Insel.glb'), 'island.glb'],
  [join(web, 'Objekte', 'Schwebende Insel - Winter.glb'), 'island-winter.glb'],
  [join(web, 'Objekte', 'Schlüssel.glb'), 'key.glb'],
  [join(web, 'Objekte', 'Buch.glb'), 'book.glb'],
  [join(web, 'Objekte', 'Truhe.glb'), 'chest.glb'],
  [join(web, 'Objekte', 'Zahnräder.glb'), 'gears.glb'],
  [join(web, 'Objekte', 'Figur auf Sockel.glb'), 'model.glb'],
  [join(web, 'Objekte', 'Farbpalette mit Pinsel.glb'), 'palette.glb'],
  [join(web, 'Partikel', 'Schneeflocke.png'), 'snow.png'],
  [join(web, 'Partikel', 'Glühwürmchen.png'), 'firefly.png'],
];

const round = (value, places) => Math.round(value * 10 ** places) / 10 ** places;

function keys(list, mirror, kind) {
  if (!Array.isArray(list) || list.length < 2) throw new Error('A channel needs at least two keys.');
  return list.map(([t, x, y, z]) => {
    if (![t, x, y, z].every(Number.isFinite)) throw new Error('A key is not numeric.');
    // Mirrored at x = 0: positions (-x, y, z), angles (x, -y, -z), scales unchanged.
    const m = mirror ? (kind === 'position' ? [-x, y, z] : kind === 'rotation' ? [x, -y, -z] : [x, y, z]) : [x, y, z];
    return [round(t, 5), round(m[0], 4), round(m[1], 4), round(m[2], 4)];
  });
}

function track(raw, mirror) {
  const out = { position: keys(raw.position, mirror, 'position') };
  if (raw.rotation) out.rotation = keys(raw.rotation, mirror, 'rotation');
  if (raw.scale) out.scale = keys(raw.scale, mirror, 'scale');
  return out;
}

const PNG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

function pngFromDataUri(dataUri) {
  const prefix = 'data:image/png;base64,';
  if (!dataUri.startsWith(prefix)) throw new Error('The prop texture is not a PNG.');
  const bytes = Buffer.from(dataUri.slice(prefix.length), 'base64');
  if (!bytes.subarray(0, 8).equals(PNG)) throw new Error('Not a PNG file.');
  return bytes;
}

for (const [id, file, mirror] of CLIPS) {
  const raw = JSON.parse(readFileSync(file, 'utf8'));
  if (raw.interpolation !== 'catmullrom' || raw.threeOrder !== 'ZYX' || raw.fps !== 24) throw new Error(`${id}: unexpected format`);
  const bones = {};
  for (const bone of BONES) {
    const from = mirror ? (MIRROR[bone] ?? bone) : bone;
    if (!raw.bones[from]) throw new Error(`${id}: bone ${from} is missing`);
    bones[bone] = track(raw.bones[from], mirror);
  }
  const clip = { duration: raw.duration, loop: raw.loop, bones };
  if (raw.rig) {
    const rig = JSON.parse(readFileSync(join(file, '..', raw.rig), 'utf8'));
    clip.props = {};
    for (const [name, group] of Object.entries(rig.groups)) {
      if (!raw.props?.[name]) throw new Error(`${id}: prop ${name} has no track`);
      if (group.parent !== null) throw new Error(`${id}: prop ${name} has a parent; the web player supports none`);
      clip.props[name] = track(raw.props[name], mirror);
    }
    clip.rig = { uv: rig.uv, groups: rig.groups };
    put(`${id}.png`, pngFromDataUri(rig.atlas));
  }
  put(`${id}.json`, Buffer.from(JSON.stringify(clip)));
}

for (const [from, to] of FILES) {
  const bytes = readFileSync(from);
  const magic = to.endsWith('.glb') ? bytes.readUInt32LE(0) === 0x46546c67 : bytes.subarray(0, 8).equals(PNG);
  if (!magic) throw new Error(`${from} is not the expected file type`);
  put(to, bytes);
}

// The figure wears the skin of the launcher's own artwork (launcher ADR 0011); its folder holds exactly one skin.
const skins = join(source, '..', '..', 'tools', 'pixel-art', 'skins');
const pngs = readdirSync(skins).filter((name) => name.endsWith('.png'));
if (pngs.length !== 1) throw new Error('Expected exactly one skin in tools/pixel-art/skins.');
const meta = JSON.parse(readFileSync(join(skins, pngs[0].replace(/\.png$/, '.json')), 'utf8'));
if (meta.size !== '64x64') throw new Error('The skin must be 64 x 64 pixels.');
put('figure-skin.png', readFileSync(join(skins, pngs[0])));
put('figure-skin.json', Buffer.from(JSON.stringify({ slim: meta.variant === 'slim' })));

console.log(`Wrote ${written} files to ${target}`);

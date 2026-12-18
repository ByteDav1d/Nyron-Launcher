// Loads the protected animation files (docs/integrations/medien.md): /m/<version>/anim/<name>.bin, served
// only to pages of this site. tools/anim-assets.mjs compressed and scrambled them; this reverses it in memory.

import { decodeBitmap } from './gl.js';

/** Same salt and generator as tools/anim-assets.mjs. */
const SALT = 'nyron-media-1';
const BASE = new URL(document.documentElement.dataset.media ?? '/m/', window.location.origin);

function seedOf(name) {
  let h = 0x811c9dc5;
  for (const ch of SALT + name) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

function unscramble(bytes, name) {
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

/** The original bytes of an animation file, e.g. loadBytes('idle.json'). */
export async function loadBytes(name) {
  const response = await fetch(new URL(`anim/${name}.bin`, BASE), { credentials: 'same-origin' });
  if (!response.ok) throw new Error(`${name}: ${response.status}`);
  const packed = unscramble(new Uint8Array(await response.arrayBuffer()), name);
  const stream = new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

export async function loadJson(name) {
  return JSON.parse(new TextDecoder().decode(await loadBytes(name)));
}

export async function loadImage(name) {
  return decodeBitmap(new Blob([await loadBytes(name)], { type: 'image/png' }));
}

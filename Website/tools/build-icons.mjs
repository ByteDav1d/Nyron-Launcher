// Builds public/assets/icons.svg (one <symbol> per icon) from the Iconify JSON packages that the
// launcher repository already has as dev dependencies. Runs locally with Node; the server needs no Node.
//
// Usage: node tools/build-icons.mjs [path-to-@iconify-json-folder]
// Default folder: the launcher in ../Client of the same repository (see DEFAULT_SOURCE).

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_SOURCE = resolve(root, '..', 'Client', 'apps', 'launcher', 'node_modules', '@iconify-json');
const source = resolve(process.argv[2] ?? DEFAULT_SOURCE);

// Sprite id => [set, icon name]. Keep this list and docs/DESIGN.md ("Icons") in sync.
const ICONS = {
  download: ['solar', 'download-minimalistic-bold'],
  'chevron-down': ['solar', 'alt-arrow-down-bold'],
  'chevron-right': ['solar', 'alt-arrow-right-bold'],
  globe: ['solar', 'global-bold'],
  menu: ['solar', 'hamburger-menu-bold'],
  close: ['solar', 'close-circle-bold'],
  success: ['solar', 'check-circle-bold'],
  info: ['solar', 'info-circle-bold'],
  warning: ['solar', 'danger-triangle-bold'],
  copy: ['solar', 'copy-bold'],
  link: ['solar', 'link-bold'],
  external: ['solar', 'square-arrow-right-up-bold'],
  'arrow-up': ['solar', 'arrow-up-bold'],
  box: ['solar', 'box-minimalistic-bold'],
  'shield-check': ['solar', 'shield-check-bold'],
  check: ['pixel', 'check'],
  spinner: ['svg-spinners', '180-ring'],
};

const sets = new Map();
function loadSet(name) {
  if (!sets.has(name)) {
    const icons = JSON.parse(readFileSync(join(source, name, 'icons.json'), 'utf8'));
    const info = JSON.parse(readFileSync(join(source, name, 'info.json'), 'utf8'));
    sets.set(name, { ...icons, info });
  }
  return sets.get(name);
}

function resolveIcon(set, name, depth = 0) {
  if (depth > 5) throw new Error(`Alias loop for ${name}`);
  const icon = set.icons[name];
  if (icon) return { ...icon, name };
  const alias = set.aliases?.[name];
  if (alias) {
    const parent = resolveIcon(set, alias.parent, depth + 1);
    return { ...parent, ...alias, body: parent.body, name };
  }
  throw new Error(`Icon not found: ${set.prefix}:${name}`);
}

function transformBody(icon) {
  // Iconify aliases may flip or rotate; none of the icons above use that, but refuse silently wrong output.
  if (icon.hFlip || icon.vFlip || icon.rotate) {
    throw new Error(`Transformed alias not supported: ${icon.name}`);
  }
  return icon.body;
}

const symbols = [];
const credits = new Map();
for (const [id, [setName, iconName]] of Object.entries(ICONS)) {
  const set = loadSet(setName);
  const icon = resolveIcon(set, iconName);
  const width = icon.width ?? set.width ?? 16;
  const height = icon.height ?? set.height ?? 16;
  const left = icon.left ?? set.left ?? 0;
  const top = icon.top ?? set.top ?? 0;
  symbols.push(`<symbol id="${id}" viewBox="${left} ${top} ${width} ${height}">${transformBody(icon)}</symbol>`);
  credits.set(setName, `${set.info.name} (${set.info.license.title}, ${set.info.author.name})`);
}

const header = [...credits.values()].map((c) => `  ${c}`).join('\n');
const svg = `<svg xmlns="http://www.w3.org/2000/svg">\n<!--\n Icons from:\n${header}\n Built by tools/build-icons.mjs\n-->\n${symbols.join('\n')}\n</svg>\n`;
const target = join(root, 'public', 'assets', 'icons.svg');
writeFileSync(target, svg);
console.log(`Wrote ${symbols.length} icons to ${target}`);
for (const credit of credits.values()) console.log(`  ${credit}`);

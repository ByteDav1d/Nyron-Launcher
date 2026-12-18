// Prints a releases.json entry (schema 1) for an installer file: size and SHA-256 are computed from the file,
// everything else is a value David checks before publishing. Usage:
//   node tools/release-entry.mjs <installer.exe> <version> [stable|prerelease]
import { createHash } from 'node:crypto';
import { createReadStream, statSync } from 'node:fs';
import { basename } from 'node:path';

const [file, version, channel = 'stable'] = process.argv.slice(2);
const semver = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(-[0-9A-Za-z.-]+)?$/;

if (!file || !version || !semver.test(version) || !['stable', 'prerelease'].includes(channel)) {
  console.error('Usage: node tools/release-entry.mjs <installer.exe> <version> [stable|prerelease]');
  process.exit(2);
}
if (channel === 'stable' && version.includes('-')) {
  console.error('A stable version has no suffix such as -beta.1.');
  process.exit(2);
}
const expected = `nyron-client-${version}-setup.exe`;
if (basename(file) !== expected) {
  console.error(`The file must be named ${expected}.`);
  process.exit(2);
}

const hash = createHash('sha256');
await new Promise((resolve, reject) => {
  createReadStream(file).on('data', (chunk) => hash.update(chunk)).on('end', resolve).on('error', reject);
});

const now = new Date();
const offset = -now.getTimezoneOffset();
const pad = (n) => String(Math.trunc(Math.abs(n))).padStart(2, '0');
const local = new Date(now.getTime() + offset * 60000).toISOString().slice(0, 19);
const publishedAt = `${local}${offset >= 0 ? '+' : '-'}${pad(offset / 60)}:${pad(offset % 60)}`;

const entry = {
  version,
  channel,
  published_at: publishedAt,
  min_windows: null,
  signed: false,
  signer: null,
  notes: { de: '## Neu\n\n- \n', en: '## New\n\n- \n' },
  files: [
    {
      platform: 'windows-x86_64',
      kind: 'nsis-installer',
      file_name: expected,
      url: `https://nyronclient.com/downloads/${expected}`,
      size_bytes: statSync(file).size,
      sha256: hash.digest('hex'),
      updater_signature: null,
    },
  ],
};

console.log(JSON.stringify(entry, null, 2));
console.error('Check notes (de and en), signed/signer and min_windows before adding the entry to releases.json.');

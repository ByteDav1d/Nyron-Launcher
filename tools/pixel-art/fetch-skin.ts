/*
 * Downloads the founder's current skin from Mojang's public profile API so the scenes always
 * wear the real one. Usage: node tools/pixel-art/fetch-skin.ts [name]
 * Writes skins/<name>.png and skins/<name>.json (uuid, model variant, source url, date).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { decodePng } from "./lib/png.ts";
import { FOUNDER } from "./lib/founder.ts";

interface ProfileLookup {
  id: string;
  name: string;
}

interface SessionProfile {
  properties: { name: string; value: string }[];
}

interface TexturesPayload {
  textures: { SKIN?: { url: string; metadata?: { model?: string } } };
}

const here = dirname(fileURLToPath(import.meta.url));

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error(`${url} answered ${String(response.status)}`);
  return (await response.json()) as T;
}

async function main(): Promise<void> {
  const name = process.argv[2] ?? FOUNDER.name;
  const profile = await getJson<ProfileLookup>(
    `https://api.mojang.com/users/profiles/minecraft/${encodeURIComponent(name)}`,
  );
  const session = await getJson<SessionProfile>(
    `https://sessionserver.mojang.com/session/minecraft/profile/${profile.id}`,
  );
  const property = session.properties.find((p) => p.name === "textures");
  if (!property) throw new Error("profile has no textures");
  const payload = JSON.parse(
    Buffer.from(property.value, "base64").toString("utf8"),
  ) as TexturesPayload;
  const skin = payload.textures.SKIN;
  if (!skin) throw new Error(`${profile.name} has no custom skin`);
  const url = skin.url.replace(/^http:/, "https:");
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} answered ${String(response.status)}`);
  const png = new Uint8Array(await response.arrayBuffer());
  const image = decodePng(png);
  const folder = join(here, "skins");
  mkdirSync(folder, { recursive: true });
  const base = join(folder, profile.name.toLowerCase());
  writeFileSync(`${base}.png`, png);
  const meta = {
    name: profile.name,
    uuid: profile.id,
    variant: skin.metadata?.model === "slim" ? "slim" : "classic",
    size: `${String(image.width)}x${String(image.height)}`,
    source: url,
    fetched: new Date().toISOString().slice(0, 10),
  };
  writeFileSync(`${base}.json`, `${JSON.stringify(meta, null, 2)}\n`);
  console.log(`saved ${profile.name} (${meta.variant}, ${meta.size}) to ${base}.png`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});

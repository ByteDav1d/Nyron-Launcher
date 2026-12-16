/*
 * Every character in Nyron's artwork wears the founder's own skin (ADR 0011). The skin file is
 * refreshed with `node tools/pixel-art/fetch-skin.ts`.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { decodePng } from "./png.ts";
import type { Raster } from "./raster.ts";

export const FOUNDER = { name: "ByteDav1d" } as const;

export interface SkinFile {
  name: string;
  variant: "classic" | "slim";
  texture: Raster;
}

const skinsFolder = join(dirname(fileURLToPath(import.meta.url)), "..", "skins");

export function loadFounderSkin(): SkinFile {
  const base = join(skinsFolder, FOUNDER.name.toLowerCase());
  const meta = JSON.parse(readFileSync(`${base}.json`, "utf8")) as { variant?: string };
  return {
    name: FOUNDER.name,
    variant: meta.variant === "slim" ? "slim" : "classic",
    texture: decodePng(readFileSync(`${base}.png`)),
  };
}

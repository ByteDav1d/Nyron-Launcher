/**
 * The shipped clips and how they are loaded. Only the idle loop is part of the main bundle;
 * every other clip (with its props) is its own chunk that loads when the schedule picks it.
 */
import idleJson from "@/assets/animations/idle.json";

import {
  type ClipData,
  type ForearmRig,
  type PropRig,
  parseClip,
  parseForearmRig,
  parsePropRig,
} from "./clip";
import type { ClipId } from "./scheduler";

/** Seconds, as exported from Blockbench; a test compares them with the files. */
export const CLIP_DURATIONS: Readonly<Record<ClipId, number>> = {
  welcome: 1.5,
  glance: 12,
  reading: 24,
  sunbreak: 30,
  phone: 16,
  pushups: 21,
};

export const IDLE_CLIP: ClipData = parseClip(idleJson);

export interface PreparedClip {
  readonly id: ClipId;
  readonly clip: ClipData;
  /** Chair, lounger, phone … with their decoded atlas; `null` for clips without props. */
  readonly props: { readonly rig: PropRig; readonly atlas: HTMLImageElement } | null;
  /** Elbow split for the push-ups; `null` for every other clip. */
  readonly arms: ForearmRig | null;
}

interface Source {
  clip: () => Promise<{ default: unknown }>;
  rig?: () => Promise<{ default: unknown }>;
  rigKind?: "props" | "arms";
}

const SOURCES: Readonly<Record<ClipId, Source>> = {
  welcome: { clip: () => import("@/assets/animations/welcome.json") },
  glance: { clip: () => import("@/assets/animations/glance.json") },
  reading: {
    clip: () => import("@/assets/animations/reading.json"),
    rig: () => import("@/assets/animations/reading.rig.json"),
    rigKind: "props",
  },
  sunbreak: {
    clip: () => import("@/assets/animations/sunbreak.json"),
    rig: () => import("@/assets/animations/sunbreak.rig.json"),
    rigKind: "props",
  },
  phone: {
    clip: () => import("@/assets/animations/phone.json"),
    rig: () => import("@/assets/animations/phone.rig.json"),
    rigKind: "props",
  },
  pushups: {
    clip: () => import("@/assets/animations/pushups.json"),
    rig: () => import("@/assets/animations/pushups.rig.json"),
    rigKind: "arms",
  },
};

async function decode(src: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

/** Loads and checks everything a clip needs, so starting it later is synchronous. */
export async function prepareClip(id: ClipId): Promise<PreparedClip> {
  const source = SOURCES[id];
  const [clipModule, rigModule] = await Promise.all([source.clip(), source.rig?.()]);
  const clip = parseClip(clipModule.default);
  if (rigModule === undefined) return { id, clip, props: null, arms: null };
  if (source.rigKind === "arms") {
    return { id, clip, props: null, arms: parseForearmRig(rigModule.default, id) };
  }
  const rig = parsePropRig(rigModule.default, id);
  return { id, clip, props: { rig, atlas: await decode(rig.atlas) }, arms: null };
}

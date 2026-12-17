/**
 * Data model and sampling of the player clips exported from Blockbench (`*.nyron.json`).
 *
 * A key is `[seconds, x, y, z]`; rotations are degrees, positions model pixels, scales
 * unitless. Channels are interpolated one by one with uniform Catmull-Rom (as Blockbench does),
 * props fade in and out with a linear scale. Sampling writes into a caller-owned vector, so a
 * frame allocates nothing.
 */
export type Vec3 = [number, number, number];
export type Key = readonly [time: number, x: number, y: number, z: number];

export interface Track {
  readonly position: readonly Key[];
  readonly rotation?: readonly Key[];
  readonly scale?: readonly Key[];
}

/** The seven groups every clip animates. */
export const BONE_NAMES = [
  "root",
  "body",
  "head",
  "rightArm",
  "leftArm",
  "rightLeg",
  "leftLeg",
] as const;
export type BoneName = (typeof BONE_NAMES)[number];

export interface ClipData {
  readonly name: string;
  readonly duration: number;
  readonly loop: boolean;
  readonly bones: Readonly<Record<string, Track>>;
  /** Tracks of the props (chair, sun lounger, phone …); absent for clips without any. */
  readonly props?: Readonly<Record<string, Track>>;
}

export interface PropCube {
  readonly center: readonly [number, number, number];
  readonly size: readonly [number, number, number];
  /** Degrees, order `ZYX` like the clip rotations. */
  readonly rotation?: readonly [number, number, number];
  readonly material: string;
  readonly faces?: Readonly<Record<string, string>>;
}

export interface PropGroup {
  readonly origin: readonly [number, number, number];
  /** Another prop group, `"head"`, or `null` for the scene root. */
  readonly parent: string | null;
  readonly cubes: readonly PropCube[];
}

/** Props of a clip: boxes grouped per moving part, textured from one 256 × 256 atlas. */
export interface PropRig {
  /** PNG as data URI. */
  readonly atlas: string;
  /** Material name → `[x0, y0, x1, y1]` in atlas pixels. */
  readonly uv: Readonly<Record<string, readonly [number, number, number, number]>>;
  readonly groups: Readonly<Record<string, PropGroup>>;
}

export interface Forearm {
  readonly parent: string;
  readonly origin: readonly [number, number, number];
  readonly source: "leftArm" | "rightArm";
  /** Texture rows of the arm (and sleeve) that belong to the forearm. */
  readonly lowerRows: number;
}

/** Splits both arms at the elbow so push-ups can bend them. */
export interface ForearmRig {
  readonly splitAtY: number;
  readonly forearms: Readonly<Record<string, Forearm>>;
}

function isKey(value: unknown): value is Key {
  return (
    Array.isArray(value) &&
    value.length === 4 &&
    value.every((n) => typeof n === "number" && Number.isFinite(n))
  );
}

function isKeys(value: unknown): value is Key[] {
  if (!Array.isArray(value) || value.length < 2 || !value.every(isKey)) return false;
  return value.every((key, i) => i === 0 || key[0] >= (value[i - 1] as Key)[0]);
}

function isTrack(value: unknown): value is Track {
  if (typeof value !== "object" || value === null) return false;
  const track = value as Record<string, unknown>;
  return (
    isKeys(track["position"]) &&
    (track["rotation"] === undefined || isKeys(track["rotation"])) &&
    (track["scale"] === undefined || isKeys(track["scale"]))
  );
}

function isTrackMap(value: unknown): value is Record<string, Track> {
  return typeof value === "object" && value !== null && Object.values(value).every(isTrack);
}

/** Checks a decoded `*.nyron.json`; the clips are shipped files, so a miss is a build error. */
export function parseClip(raw: unknown): ClipData {
  if (typeof raw !== "object" || raw === null) throw new TypeError("clip is not an object");
  const clip = raw as Record<string, unknown>;
  const { name, duration, loop, bones, props } = clip;
  if (typeof name !== "string") throw new TypeError("clip has no name");
  if (typeof duration !== "number" || !(duration > 0)) throw new TypeError(`${name}: no duration`);
  if (typeof loop !== "boolean") throw new TypeError(`${name}: no loop flag`);
  if (!isTrackMap(bones) || BONE_NAMES.some((bone) => bones[bone] === undefined)) {
    throw new TypeError(`${name}: bones are incomplete`);
  }
  if (props !== undefined && !isTrackMap(props)) throw new TypeError(`${name}: bad prop tracks`);
  return { name, duration, loop, bones, props };
}

function key(keys: readonly Key[], index: number): Key {
  const found = keys[index];
  if (found === undefined) throw new RangeError("key index out of range");
  return found;
}

function catmullRom(a: number, b: number, c: number, d: number, u: number): number {
  return b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));
}

/**
 * Samples one channel at `time` into `out`. `loop` wraps the neighbours of the first and last
 * interval around (idle); otherwise the edge key stands in for the missing neighbour.
 */
export function sampleKeys(
  keys: readonly Key[],
  time: number,
  loop: boolean,
  linear: boolean,
  out: Vec3,
): Vec3 {
  const last = keys.length - 1;
  let lo = 0;
  let hi = last;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (key(keys, mid)[0] <= time) lo = mid;
    else hi = mid;
  }
  const b = key(keys, lo);
  const c = key(keys, hi);
  const span = c[0] - b[0];
  const u = hi === lo || span <= 0 ? 0 : Math.min(1, Math.max(0, (time - b[0]) / span));
  if (linear) {
    out[0] = b[1] + u * (c[1] - b[1]);
    out[1] = b[2] + u * (c[2] - b[2]);
    out[2] = b[3] + u * (c[3] - b[3]);
    return out;
  }
  const a = lo > 0 ? key(keys, lo - 1) : loop ? key(keys, last - 1) : b;
  const d = hi < last ? key(keys, hi + 1) : loop ? key(keys, 1) : c;
  out[0] = catmullRom(a[1], b[1], c[1], d[1], u);
  out[1] = catmullRom(a[2], b[2], c[2], d[2], u);
  out[2] = catmullRom(a[3], b[3], c[3], d[3], u);
  return out;
}

function isVec3(value: unknown): value is [number, number, number] {
  return Array.isArray(value) && value.length === 3 && value.every((n) => typeof n === "number");
}

function isPropRig(value: unknown): value is PropRig {
  if (typeof value !== "object" || value === null) return false;
  const rig = value as Record<string, unknown>;
  const { atlas, uv, groups } = rig;
  if (typeof atlas !== "string" || !atlas.startsWith("data:image/png;base64,")) return false;
  if (typeof uv !== "object" || uv === null || typeof groups !== "object" || groups === null) {
    return false;
  }
  const uvOk = Object.values(uv).every(
    (rect) => Array.isArray(rect) && rect.length === 4 && rect.every((n) => typeof n === "number"),
  );
  const groupsOk = Object.values(groups).every((group: unknown) => {
    if (typeof group !== "object" || group === null) return false;
    const g = group as Record<string, unknown>;
    return (
      isVec3(g["origin"]) &&
      (g["parent"] === null || typeof g["parent"] === "string") &&
      Array.isArray(g["cubes"]) &&
      g["cubes"].every((cube: unknown) => {
        if (typeof cube !== "object" || cube === null) return false;
        const c = cube as Record<string, unknown>;
        return isVec3(c["center"]) && isVec3(c["size"]) && typeof c["material"] === "string";
      })
    );
  });
  return uvOk && groupsOk;
}

function isForearmRig(value: unknown): value is ForearmRig {
  if (typeof value !== "object" || value === null) return false;
  const { splitAtY, forearms } = value as Record<string, unknown>;
  return (
    typeof splitAtY === "number" &&
    typeof forearms === "object" &&
    forearms !== null &&
    Object.values(forearms).every((arm: unknown) => {
      if (typeof arm !== "object" || arm === null) return false;
      const f = arm as Record<string, unknown>;
      return (
        typeof f["parent"] === "string" &&
        isVec3(f["origin"]) &&
        (f["source"] === "leftArm" || f["source"] === "rightArm") &&
        typeof f["lowerRows"] === "number"
      );
    })
  );
}

export function parsePropRig(raw: unknown, name: string): PropRig {
  if (!isPropRig(raw)) throw new TypeError(`${name}: bad prop rig`);
  return raw;
}

export function parseForearmRig(raw: unknown, name: string): ForearmRig {
  if (!isForearmRig(raw)) throw new TypeError(`${name}: bad forearm rig`);
  return raw;
}

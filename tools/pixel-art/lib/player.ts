/*
 * Software renderer for the player model: six boxes with the skin's base and outer layer,
 * per-limb poses, orthographic camera, z-buffer, flat face shading and nearest texel sampling,
 * so every texel stays a crisp block.
 *
 * Model space: y up with the feet at 0, the character faces +z, +x is the character's left
 * (the viewer's right when it faces the camera). One unit is one skin texel.
 */
import { Raster, type Rgba } from "./raster.ts";
import type { SkinFile } from "./founder.ts";

export type Vec3 = [number, number, number];

/** Angles in degrees. pitch > 0 swings the lower end forward (head: looks up); roll > 0 moves
 * it towards +x (the character's left); yaw > 0 turns the front towards +x. */
export interface Rotation {
  pitch?: number;
  yaw?: number;
  roll?: number;
}

export type PartName = "head" | "body" | "rightArm" | "leftArm" | "rightLeg" | "leftLeg";

export interface Pose {
  parts?: Partial<Record<PartName, Rotation>>;
  /** Whole-body rotation around the model origin (feet). */
  body?: Rotation;
  /** Whole-body offset in texels (e.g. a jump). */
  lift?: Vec3;
}

export interface Camera {
  /** Turns the model on screen; > 0 shows more of the character's left side. */
  yaw: number;
  /** Elevation in degrees; > 0 looks down onto the model. */
  pitch: number;
  /** Pixels per texel. */
  scale: number;
}

export interface Lighting {
  /** Direction towards the key light, world space. */
  key: Vec3;
  ambient: number;
  /** Coloured rim light from behind; strength 0 disables it. */
  rim?: { direction: Vec3; color: Rgba; strength: number };
  /** Number of brightness steps (posterises the shading). */
  steps?: number;
  /** Added to every texel before shading, so black clothing still shows its form. */
  shadowLift?: Rgba;
}

/** House lighting for night scenes: cool key from the front left, accent rim from behind. */
export const FOUNDER_NIGHT_LIGHT: Lighting = {
  key: [-0.6, 0.75, 0.55],
  ambient: 0.52,
  rim: { direction: [0.75, 0.25, -0.55], color: [196, 95, 240, 255], strength: 0.6 },
  shadowLift: [46, 32, 64, 255],
  steps: 10,
};

interface PartSpec {
  name: PartName;
  size: Vec3;
  pivot: Vec3;
  /** Box minimum corner relative to the pivot. */
  from: Vec3;
  base: [number, number];
  overlay: [number, number] | null;
  inflate: number;
  mirror: boolean;
}

function parts(skin: SkinFile): PartSpec[] {
  const slim = skin.variant === "slim";
  const legacy = skin.texture.height === 32;
  const armW = slim ? 3 : 4;
  return [
    {
      name: "head",
      size: [8, 8, 8],
      pivot: [0, 24, 0],
      from: [-4, 0, -4],
      base: [0, 0],
      overlay: [32, 0],
      inflate: 0.5,
      mirror: false,
    },
    {
      name: "body",
      size: [8, 12, 4],
      pivot: [0, 24, 0],
      from: [-4, -12, -2],
      base: [16, 16],
      overlay: legacy ? null : [16, 32],
      inflate: 0.25,
      mirror: false,
    },
    {
      name: "rightArm",
      size: [armW, 12, 4],
      pivot: [-5, 22, 0],
      from: [slim ? -2 : -3, -10, -2],
      base: [40, 16],
      overlay: legacy ? null : [40, 32],
      inflate: 0.25,
      mirror: false,
    },
    {
      name: "leftArm",
      size: [armW, 12, 4],
      pivot: [5, 22, 0],
      from: [-1, -10, -2],
      base: legacy ? [40, 16] : [32, 48],
      overlay: legacy ? null : [48, 48],
      inflate: 0.25,
      mirror: legacy,
    },
    {
      name: "rightLeg",
      size: [4, 12, 4],
      pivot: [-2, 12, 0],
      from: [-2, -12, -2],
      base: [0, 16],
      overlay: legacy ? null : [0, 32],
      inflate: 0.25,
      mirror: false,
    },
    {
      name: "leftLeg",
      size: [4, 12, 4],
      pivot: [2, 12, 0],
      from: [-2, -12, -2],
      base: legacy ? [0, 16] : [16, 48],
      overlay: legacy ? null : [0, 48],
      inflate: 0.25,
      mirror: legacy,
    },
  ];
}

type Mat = [number, number, number, number, number, number, number, number, number];

const rad = (deg: number) => (deg * Math.PI) / 180;

function mul(a: Mat, b: Mat): Mat {
  const at = (m: Mat, i: number) => m[i] ?? 0;
  const out: number[] = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      out.push(
        at(a, r * 3) * at(b, c) + at(a, r * 3 + 1) * at(b, 3 + c) + at(a, r * 3 + 2) * at(b, 6 + c),
      );
    }
  }
  return out as Mat;
}

function rotX(deg: number): Mat {
  const c = Math.cos(rad(deg));
  const s = Math.sin(rad(deg));
  return [1, 0, 0, 0, c, -s, 0, s, c];
}

function rotY(deg: number): Mat {
  const c = Math.cos(rad(deg));
  const s = Math.sin(rad(deg));
  return [c, 0, s, 0, 1, 0, -s, 0, c];
}

function rotZ(deg: number): Mat {
  const c = Math.cos(rad(deg));
  const s = Math.sin(rad(deg));
  return [c, -s, 0, s, c, 0, 0, 0, 1];
}

/** Applies pitch first, then yaw, then roll. */
function rotation(r: Rotation | undefined): Mat {
  return mul(rotZ(r?.roll ?? 0), mul(rotY(r?.yaw ?? 0), rotX(-(r?.pitch ?? 0))));
}

function apply(m: Mat, v: Vec3): Vec3 {
  return [
    m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
    m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
    m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
  ];
}

const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

function normalize(v: Vec3): Vec3 {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}

/** One textured face: corner at texture (u0, v0), edges along texture u and v. */
interface Face {
  origin: Vec3;
  edgeU: Vec3;
  edgeV: Vec3;
  normal: Vec3;
  u0: number;
  v0: number;
  w: number;
  h: number;
  flipU: boolean;
}

/** The six faces of a box in local space (minimum corner `min`, size `s`), skin box-UV layout. */
function boxFaces(min: Vec3, s: Vec3, uv: [number, number], tex: Vec3, mirror: boolean): Face[] {
  const [x0, y0, z0] = min;
  const [w, h, d] = s;
  const [tw, th, td] = tex;
  const [u, v] = uv;
  const x1 = x0 + w;
  const y1 = y0 + h;
  const z1 = z0 + d;
  const faces: Face[] = [
    // front (+z): u along +x, v down
    {
      origin: [x0, y1, z1],
      edgeU: [w, 0, 0],
      edgeV: [0, -h, 0],
      normal: [0, 0, 1],
      u0: u + td,
      v0: v + td,
      w: tw,
      h: th,
      flipU: false,
    },
    // back (-z): u along -x
    {
      origin: [x1, y1, z0],
      edgeU: [-w, 0, 0],
      edgeV: [0, -h, 0],
      normal: [0, 0, -1],
      u0: u + td + tw + td,
      v0: v + td,
      w: tw,
      h: th,
      flipU: false,
    },
    // right side (-x): u along +z
    {
      origin: [x0, y1, z0],
      edgeU: [0, 0, d],
      edgeV: [0, -h, 0],
      normal: [-1, 0, 0],
      u0: u,
      v0: v + td,
      w: td,
      h: th,
      flipU: false,
    },
    // left side (+x): u along -z
    {
      origin: [x1, y1, z1],
      edgeU: [0, 0, -d],
      edgeV: [0, -h, 0],
      normal: [1, 0, 0],
      u0: u + td + tw,
      v0: v + td,
      w: td,
      h: th,
      flipU: false,
    },
    // top (+y): u along +x, v towards +z
    {
      origin: [x0, y1, z0],
      edgeU: [w, 0, 0],
      edgeV: [0, 0, d],
      normal: [0, 1, 0],
      u0: u + td,
      v0: v,
      w: tw,
      h: td,
      flipU: false,
    },
    // bottom (-y): u along +x, v towards -z
    {
      origin: [x0, y0, z1],
      edgeU: [w, 0, 0],
      edgeV: [0, 0, -d],
      normal: [0, -1, 0],
      u0: u + td + tw,
      v0: v,
      w: tw,
      h: td,
      flipU: false,
    },
  ];
  if (!mirror) return faces;
  // Legacy skins: the left limbs reuse the right ones mirrored (swap sides, flip u).
  const right = faces[2];
  const left = faces[3];
  if (right && left) {
    const ru = right.u0;
    right.u0 = left.u0;
    left.u0 = ru;
  }
  for (const f of faces) f.flipU = true;
  return faces;
}

/** Minecraft draws the base layer opaque; transparent texels there show their colour. */
function opaqueBase(texture: Raster): Raster {
  const out = texture.clone();
  const regions: [number, number, number, number][] = [
    [0, 0, 32, 16],
    [0, 16, 64, 32],
    [16, 48, 48, 64],
  ];
  for (const [x0, y0, x1, y1] of regions) {
    for (let y = y0; y < Math.min(y1, out.height); y++) {
      for (let x = x0; x < x1; x++) {
        const p = out.get(x, y);
        out.set(x, y, [p[0], p[1], p[2], 255]);
      }
    }
  }
  return out;
}

export interface Figure {
  pose?: Pose;
  /** Screen position of the model origin (between the feet), in pixels. */
  at: [number, number];
  /** Extra turn of this figure on top of the camera yaw. */
  turn?: number;
}

export interface RenderOptions {
  width: number;
  height: number;
  camera: Camera;
  lighting: Lighting;
  figures: Figure[];
  /** Hide the outer layer (hat, jacket, sleeves, trousers). */
  baseOnly?: boolean;
  /** Line drawn where a limb passes in front of another part (pixel-art inner outline). */
  innerLine?: Rgba;
}

/** Renders one or more posed figures into a transparent layer; returns colour and depth. */
export function renderPlayers(skin: SkinFile, options: RenderOptions): Raster {
  const { width, height, camera, lighting } = options;
  const out = new Raster(width, height);
  const depth = new Float32Array(width * height).fill(-Infinity);
  const ids = new Int32Array(width * height).fill(-1);
  let partId = 0;
  const base = opaqueBase(skin.texture);
  const outer = skin.texture;
  const key = normalize(lighting.key);
  const rimDir = lighting.rim ? normalize(lighting.rim.direction) : null;
  const steps = lighting.steps ?? 12;
  const view = mul(rotX(camera.pitch), rotY(-camera.yaw));

  for (const figure of options.figures) {
    const pose = figure.pose ?? {};
    const root = mul(rotY(figure.turn ?? 0), rotation(pose.body));
    const lift = pose.lift ?? [0, 0, 0];
    for (const part of parts(skin)) {
      partId++;
      const local = rotation(pose.parts?.[part.name]);
      const layers: { tex: Raster; inflate: number; uv: [number, number] }[] = [
        { tex: base, inflate: 0, uv: part.base },
      ];
      if (part.overlay && !options.baseOnly) {
        layers.push({ tex: outer, inflate: part.inflate, uv: part.overlay });
      }
      for (const layer of layers) {
        const g = layer.inflate;
        const min: Vec3 = [part.from[0] - g, part.from[1] - g, part.from[2] - g];
        const size: Vec3 = [part.size[0] + 2 * g, part.size[1] + 2 * g, part.size[2] + 2 * g];
        for (const face of boxFaces(min, size, layer.uv, part.size, part.mirror)) {
          // local -> model -> world -> view
          const toWorld = (p: Vec3): Vec3 =>
            add(apply(root, add(apply(local, p), part.pivot)), lift);
          const o = apply(view, toWorld(face.origin));
          const pu = sub(apply(view, toWorld(add(face.origin, face.edgeU))), o);
          const pv = sub(apply(view, toWorld(add(face.origin, face.edgeV))), o);
          const worldNormal = normalize(apply(root, apply(local, face.normal)));
          const viewNormal = apply(view, worldNormal);
          const isOuter = layer.inflate > 0;
          if (!isOuter && viewNormal[2] <= 0.001) continue;
          let shade =
            lighting.ambient + (1 - lighting.ambient) * Math.max(0, dot(worldNormal, key));
          if (viewNormal[2] <= 0) shade *= 0.55;
          shade = Math.round(shade * steps) / steps;
          let rim = 0;
          if (lighting.rim && rimDir) {
            rim = Math.max(0, dot(worldNormal, rimDir)) * lighting.rim.strength;
            rim = Math.round(rim * steps) / steps;
          }
          rasterFace(
            out,
            { depth, ids, id: partId },
            layer.tex,
            face,
            figure.at,
            camera.scale,
            o,
            pu,
            pv,
            {
              shade,
              rim,
              rimColor: lighting.rim?.color,
              lift: lighting.shadowLift,
            },
          );
        }
      }
    }
  }
  if (options.innerLine) drawInnerLines(out, depth, ids, options.innerLine);
  return out;
}

/** Marks pixels of a part that border a different part lying in front of them. */
function drawInnerLines(out: Raster, depth: Float32Array, ids: Int32Array, color: Rgba): void {
  const { width, height } = out;
  const marks: number[] = [];
  const neighbours: [number, number][] = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const id = ids[i] ?? -1;
      if (id < 0) continue;
      const z = depth[i] ?? 0;
      for (const [ox, oy] of neighbours) {
        const nx = x + ox;
        const ny = y + oy;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
        const j = ny * width + nx;
        const other = ids[j] ?? -1;
        if (other >= 0 && other !== id && (depth[j] ?? 0) > z + 0.75) {
          marks.push(i);
          break;
        }
      }
    }
  }
  for (const i of marks) out.blend(i % width, Math.floor(i / width), color);
}

interface Buffers {
  depth: Float32Array;
  ids: Int32Array;
  id: number;
}

interface FaceLight {
  shade: number;
  rim: number;
  rimColor: Rgba | undefined;
  lift: Rgba | undefined;
}

function rasterFace(
  out: Raster,
  buffers: Buffers,
  tex: Raster,
  face: Face,
  at: [number, number],
  scale: number,
  o: Vec3,
  pu: Vec3,
  pv: Vec3,
  light: FaceLight,
): void {
  const { depth, ids, id } = buffers;
  const { shade, rim, rimColor, lift } = light;
  // Screen: x right, y down.
  const sx = (p: Vec3) => at[0] + p[0] * scale;
  const sy = (p: Vec3) => at[1] - p[1] * scale;
  const ox = sx(o);
  const oy = sy(o);
  const ux = pu[0] * scale;
  const uy = -pu[1] * scale;
  const vx = pv[0] * scale;
  const vy = -pv[1] * scale;
  const det = ux * vy - uy * vx;
  if (Math.abs(det) < 1e-6) return;
  const xs = [ox, ox + ux, ox + vx, ox + ux + vx];
  const ys = [oy, oy + uy, oy + vy, oy + uy + vy];
  const minX = Math.max(0, Math.floor(Math.min(...xs)));
  const maxX = Math.min(out.width - 1, Math.ceil(Math.max(...xs)));
  const minY = Math.max(0, Math.floor(Math.min(...ys)));
  const maxY = Math.min(out.height - 1, Math.ceil(Math.max(...ys)));
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const dx = x + 0.5 - ox;
      const dy = y + 0.5 - oy;
      const a = (dx * vy - dy * vx) / det;
      const b = (ux * dy - uy * dx) / det;
      if (a < 0 || a >= 1 || b < 0 || b >= 1) continue;
      const z = o[2] + a * pu[2] + b * pv[2];
      const i = y * out.width + x;
      if (z <= (depth[i] ?? -Infinity)) continue;
      const tu = face.flipU ? face.w - 1 - Math.floor(a * face.w) : Math.floor(a * face.w);
      const texel = tex.get(face.u0 + tu, face.v0 + Math.floor(b * face.h));
      if (texel[3] < 128) continue;
      depth[i] = z;
      ids[i] = id;
      let r = (texel[0] + (lift?.[0] ?? 0)) * shade;
      let g = (texel[1] + (lift?.[1] ?? 0)) * shade;
      let bl = (texel[2] + (lift?.[2] ?? 0)) * shade;
      if (rim > 0 && rimColor) {
        r += rimColor[0] * rim;
        g += rimColor[1] * rim;
        bl += rimColor[2] * rim;
      }
      out.set(x, y, [Math.min(255, r), Math.min(255, g), Math.min(255, bl), 255]);
    }
  }
}

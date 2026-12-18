// The player figure: box model built from a skin, clips in the launcher's format (keys [seconds, x, y, z],
// angles in degrees, positions in model pixels added to the rest pivots, uniform Catmull-Rom per channel,
// props with linear scale), switching between clips with a short blend. Model space: feet at y = 0,
// +x to the viewer's right, +z towards the viewer.

import { BoxBuilder, propFaces, skinFaces } from './boxes.js';
import { composeEuler, multiply } from './math.js';

export const BONES = ['root', 'body', 'head', 'rightArm', 'leftArm', 'rightLeg', 'leftLeg'];
const PARTS = ['body', 'head', 'rightArm', 'leftArm', 'rightLeg', 'leftLeg'];
const PIVOT = {
  body: [0, 24, 0],
  head: [0, 24, 0],
  rightArm: [-5, 22, 0],
  leftArm: [5, 22, 0],
  rightLeg: [-1.9, 12, 0],
  leftLeg: [1.9, 12, 0],
};
const BLEND_SECONDS = 0.25;
/** A prop smaller than this is invisible anyway and is not drawn. */
const HIDDEN_SCALE = 0.002;

/** Boxes per part: centre relative to the pivot, size, skin offset and size for the texture. */
function partBoxes(slim) {
  const w = slim ? 3 : 4;
  const x = slim ? 0.5 : 1;
  return {
    head: [[[0, 4, 0], [8, 8, 8], [0, 0, 8, 8, 8]], [[0, 4, 0], [9, 9, 9], [32, 0, 8, 8, 8]]],
    body: [[[0, -6, 0], [8, 12, 4], [16, 16, 8, 12, 4]], [[0, -6, 0], [8.5, 12.5, 4.5], [16, 32, 8, 12, 4]]],
    rightArm: [[[-x, -4, 0], [w, 12, 4], [40, 16, w, 12, 4]], [[-x, -4, 0], [w + 0.5, 12.5, 4.5], [40, 32, w, 12, 4]]],
    leftArm: [[[x, -4, 0], [w, 12, 4], [32, 48, w, 12, 4]], [[x, -4, 0], [w + 0.5, 12.5, 4.5], [48, 48, w, 12, 4]]],
    rightLeg: [[[0, -6, 0], [4, 12, 4], [0, 16, 4, 12, 4]], [[0, -6, 0], [4.5, 12.5, 4.5], [0, 32, 4, 12, 4]]],
    leftLeg: [[[0, -6, 0], [4, 12, 4], [16, 48, 4, 12, 4]], [[0, -6, 0], [4.5, 12.5, 4.5], [0, 48, 4, 12, 4]]],
  };
}

function catmullRom(a, b, c, d, u) {
  return b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));
}

/** Samples one channel into out[at … at + 2]; a loop wraps the neighbours of its first and last interval. */
export function sampleKeys(keys, time, loop, linear, out, at) {
  const last = keys.length - 1;
  let lo = 0;
  let hi = last;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (keys[mid][0] <= time) lo = mid;
    else hi = mid;
  }
  const b = keys[lo];
  const c = keys[hi];
  const span = c[0] - b[0];
  const u = hi === lo || span <= 0 ? 0 : Math.min(1, Math.max(0, (time - b[0]) / span));
  if (linear) {
    for (let i = 1; i < 4; i++) out[at + i - 1] = b[i] + u * (c[i] - b[i]);
    return;
  }
  const a = lo > 0 ? keys[lo - 1] : loop ? keys[last - 1] : b;
  const d = hi < last ? keys[hi + 1] : loop ? keys[1] : c;
  for (let i = 1; i < 4; i++) out[at + i - 1] = catmullRom(a[i], b[i], c[i], d[i], u);
}

/** Six values per bone: position x, y, z, then angles x, y, z. */
function sampleBones(clip, time, out) {
  BONES.forEach((name, i) => {
    const track = clip.bones[name];
    sampleKeys(track.position, time, clip.loop, false, out, i * 6);
    if (track.rotation) sampleKeys(track.rotation, time, clip.loop, false, out, i * 6 + 3);
    else out.fill(0, i * 6 + 3, i * 6 + 6);
  });
}

export function buildPlayer(renderer, slim) {
  const boxes = partBoxes(slim);
  const meshes = {};
  for (const part of PARTS) {
    const builder = new BoxBuilder(64, 64);
    for (const [center, size, [u, v, w, h, d]] of boxes[part]) builder.add(center, size, null, skinFaces(u, v, w, h, d));
    meshes[part] = renderer.mesh(builder.build());
  }
  return meshes;
}

/** Meshes of a clip's props, one per group, from the rig and its 256 x 256 atlas. */
export function buildProps(renderer, rig) {
  const meshes = {};
  for (const [name, group] of Object.entries(rig.groups)) {
    const builder = new BoxBuilder(256, 256);
    for (const cube of group.cubes) builder.add(cube.center, cube.size, cube.rotation ?? null, propFaces(rig.uv, cube));
    meshes[name] = { mesh: renderer.mesh(builder.build()), origin: group.origin };
  }
  return meshes;
}

/** Plays the idle loop and, on request, one clip at a time; blends whenever the source changes. */
export class Actor {
  constructor(idle) {
    this.idle = idle;
    this.idleTime = 0;
    this.clip = null;
    this.time = 0;
    this.pose = new Float32Array(BONES.length * 6);
    this.from = null;
    this.blendTime = 0;
    this.onEnd = null;
    /** Additive degrees from the gaze: head x (nod), head y (turn), body y. */
    this.gaze = [0, 0, 0];
    this.sampled = new Float32Array(BONES.length * 6);
    sampleBones(idle, 0, this.pose);
  }

  /** Starts `entry` ({ clip, props?, texture? }) now, blending from what is on screen. */
  play(entry) {
    this.from = Float32Array.from(this.pose);
    this.blendTime = 0;
    this.clip = entry;
    this.time = 0;
  }

  /** Back to the idle loop at its first frame (where every clip begins and ends). */
  stop() {
    if (!this.clip) return;
    this.from = Float32Array.from(this.pose);
    this.blendTime = 0;
    this.clip = null;
    this.idleTime = 0;
  }

  get playing() {
    return this.clip;
  }

  update(dt) {
    const entry = this.clip;
    if (entry) {
      this.time += dt;
      const { duration, loop } = entry.clip;
      if (this.time >= duration) {
        if (loop) {
          this.time %= duration;
        } else {
          this.idleTime = this.time - duration;
          this.clip = null;
          this.onEnd?.(entry);
        }
      }
    } else {
      this.idleTime = (this.idleTime + dt) % this.idle.duration;
    }
    const now = this.clip;
    if (now) sampleBones(now.clip, this.time, this.sampled);
    else sampleBones(this.idle, this.idleTime, this.sampled);
    if (this.from) {
      this.blendTime += dt;
      const k = Math.min(1, this.blendTime / BLEND_SECONDS);
      const w = k * k * (3 - 2 * k);
      for (let i = 0; i < this.pose.length; i++) this.pose[i] = this.from[i] + (this.sampled[i] - this.from[i]) * w;
      if (k >= 1) this.from = null;
    } else {
      this.pose.set(this.sampled);
    }
  }

  /** Draws the figure with `skin` and the running clip's props into the stage frame `stage`. */
  draw(renderer, meshes, skin, stage) {
    const pose = this.pose;
    const lift = pose[1];
    const local = new Float32Array(16);
    const world = new Float32Array(16);
    PARTS.forEach((part) => {
      const i = BONES.indexOf(part) * 6;
      const pivot = PIVOT[part];
      const t = [pivot[0] + pose[i], pivot[1] + pose[i + 1] + lift, pivot[2] + pose[i + 2]];
      const r = [pose[i + 3], pose[i + 4], pose[i + 5]];
      if (part === 'head') {
        r[0] += this.gaze[0];
        r[1] += this.gaze[1];
      } else if (part === 'body') {
        r[1] += this.gaze[2];
      }
      composeEuler(local, t, r, null);
      renderer.draw(meshes[part], skin, multiply(world, stage, local));
    });
    const entry = this.clip;
    if (!entry?.props) return;
    const values = new Float32Array(9);
    for (const [name, prop] of Object.entries(entry.props)) {
      const track = entry.clip.props[name];
      sampleKeys(track.position, this.time, entry.clip.loop, false, values, 0);
      if (track.rotation) sampleKeys(track.rotation, this.time, entry.clip.loop, false, values, 3);
      else values.fill(0, 3, 6);
      if (track.scale) sampleKeys(track.scale, this.time, entry.clip.loop, true, values, 6);
      else values.fill(1, 6, 9);
      if (Math.abs(values[6]) <= HIDDEN_SCALE) continue;
      const o = prop.origin;
      composeEuler(local, [o[0] + values[0], o[1] + values[1], o[2] + values[2]], [values[3], values[4], values[5]], [values[6], values[7], values[8]]);
      renderer.draw(prop.mesh, entry.texture, multiply(world, stage, local));
    }
  }
}

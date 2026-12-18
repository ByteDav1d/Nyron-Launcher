// Reads the binary glTF models from Blockbench (one texture, meshes with position, normal and texture
// coordinate, node animations with LINEAR or STEP samplers) and poses them. Only this subset of glTF 2.0.

import { decodeBitmap } from './gl.js';
import { loadBytes } from './vault.js';
import { composeQuat, multiply } from './math.js';

const BLEND_SECONDS = 0.2;
const HIDDEN_SCALE = 0.002;
const COMPONENTS = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const ARRAYS = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };

function accessor(json, bin, index) {
  const a = json.accessors[index];
  const view = json.bufferViews[a.bufferView];
  const Type = ARRAYS[a.componentType];
  const size = COMPONENTS[a.type];
  if (!Type || !size || a.sparse) throw new Error('Unsupported accessor');
  const element = size * Type.BYTES_PER_ELEMENT;
  const stride = view.byteStride ?? element;
  const start = (view.byteOffset ?? 0) + (a.byteOffset ?? 0);
  const out = new Type(a.count * size);
  const data = new DataView(bin.buffer, bin.byteOffset + start);
  for (let i = 0; i < a.count; i++) {
    for (let c = 0; c < size; c++) {
      const at = i * stride + c * Type.BYTES_PER_ELEMENT;
      out[i * size + c] =
        Type === Float32Array ? data.getFloat32(at, true)
        : Type === Uint32Array ? data.getUint32(at, true)
        : Type === Uint16Array ? data.getUint16(at, true)
        : data.getUint8(at);
    }
  }
  return out;
}

/** Loads a protected .glb (e.g. 'island.glb') into GPU meshes, rest transforms and animations (by name). */
export async function loadModel(renderer, name) {
  const bytes = await loadBytes(name);
  const head = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (head.getUint32(0, true) !== 0x46546c67 || head.getUint32(4, true) !== 2) throw new Error('Not a glTF 2.0 binary');
  const jsonLength = head.getUint32(12, true);
  const json = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonLength)));
  const binStart = 20 + jsonLength;
  const bin = bytes.subarray(binStart + 8, binStart + 8 + head.getUint32(binStart, true));

  const image = json.images?.[0];
  if (!image || image.bufferView === undefined) throw new Error('The model needs one embedded texture');
  const view = json.bufferViews[image.bufferView];
  const png = bin.slice(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength);
  const texture = renderer.texture(await decodeBitmap(new Blob([png], { type: image.mimeType })));

  const meshes = json.meshes.map((mesh) =>
    mesh.primitives.map((p) => {
      if ((p.mode ?? 4) !== 4) throw new Error('Only triangles are supported');
      return renderer.mesh({
        positions: accessor(json, bin, p.attributes.POSITION),
        normals: accessor(json, bin, p.attributes.NORMAL),
        uvs: accessor(json, bin, p.attributes.TEXCOORD_0),
        indices: accessor(json, bin, p.indices),
      });
    }),
  );
  const nodes = json.nodes.map((n) => ({
    name: n.name,
    mesh: n.mesh === undefined ? null : meshes[n.mesh],
    children: n.children ?? [],
    t: n.translation ?? [0, 0, 0],
    r: n.rotation ?? [0, 0, 0, 1],
    s: n.scale ?? [1, 1, 1],
  }));
  const animations = new Map();
  for (const anim of json.animations ?? []) {
    let duration = 0;
    const channels = anim.channels.map((ch) => {
      const sampler = anim.samplers[ch.sampler];
      if (sampler.interpolation === 'CUBICSPLINE') throw new Error('Cubic spline keys are not supported');
      const times = accessor(json, bin, sampler.input);
      duration = Math.max(duration, times[times.length - 1]);
      return {
        node: ch.target.node,
        path: ch.target.path,
        step: sampler.interpolation === 'STEP',
        times,
        values: accessor(json, bin, sampler.output),
      };
    });
    animations.set(anim.name, { duration, channels });
  }
  const roots = json.scenes[json.scene ?? 0].nodes;

  // Bounds of the rest pose (node translations only), for framing the camera.
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  const visit = (index, offset) => {
    const node = json.nodes[index];
    const at = (node.translation ?? [0, 0, 0]).map((v, i) => v + offset[i]);
    const hidden = (node.scale ?? [1, 1, 1]).some((v) => Math.abs(v) <= HIDDEN_SCALE);
    if (node.mesh !== undefined && !hidden) {
      for (const p of json.meshes[node.mesh].primitives) {
        const a = json.accessors[p.attributes.POSITION];
        for (let i = 0; i < 3; i++) {
          min[i] = Math.min(min[i], a.min[i] + at[i]);
          max[i] = Math.max(max[i], a.max[i] + at[i]);
        }
      }
    }
    for (const child of node.children ?? []) visit(child, at);
  };
  roots.forEach((index) => visit(index, [0, 0, 0]));
  return { nodes, roots, texture, animations, bounds: { min, max } };
}

function sampleChannel(ch, time, out) {
  const { times, values } = ch;
  const size = ch.path === 'rotation' ? 4 : 3;
  const last = times.length - 1;
  if (time <= times[0] || last === 0) {
    for (let i = 0; i < size; i++) out[i] = values[i];
    return;
  }
  if (time >= times[last]) {
    for (let i = 0; i < size; i++) out[i] = values[last * size + i];
    return;
  }
  let lo = 0;
  let hi = last;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (times[mid] <= time) lo = mid;
    else hi = mid;
  }
  const u = ch.step ? 0 : (time - times[lo]) / (times[hi] - times[lo]);
  const a = lo * size;
  const b = hi * size;
  if (size === 4) {
    // Normalised linear blend along the shorter way: close enough to slerp at 24 keys per second.
    const dot = values[a] * values[b] + values[a + 1] * values[b + 1] + values[a + 2] * values[b + 2] + values[a + 3] * values[b + 3];
    const sign = dot < 0 ? -1 : 1;
    let length = 0;
    for (let i = 0; i < 4; i++) {
      out[i] = values[a + i] + (values[b + i] * sign - values[a + i]) * u;
      length += out[i] * out[i];
    }
    length = Math.sqrt(length) || 1;
    for (let i = 0; i < 4; i++) out[i] /= length;
    return;
  }
  for (let i = 0; i < 3; i++) out[i] = values[a + i] + (values[b + i] - values[a + i]) * u;
}

/** Current transform of every node; plays one animation at a time and blends when it changes. */
export class ModelPose {
  constructor(model) {
    this.model = model;
    this.nodes = model.nodes.map((n) => ({ t: [...n.t], r: [...n.r], s: [...n.s] }));
    this.from = null;
    this.blendTime = 0;
    this.anim = null;
    this.time = 0;
    this.loop = false;
  }

  /** Starts an animation by name at `time`; `blend` false jumps without blending. */
  play(name, { loop = false, time = 0, blend = true } = {}) {
    const anim = this.model.animations.get(name) ?? null;
    if (blend) this.from = this.nodes.map((n) => ({ t: [...n.t], r: [...n.r], s: [...n.s] }));
    this.blendTime = 0;
    this.anim = anim;
    this.time = time;
    this.loop = loop;
    this.apply();
  }

  get finished() {
    return !this.anim || (!this.loop && this.time >= this.anim.duration);
  }

  /** Advances the clock; returns true while something still moves. */
  update(dt) {
    if (!this.anim) return false;
    this.time += dt;
    if (this.loop && this.anim.duration > 0) this.time %= this.anim.duration;
    else this.time = Math.min(this.time, this.anim.duration);
    this.blendTime += dt;
    this.apply();
    return this.loop || this.time < this.anim.duration || this.from !== null;
  }

  apply() {
    const rest = this.model.nodes;
    this.nodes.forEach((n, i) => {
      n.t = [...rest[i].t];
      n.r = [...rest[i].r];
      n.s = [...rest[i].s];
    });
    if (this.anim) {
      for (const ch of this.anim.channels) {
        const node = this.nodes[ch.node];
        const key = ch.path === 'translation' ? 't' : ch.path === 'rotation' ? 'r' : 's';
        sampleChannel(ch, this.time, node[key]);
      }
    }
    if (!this.from) return;
    const k = Math.min(1, this.blendTime / BLEND_SECONDS);
    const w = k * k * (3 - 2 * k);
    this.nodes.forEach((n, i) => {
      const f = this.from[i];
      for (let c = 0; c < 3; c++) {
        n.t[c] = f.t[c] + (n.t[c] - f.t[c]) * w;
        n.s[c] = f.s[c] + (n.s[c] - f.s[c]) * w;
      }
      const sign = f.r[0] * n.r[0] + f.r[1] * n.r[1] + f.r[2] * n.r[2] + f.r[3] * n.r[3] < 0 ? -1 : 1;
      let length = 0;
      for (let c = 0; c < 4; c++) {
        n.r[c] = f.r[c] + (n.r[c] * sign - f.r[c]) * w;
        length += n.r[c] * n.r[c];
      }
      length = Math.sqrt(length) || 1;
      for (let c = 0; c < 4; c++) n.r[c] /= length;
    });
    if (k >= 1) this.from = null;
  }

  /** Translation of a node in model units (for following the island's float). */
  translation(index) {
    return this.nodes[index].t;
  }

  draw(renderer, parentMatrix) {
    const local = new Float32Array(16);
    const visit = (index, parent) => {
      const n = this.nodes[index];
      const world = multiply(new Float32Array(16), parent, composeQuat(local, n.t, n.r, n.s));
      const node = this.model.nodes[index];
      if (node.mesh && n.s.every((v) => Math.abs(v) > HIDDEN_SCALE)) {
        for (const mesh of node.mesh) renderer.draw(mesh, this.model.texture, world);
      }
      for (const child of node.children) visit(child, world);
    };
    for (const root of this.model.roots) visit(root, parentMatrix);
  }
}

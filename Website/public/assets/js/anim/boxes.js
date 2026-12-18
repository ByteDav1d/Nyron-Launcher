// Box meshes for the figure and its props. Faces and corners follow the order of a three.js BoxGeometry,
// and the texture mapping follows the launcher (skin layout as in skinview3d, MIT; prop atlas as in the
// launcher's ActiveClip), so every pixel lands on the same face as in the launcher and in Blockbench.

import { composeEuler } from './math.js';

/** +x, -x, +y, -y, +z, -z: axes u, v, w, directions, which size is width, height, depth, and the side. */
const FACES = [
  [2, 1, 0, -1, -1, 2, 1, 0, 1],
  [2, 1, 0, 1, -1, 2, 1, 0, -1],
  [0, 2, 1, 1, 1, 0, 2, 1, 1],
  [0, 2, 1, 1, -1, 0, 2, 1, -1],
  [0, 1, 2, 1, -1, 0, 1, 2, 1],
  [0, 1, 2, -1, -1, 0, 1, 2, -1],
];

export class BoxBuilder {
  constructor(textureWidth, textureHeight) {
    this.tw = textureWidth;
    this.th = textureHeight;
    this.positions = [];
    this.normals = [];
    this.uvs = [];
    this.indices = [];
  }

  /**
   * Adds a box around `center` with `size`, turned by `rotation` (degrees, order ZYX) about its centre.
   * `corners` holds six faces of four [x, y] texture pixels each, in vertex order.
   */
  add(center, size, rotation, corners) {
    const turn = rotation ? composeEuler(new Float32Array(16), [0, 0, 0], rotation, null) : null;
    const apply = (v) =>
      turn
        ? [turn[0] * v[0] + turn[4] * v[1] + turn[8] * v[2], turn[1] * v[0] + turn[5] * v[1] + turn[9] * v[2], turn[2] * v[0] + turn[6] * v[1] + turn[10] * v[2]]
        : v;
    FACES.forEach(([u, v, w, ud, vd, wi, hi, di, side], face) => {
      const width = size[wi];
      const height = size[hi];
      const depth = side * size[di];
      const base = this.positions.length / 3;
      const normal = [0, 0, 0];
      normal[w] = side;
      const n = apply(normal);
      for (let iy = 0; iy < 2; iy++) {
        for (let ix = 0; ix < 2; ix++) {
          const p = [0, 0, 0];
          p[u] = (ix * width - width / 2) * ud;
          p[v] = (iy * height - height / 2) * vd;
          p[w] = depth / 2;
          const q = apply(p);
          this.positions.push(q[0] + center[0], q[1] + center[1], q[2] + center[2]);
          this.normals.push(n[0], n[1], n[2]);
          const [s, t] = corners[face][iy * 2 + ix];
          this.uvs.push(s / this.tw, t / this.th);
        }
      }
      this.indices.push(base, base + 2, base + 1, base + 2, base + 3, base + 1);
    });
  }

  build() {
    return {
      positions: new Float32Array(this.positions),
      normals: new Float32Array(this.normals),
      uvs: new Float32Array(this.uvs),
      indices: new Uint16Array(this.indices),
    };
  }
}

const corners = ([x1, y1, x2, y2]) => ({ tl: [x1, y1], tr: [x2, y1], bl: [x1, y2], br: [x2, y2] });

/** Faces of a skin box with texture offset (u, v) and size (w, h, d) in the 64 x 64 layout. */
export function skinFaces(u, v, w, h, d) {
  const top = corners([u + d, v, u + w + d, v + d]);
  const bottom = corners([u + w + d, v, u + w * 2 + d, v + d]);
  const left = corners([u, v + d, u + d, v + d + h]);
  const front = corners([u + d, v + d, u + w + d, v + d + h]);
  const right = corners([u + w + d, v + d, u + w + d * 2, v + h + d]);
  const back = corners([u + w + d * 2, v + d, u + w * 2 + d * 2, v + h + d]);
  const upright = (c) => [c.tl, c.tr, c.bl, c.br];
  return [upright(right), upright(left), upright(top), [bottom.bl, bottom.br, bottom.tl, bottom.tr], upright(front), upright(back)];
}

/** Prop faces: each face shows its whole material rectangle; faces named as in the rig files. */
const PROP_FACES = ['west', 'east', 'up', 'down', 'north', 'south'];

export function propFaces(uv, cube) {
  return PROP_FACES.map((name) => {
    const rect = uv[cube.faces?.[name] ?? cube.material];
    if (!rect) throw new Error(`Unknown prop material ${cube.faces?.[name] ?? cube.material}`);
    const c = corners(rect);
    return [c.tl, c.tr, c.bl, c.br];
  });
}

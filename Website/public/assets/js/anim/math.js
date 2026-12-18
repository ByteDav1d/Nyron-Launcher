// 4 x 4 matrices (column-major Float32Array, as WebGL expects) and the few operations the stages need.

const RAD = Math.PI / 180;

export function identity(out = new Float32Array(16)) {
  out.fill(0);
  out[0] = 1;
  out[5] = 1;
  out[10] = 1;
  out[15] = 1;
  return out;
}

export function multiply(out, a, b) {
  const r = new Float32Array(16);
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      r[col * 4 + row] =
        a[row] * b[col * 4] + a[4 + row] * b[col * 4 + 1] + a[8 + row] * b[col * 4 + 2] + a[12 + row] * b[col * 4 + 3];
    }
  }
  out.set(r);
  return out;
}

export function perspective(out, fovY, aspect, near, far) {
  const f = 1 / Math.tan(fovY / 2);
  out.fill(0);
  out[0] = f / aspect;
  out[5] = f;
  out[10] = (far + near) / (near - far);
  out[11] = -1;
  out[14] = (2 * far * near) / (near - far);
  return out;
}

export function lookAt(out, eye, target) {
  let zx = eye[0] - target[0];
  let zy = eye[1] - target[1];
  let zz = eye[2] - target[2];
  const zl = Math.hypot(zx, zy, zz) || 1;
  zx /= zl;
  zy /= zl;
  zz /= zl;
  // x = up × z with up = (0, 1, 0)
  let xx = zz;
  let xz = -zx;
  const xl = Math.hypot(xx, xz) || 1;
  xx /= xl;
  xz /= xl;
  const yx = zy * xz;
  const yy = zz * xx - zx * xz;
  const yz = -zy * xx;
  out[0] = xx;
  out[1] = yx;
  out[2] = zx;
  out[3] = 0;
  out[4] = 0;
  out[5] = yy;
  out[6] = zy;
  out[7] = 0;
  out[8] = xz;
  out[9] = yz;
  out[10] = zz;
  out[11] = 0;
  out[12] = -(xx * eye[0] + xz * eye[2]);
  out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
  out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
  out[15] = 1;
  return out;
}

/** T · Rz · Ry · Rx · S with angles in degrees: three.js Euler order "ZYX", the clips' convention. */
export function composeEuler(out, t, r, s) {
  const ca = Math.cos(r[0] * RAD);
  const sa = Math.sin(r[0] * RAD);
  const cb = Math.cos(r[1] * RAD);
  const sb = Math.sin(r[1] * RAD);
  const cc = Math.cos(r[2] * RAD);
  const sc = Math.sin(r[2] * RAD);
  const sx = s ? s[0] : 1;
  const sy = s ? s[1] : 1;
  const sz = s ? s[2] : 1;
  out[0] = cc * cb * sx;
  out[1] = sc * cb * sx;
  out[2] = -sb * sx;
  out[3] = 0;
  out[4] = (cc * sb * sa - sc * ca) * sy;
  out[5] = (sc * sb * sa + cc * ca) * sy;
  out[6] = cb * sa * sy;
  out[7] = 0;
  out[8] = (cc * sb * ca + sc * sa) * sz;
  out[9] = (sc * sb * ca - cc * sa) * sz;
  out[10] = cb * ca * sz;
  out[11] = 0;
  out[12] = t[0];
  out[13] = t[1];
  out[14] = t[2];
  out[15] = 1;
  return out;
}

/** T · R(quaternion x, y, z, w) · S, the glTF node transform. */
export function composeQuat(out, t, q, s) {
  const [x, y, z, w] = q;
  const x2 = x + x;
  const y2 = y + y;
  const z2 = z + z;
  const xx = x * x2;
  const xy = x * y2;
  const xz = x * z2;
  const yy = y * y2;
  const yz = y * z2;
  const zz = z * z2;
  const wx = w * x2;
  const wy = w * y2;
  const wz = w * z2;
  out[0] = (1 - (yy + zz)) * s[0];
  out[1] = (xy + wz) * s[0];
  out[2] = (xz - wy) * s[0];
  out[3] = 0;
  out[4] = (xy - wz) * s[1];
  out[5] = (1 - (xx + zz)) * s[1];
  out[6] = (yz + wx) * s[1];
  out[7] = 0;
  out[8] = (xz + wy) * s[2];
  out[9] = (yz - wx) * s[2];
  out[10] = (1 - (xx + yy)) * s[2];
  out[11] = 0;
  out[12] = t[0];
  out[13] = t[1];
  out[14] = t[2];
  out[15] = 1;
  return out;
}

/** Turn about the vertical axis, then move and scale: the frame a stage puts its models in. */
export function stageMatrix(out, yawRadians, offset, scale = 1) {
  const c = Math.cos(yawRadians) * scale;
  const s = Math.sin(yawRadians) * scale;
  identity(out);
  out[0] = c;
  out[2] = -s;
  out[5] = scale;
  out[8] = s;
  out[10] = c;
  out[12] = offset[0];
  out[13] = offset[1];
  out[14] = offset[2];
  return out;
}

/** Projects a point to normalised device coordinates (x, y in -1 … 1, y up). */
export function project(m, p) {
  const x = m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12];
  const y = m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13];
  const w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15];
  return [x / w, y / w];
}

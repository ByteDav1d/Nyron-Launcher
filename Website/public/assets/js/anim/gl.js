// Minimal WebGL renderer for the animation stages: indexed meshes with position, normal and texture
// coordinate, one texture each (nearest neighbour, no mipmaps), one directional light. Pixels with less
// than half alpha are cut out, the rest is drawn opaque. No third-party code.

const VERTEX = `
attribute vec3 aPos;
attribute vec3 aNrm;
attribute vec2 aUv;
uniform mat4 uViewProj;
uniform mat4 uModel;
varying vec3 vNrm;
varying vec2 vUv;
void main() {
  vNrm = (uModel * vec4(aNrm, 0.0)).xyz;
  vUv = aUv;
  gl_Position = uViewProj * uModel * vec4(aPos, 1.0);
}`;

const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uTex;
uniform vec3 uLight;
uniform vec2 uShade;
varying vec3 vNrm;
varying vec2 vUv;
void main() {
  vec4 color = texture2D(uTex, vUv);
  if (color.a < 0.5) discard;
  float light = uShade.x + uShade.y * max(dot(normalize(vNrm), uLight), 0.0);
  gl_FragColor = vec4(color.rgb * light, 1.0);
}`;

/** Light from the upper left front; ambient and diffuse share tuned for the purple night look. */
const LIGHT = normalize([-0.45, 0.75, 0.5]);
const SHADE = [0.62, 0.5];

function normalize(v) {
  const l = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / l, v[1] / l, v[2] / l];
}

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(`Shader: ${gl.getShaderInfoLog(shader)}`);
  }
  return shader;
}

export class Renderer {
  constructor(canvas) {
    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: true,
      depth: true,
      premultipliedAlpha: true,
      powerPreference: 'low-power',
    });
    if (!gl) throw new Error('WebGL is not available');
    this.canvas = canvas;
    this.gl = gl;
    this.lost = false;
    this.uint32 = Boolean(gl.getExtension('OES_element_index_uint'));
    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      this.lost = true;
    });

    const program = gl.createProgram();
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(`Program: ${gl.getProgramInfoLog(program)}`);
    this.program = program;
    this.attr = {
      pos: gl.getAttribLocation(program, 'aPos'),
      nrm: gl.getAttribLocation(program, 'aNrm'),
      uv: gl.getAttribLocation(program, 'aUv'),
    };
    this.uni = {
      viewProj: gl.getUniformLocation(program, 'uViewProj'),
      model: gl.getUniformLocation(program, 'uModel'),
      tex: gl.getUniformLocation(program, 'uTex'),
      light: gl.getUniformLocation(program, 'uLight'),
      shade: gl.getUniformLocation(program, 'uShade'),
    };
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.clearColor(0, 0, 0, 0);
  }

  /** Uploads a mesh: Float32Array positions (xyz), normals (xyz), uvs (st, top left origin) and indices. */
  mesh({ positions, normals, uvs, indices }) {
    const gl = this.gl;
    const buffer = (data, target = gl.ARRAY_BUFFER) => {
      const b = gl.createBuffer();
      gl.bindBuffer(target, b);
      gl.bufferData(target, data, gl.STATIC_DRAW);
      return b;
    };
    let index = indices;
    if (index instanceof Uint32Array && !this.uint32) {
      if (positions.length / 3 > 65535) throw new Error('Mesh too large');
      index = Uint16Array.from(index);
    }
    return {
      pos: buffer(positions),
      nrm: buffer(normals),
      uv: buffer(uvs),
      idx: buffer(index, gl.ELEMENT_ARRAY_BUFFER),
      count: index.length,
      type: index instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT,
    };
  }

  /** An ImageBitmap or image as texture, rows from the top, exact pixels. */
  texture(image) {
    const gl = this.gl;
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  }

  /** Sets the drawing buffer to the canvas' CSS size times the pixel ratio; true when it changed. */
  fit(cssWidth, cssHeight, ratio) {
    const width = Math.max(1, Math.round(cssWidth * ratio));
    const height = Math.max(1, Math.round(cssHeight * ratio));
    if (this.canvas.width === width && this.canvas.height === height) return false;
    this.canvas.width = width;
    this.canvas.height = height;
    return true;
  }

  begin(viewProj) {
    const gl = this.gl;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.program);
    gl.uniformMatrix4fv(this.uni.viewProj, false, viewProj);
    gl.uniform3fv(this.uni.light, LIGHT);
    gl.uniform2fv(this.uni.shade, SHADE);
    gl.uniform1i(this.uni.tex, 0);
    gl.activeTexture(gl.TEXTURE0);
  }

  draw(mesh, texture, model) {
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniformMatrix4fv(this.uni.model, false, model);
    this.bindAttribute(mesh.pos, this.attr.pos, 3);
    this.bindAttribute(mesh.nrm, this.attr.nrm, 3);
    this.bindAttribute(mesh.uv, this.attr.uv, 2);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.idx);
    gl.drawElements(gl.TRIANGLES, mesh.count, mesh.type, 0);
  }

  bindAttribute(buffer, location, size) {
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
  }
}

/** Decodes image data without an image element (CSP: no blob: images). */
export function decodeBitmap(blob) {
  return createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
}

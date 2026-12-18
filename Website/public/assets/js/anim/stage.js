// What every animation stage shares: clip loading, the frame loop that runs only while the stage is on
// screen and the tab is visible, the camera, the canvas size and the figure's gaze.

import { buildProps } from './figure.js';
import { lookAt, multiply, perspective, project } from './math.js';
import { loadImage, loadJson } from './vault.js';
/** Longest step one frame may advance the clocks, so a stalled tab never skips a scene. */
const MAX_STEP = 0.1;

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A clip with its props built and textured, ready for `Actor.play`. */
export async function loadClip(renderer, id) {
  const clip = await loadJson(`${id}.json`);
  if (!clip.rig) return { id, clip };
  const image = await loadImage(`${id}.png`);
  return { id, clip, props: buildProps(renderer, clip.rig), texture: renderer.texture(image) };
}

export function pixelRatio() {
  return Math.min(window.devicePixelRatio || 1, 2);
}

/**
 * Calls `frame(dt)` once per display frame while `element` is on screen, the tab is visible and motion is
 * allowed; otherwise calls `still()` once whenever the size changes, so a paused stage stays sharp.
 */
export class FrameLoop {
  constructor(element, { frame, still, onResize }) {
    this.element = element;
    this.frame = frame;
    this.still = still;
    this.onResize = onResize;
    this.visible = false;
    this.raf = 0;
    this.last = 0;
    this.motion = !reducedMotion();
    this.observer = new IntersectionObserver((entries) => {
      for (const entry of entries) this.visible = entry.isIntersecting;
      this.update();
    }, { rootMargin: '64px' });
    this.observer.observe(element);
    this.resize = new ResizeObserver(() => {
      this.onResize?.();
      if (!this.raf) this.still?.();
    });
    this.resize.observe(element);
    document.addEventListener('visibilitychange', () => this.update());
  }

  update() {
    const run = this.motion && this.visible && document.visibilityState === 'visible';
    if (run && !this.raf) {
      this.last = performance.now();
      this.raf = requestAnimationFrame((t) => this.tick(t));
    } else if (!run && this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
  }

  tick(now) {
    const dt = Math.min((now - this.last) / 1000, MAX_STEP);
    this.last = now;
    this.raf = requestAnimationFrame((t) => this.tick(t));
    this.frame(dt);
  }
}

/** Perspective camera on the +z side, raised by `pitch` degrees, looking at `target`, fitting `halfHeight`. */
export function camera(aspect, { target, halfHeight, pitch = 8, fov = 30 }) {
  const f = (fov * Math.PI) / 180;
  const distance = halfHeight / Math.tan(f / 2);
  const p = (pitch * Math.PI) / 180;
  const eye = [target[0], target[1] + Math.sin(p) * distance, target[2] + Math.cos(p) * distance];
  const proj = perspective(new Float32Array(16), f, aspect, distance / 10, distance * 4);
  // A narrow canvas keeps the whole height and width in view.
  if (aspect < 1) {
    proj[0] *= aspect;
    proj[5] *= aspect;
  }
  return multiply(new Float32Array(16), proj, lookAt(new Float32Array(16), eye, target));
}

/** Critically damped spring towards a target; `settle` is the time to reach 95 %. */
class Spring {
  constructor(settle) {
    this.w = 4.744 / settle;
    this.x = 0;
    this.v = 0;
  }

  step(target, dt) {
    const d = this.x - target;
    const b = this.v + this.w * d;
    const e = Math.exp(-this.w * dt);
    this.x = target + (d + b * dt) * e;
    this.v = (this.v - this.w * b * dt) * e;
    return this.x;
  }
}

/**
 * The head follows the pointer during the idle loop: turn up to 35°, nod -15° … +20°, the body follows
 * by up to 8° a little later. Two seconds without movement and the head returns to the middle.
 */
export class Gaze {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.moved = -Infinity;
    this.head = new Spring(0.25);
    this.nod = new Spring(0.25);
    this.body = new Spring(0.45);
    this.time = 0;
    this.onMove = (event) => {
      if (event.pointerType !== 'mouse') return;
      this.x = event.clientX;
      this.y = event.clientY;
      this.moved = this.time;
    };
    window.addEventListener('pointermove', this.onMove, { passive: true });
  }

  /** Writes the offsets for this frame into `actor.gaze`; `head` is the head's position on screen. */
  update(actor, head, dt) {
    this.time += dt;
    const active = !actor.playing && this.time - this.moved < 2 && head !== null;
    let dx = 0;
    let dy = 0;
    if (active) {
      dx = Math.max(-1, Math.min(1, (this.x - head[0]) / (window.innerWidth / 2)));
      dy = Math.max(-1, Math.min(1, (this.y - head[1]) / (window.innerHeight / 2)));
    }
    actor.gaze[1] = this.head.step(dx * 35, dt);
    actor.gaze[0] = this.nod.step(dy < 0 ? dy * 15 : dy * 20, dt);
    actor.gaze[2] = this.body.step(dx * 8, dt);
  }
}

/** Screen position (CSS pixels) of a model-space point, or null when the canvas is not laid out. */
export function screenPoint(canvas, viewProjModel, point) {
  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0) return null;
  const [x, y] = project(viewProjModel, point);
  return [rect.left + ((x + 1) / 2) * rect.width, rect.top + ((1 - y) / 2) * rect.height];
}

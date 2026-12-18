// Feature icons on the home page: small models that move while the pointer is over their feature
// (hover_in, then hover_loop, hover_out on leaving). Touch screens play each one once when it scrolls into
// view; reduced motion keeps them still. One hidden WebGL canvas renders all icons and copies each frame
// into the icon's own canvas, so the page holds a single extra WebGL context.

import { Renderer } from './gl.js';
import { ModelPose, loadModel } from './glb.js';
import { identity, lookAt, multiply, perspective } from './math.js';
import { pixelRatio, reducedMotion } from './stage.js';

const FOV = 26;
const TURN = 25;
const PITCH = 18;
const TOUCH_HOLD = 2.2;

function iconCamera(bounds) {
  const center = bounds.min.map((v, i) => (v + bounds.max[i]) / 2);
  const radius = Math.hypot(...bounds.max.map((v, i) => v - bounds.min[i])) / 2;
  const f = (FOV * Math.PI) / 180;
  const distance = (radius / Math.sin(f / 2)) * 1.02;
  const yaw = (TURN * Math.PI) / 180;
  const pitch = (PITCH * Math.PI) / 180;
  const eye = [
    center[0] + Math.sin(yaw) * Math.cos(pitch) * distance,
    center[1] + Math.sin(pitch) * distance,
    center[2] + Math.cos(yaw) * Math.cos(pitch) * distance,
  ];
  const proj = perspective(new Float32Array(16), f, 1, distance / 10, distance * 3);
  return multiply(new Float32Array(16), proj, lookAt(new Float32Array(16), eye, center));
}

export async function startIcons(canvases) {
  const shared = document.createElement('canvas');
  const renderer = new Renderer(shared);
  const origin = identity();
  const still = reducedMotion();
  const hover = window.matchMedia('(hover: hover)').matches;
  const active = new Set();
  let raf = 0;
  let last = 0;

  const icons = await Promise.all(
    canvases.map(async (canvas) => {
      const model = await loadModel(renderer, `${canvas.dataset.animIcon}.glb`);
      const pose = new ModelPose(model);
      pose.play('hover_in', { blend: false });
      return { canvas, model, pose, view: iconCamera(model.bounds), phase: 'rest', hold: 0, context: canvas.getContext('2d') };
    }),
  );

  const draw = (icon) => {
    const rect = icon.canvas.getBoundingClientRect();
    const ratio = pixelRatio();
    const size = Math.max(1, Math.round(rect.width * ratio));
    if (icon.canvas.width !== size) {
      icon.canvas.width = size;
      icon.canvas.height = size;
    }
    renderer.fit(size / ratio, size / ratio, ratio);
    renderer.begin(icon.view);
    icon.pose.draw(renderer, origin);
    icon.context.clearRect(0, 0, size, size);
    icon.context.drawImage(shared, 0, 0, size, size);
  };

  const tick = (now) => {
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    for (const icon of [...active]) {
      icon.pose.update(dt);
      if (icon.phase === 'in' && icon.pose.finished) {
        if (icon.model.animations.has('hover_loop')) {
          icon.phase = 'loop';
          icon.pose.play('hover_loop', { loop: true, blend: false });
        } else {
          icon.phase = 'held';
        }
      }
      if (icon.hold > 0) {
        icon.hold -= dt;
        if (icon.hold <= 0) leave(icon);
      }
      if (icon.phase === 'out' && icon.pose.finished && icon.pose.from === null) {
        icon.phase = 'rest';
        active.delete(icon);
      }
      draw(icon);
    }
    raf = active.size > 0 ? requestAnimationFrame(tick) : 0;
  };

  const wake = (icon) => {
    active.add(icon);
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };
  const enter = (icon) => {
    if (still || icon.phase === 'in' || icon.phase === 'loop' || icon.phase === 'held') return;
    icon.phase = 'in';
    icon.pose.play('hover_in');
    wake(icon);
  };
  const leave = (icon) => {
    if (still || icon.phase === 'rest' || icon.phase === 'out') return;
    icon.phase = 'out';
    icon.hold = 0;
    icon.pose.play('hover_out');
    wake(icon);
  };

  for (const icon of icons) {
    const target = icon.canvas.closest('[data-anim-hover]') ?? icon.canvas;
    if (hover) {
      target.addEventListener('pointerenter', () => enter(icon));
      target.addEventListener('pointerleave', () => leave(icon));
    } else if (!still) {
      const seen = new IntersectionObserver((entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        seen.disconnect();
        enter(icon);
        icon.hold = TOUCH_HOLD;
      }, { threshold: 0.8 });
      seen.observe(icon.canvas);
    }
    draw(icon);
    icon.canvas.dataset.animState = 'live';
  }

  new ResizeObserver(() => {
    for (const icon of icons) if (!active.has(icon)) draw(icon);
  }).observe(icons[0].canvas);
}

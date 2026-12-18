// Pixel particles over the home stage: snow in the winter season, a few fireflies the rest of the year.
// Sprites are strips of four 8 x 8 frames, drawn without smoothing. Values from the delivered settings
// (Partikel.json): count on desktop and phone, speed in CSS px/s (positive is down), drift, scale, life.

import { FrameLoop, pixelRatio } from './stage.js';
import { loadImage } from './vault.js';

const KINDS = {
  snow: { sprite: 'snow.png', count: [18, 5], speed: 22, drift: 10, scale: 2, life: 12, opacity: 0.78, fps: 5 },
  firefly: { sprite: 'firefly.png', count: [9, 3], speed: -6, drift: 8, scale: 2, life: 9, opacity: 0.85, fps: 6 },
};
const FRAMES = 4;
const SIZE = 8;

export async function startParticles(root, kind) {
  const spec = KINDS[kind];
  const sprite = await loadImage(spec.sprite);
  const canvas = document.createElement('canvas');
  canvas.className = 'nyr-stage__fx';
  canvas.setAttribute('aria-hidden', 'true');
  root.append(canvas);
  const context = canvas.getContext('2d');
  const phone = window.matchMedia('(max-width: 639px)').matches;
  const count = spec.count[phone ? 1 : 0];
  let width = 0;
  let height = 0;
  let ratio = 1;

  const spawn = (p, fresh) => {
    p.age = fresh ? Math.random() * spec.life : 0;
    p.phase = Math.random() * Math.PI * 2;
    p.frame = Math.floor(Math.random() * FRAMES);
    if (kind === 'snow') {
      p.age = fresh ? 1 : 0;
      p.x = Math.random() * width;
      p.y = fresh ? Math.random() * height : -SIZE * spec.scale;
    } else {
      // Fireflies stay around the island in the middle of the stage.
      p.x = width * (0.2 + Math.random() * 0.6);
      p.y = height * (0.25 + Math.random() * 0.55);
    }
    p.baseX = p.x;
  };
  const particles = Array.from({ length: count }, () => ({}));

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    ratio = pixelRatio();
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    for (const p of particles) spawn(p, true);
  };

  const render = () => {
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingEnabled = false;
    const size = SIZE * spec.scale * ratio;
    for (const p of particles) {
      // Snow fades in at the top and out near the bottom, fireflies glow up and fade over their life.
      const fade = kind === 'snow' ? Math.min(1, p.age, (height - p.y) / (height * 0.2)) : Math.min(1, p.age, (spec.life - p.age) / 1.5);
      context.globalAlpha = Math.max(0, spec.opacity * fade);
      context.drawImage(sprite, p.frame * SIZE, 0, SIZE, SIZE, Math.round(p.x * ratio), Math.round(p.y * ratio), size, size);
    }
    context.globalAlpha = 1;
  };

  const frame = (dt) => {
    for (const p of particles) {
      p.age += dt;
      p.phase += dt;
      p.y += spec.speed * dt;
      p.x = p.baseX + Math.sin(p.phase * 0.8) * spec.drift;
      p.frame = Math.floor(p.age * spec.fps) % FRAMES;
      const gone = kind === 'snow' ? p.y > height : p.age >= spec.life;
      if (gone) spawn(p, false);
    }
    render();
  };

  resize();
  render();
  new FrameLoop(root, { frame, still: render, onResize: resize }).update();
}

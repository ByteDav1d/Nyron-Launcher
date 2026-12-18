// Single-figure stages beside a page's text: lost with a map (404), hammering at the workbench (503),
// searching with a magnifier (help, when the search field gets focus), cheering (download page, when the
// installer download starts) and unpacking a parcel (changelog, while the newest version is fresh).
// With reduced motion each stage shows one still frame of its scene.

import { Renderer } from './gl.js';
import { Actor, buildPlayer } from './figure.js';
import { multiply, stageMatrix } from './math.js';
import { FrameLoop, Gaze, camera, loadClip, pixelRatio, reducedMotion, screenPoint } from './stage.js';
import { loadImage, loadJson } from './vault.js';

const YAW = -0.35;
const VIEW = { target: [0, 21, 0], halfHeight: 29, pitch: 8 };

/**
 * start: seconds after the first frame; again: idle seconds before the scene repeats; loop: the scene is
 * the stage's resting state; trigger: what starts it; still: the frame shown with reduced motion.
 */
const SCENES = {
  lost: { start: 1.5, again: 6, still: 4.2 },
  repair: { loop: true, still: 0.55 },
  search: { trigger: 'search', pause: 15, still: 2.6 },
  cheer: { trigger: 'download', pause: 0, still: null },
  unbox: { start: 0.8, still: 5 },
};

export async function startScene(root, kind) {
  const scene = SCENES[kind];
  if (!scene) throw new Error(`Unknown scene ${kind}`);
  const canvas = root.querySelector('.nyr-stage__canvas');
  const renderer = new Renderer(canvas);
  const [skinInfo, skinImage, idle, entry] = await Promise.all([
    loadJson('figure-skin.json'),
    loadImage('figure-skin.png'),
    loadClip(renderer, 'idle'),
    loadClip(renderer, kind),
  ]);
  const meshes = buildPlayer(renderer, skinInfo.slim === true);
  const skin = renderer.texture(skinImage);
  const actor = new Actor(idle.clip);
  const gaze = new Gaze();
  const frameMatrix = stageMatrix(new Float32Array(16), YAW, [0, 0, 0]);
  let view = new Float32Array(16);
  let clock = 0;
  let next = scene.start ?? Infinity;
  let allowed = 0;

  if (scene.loop) {
    actor.play(entry);
    actor.from = null;
  }
  actor.onEnd = () => {
    next = scene.again === undefined ? Infinity : clock + scene.again;
  };

  const request = () => {
    if (actor.playing || clock < allowed) return;
    allowed = clock + entry.clip.duration + (scene.pause ?? 0);
    next = clock;
  };
  if (scene.trigger === 'search') {
    document.querySelector('[data-search-input]')?.addEventListener('focus', request);
  } else if (scene.trigger === 'download') {
    document.querySelector('.d-get .nyr-download__main')?.addEventListener('click', () => {
      actor.stop();
      allowed = 0;
      request();
    });
  }

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    renderer.fit(rect.width, rect.height, pixelRatio());
    view = camera(rect.width / Math.max(1, rect.height), VIEW);
  };
  const render = () => {
    if (renderer.lost) return;
    renderer.begin(view);
    actor.draw(renderer, meshes, skin, frameMatrix);
  };
  const frame = (dt) => {
    clock += dt;
    if (!actor.playing && clock >= next) {
      next = Infinity;
      actor.play(entry);
    }
    actor.update(dt);
    if (!scene.loop) {
      const head = screenPoint(canvas, multiply(new Float32Array(16), view, frameMatrix), [0, 28 + actor.pose[1], 0]);
      gaze.update(actor, head, dt);
    }
    render();
  };

  if (reducedMotion() && scene.still !== null) {
    actor.play(entry);
    actor.from = null;
    actor.time = scene.still;
  }
  resize();
  actor.update(0);
  render();
  root.dataset.animState = 'live';
  new FrameLoop(root, { frame, still: render, onResize: resize }).update();
}

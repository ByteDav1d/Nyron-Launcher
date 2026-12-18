// Home page stage: the figure on the floating island (winter island from 1 December to 6 January). It
// breathes, waves once after the page has loaded, now and then looks around, follows the mouse with its
// head and points at the download button when the pointer rests on it.

import { Renderer } from './gl.js';
import { Actor, buildPlayer } from './figure.js';
import { ModelPose, loadModel } from './glb.js';
import { composeQuat, multiply, stageMatrix } from './math.js';
import { startParticles } from './particles.js';
import { FrameLoop, Gaze, camera, loadClip, pixelRatio, screenPoint } from './stage.js';
import { loadImage, loadJson } from './vault.js';

/** Turn towards the text column on the left. */
const YAW = -0.35;
/** The island model uses 16 model pixels per unit. */
const UNIT = 16;
const VIEW = { target: [0, 7, 0], halfHeight: 56, pitch: 10 };
const WELCOME_AFTER = 0.6;
const GLANCE_EVERY = [14, 26];
const POINT_AFTER_MS = 1500;
const POINT_PAUSE = 12;

const between = ([min, max]) => min + Math.random() * (max - min);

export async function startHero(root) {
  const canvas = root.querySelector('.nyr-stage__canvas');
  const winter = root.dataset.season === 'winter';
  const renderer = new Renderer(canvas);
  const [skinInfo, skinImage, island, idle, welcome, glance, point] = await Promise.all([
    loadJson('figure-skin.json'),
    loadImage('figure-skin.png'),
    loadModel(renderer, winter ? 'island-winter.glb' : 'island.glb'),
    loadClip(renderer, 'idle'),
    loadClip(renderer, 'welcome'),
    loadClip(renderer, 'glance'),
    loadClip(renderer, 'point'),
  ]);
  const meshes = buildPlayer(renderer, skinInfo.slim === true);
  const skin = renderer.texture(skinImage);
  const actor = new Actor(idle.clip);
  const ground = new ModelPose(island);
  ground.play('float', { loop: true, blend: false });
  const islandRoot = island.roots[0];
  const gaze = new Gaze();

  let clock = 0;
  let welcomed = false;
  let nextGlance = WELCOME_AFTER + between(GLANCE_EVERY);
  let pointWanted = false;
  let pointAllowed = 0;
  actor.onEnd = () => {
    nextGlance = clock + between(GLANCE_EVERY);
  };

  // Pointing: only for a mouse resting on the hero's download button, at most every few seconds.
  const button = root.closest('.h-hero')?.querySelector('.nyr-download__main');
  let pointTimer = 0;
  button?.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse') return;
    pointTimer = window.setTimeout(() => {
      if (clock >= pointAllowed) pointWanted = true;
    }, POINT_AFTER_MS);
  });
  button?.addEventListener('pointerleave', () => {
    window.clearTimeout(pointTimer);
    pointWanted = false;
  });

  let view = new Float32Array(16);
  const islandFrame = stageMatrix(new Float32Array(16), YAW, [0, 0, 0], UNIT);
  const figureLocal = new Float32Array(16);
  const figureFrame = new Float32Array(16);

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    renderer.fit(rect.width, rect.height, pixelRatio());
    view = camera(rect.width / Math.max(1, rect.height), VIEW);
  };

  const render = () => {
    if (renderer.lost) return;
    renderer.begin(view);
    ground.draw(renderer, islandFrame);
    // The figure rides on the island's float.
    composeQuat(figureLocal, ground.translation(islandRoot), [0, 0, 0, 1], [1 / UNIT, 1 / UNIT, 1 / UNIT]);
    multiply(figureFrame, islandFrame, figureLocal);
    actor.draw(renderer, meshes, skin, figureFrame);
  };

  const frame = (dt) => {
    clock += dt;
    if (!welcomed && clock >= WELCOME_AFTER) {
      welcomed = true;
      actor.play(welcome);
    } else if (pointWanted && !actor.playing) {
      pointWanted = false;
      pointAllowed = clock + point.clip.duration + POINT_PAUSE;
      actor.play(point);
    } else if (!actor.playing && clock >= nextGlance) {
      actor.play(glance);
    }
    actor.update(dt);
    ground.update(dt);
    const head = screenPoint(canvas, multiply(new Float32Array(16), view, figureFrame), [0, 28 + actor.pose[1], 0]);
    gaze.update(actor, head, dt);
    render();
  };

  resize();
  actor.update(0);
  render();
  root.dataset.animState = 'live';
  new FrameLoop(root, { frame, still: render, onResize: resize }).update();
  startParticles(root, winter ? 'snow' : 'firefly').catch((error) => console.error('Particles failed', error));
}

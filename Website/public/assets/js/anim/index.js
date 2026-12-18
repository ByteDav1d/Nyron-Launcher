// Entry for the animated figures and icons (docs/integrations/animationen.md). Loaded by boot.js only on
// pages that have a stage. Everything is decorative: when WebGL or a file is missing, the page stays as
// it is (the home page keeps its picture). No third-party code.

import { reducedMotion } from './stage.js';

const supported =
  'IntersectionObserver' in window &&
  'ResizeObserver' in window &&
  'DecompressionStream' in window &&
  typeof window.createImageBitmap === 'function';

function fail(element, error) {
  element.dataset.animState = 'failed';
  console.error('Animation failed', error);
}

for (const stage of document.querySelectorAll('[data-anim-stage]')) {
  const kind = stage.dataset.animStage;
  // With reduced motion the home page keeps its picture; the other stages show a still frame.
  if (kind === 'hero' && reducedMotion()) continue;
  // A stage the layout hides (page heads below 1100 px) loads nothing.
  if (getComputedStyle(stage).display === 'none') continue;
  if (!supported) {
    stage.dataset.animState = 'failed';
    continue;
  }
  stage.dataset.animState = 'loading';
  const start = kind === 'hero' ? import('./hero.js').then((m) => m.startHero(stage)) : import('./scenes.js').then((m) => m.startScene(stage, kind));
  start.catch((error) => fail(stage, error));
}

const icons = [...document.querySelectorAll('[data-anim-icon]')];
if (icons.length > 0 && supported) {
  // The icons sit further down: they load when their section comes near.
  const near = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    near.disconnect();
    import('./icons.js')
      .then((m) => m.startIcons(icons))
      .catch((error) => {
        for (const icon of icons) fail(icon, error);
      });
  }, { rootMargin: '300px' });
  near.observe(icons[0]);
} else {
  for (const icon of icons) icon.dataset.animState = 'failed';
}

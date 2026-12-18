// Toasts (PROMPT 8): top right, at most three. A fourth pushes the oldest out first. The same message
// within 3 s restarts the timer of the visible one instead of stacking. Hover, focus and a hidden tab
// pause the timer. Server flash messages are taken over on load. Text is set with textContent only.

import { prefersReducedMotion } from './strings.js';

const MAX_VISIBLE = 3;
const DUPLICATE_WINDOW = 3000;
const DRAWER_WAIT = 2000;
const DURATION = { success: 5000, info: 5000, warning: 7000, error: 9000 };
const MIN_WITH_ACTION = 9000;
const TONE = { success: 'success', info: 'accent', warning: 'warning', error: 'danger' };
const ICON = { success: 'success', info: 'info', warning: 'warning', error: 'close' };
const SWIPE_CLOSE = 80;

const region = document.querySelector('[data-toaster]');
const template = region?.querySelector('template[data-toast-template]');

/** @type {Array<{el: HTMLElement, key: string, shownAt: number, duration: number, remaining: number, startedAt: number, timer: number, paused: Set<string>, leaving: boolean}>} */
const items = [];
let queue = Promise.resolve();

function wait(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

async function waitForDrawer() {
  const started = Date.now();
  while (document.documentElement.classList.contains('has-drawer') && Date.now() - started < DRAWER_WAIT) {
    await wait(100);
  }
}

function visible() {
  return items.filter((item) => !item.leaving);
}

function startTimer(item) {
  window.clearTimeout(item.timer);
  if (item.paused.size > 0) return;
  item.startedAt = Date.now();
  item.timer = window.setTimeout(() => dismiss(item), item.remaining);
}

function pause(item, reason) {
  if (item.leaving) return;
  if (item.paused.size === 0) {
    window.clearTimeout(item.timer);
    item.remaining = Math.max(0, item.remaining - (Date.now() - item.startedAt));
    item.el.dataset.paused = '';
  }
  item.paused.add(reason);
}

function resume(item, reason) {
  if (item.leaving || !item.paused.has(reason)) return;
  item.paused.delete(reason);
  if (item.paused.size === 0) {
    delete item.el.dataset.paused;
    startTimer(item);
  }
}

function restartTimerBar(item) {
  const bar = item.el.querySelector('.nyr-toast__timer');
  if (!bar) return;
  bar.style.animation = 'none';
  void bar.offsetWidth;
  bar.style.removeProperty('animation');
}

function restart(item) {
  item.remaining = item.duration;
  item.shownAt = Date.now();
  restartTimerBar(item);
  startTimer(item);
}

export function dismiss(item) {
  if (item.leaving) return item.done ?? Promise.resolve();
  item.leaving = true;
  window.clearTimeout(item.timer);
  item.el.dataset.state = 'closed';
  item.done = new Promise((resolve) => {
    const finish = () => {
      item.el.remove();
      const index = items.indexOf(item);
      if (index !== -1) items.splice(index, 1);
      resolve();
    };
    item.el.addEventListener('animationend', finish, { once: true });
    window.setTimeout(finish, prefersReducedMotion() ? 200 : 320);
  });
  return item.done;
}

function build(kind, title, description, action) {
  const node = /** @type {HTMLElement} */ (template.content.firstElementChild.cloneNode(true));
  node.dataset.tone = TONE[kind];
  node.dataset.state = 'open';
  node.setAttribute('role', kind === 'error' ? 'alert' : 'status');
  const use = node.querySelector('[data-toast-icon]');
  use.setAttribute('href', use.getAttribute('href').replace(/#.*$/, `#${ICON[kind]}`));
  node.querySelector('[data-toast-title]').textContent = title;
  node.querySelector('[data-toast-text]').textContent = description ?? '';
  const button = node.querySelector('[data-toast-action]');
  if (action && typeof action.onClick === 'function') {
    button.hidden = false;
    button.dataset.tone = TONE[kind];
    node.querySelector('[data-toast-action-label]').textContent = action.label;
  } else {
    button.remove();
  }
  return { node, button: action ? button : null };
}

function bind(item, action, button) {
  const { el } = item;
  el.addEventListener('pointerenter', () => pause(item, 'hover'));
  el.addEventListener('pointerleave', () => resume(item, 'hover'));
  el.addEventListener('focusin', () => pause(item, 'focus'));
  el.addEventListener('focusout', (event) => {
    if (!el.contains(/** @type {Node|null} */ (event.relatedTarget))) resume(item, 'focus');
  });
  el.querySelector('[data-toast-close]')?.addEventListener('click', () => dismiss(item));
  if (button) {
    button.addEventListener('click', () => {
      dismiss(item);
      action.onClick();
    });
  }

  // Swipe to the right on touch screens closes the toast.
  let startX = null;
  el.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'touch') return;
    startX = event.clientX;
  });
  el.addEventListener('pointermove', (event) => {
    if (startX === null) return;
    const dx = Math.max(0, event.clientX - startX);
    el.dataset.swipe = 'move';
    el.style.setProperty('--swipe-x', `${dx}px`);
  });
  const end = (event) => {
    if (startX === null) return;
    const dx = event.clientX - startX;
    startX = null;
    if (dx >= SWIPE_CLOSE) {
      delete el.dataset.swipe;
      dismiss(item);
    } else {
      el.dataset.swipe = 'cancel';
      el.style.removeProperty('--swipe-x');
    }
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
}

async function add(kind, title, description, action) {
  const key = `${kind}\u0000${title}\u0000${description ?? ''}`;
  const now = Date.now();
  const same = visible().find((item) => item.key === key);
  if (same && now - same.shownAt <= DUPLICATE_WINDOW) {
    restart(same);
    return;
  }

  await waitForDrawer();
  while (visible().length >= MAX_VISIBLE) {
    await dismiss(visible()[0]);
  }

  const { node, button } = build(kind, title, description, action);
  let duration = DURATION[kind];
  if (action) duration = Math.max(duration, MIN_WITH_ACTION);
  node.style.setProperty('--toast-duration', `${duration}ms`);

  const item = {
    el: node,
    key,
    shownAt: Date.now(),
    duration,
    remaining: duration,
    startedAt: Date.now(),
    timer: 0,
    paused: new Set(),
    leaving: false,
  };
  items.push(item);
  region.append(node);
  bind(item, action, button);
  if (document.visibilityState === 'hidden') pause(item, 'tab');
  startTimer(item);
}

function enqueue(kind, title, description, action) {
  if (!region || !template || typeof title !== 'string' || title === '') return;
  queue = queue.then(() => add(kind, title, description, action)).catch((error) => console.error(error));
}

export const toast = {
  success: (title, description) => enqueue('success', title, description),
  info: (title, description) => enqueue('info', title, description),
  warning: (title, description) => enqueue('warning', title, description),
  error: (title, description, action) => enqueue('error', title, description, action),
};

document.addEventListener('visibilitychange', () => {
  for (const item of visible()) {
    if (document.visibilityState === 'hidden') pause(item, 'tab');
    else resume(item, 'tab');
  }
});

// Take over notices the server rendered (flash messages after a redirect).
if (region) {
  for (const shell of region.querySelectorAll('details[data-flash]')) {
    const kind = shell.dataset.kind;
    const title = shell.querySelector('.nyr-toast__title')?.textContent?.trim() ?? '';
    const text = shell.querySelector('.nyr-toast__text')?.textContent?.trim() ?? '';
    shell.remove();
    if (kind in DURATION) enqueue(kind, title, text || undefined);
  }
}

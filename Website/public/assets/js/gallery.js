// Component gallery only: shows the computed colour values and triggers demo toasts.

import { strings } from './strings.js';
import { toast } from './toast.js';
import { copyText } from './copy.js';

function hex(color) {
  // Browsers report colour-mix() results as color(srgb r g b / a) with 0..1 channels, plain colours as rgb().
  let channels = null;
  let alpha = 1;
  const srgb = color.match(/^color\(srgb ([^)]+)\)$/);
  const rgb = color.match(/^rgba?\(([^)]+)\)$/);
  if (srgb) {
    const [values, a] = srgb[1].split('/');
    channels = values.trim().split(/\s+/).map((v) => Number(v) * 255);
    if (a !== undefined) alpha = Number(a);
  } else if (rgb) {
    const parts = rgb[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    channels = parts.slice(0, 3);
    if (parts.length > 3) alpha = parts[3];
  }
  if (!channels) return color;
  const value = `#${channels.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
  return alpha < 1 ? `${value} / ${Math.round(alpha * 100)} %` : value;
}

for (const out of document.querySelectorAll('[data-computed]')) {
  const chip = out.parentElement?.querySelector('[data-token]');
  if (chip) out.textContent = hex(getComputedStyle(chip).backgroundColor);
}

const node = document.getElementById('g-toast-texts');
const texts = node ? JSON.parse(node.textContent || '{}') : {};
const kinds = ['success', 'info', 'warning', 'error'];

document.addEventListener('click', (event) => {
  const button = event.target instanceof Element ? event.target.closest('[data-toast-demo]') : null;
  if (!button) return;
  const demo = button.getAttribute('data-toast-demo');
  if (kinds.includes(demo)) {
    const [title, text] = texts[demo];
    toast[demo](title, text || undefined);
  } else if (demo === 'four') {
    for (const kind of kinds) {
      const [title, text] = texts[kind];
      toast[kind](title, text || undefined);
    }
  } else if (demo === 'duplicate') {
    const [title, text] = texts.info;
    toast.info(title, text);
    toast.info(title, text);
  } else if (demo === 'action') {
    const [title, text] = texts.error;
    toast.error(title, text, {
      label: texts.retry,
      onClick: () => copyText(window.location.href, null, strings.linkCopied),
    });
  }
});

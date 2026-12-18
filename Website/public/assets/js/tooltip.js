// Tooltip (PROMPT 7.12): for icon buttons and cut-off text. Appears after 400 ms on pointer hover and on
// keyboard focus, disappears with Esc. Never the only source of information: elements keep their
// aria-label or full text, so the tooltip is visual only.

const DELAY = 400;
const GAP = 8;
let tip = null;
let owner = null;
let timer = 0;

function element() {
  if (!tip) {
    tip = document.createElement('div');
    tip.className = 'nyr-tooltip';
    tip.setAttribute('aria-hidden', 'true');
    tip.hidden = true;
    document.body.append(tip);
  }
  return tip;
}

function place(target) {
  const node = element();
  const rect = target.getBoundingClientRect();
  const box = node.getBoundingClientRect();
  let top = rect.top - box.height - GAP;
  if (top < 8) top = rect.bottom + GAP;
  let left = rect.left + rect.width / 2 - box.width / 2;
  left = Math.min(Math.max(8, left), window.innerWidth - box.width - 8);
  node.style.top = `${Math.round(top)}px`;
  node.style.left = `${Math.round(left)}px`;
}

function show(target) {
  const text = target.getAttribute('data-tooltip');
  if (!text) return;
  const node = element();
  node.textContent = text;
  node.hidden = false;
  owner = target;
  place(target);
}

function hide() {
  window.clearTimeout(timer);
  owner = null;
  if (tip) tip.hidden = true;
}

function schedule(target) {
  window.clearTimeout(timer);
  timer = window.setTimeout(() => show(target), DELAY);
}

document.addEventListener('pointerover', (event) => {
  if (event.pointerType === 'touch' || !(event.target instanceof Element)) return;
  const target = event.target.closest('[data-tooltip]');
  if (target && target !== owner) schedule(target);
});
document.addEventListener('pointerout', (event) => {
  if (!(event.target instanceof Element)) return;
  const target = event.target.closest('[data-tooltip]');
  if (target && !(event.relatedTarget instanceof Node && target.contains(event.relatedTarget))) hide();
});
document.addEventListener('focusin', (event) => {
  if (!(event.target instanceof Element)) return;
  const target = event.target.closest('[data-tooltip]');
  if (target && target.matches(':focus-visible')) schedule(target);
});
document.addEventListener('focusout', hide);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') hide();
});
document.addEventListener('pointerdown', hide);
window.addEventListener('scroll', hide, { passive: true });

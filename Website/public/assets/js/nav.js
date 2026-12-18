// Header state while scrolling, mobile menu, dropdown menus and the floating "back to top" button.

import { prefersReducedMotion } from './strings.js';

const root = document.documentElement;

/* ---- Header: transparent at the top, glass after 8 px (sentinel instead of a scroll loop) ---- */
const header = document.querySelector('[data-header]');
const sentinel = document.querySelector('[data-header-sentinel]');
if (header && sentinel && 'IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    header.classList.toggle('is-scrolled', !entry.isIntersecting);
  }).observe(sentinel);
}

/* ---- Mobile menu: a modal panel; everything else is inert while it is open ---- */
const drawer = document.querySelector('[data-drawer]');
const backdrop = document.querySelector('[data-drawer-backdrop]');
const opener = document.querySelector('[data-drawer-open]');

function inertTargets() {
  return [...document.body.children].filter(
    (node) => node !== drawer && node !== backdrop && !node.matches('[data-toaster], script, template'),
  );
}

function openDrawer() {
  if (!drawer || !backdrop || !opener) return;
  drawer.hidden = false;
  backdrop.hidden = false;
  void drawer.offsetWidth;
  drawer.classList.add('is-open');
  backdrop.classList.add('is-open');
  opener.setAttribute('aria-expanded', 'true');
  root.classList.add('is-locked', 'has-drawer');
  for (const node of inertTargets()) node.inert = true;
  drawer.querySelector('a, button')?.focus();
}

function closeDrawer(returnFocus = true) {
  if (!drawer || !backdrop || !opener || drawer.hidden) return;
  drawer.classList.remove('is-open');
  backdrop.classList.remove('is-open');
  opener.setAttribute('aria-expanded', 'false');
  root.classList.remove('is-locked', 'has-drawer');
  for (const node of inertTargets()) node.inert = false;
  const hide = () => {
    if (!drawer.classList.contains('is-open')) {
      drawer.hidden = true;
      backdrop.hidden = true;
    }
  };
  window.setTimeout(hide, prefersReducedMotion() ? 200 : 260);
  if (returnFocus) opener.focus();
}

if (drawer && opener) {
  opener.addEventListener('click', () => (drawer.hidden ? openDrawer() : closeDrawer()));
  backdrop?.addEventListener('click', () => closeDrawer());
  drawer.querySelector('[data-drawer-close]')?.addEventListener('click', () => closeDrawer());
  drawer.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeDrawer();
    }
    if (event.key === 'Tab') {
      const focusable = [...drawer.querySelectorAll('a[href], button:not([disabled])')];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
  drawer.addEventListener('click', (event) => {
    const link = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
    if (link) closeDrawer(false);
  });
  window.matchMedia('(min-width: 900px)').addEventListener('change', (event) => {
    if (event.matches) closeDrawer(false);
  });
}

/* ---- Dropdown menus: <details> enhanced to the WAI-ARIA menu button pattern ---- */
const menus = [...document.querySelectorAll('details[data-menu]')];

function items(menu) {
  return [...menu.querySelectorAll('[data-menu-panel] a, [data-menu-panel] button')];
}

function closeMenu(menu, focusSummary = false) {
  if (!menu.open) return;
  menu.open = false;
  if (focusSummary) menu.querySelector('summary')?.focus();
}

for (const menu of menus) {
  const summary = menu.querySelector('summary');
  const panel = menu.querySelector('[data-menu-panel]');
  if (!summary || !panel) continue;
  if (!panel.id) panel.id = `nyr-menu-${Math.random().toString(36).slice(2, 9)}`;
  summary.setAttribute('aria-haspopup', 'menu');
  summary.setAttribute('aria-controls', panel.id);
  summary.setAttribute('aria-expanded', 'false');
  panel.setAttribute('role', 'menu');
  for (const item of items(menu)) {
    item.setAttribute('role', 'menuitem');
    item.tabIndex = -1;
  }
  for (const sep of panel.querySelectorAll('hr')) sep.setAttribute('role', 'separator');

  menu.addEventListener('toggle', () => {
    summary.setAttribute('aria-expanded', String(menu.open));
    if (menu.open) {
      for (const other of menus) if (other !== menu) closeMenu(other);
    }
  });

  summary.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      menu.open = true;
      const list = items(menu);
      (event.key === 'ArrowDown' ? list[0] : list[list.length - 1])?.focus();
    }
  });

  panel.addEventListener('keydown', (event) => {
    const list = items(menu);
    const index = list.indexOf(/** @type {HTMLElement} */ (document.activeElement));
    let next = null;
    if (event.key === 'ArrowDown') next = list[(index + 1) % list.length];
    else if (event.key === 'ArrowUp') next = list[(index - 1 + list.length) % list.length];
    else if (event.key === 'Home') next = list[0];
    else if (event.key === 'End') next = list[list.length - 1];
    else if (event.key === 'Escape') {
      event.preventDefault();
      closeMenu(menu, true);
      return;
    } else if (event.key === 'Tab') {
      closeMenu(menu);
      return;
    }
    if (next) {
      event.preventDefault();
      next.focus();
    }
  });

  panel.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('[role="menuitem"]')) closeMenu(menu);
  });
}

if (menus.length > 0) {
  document.addEventListener('click', (event) => {
    for (const menu of menus) {
      if (menu.open && event.target instanceof Node && !menu.contains(event.target)) closeMenu(menu);
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    for (const menu of menus) {
      if (menu.open && menu.contains(document.activeElement)) closeMenu(menu, true);
    }
  });
}

/* ---- Back to top: after two screen heights, hidden while the footer is in view ---- */
const totop = document.querySelector('[data-totop]');
const footer = document.querySelector('.nyr-footer');
if (totop && 'IntersectionObserver' in window) {
  let pastMarker = false;
  let footerVisible = false;
  const update = () => totop.classList.toggle('is-visible', pastMarker && !footerVisible);
  const onScroll = () => {
    pastMarker = window.scrollY > window.innerHeight * 2;
    update();
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (footer) {
    new IntersectionObserver(([entry]) => {
      footerVisible = entry.isIntersecting;
      update();
    }).observe(footer);
  }
  totop.addEventListener('click', (event) => {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    document.querySelector('.nyr-brand')?.focus({ preventScroll: true });
  });
}

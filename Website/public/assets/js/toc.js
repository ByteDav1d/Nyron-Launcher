// Table of contents (PROMPT 7.19): marks the section that is currently read, that is the last heading above
// a reading line just below the sticky header. Below 1100 px the list starts folded above the text.

for (const toc of document.querySelectorAll('[data-toc]')) {
  const links = [...toc.querySelectorAll('a[href^="#"]')];
  const targets = links
    .map((link) => document.getElementById(link.getAttribute('href').slice(1)))
    .filter((node) => node !== null);
  if (targets.length === 0) continue;

  const toggle = toc.closest('details[data-toc-toggle]');
  const wide = window.matchMedia('(min-width: 1100px)');
  if (toggle) {
    toggle.open = wide.matches;
    wide.addEventListener('change', (event) => {
      toggle.open = event.matches;
    });
  }

  const headerHeight = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nyr-header-height'), 10) || 72;
  // A handful of headings: measuring them on every scroll event is cheap and never gets out of step.
  const mark = () => {
    const line = headerHeight + 32;
    let current = null;
    for (const node of targets) {
      if (node.getBoundingClientRect().top <= line) current = node;
      else break;
    }
    // At the very end of the page the last section may be too short to reach the line.
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      current = targets[targets.length - 1];
    }
    for (const link of links) {
      const on = current !== null && link.getAttribute('href') === `#${current.id}`;
      if (on) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  };

  window.addEventListener('scroll', mark, { passive: true });
  window.addEventListener('resize', mark, { passive: true });
  window.addEventListener('hashchange', mark);
  window.addEventListener('load', mark);
  mark();
}

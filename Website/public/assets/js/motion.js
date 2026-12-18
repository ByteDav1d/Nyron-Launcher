// Continuous animations run only while visible and while the tab is visible (PROMPT 6.7, 6.8).
// Reduced motion is handled in CSS (the grid stands still).

const grids = [...document.querySelectorAll('[data-retro-grid]')];
const inView = new Map();

function apply() {
  for (const grid of grids) {
    grid.dataset.running = String(Boolean(inView.get(grid)) && document.visibilityState === 'visible');
  }
}

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) inView.set(entry.target, entry.isIntersecting);
    apply();
  });
  for (const grid of grids) observer.observe(grid);
}
document.addEventListener('visibilitychange', apply);

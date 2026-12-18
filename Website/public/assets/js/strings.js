// Interface texts for scripts, rendered by the server into <script type="application/json" id="nyr-strings">.

function read() {
  const node = document.getElementById('nyr-strings');
  if (!node) return {};
  try {
    return JSON.parse(node.textContent || '{}');
  } catch {
    return {};
  }
}

export const strings = read();

export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

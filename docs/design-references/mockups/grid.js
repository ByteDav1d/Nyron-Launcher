// Perspective "room" grid (floor + ceiling) rendered as SVG. Reference mockups only.
function roomGrid(el, opts = {}) {
  const w = el.clientWidth;
  const h = el.clientHeight;
  const o = { horizon: 0.5, ceilingTop: 0.2, color: "196,95,240", floor: true, ceiling: true, ...opts };
  const vx = w / 2;
  const hy = h * o.horizon;
  let s = "";
  const line = (x1, y1, x2, y2, a, sw = 1) =>
    (s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="rgba(${o.color},${a})" stroke-width="${sw}"/>`);
  // Floor
  if (o.floor) {
    for (let i = -18; i <= 18; i++) line(vx + i * 14, hy, vx + i * 150, h, 0.32, 1.2);
    for (let k = 1; k < 14; k++) {
      const t = Math.pow(k / 13, 2.2);
      const y = hy + (h - hy) * t;
      line(0, y, w, y, 0.12 + 0.35 * t, 1 + t);
    }
  }
  // Ceiling (fainter)
  if (o.ceiling) {
    const top = h * o.ceilingTop;
    for (let i = -18; i <= 18; i++) line(vx + i * 14, hy - 6, vx + i * 150, -40, 0.12);
    for (let k = 1; k < 8; k++) {
      const t = Math.pow(k / 7, 2.2);
      const y = hy - 6 - (hy - 6 + 40) * t;
      line(0, y, w, y, 0.05 + 0.12 * t);
    }
    void top;
  }
  el.innerHTML = `<svg width="${w}" height="${h}" style="position:absolute;inset:0">${s}</svg>`;
}

// Scatter small pixel particles.
function particles(el, n = 40, seed = 7) {
  let x = seed;
  const rnd = () => ((x = (x * 9301 + 49297) % 233280) / 233280);
  let s = "";
  for (let i = 0; i < n; i++) {
    const size = rnd() < 0.2 ? 4 : 2;
    s += `<span style="position:absolute;left:${rnd() * 100}%;top:${rnd() * 100}%;width:${size}px;height:${size}px;background:rgba(214,160,255,${0.25 + rnd() * 0.5});box-shadow:0 0 6px rgba(196,95,240,.6)"></span>`;
  }
  el.innerHTML += s;
}

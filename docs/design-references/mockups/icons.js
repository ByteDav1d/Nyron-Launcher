// Small filled icon set for the mockups (own drawings, 24x24 grid). Not product code.
const ICONS = {
  play: '<path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5Z"/>',
  profiles: '<rect x="3" y="4" width="18" height="16" rx="2"/><rect x="6" y="8" width="5" height="5" fill="var(--bg0)"/><rect x="13" y="8.5" width="5" height="1.8" fill="var(--bg0)"/><rect x="13" y="11.5" width="4" height="1.8" fill="var(--bg0)"/><rect x="6" y="15" width="12" height="1.8" fill="var(--bg0)"/>',
  content: '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/>',
  skins: '<path d="M8 3h8l5 4-2.5 4H17v10H7V11H5.5L3 7l5-4Z"/><rect x="10" y="3" width="4" height="2.5" fill="var(--bg0)"/>',
  capes: '<path d="M5 3h14v14l-3.5 4L12 18l-3.5 3L5 17V3Z"/><rect x="5" y="3" width="14" height="3" fill="var(--bg0)" opacity=".35"/>',
  gear: '<path d="M10.3 2h3.4l.5 2.6 1.9.8 2.2-1.5 2.4 2.4-1.5 2.2.8 1.9 2.6.5v3.4l-2.6.5-.8 1.9 1.5 2.2-2.4 2.4-2.2-1.5-1.9.8-.5 2.6h-3.4l-.5-2.6-1.9-.8-2.2 1.5-2.4-2.4 1.5-2.2-.8-1.9L2 13.7v-3.4l2.6-.5.8-1.9-1.5-2.2 2.4-2.4 2.2 1.5 1.9-.8L10.3 2Z"/><circle cx="12" cy="12" r="3.2" fill="var(--bg0)"/>',
  camera: '<path d="M4 7h3.5L9 4.5h6L16.5 7H20a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="3.6" fill="var(--bg0)"/><circle cx="12" cy="13" r="2"/>',
  bell: '<path d="M12 3a6 6 0 0 1 6 6v4.5l2 3V18H4v-1.5l2-3V9a6 6 0 0 1 6-6Z"/><path d="M9.5 19.5h5a2.5 2.5 0 0 1-5 0Z"/>',
  users: '<circle cx="9" cy="8" r="3.6"/><path d="M2.5 20c0-3.6 2.9-6.2 6.5-6.2s6.5 2.6 6.5 6.2H2.5Z"/><circle cx="17" cy="8.8" r="2.8" opacity=".75"/><path d="M16 14c3.3 0 5.5 2.3 5.5 5.6H17c0-2.2-.8-4-2.2-5.3.4-.2.8-.3 1.2-.3Z" opacity=".75"/>',
  link: '<path d="M10.5 13.5a3.5 3.5 0 0 0 5 0l3.5-3.5a3.5 3.5 0 0 0-5-5l-1.2 1.2 1.4 1.4 1.2-1.2a1.5 1.5 0 0 1 2.2 2.2l-3.5 3.5a1.5 1.5 0 0 1-2.2 0l-1.4 1.4Z"/><path d="M13.5 10.5a3.5 3.5 0 0 0-5 0L5 14a3.5 3.5 0 0 0 5 5l1.2-1.2-1.4-1.4-1.2 1.2a1.5 1.5 0 0 1-2.2-2.2l3.5-3.5a1.5 1.5 0 0 1 2.2 0l1.4-1.4Z"/>',
  instances: '<rect x="3" y="5" width="18" height="12" rx="1.5"/><rect x="5" y="7" width="14" height="8" fill="var(--bg0)"/><rect x="9" y="18.5" width="6" height="2"/>',
  server: '<rect x="3" y="4" width="18" height="7" rx="1.5"/><rect x="3" y="13" width="18" height="7" rx="1.5"/><rect x="6" y="6.8" width="2" height="1.6" fill="var(--bg0)"/><rect x="6" y="15.8" width="2" height="1.6" fill="var(--bg0)"/>',
  chevron: '<path d="M6 9h12l-6 7-6-7Z"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="m15.5 15.5 5 5" stroke="currentColor" stroke-width="2.8" stroke-linecap="square"/>',
  plus: '<rect x="10.6" y="4" width="2.8" height="16"/><rect x="4" y="10.6" width="16" height="2.8"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M11 6.5h2v5.2l3.4 2-1 1.7-4.4-2.6V6.5Z" fill="var(--bg0)"/>',
  sort: '<rect x="4" y="5" width="16" height="2.4"/><rect x="4" y="10.8" width="11" height="2.4"/><rect x="4" y="16.6" width="6" height="2.4"/>',
  cube: '<path d="M12 2.5 21 7.5v9L12 21.5 3 16.5v-9l9-5Z"/><path d="M12 12 3 7.5M12 12l9-4.5M12 12v9.5" stroke="var(--bg0)" stroke-width="1.4" fill="none"/>',
  min: '<rect x="5" y="11" width="14" height="2"/>',
  max: '<path d="M5 5h14v14H5V5Zm2 2v10h10V7H7Z"/>',
  close: '<path d="m6.4 5 5.6 5.6L17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19 5 17.6l5.6-5.6L5 6.4 6.4 5Z"/>',
  news: '<rect x="3" y="4" width="18" height="16" rx="1.5"/><rect x="6" y="7" width="7" height="5" fill="var(--bg0)"/><rect x="15" y="7" width="3" height="1.6" fill="var(--bg0)"/><rect x="15" y="10" width="3" height="1.6" fill="var(--bg0)"/><rect x="6" y="14.5" width="12" height="1.6" fill="var(--bg0)"/>',
  star: '<path d="m12 2.8 2.8 6 6.4.6-4.8 4.3 1.4 6.4L12 16.8l-5.8 3.3 1.4-6.4-4.8-4.3 6.4-.6L12 2.8Z"/>',
  download: '<rect x="10.6" y="3" width="2.8" height="10"/><path d="M6 11h12l-6 6.5L6 11Z"/><rect x="4" y="18.5" width="16" height="2.5"/>',
};

function icon(name, size = 24, color = "currentColor") {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${color}" style="color:${color}">${ICONS[name] ?? ""}</svg>`;
}

document.querySelectorAll("[data-icon]").forEach((el) => {
  el.innerHTML = icon(el.dataset.icon, Number(el.dataset.size ?? 24), el.dataset.color ?? "currentColor");
});

// Generic blocky figure in brand colours (own design – no game textures).
function figure(scale = 1, palette = {}) {
  const c = { skin: "#e8b48f", hair: "#3b2350", hood: "#6c2f9c", hood2: "#8a43c4", pants: "#2a1d44", shoe: "#140d22", eye: "#1a0f2b", ...palette };
  const s = scale;
  const r = (x, y, w, h, f) => `<rect x="${x * s}" y="${y * s}" width="${w * s}" height="${h * s}" fill="${f}"/>`;
  return `<svg width="${16 * s}" height="${32 * s}" viewBox="0 0 ${16 * s} ${32 * s}" shape-rendering="crispEdges">
    ${r(4, 0, 8, 8, c.skin)}${r(4, 0, 8, 2, c.hair)}${r(4, 2, 1, 2, c.hair)}${r(11, 2, 1, 2, c.hair)}
    ${r(5, 4, 2, 1, c.eye)}${r(9, 4, 2, 1, c.eye)}${r(6.5, 6, 3, 0.7, "#b9826a")}
    ${r(4, 8, 8, 12, c.hood)}${r(6, 8, 4, 2, c.hood2)}${r(7.5, 10, 1, 5, c.hood2)}
    ${r(0, 8, 4, 12, c.hood2)}${r(12, 8, 4, 12, c.hood2)}${r(0, 18, 4, 2, c.skin)}${r(12, 18, 4, 2, c.skin)}
    ${r(4, 20, 4, 12, c.pants)}${r(8, 20, 4, 12, "#33244f")}${r(4, 30, 4, 2, c.shoe)}${r(8, 30, 4, 2, c.shoe)}
  </svg>`;
}

function head(size = 24, hue = "#6c2f9c") {
  const p = size / 8;
  const r = (x, y, w, h, f) => `<rect x="${x * p}" y="${y * p}" width="${w * p}" height="${h * p}" fill="${f}"/>`;
  return `<svg width="${size}" height="${size}" shape-rendering="crispEdges">${r(0, 0, 8, 8, "#e8b48f")}${r(0, 0, 8, 2, hue)}${r(0, 2, 1, 2, hue)}${r(7, 2, 1, 2, hue)}${r(1, 4, 2, 1, "#1a0f2b")}${r(5, 4, 2, 1, "#1a0f2b")}</svg>`;
}

document.querySelectorAll("[data-figure]").forEach((el) => {
  el.innerHTML = figure(Number(el.dataset.figure), el.dataset.hood ? { hood: el.dataset.hood, hood2: el.dataset.hood2 } : {});
});
document.querySelectorAll("[data-head]").forEach((el) => {
  el.innerHTML = head(Number(el.dataset.head), el.dataset.hue);
});

// Generates own pixel-noise textures for the redesign mockups (no external assets).
(function () {
  let seed = 11;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  function tex(light, dark, density) {
    const c = document.createElement("canvas");
    c.width = c.height = 16; // 16 cells of 3px = 48px tile
    const g = c.getContext("2d");
    for (let x = 0; x < 16; x++)
      for (let y = 0; y < 16; y++) {
        const r = rnd();
        if (r < density) { g.fillStyle = light; g.fillRect(x, y, 1, 1); }
        else if (r > 1 - density * 0.8) { g.fillStyle = dark; g.fillRect(x, y, 1, 1); }
      }
    const out = document.createElement("canvas");
    out.width = out.height = 48;
    const o = out.getContext("2d");
    o.imageSmoothingEnabled = false;
    o.drawImage(c, 0, 0, 48, 48);
    return `url(${out.toDataURL()})`;
  }
  const r = document.documentElement.style;
  r.setProperty("--tex-purple", tex("rgba(255,210,255,0.16)", "rgba(40,0,70,0.22)", 0.2));
  r.setProperty("--tex-green", tex("rgba(220,255,200,0.17)", "rgba(0,50,10,0.22)", 0.2));
  r.setProperty("--tex-red", tex("rgba(255,210,200,0.15)", "rgba(70,0,0,0.22)", 0.2));
  r.setProperty("--tex-dark", tex("rgba(255,255,255,0.035)", "rgba(0,0,0,0.25)", 0.16));
})();

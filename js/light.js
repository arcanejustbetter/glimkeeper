// Per-pixel lighting. Light is added up in colour, stepped into bands with an ordered dither, then multiplied into the picture.
// Nothing here is a smooth gradient: every lit pixel lands on one of a dozen levels.
(function (G) {
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16 - 0.5), STEPS = 11;
  let W = 0, H = 0, R, V, B; const rgb = {}; G.rgb = (h) => (rgb[h] ??= [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255));
  // How far a lantern can see in each direction before something solid stops it.
  G.shadowMap = (x, y, r, solid, n = 200) => { const m = new Float32Array(n); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, cx = Math.cos(a), cy = Math.sin(a) * 0.86; let d = 7; while (d < r && !solid(x + cx * d, y + cy * d)) d += 2.5; m[i] = d >= r ? 9999 : d + 15; } return m; }; // 15 px deeper, so the face you are lighting shows
  // `fast` works the light out for every second pixel each way, a quarter of the sums. The dither and the colours stay at full detail.
  G.relight = (ctx, w0, h0, amb, lights, fast, clean) => { // clean: no steps and no dither, so nothing is stippled over a drawing seen close up
    const z = fast ? 2 : 1, w = Math.ceil(w0 / z), h = Math.ceil(h0 / z); if (w !== W || h !== H) { W = w; H = h; R = new Float32Array(w * h); V = new Float32Array(w * h); B = new Float32Array(w * h); }
    R.fill(amb[0]); V.fill(amb[1]); B.fill(amb[2]);
    for (const s of lights) {
      const l = fast ? { ...s, x: s.x / 2, y: s.y / 2, r: s.r / 2 } : s, near = 9 / z, r = l.r, x0 = Math.max(0, l.x - r | 0), x1 = Math.min(w - 1, l.x + r | 0), y0 = Math.max(0, l.y - r * 0.86 | 0), y1 = Math.min(h - 1, l.y + r * 0.86 | 0), [cr, cg, cb] = l.c, k = l.k ?? 1, r2 = r * r, map = l.map, cone = l.cone;
      for (let y = y0; y <= y1; y++) { const dy = (y - l.y) * 1.16; for (let x = x0, o = y * w + x0; x <= x1; x++, o++) {
        const dx = x - l.x, d2 = dx * dx + dy * dy; if (d2 >= r2) continue; const d = Math.sqrt(d2); let f = 1 - d / r; f = f * (0.55 + 0.45 * f) * k;
        if (map || cone !== undefined) { let a = Math.atan2(dy, dx); if (cone !== undefined && d > near) { let q = Math.abs(a - cone); if (q > Math.PI) q = Math.PI * 2 - q; const w2 = l.wide; if (q > w2) { f *= Math.max(l.spill, 1 - (q - w2) * 4.5); } } if (map && d > near) { if (a < 0) a += Math.PI * 2; if (d * z > map[a / (Math.PI * 2) * map.length | 0]) f *= 0.1; } }
        R[o] += cr * f; V[o] += cg * f; B[o] += cb * f;
      } }
    }
    const im = ctx.getImageData(0, 0, w0, h0), p = im.data;
    for (let y = 0, q = 0; y < h0; y++) for (let x = 0; x < w0; x++, q += 4) {
      const o = fast ? (y >> 1) * w + (x >> 1) : y * w + x, r = R[o], g = V[o], b = B[o], m = r > g ? (r > b ? r : b) : g > b ? g : b; if (m <= 0) { p[q] = p[q + 1] = p[q + 2] = 0; continue; }
      let s = clean ? (m > 1.2 ? 1.2 : m) : Math.round((m > 1.36 ? 1.36 : m) * STEPS + BAYER[(y & 3) * 4 + (x & 3)] * 0.42) / STEPS; s /= m; p[q] *= r * s; p[q + 1] *= g * s; p[q + 2] *= b * s;
    }
    ctx.putImageData(im, 0, 0);
  };
  // Day, dusk and evening roll past wherever a lamp is lit. Everywhere else it stays night until you do something about it.
  const KEY = [[0, [1.02, 1, 0.96]], [0.46, [1.02, 1, 0.96]], [0.56, [1.02, 0.8, 0.66]], [0.64, [0.62, 0.56, 0.84]], [0.86, [0.56, 0.56, 0.88]], [0.94, [0.94, 0.8, 0.82]], [1, [1.02, 1, 0.96]]];
  G.daylight = (t) => { t %= 1; let i = 0; while (KEY[i + 1][0] < t) i++; const [a, x] = KEY[i], [b, y] = KEY[i + 1], q = (t - a) / (b - a); return x.map((v, k) => v + (y[k] - v) * q); };
  G.NIGHT = { town: [0.5, 0.52, 0.86], marsh: [0.42, 0.54, 0.76], cliff: [0.46, 0.5, 0.86], city: [0.52, 0.5, 0.82], meadow: [0.5, 0.48, 0.78], wood: [0.34, 0.46, 0.62], snow: [0.6, 0.64, 0.86], salt: [0.6, 0.52, 0.8], sea: [0.42, 0.52, 0.8], vesper: [0.42, 0.4, 0.76], cave: [0.3, 0.26, 0.42], ice: [0.34, 0.42, 0.64], glass: [0.42, 0.29, 0.36], boss: [0.34, 0.28, 0.56] };
})(globalThis.GK = globalThis.GK || {});

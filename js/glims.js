// The creature artist. Every Glim is a list of curved shapes laid over each other back to front, like a pencil drawing that is then inked and
// coloured: a dark line round each form, three or four flat tones, light from the upper left. Coordinates are pixels on a 96 x 96 page
// (128 for the rare ones), feet near the bottom, facing left.
// Because the shapes are kept as a list, the view from behind comes from the same drawing: mirrored, stacked the other way round, face left out.
(function (G) {
  const INK = '#181020', rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), hex = (a) => '#' + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const hsl = (h) => { const [r, g, b] = rgb(h).map((v) => v / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2; let q = 0; if (d) q = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [q * 60, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l]; };
  const back = (h, s, l) => { h = (h + 360) % 360; s = Math.max(0, Math.min(1, s)); l = Math.max(0, Math.min(1, l)); const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2; return hex([[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(h / 60) % 6].map((v) => (v + m) * 255)); };
  const toward = (h, t, n) => { let d = ((t - h + 540) % 360) - 180; return h + Math.max(-n, Math.min(n, d)); }; // turn a hue a little way toward another
  const ramps = {}, ramp = (c) => (ramps[c] ??= (() => { const [h, s, l] = hsl(c), g = s < 0.14, pale = l > 0.64 ? Math.max(0.42, 1 - (l - 0.64) * 2.6) : 1, tw = pale < 1 ? 0.5 : 1; return [back(toward(h, 260, 26 * tw), g ? s + 0.1 : s * 0.95 * pale * 0.8 + s * 0.1, l * 0.46), back(toward(h, 260, 14 * tw), g ? s + 0.07 : s * 0.98 * pale, l * (pale < 1 ? 0.76 : 0.71)), c, back(toward(h, 55, 9), s * 1.02, l + (1 - l) * 0.42), back(toward(h, 55, 14), s, l + (1 - l) * 0.78), back(toward(h, 260, 34), g ? 0.2 : s * 0.8, l * 0.2 + 0.03)]; })()); // dark, shade, base, light, shine, line
  G.glimRamp = ramp;
  const curve = (str, sx, sy, z, mir, N, shut = true) => { // a smooth line through the points. a star after a point makes it a corner
    const P = str.trim().split(/\s+/).map((t) => { const [x, y] = t.replace('*', '').split(',').map(Number); return [(mir ? N - x : x) * z + sx, y * z + sy, t.endsWith('*')]; }), n = P.length, out = [], at = (i) => (shut ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]);
    for (let i = 0; i < (shut ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), k = 0.5, m1 = b[2] ? [(c[0] - b[0]) * 0.4, (c[1] - b[1]) * 0.4] : [(c[0] - a[0]) * k, (c[1] - a[1]) * k], m2 = c[2] ? [(c[0] - b[0]) * 0.4, (c[1] - b[1]) * 0.4] : [(d[0] - b[0]) * k, (d[1] - b[1]) * k], S = Math.max(3, Math.min(14, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 2))); for (let j = 0; j < S; j++) { const t = j / S, t2 = t * t, t3 = t2 * t, A = 2 * t3 - 3 * t2 + 1, B = t3 - 2 * t2 + t, C = -2 * t3 + 3 * t2, D = t3 - t2; out.push([A * b[0] + B * m1[0] + C * c[0] + D * m2[0], A * b[1] + B * m1[1] + C * c[1] + D * m2[1]]); } }
    if (!shut) out.push(P[n - 1]); return out;
  };

  class Art {
    constructor(N, o = {}) { Object.assign(this, { N, fr: 0, shut: false, open: false, back: false, ops: [], list: [] }, o); }
    // ---- what a creature is made of
    S(c, pts, o = {}) { this.list.push({ k: 'S', c, pts, o }); return this; } // a solid form. o.p markings, o.f face only, o.w line weight, o.g grow, o.q flat, o.i hides the line near these spots, o.l light, o.b shape seen only from the front, o.t tufts
    ln(pts, c, o = {}) { this.list.push({ k: 'L', c, pts, o: typeof o === 'number' ? { w: o } : o }); return this; } // an ink line. o.f face only, o.w thick
    px(x, y, rows, pal, o = {}) { this.list.push({ k: 'P', x, y, rows, pal, o }); return this; }
    e(c, x, y, rx, ry, o = {}) { const p = []; for (let i = 0; i < 10; i++) { const a = i * 0.6283, u = Math.cos(a) * rx, v = Math.sin(a) * ry, q = o.r || 0; p.push(`${(x + u * Math.cos(q) - v * Math.sin(q)).toFixed(1)},${(y + u * Math.sin(q) + v * Math.cos(q)).toFixed(1)}`); } return this.S(c, p.join(' '), o); }
    // limb: a tube of changing width through x,y,r triples
    t(c, str, o = {}) { const v = str.trim().split(/\s+/).map((s) => s.split(',').map(Number)), L = [], R = []; v.forEach(([x, y, r], i) => { const a = v[Math.max(0, i - 1)], b = v[Math.min(v.length - 1, i + 1)], n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = -(b[1] - a[1]) / n, uy = (b[0] - a[0]) / n; L.push(`${(x + ux * r).toFixed(1)},${(y + uy * r).toFixed(1)}`); R.unshift(`${(x - ux * r).toFixed(1)},${(y - uy * r).toFixed(1)}`); }); const cap = (p, q) => { const n = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1; return `${(p[0] + (p[0] - q[0]) / n * p[2] * 0.8).toFixed(1)},${(p[1] + (p[1] - q[1]) / n * p[2] * 0.8).toFixed(1)}`; }; return this.S(c, [cap(v[0], v[1]), ...L, cap(v[v.length - 1], v[v.length - 2]), ...R].join(' '), o); }
    claw(pts, c = '#f6f2e6') { for (const s of pts.trim().split(/\s+/)) { const [x, y, a = 90, l = 5, w = 2] = s.split(',').map(Number), q = a * Math.PI / 180, u = Math.cos(q), v = Math.sin(q); this.S(c, `${x - v * w},${y + u * w}* ${x + u * l},${y + v * l}* ${x + v * w},${y - u * w}*`, { q: 1, w: 0.9 }); } return this; } // x, y, angle, length, half width
    eye(kind, x, y, c = '#c83a2a', o = {}) {
      const E = { fierce: ['......kkk/...kkkkkk/kkkkwwwkk/.kwikwwk./.kwikwk../..kkkk...', 9], fierce2: ['kk..../kkkkk./kwikkk/.kikk./..kk..', 6], cute: ['..kkkk./.kwwkkk/kkwwkkk/kkkkkkk/kkkkiik/.kkiik./..kkk..', 7], cute2: ['.kkk./kwwkk/kwwkk/kkkkk/kkkik/.kik./..k..', 5], calm: ['kkkkkkkk/.kwikwk./..kikk..', 8], calm2: ['kkkkk/kwikk/.kkk.', 5], round: ['..kkkk../.kwwwwk./kwwwwwwk/kwkkwwwk/kwkkiwwk/.kwiwwk./..kkkk..', 8], glow: ['..ww./.wwwi/wwwii/.wwi./..i..', 5], slit: ['..kkkkk/.kiikik/kiikkik/.kiikik/..kkkk.', 7] }[kind];
      if (this.shut && kind !== 'glow') return this.px(x, y + Math.round(E[0].split('/').length * 0.55), 'k'.repeat(1) + '.'.repeat(E[1] - 2) + 'k/.' + 'k'.repeat(E[1] - 2) + '.', { k: INK }, { f: 1 });
      return this.px(x, y, E[0], { k: INK, w: kind === 'glow' ? '#fffbe0' : '#ffffff', i: c }, { f: 1, ...o });
    }
    // open jaw: outline, tongue, teeth down from the upper edge
    jaw(pts, tongue, teeth = '', c = '#8c1f34') { this.S(c, pts, { f: 1, q: 1, line: INK }); if (tongue) this.S('#ee7a7a', tongue, { f: 1, q: 1, w: 0, clip: 1 }); if (teeth) for (const s of teeth.trim().split(/\s+/)) { const [x, y, d = 4, w = 1.6] = s.split(',').map(Number); this.S('#fffaf0', `${x - w},${y}* ${x + w},${y}* ${x},${y + d}*`, { f: 1, q: 1, w: 0 }); } return this; }
    fire(x, y, w, h, o = {}) { // tongues of flame, four frames
      const f = this.fr, s = Math.sin(f * 1.57), u = Math.cos(f * 1.57), P = (k, dy) => `${x - w * k},${y - 1} ${x - w * k * 0.95},${y - h * 0.34 * k} ${x - w * 0.62 * k + s},${y - h * 0.72 * k - u * 1.5}* ${x - w * 0.24 * k},${y - h * 0.46 * k} ${x + w * 0.1 * k + s * 1.8},${y - h * k - dy}* ${x + w * 0.34 * k},${y - h * 0.5 * k} ${x + w * 0.8 * k + u},${y - h * 0.62 * k + s * 1.5}* ${x + w * k},${y - h * 0.26 * k} ${x + w * 0.7 * k},${y}`;
      return this.S(o.c || '#ee5a24', P(1, 0), { q: 1, ...o }).S(o.c2 || '#ffa62e', P(0.68, -1), { q: 1, w: 0, ...o }).S(o.c3 || '#ffe878', P(0.38, -1), { q: 1, w: 0, ...o });
    }
    gem(c, x, y, X, Y, w, o = {}) { const n = Math.hypot(X - x, Y - y), ux = (X - x) / n, uy = (Y - y) / n, a = -uy * w, b = ux * w, s = 0.74, mx = x + (X - x) * s, my = y + (Y - y) * s, r = ramp(c), P = (...v) => { let t = ''; for (let i = 0; i < v.length; i += 2) t += `${v[i].toFixed(1)},${v[i + 1].toFixed(1)}* `; return t; }, g = a > 0 ? -1 : 1; this.S(c, P(x + a, y + b, mx + a, my + b, X, Y, mx - a, my - b, x - a, y - b), { q: 1, ...o }); this.S(r[3], P(x + a * g, y + b * g, mx + a * g, my + b * g, X, Y, mx + a * g * 0.25, my + b * g * 0.25, x + a * g * 0.25, y + b * g * 0.25), { q: 1, w: 0 }); this.S(r[1], P(x - a * g, y - b * g, mx - a * g, my - b * g, X, Y, mx - a * g * 0.35, my - b * g * 0.35, x - a * g * 0.35, y - b * g * 0.35), { q: 1, w: 0 }); return this; }

    // ---- inking and colouring
    render(z = 1) {
      const s = (this.s = Math.round(this.N * z)), n = s * s, g = (this.g = new Array(n).fill(null)), mir = this.back, list = mir ? this.list.filter((p) => !p.o?.f).reverse() : this.list; let prev = null; this.edge = new Uint8Array(n);
      // things painted flat onto a form (w: 0) must stay on top of it when the order is turned round
      const run = []; if (mir) { const fwd = this.list.filter((p) => !p.o?.f), groups = []; for (const p of fwd) { if (groups.length && (p.k !== 'S' || p.o.w === 0)) { if (p.k === 'S' || p.o?.keep) groups[groups.length - 1].push(p); } else groups.push([p]); } groups.reverse().forEach((q) => run.push(...q)); } else run.push(...list);
      for (const p of run) {
        if (p.k === 'S') { const m = this.mask(p.pts, z, mir, p.o); this.paint(m, p, z, mir, prev); prev = m.a; }
        if (p.k === 'L') { const L = curve(p.pts, 0, 0, z, mir, this.N, false), w = p.o.w || 1, seen = []; for (let i = 0; i + 1 < L.length; i++) { const [a, b] = L[i], [c, d] = L[i + 1], q = Math.max(Math.abs(c - a), Math.abs(d - b), 0.01) * 2; for (let j = 0; j < q; j++) { const X = Math.round(a + (c - a) * j / q), Y = Math.round(b + (d - b) * j / q), e = seen[seen.length - 1]; if (!e || e[0] !== X || e[1] !== Y) seen.push([X, Y]); } } for (let i = 0; i < seen.length; i++) { const [X, Y] = seen[i], a = seen[i - 1], b = seen[i + 1]; if (w === 1 && a && b && (a[0] === X || a[1] === Y) && (b[0] === X || b[1] === Y) && a[0] !== b[0] && a[1] !== b[1]) { seen.splice(i, 1); i--; continue; } } for (const [X, Y] of seen) for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) { const o = (Y + j) * s + X + i; if (X + i < 0 || Y + j < 0 || X + i >= s || Y + j >= s) continue; if (p.o.out || g[o]) g[o] = p.c === 'k' ? INK : p.c || (g[o] && this.lineOf(o)); } }
        if (p.k === 'P') { const R = p.rows.split('/'), W = Math.max(...R.map((r) => r.length)); R.forEach((r, j) => [...r].forEach((ch, i) => { const c = p.pal[ch]; if (c) { const X = Math.round((mir ? this.N - p.x - W : p.x) * z) + (mir ? W - 1 - i : i), Y = Math.round(p.y * z) + j; if (X >= 0 && Y >= 0 && X < s && Y < s) g[Y * s + X] = c; } })); }
      }
      return this;
    }
    lineOf(o) { return this.lines?.[o] || INK; }
    mask(pts, z, mir, o) {
      const s = this.s, P = curve(pts, 0, 0, z, mir, this.N), a = new Uint8Array(s * s), gr = (o.g || 0) * z; let x0 = s, x1 = 0, y0 = s, y1 = 0; for (const [x, y] of P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } x0 = Math.max(0, Math.floor(x0 - gr - 1)); y0 = Math.max(0, Math.floor(y0 - gr - 1)); x1 = Math.min(s - 1, Math.ceil(x1 + gr + 1)); y1 = Math.min(s - 1, Math.ceil(y1 + gr + 1));
      const cover = new Float32Array(s * s); for (let y = y0; y <= y1; y++) for (let k = 0; k < 4; k++) { const Y = y + (k + 0.5) / 4, xs = []; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [ax, ay] = P[i], [bx, by] = P[j]; if (ay > Y !== by > Y) xs.push([(bx - ax) * (Y - ay) / (by - ay) + ax, by > ay ? 1 : -1]); } xs.sort((p, q) => p[0] - q[0]); let wn = 0; for (let i = 0; i + 1 < xs.length; i++) { wn += xs[i][1]; if (!wn) continue; const L = xs[i][0], R = xs[i + 1][0]; for (let x = Math.max(x0, Math.floor(L)); x <= Math.min(x1, Math.floor(R)); x++) cover[y * s + x] += Math.max(0, Math.min(R, x + 1) - Math.max(L, x)) / 4; } }
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (cover[y * s + x] >= 0.5) a[y * s + x] = 1;
      if (gr > 0) { const b = a.slice(), r = Math.ceil(gr); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (b[y * s + x]) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= gr * gr + 0.3 && x + i >= 0 && x + i < s && y + j >= 0 && y + j < s) a[(y + j) * s + x + i] = 1; }
      return { a, x0, y0, x1, y1 };
    }
    paint(m, p, z, mir, prev) {
      const { a, x0, y0, x1, y1 } = m, s = this.s, g = this.g, o = p.o, lines = (this.lines ??= []), R = ramp(p.c), W = x1 - x0 + 3, H = y1 - y0 + 3, u = new Float32Array(W * H), id = (x, y) => (y - y0 + 1) * W + x - x0 + 1, on = (x, y) => x >= 0 && y >= 0 && x < s && y < s && a[y * s + x];
      if (o.clip) for (let q = 0; q < s * s; q++) if (a[q] && !prev?.[q]) a[q] = 0;
      const tone = new Uint8Array(s * s).fill(2);
      if (!o.q) {
        // puff the outline up like a cushion, then light the cushion
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (a[y * s + x]) u[id(x, y)] = 6; const it = Math.min(90, 14 + Math.max(W, H)); for (let k = 0; k < it; k++) for (let y = y0; y <= y1; y++) for (let x = x0 + ((y + k) & 1); x <= x1; x += 2) { const q = id(x, y); if (a[y * s + x]) { const v = (u[q - 1] + u[q + 1] + u[q - W] + u[q + W] + 1) / 4; u[q] += (v - u[q]) * 1.7; if (u[q] < 0) u[q] = 0; } }
        const h = u.map((v) => Math.sqrt(v) * 1.42), at = (x, y) => h[id(x, y)] || 0, lift = o.l || 0;
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (!a[y * s + x]) continue; const X = (i, j) => (x + i < x0 - 1 || x + i > x1 + 1 || y + j < y0 - 1 || y + j > y1 + 1 ? 0 : at(x + i, y + j)), gx = (X(1, 0) - X(-1, 0)) * 0.3 + (X(1, 1) - X(-1, 1) + X(1, -1) - X(-1, -1)) * 0.1, gy = (X(0, 1) - X(0, -1)) * 0.3 + (X(1, 1) - X(1, -1) + X(-1, 1) - X(-1, -1)) * 0.1, L = (gx * 0.5 + gy * 0.66 + 0.56) / Math.sqrt(gx * gx + gy * gy + 1) + lift; tone[y * s + x] = L > 0.9 ? 3 : L > 0.35 ? 2 : L > (o.d ?? -0.18) ? 1 : 0; }
        for (let k = 0; k < 2; k++) { const old = tone.slice(); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const q = y * s + x; if (!a[q]) continue; let same = 0, c = [0, 0, 0, 0], tot = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if ((i || j) && on(x + i, y + j)) { tot++; c[old[q + j * s + i]]++; if (old[q + j * s + i] === old[q]) same++; } if (tot > 3 && same < 3) tone[q] = c.indexOf(Math.max(...c)); } }
      }
      const col = new Array(s * s); for (let q = 0; q < s * s; q++) if (a[q]) col[q] = R;
      for (const [c, st, front] of o.p || []) { if (mir && front !== 0) continue; const k = this.mask(st, z, mir, {}), r = ramp(c); for (let q = 0; q < s * s; q++) if (k.a[q] && a[q]) col[q] = r; }
      if (o.gl) { const [X, Y, r] = o.gl; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (a[y * s + x] && Math.hypot((x - X * z) / 1.3, y - Y * z) < r * z) tone[y * s + x] = 4; } // a wet or polished shine
      const weight = o.w ?? 1, line = o.line || R[5], hide = (x, y) => (o.i || []).some(([X, Y, r]) => Math.hypot(x / z - (mir ? this.N - X : X), y / z - Y) < r);
      // the ink sits just outside the form, on whatever is behind it, with a sliver of shadow under the lower edge
      if (weight) for (let y = Math.max(0, y0 - 1); y <= Math.min(s - 1, y1 + 2); y++) for (let x = Math.max(0, x0 - 1); x <= Math.min(s - 1, x1 + 2); x++) { const q = y * s + x; if (a[q]) continue; const n4 = on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1); if (n4) { if (!hide(x, y)) { g[q] = line; lines[q] = line; } } else if (g[q] && !this.edge[q] && (on(x - 1, y - 1) || on(x, y - 2)) && lines[q] !== g[q]) { const d = this.under?.[q]; if (d) g[q] = d; } }
      const under = (this.under ??= []); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const q = y * s + x; if (!a[q]) continue; const r = col[q], t = tone[q]; g[q] = o.q ? r[2] : r[t]; lines[q] = r[5]; under[q] = o.q ? r[1] : r[Math.max(0, t - 1)]; }
    }
    done(z = 1) { this.render(z); const s = this.s, c = document.createElement('canvas'); c.width = c.height = s; const x = c.getContext('2d'), im = x.createImageData(s, s), o = im.data; for (let q = 0; q < s * s; q++) { const v = this.g[q]; if (!v) continue; const [r, g, b] = rgb(v); o[q * 4] = r; o[q * 4 + 1] = g; o[q * 4 + 2] = b; o[q * 4 + 3] = 255; } x.putImageData(im, 0, 0); return c; }
  }
  const DRAW = (G.GLIM = {}), size = (sp) => (G.SPECIES[sp].big ? 128 : 96); G.glimSize = size; G.GlimArt = Art;
  G.plotGlim = (sp, f = 0, shut = false, open = false, behind = false) => { const a = new Art(size(sp), { fr: f, shut, open, back: behind }); DRAW[sp](a); return a; };
  // Most drawings are the same in every frame, so only the ones with fire, wings or clock hands are drawn again for each.
  const kept = {}, moving = {}; G.BACK = 1.3; // the view from behind is nearer to you, so it is drawn larger, not blown up
  G.glimArt = (sp, f, shut, open, behind = false) => { const key = (q) => sp + q + (behind ? 'b' : `${shut}${open}`), k = key(moving[sp] === false ? 0 : f); if (kept[k]) return kept[k]; const a = new Art(size(sp), { shut, open, back: behind }); let used = false; Object.defineProperty(a, 'fr', { get() { used = true; return f; } }); DRAW[sp](a); moving[sp] = used; return (kept[used ? k : key(0)] = a.done(behind ? G.BACK : 1)); };
})(globalThis.GK = globalThis.GK || {});

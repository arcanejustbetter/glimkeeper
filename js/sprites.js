// Every picture in the game is drawn here in code, one pixel at a time. No image files.
(function (G) {
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  G.mix = mix;
  const ramp = (c) => [mix(c, '#2a1650', 0.52), mix(c, '#3d2470', 0.28), c, mix(c, '#fff0b4', 0.38), mix(c, '#ffffff', 0.7)]; // shadows drift to violet, lights to warm
  G.ramp = ramp;

  class P {
    constructor(n = 40, k = 1) { this.n = n; this.k = k; this.s = n * k; this.g = new Array(this.s * this.s).fill(null); this.m = new Uint16Array(this.s * this.s); this.sizes = [0]; this.cur = 0; } // n: drawing units, k: pixels to a unit
    dot(x, y, c) { if (x >= 0 && y >= 0 && x < this.s && y < this.s) { const o = y * this.s + x; this.g[o] = c; if (this.cur) this.m[o] = this.cur; } }
    part(size) { this.sizes.push(size); this.cur = this.sizes.length - 1; } // everything until `cur` is cleared is one overlapping form
    p(x, y, c) { const k = this.k; x = Math.round(x) * k; y = Math.round(y) * k; for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) this.dot(x + i, y + j, c); }
    r(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.p(x + i, y + j, c); }
    fit(cx, cy, rx, ry) { const k = this.k, h = (k - 1) / 2; return [cx * k + h, cy * k + h, rx * k + h, ry * k + h]; }
    e(cx, cy, rx, ry, c) { if (rx * ry > 12) this.part(rx * ry); [cx, cy, rx, ry] = this.fit(cx, cy, rx, ry); for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) this.dot(x, y, c); this.cur = 0; }
    ball(cx, cy, rx, ry, c) { // shaded ellipse in flat steps, light from the upper left
      this.part(rx * ry * 3); const R = ramp(c), big = Math.min(rx, ry) >= 5, mid = Math.min(rx, ry) >= 2.4; [cx, cy, rx, ry] = this.fit(cx, cy, rx, ry);
      for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry; if (u * u + v * v > 1) continue;
        const far = Math.hypot(u + 0.34, v + 0.4); // distance from the lit side
        this.dot(x, y, big && Math.hypot(u + 0.44, (v + 0.52) * 1.25) < 0.17 ? R[4] : far < 0.52 ? R[3] : mid && far > 1.3 ? R[0] : far > 1.02 ? R[1] : R[2]);
      }
      this.cur = 0;
    }
    poly(pts, c) {
      const R = ramp(c), own = new Set(), put = [];
      const k = this.k, h = (k - 1) / 2; if (k > 1) pts = pts.map(([x, y]) => [x * k + h, y * k + h]);
      const ys = pts.map((p) => p[1]);
      for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
        const xs = [];
        pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; if ((a[1] <= y + 0.5) !== (b[1] <= y + 0.5)) xs.push(a[0] + ((y + 0.5 - a[1]) / (b[1] - a[1])) * (b[0] - a[0])); });
        xs.sort((a, b) => a - b);
        for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) { own.add(x + ',' + y); put.push([x, y]); }
      }
      const has = (x, y) => own.has(x + ',' + y), form = own.size > 34 * k * k; this.part(own.size / k / k); // flat shapes get a lit edge and a shaded one
      for (const [x, y] of put) this.dot(x, y, !form ? c : k > 1 && !has(x + 1, y + 2) ? R[0] : !has(x + k, y + k) || !has(x, y + k) || !has(x + k * 2, y + k) ? R[1] : !has(x - 1, y - 1) || !has(x, y - 1) ? R[3] : c);
      this.cur = 0;
    }
    l(x1, y1, x2, y2, c, w = 1) { const k = this.k, t = Math.max(1, w * k - (k > 1 ? 1 : 0)); x1 = Math.round(x1 * k); x2 = Math.round(x2 * k); y1 = Math.round(y1 * k); y2 = Math.round(y2 * k); const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)) || 1, lo = t > 2 ? ramp(c)[1] : c; if (w > 1) this.part(n * w); for (let i = 0; i <= n; i++) { const X = Math.round(x1 + (x2 - x1) * i / n), Y = Math.round(y1 + (y2 - y1) * i / n); for (let b = 0; b < t; b++) for (let a = 0; a < t; a++) this.dot(X + a, Y + b, k > 1 && a + b >= t * 2 - 3 && t > 2 ? lo : c); } this.cur = 0; }
    two(fn) { fn((x) => x); fn((x) => this.n - 1 - x); } // same drawing on both sides
    eye(x, y, h = 4) { if (SHUT) { this.r(x, y + (h >> 1), 3, 1, '#1b1226'); return; }
      if (this.k === 2) { const X = Math.round(x) * 2, Y = Math.round(y) * 2, w = 6, H = h * 2, box = (a, b, q, r, c) => { for (let j = 0; j < r; j++) for (let i = 0; i < q; i++) this.dot(X + a + i, Y + b + j, c); }; box(1, 0, w - 2, H, '#1b1226'); box(0, 1, w, H - 2, '#1b1226'); box(1, H - 4, w - 2, 2, '#4a3f8c'); box(2, H - 3, w - 4, 2, '#8a7ad0'); box(1, 1, 2, 3, '#ffffff'); this.dot(X + 4, Y + H - 4, '#c8bcf4'); return; }
      this.r(x, y, 3, h, '#1b1226'); this.p(x, y, '#fff'); if (h > 3) { this.p(x, y + 1, '#fff'); this.p(x + 2, y + h - 1, '#5a4a9a'); } this.p(x + 1, y + h - 1, '#8a78c0'); }
    // The inking pass: texture strokes that suit the material, then a line wherever one form sits in front of another.
    ink(tex) {
      if (this.k === 2) { // small details were laid down in 2 x 2 blocks; cut their corners so they sit on the same fine grid as the bodies
        const s = this.s, a = this.g.slice(), am = this.m.slice(), near = (p, q) => p === q || (p && q && hex(p).reduce((t, v, i) => t + Math.abs(v - hex(q)[i]), 0) < 60), at = (x, y) => (x < 0 || y < 0 || x >= s || y >= s ? -1 : y * s + x);
        for (let y = 0; y < s; y += 2) for (let x = 0; x < s; x += 2) {
          const o = y * s + x, c = a[o]; if (!c || a[o + 1] !== c || a[o + s] !== c || a[o + s + 1] !== c) continue; const n = { u: at(x, y - 1), d: at(x, y + 2), l: at(x - 1, y), r: at(x + 2, y) }, v = (k) => (n[k] < 0 ? null : a[n[k]]);
          for (const [i, h, w] of [[0, 'u', 'l'], [1, 'u', 'r'], [s, 'd', 'l'], [s + 1, 'd', 'r']]) { const H = v(h), V = v(w), H2 = v(h === 'u' ? 'd' : 'u'), V2 = v(w === 'l' ? 'r' : 'l'); if (n[h] < 0 || n[w] < 0 || near(H, c) || !near(H, V)) continue; if (near(H2, c) || near(V2, c)) { this.g[o + i] = H; this.m[o + i] = am[n[h]]; } }
        }
      }
      const s = this.s, g = this.g.slice(), m = this.m, z = this.sizes, R = (a, b, c = 0) => { let h = (a * 374761393 + b * 668265263 + c * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
      const T = {
        fur: (x, y) => { const r = Math.floor(y / 5), X = x + (r % 2) * 4, c = Math.floor(X / 7), i = X - c * 7, j = y - r * 5, a = 1 + (R(c, r) * 3 | 0); return R(c, r, 1) < 0.36 && j < 3 ? (i === a + 3 - j ? -1 : i === a + 2 - j && j < 3 ? 1 : 0) : 0; }, clay: (x, y) => (y % 9 === 4 && R(x >> 3, y) < 0.7 ? -1 : y % 9 === 5 && R(x >> 3, y - 1) < 0.5 ? 1 : R(x, y) < 0.035 ? -1 : R(x, y, 2) > 0.975 ? 1 : 0),
        stone: (x, y) => { const c = x >> 4, r = y >> 4, i = x & 15, j = y & 15, a = 3 + (R(c, r) * 8 | 0); return R(c, r, 3) < 0.55 && j > 3 && j < 12 && i === a + (j > 7 ? 11 - j : j - 5) ? -1 : R(x, y) < 0.05 ? -1 : R(x, y, 2) > 0.95 ? 1 : 0; }, feather: (x, y) => { const r = Math.floor(y / 5), i = (x + (r % 2) * 4) % 8, j = y - r * 5; return (j === 4 && i > 1 && i < 6) || (j === 3 && (i === 1 || i === 6)) || (j === 2 && (i === 0 || i === 7)) ? -1 : j === 0 && i === 3 ? 1 : 0; },
        bark: (x, y) => { const c = x >> 2, i = x & 3; return i === (R(c, y >> 4) * 3 | 0) && R(c, y >> 3, 1) < 0.62 ? -1 : i === ((R(c, y >> 4) * 3 | 0) + 1) % 4 && R(c, y >> 3, 2) < 0.4 ? 1 : 0; }, leaf: (x, y) => { const v = [[0, 1, 1, 0, 0], [1, -1, 0, 0, 0], [0, 0, 0, -1, 1], [0, 0, 1, 1, 0], [0, -1, 0, 0, 0]][y % 5][(x + (y / 5 | 0) * 2) % 5]; return R(x >> 2, y >> 2) < 0.5 ? v : 0; },
        wool: (x, y) => { const r = Math.floor(y / 6), i = (x + (r % 2) * 4) % 8, j = y - r * 6; return (j === 5 && i > 1 && i < 6) || (j === 4 && (i === 1 || i === 6)) ? -1 : j === 1 && (i === 3 || i === 4) ? 1 : 0; }, metal: (x, y) => (R(x >> 1, y >> 3) < 0.05 ? 1 : (x + y) % 23 === 0 && R(x, y >> 2) < 0.6 ? 1 : R(x, y) < 0.02 ? -1 : 0), glass: (x, y) => ((x - y + 400) % 17 === 0 && y % 7 < 5 ? 1 : (x - y + 400) % 17 === 1 && y % 7 < 3 ? 1 : 0), shell: (x, y) => ((y + (Math.abs((x % 14) - 7) >> 1)) % 7 === 0 ? -1 : R(x, y) > 0.975 ? 1 : 0), murk: (x, y) => { const r = Math.floor(y / 7), i = (x + r * 5) % 11, j = y - r * 7; return R((x + r * 5) / 11 | 0, r) < 0.6 && ((j === 1 && i > 2 && i < 7) || (j === 2 && i === 7) || (j === 3 && i > 4 && i < 7)) ? -1 : 0; },
      }[tex];
      for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
        const o = y * s + x, v = g[o]; if (!v || !m[o]) continue; let c = v; if (T && z[m[o]] > 46) { const q = T(x, y); if (q < 0) c = mix(c, '#2a1650', 0.2); else if (q > 0) c = mix(c, '#fff0b4', 0.24); }
        let front = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= s || Y >= s) continue; const q = Y * s + X; if (g[q] && m[q] > m[o] && z[m[q]] > front && g[q] !== v) front = z[m[q]]; }
        if (front) c = mix(c, '#1c1038', front > 60 ? 0.5 : front > 24 ? 0.3 : 0.14); this.g[o] = c;
      }
      return this;
    }
    done() {
      const s = this.s, c = document.createElement('canvas'); c.width = c.height = s; const x = c.getContext('2d'), at = (i, j) => (i >= 0 && j >= 0 && i < s && j < s ? this.g[j * s + i] : null);
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
        let v = at(i, j);
        if (!v) { const lit = at(i, j + 1) || at(i + 1, j), dim = at(i, j - 1) || at(i - 1, j), n = dim || lit; if (n) v = mix(n, '#160c2c', dim ? 0.8 : 0.66); } // lighter line on the lit side
        if (v) { x.fillStyle = v; x.fillRect(i, j, 1, 1); }
      }
      return c;
    }
  }
  let FR = 0, SHUT = false; // which flicker frame is being drawn, and whether eyes are closed
  const flame = (p, x, y, k = 1) => { // four hand-set shapes: tall, leaning, low, leaning back
    const [h, a, b] = [[8, 0, 5], [9.4, 1, 3.6], [7, -0.6, 6], [8.6, -1.2, 4.4]][FR];
    p.poly([[x - 3 * k, y], [x - 2 * k, y - (9 - b) * k], [x + a * k, y - h * k], [x + (1 + a * 0.4) * k, y - 4 * k], [x + 3 * k, y - b * k], [x + 3 * k, y]], '#ff7a3a');
    p.poly([[x - 1 * k, y], [x + a * 0.5 * k, y - h * 0.52 * k], [x + 1 * k, y]], '#ffe08a');
    if (FR % 2 && k >= 0.8) p.p(x + a * 2, y - h * k - 1, '#ffcf6b'); // a loose spark
  };

  const DRAW = {
    kilnub(p) {
      p.two((m) => p.ball(m(12), 35, 4, 3, '#8a4630'));
      flame(p, 25, 9); p.r(21, 8, 8, 7, '#8a4630'); p.r(20, 8, 10, 2, '#c97a55');
      p.ball(19.5, 24, 14, 12, '#c4694a');
      for (const [x, y] of [[8, 22], [29, 24], [27, 16], [11, 16], [30, 30]]) p.r(x, y, 4, 1, '#8a4630');
      p.e(19.5, 30, 7, 5, '#3a1418'); p.e(19.5, 31.5, 5, 3, '#ff7a3a'); p.e(19.5, 32.5, 3, 1.6, '#ffe08a');
      p.eye(11, 19); p.eye(25, 19);
    },
    kilnarch(p) {
      p.two((m) => { p.ball(m(11), 36, 5, 3, '#6e3527'); p.ball(m(4), 25, 4, 6, '#a8523a'); p.ball(m(3), 31, 3, 3, '#6e3527'); });
      flame(p, 9, 8, 0.8); flame(p, 20, 6); flame(p, 31, 8, 0.8);
      p.r(6, 8, 7, 8, '#6e3527'); p.r(28, 8, 7, 8, '#6e3527'); p.r(16, 5, 8, 8, '#6e3527'); p.r(15, 5, 10, 2, '#c97a55'); p.r(5, 8, 9, 2, '#c97a55'); p.r(27, 8, 9, 2, '#c97a55');
      p.ball(19.5, 24, 15, 13, '#b25a3e');
      for (let y = 14; y < 34; y += 4) for (let x = 7 + (y % 8 ? 3 : 0); x < 33; x += 7) p.r(x, y, 4, 1, '#6e3527');
      p.e(19.5, 29, 10, 6, '#3a1418'); p.e(19.5, 31, 8, 4, '#ff7a3a'); p.e(19.5, 32.5, 5, 2, '#ffe08a');
      for (const x of [13, 19, 25]) p.r(x, 24, 1, 10, '#3a1418');
      p.eye(10, 17, 5); p.eye(26, 17, 5); p.l(8, 15, 13, 17, '#3a1418', 2); p.l(31, 15, 26, 17, '#3a1418', 2);
    },
    belbrine(p) {
      p.two((m) => { p.l(m(10), 31, m(5), 36, '#2f7f8d', 2); p.l(m(14), 32, m(11), 37, '#2f7f8d', 2); p.ball(m(6), 28, 4, 4, '#4fb0bd'); p.poly([[m(3), 23], [m(5), 27], [m(8), 23], [m(8), 28], [m(3), 28]], '#4fb0bd'); });
      p.r(18, 2, 4, 5, '#caa24a'); p.ball(19.5, 5, 3, 3, '#e8c46a');
      p.poly([[15, 8], [24, 8], [27, 14], [29, 25], [32, 30], [7, 30], [10, 25], [12, 14]], '#e4583f');
      p.poly([[13, 13], [26, 13], [28, 20], [11, 20]], '#f7ead2'); p.r(8, 27, 24, 3, '#a53a30'); p.l(14, 9, 12, 18, '#ff9b80');
      p.ball(19.5, 32, 10, 4, '#4fb0bd'); p.eye(13, 30, 4); p.eye(24, 30, 4);
    },
    knellcrab(p) {
      p.two((m) => { p.l(m(9), 31, m(2), 37, '#1f6575', 2); p.l(m(13), 33, m(9), 38, '#1f6575', 2); p.ball(m(5), 22, 5, 6, '#3e9fb0'); p.poly([[m(1), 11], [m(5), 19], [m(9), 11], [m(10), 22], [m(1), 22]], '#3e9fb0'); p.p(m(4), 20, '#c4f0ee'); });
      p.r(17, 1, 6, 4, '#8a6a2c');
      p.poly([[14, 5], [25, 5], [28, 11], [30, 24], [33, 29], [6, 29], [9, 24], [11, 11]], '#d9a441'); p.l(14, 6, 11, 22, '#ffe08a', 2); p.poly([[27, 11], [30, 24], [32, 28], [27, 28], [26, 20]], '#a87629');
      p.r(9, 22, 22, 2, '#a87629'); p.r(11, 11, 18, 1, '#a87629'); p.poly([[20, 12], [23, 16], [20, 20], [17, 16]], '#e4583f');
      p.ball(19.5, 32, 12, 5, '#3e9fb0'); p.eye(12, 29, 5); p.eye(25, 29, 5); p.r(18, 34, 4, 1, '#1b1226');
    },
    thatchet(p) {
      p.two((m) => { p.l(m(14), 34, m(12), 38, '#7a5530', 2); p.l(m(8), 25, m(3), 21, '#7a5530', 2); });
      p.poly([[19, 5], [22, 5], [30, 20], [34, 34], [5, 34], [9, 20]], '#d8b04e');
      for (let i = 0; i < 26; i++) { const y = 8 + (i * 7) % 26, w = (y - 4) * 0.42, x = 19.5 + (((i * 11) % 9) / 4 - 1) * w; p.l(x, y, x + (x - 19) * 0.12, y + 4, i % 3 ? '#a67c2f' : '#f3d987'); }
      for (let x = 5; x < 35; x += 3) p.r(x, 34, 2, 1 + (x % 2), '#a67c2f');
      p.e(19.5, 23, 9, 5, '#4a3320'); p.r(12, 21, 3, 4, '#ffe9a8'); p.r(25, 21, 3, 4, '#ffe9a8'); p.r(13, 22, 1, 2, '#1b1226'); p.r(26, 22, 1, 2, '#1b1226');
      p.l(20, 5, 24, 1, '#6fa03a', 2); p.ball(26, 2, 3, 1.6, '#9ccc55');
    },
    ricklord(p) {
      p.two((m) => { p.l(m(12), 33, m(11), 38, '#6b4626', 3); p.l(m(12), 11, m(7), 3, '#6b4626', 2); p.l(m(9), 6, m(3), 5, '#6b4626'); p.ball(m(3), 5, 2, 2, '#9ccc55'); p.ball(m(7), 2, 2, 2, '#9ccc55'); });
      p.poly([[19, 6], [21, 6], [38, 34], [1, 34]], '#c69a3a');
      for (const [y, w] of [[14, 7], [22, 12], [30, 16]]) { for (let x = -w; x <= w; x += 2) p.l(19.5 + x, y, 19.5 + x * 1.1, y + 4, x % 4 ? '#8f6a25' : '#f0d27c'); p.r(19 - w, y + 5, w * 2 + 2, 1, '#6b4a1a'); }
      p.ball(19.5, 21, 8, 8, '#7a5530'); p.eye(13, 18, 4); p.eye(24, 18, 4); p.l(12, 16, 16, 18, '#4a3018', 2); p.l(27, 16, 23, 18, '#4a3018', 2); p.r(17, 25, 6, 2, '#1b1226');
    },
    rushlin(p) {
      p.l(29, 30, 34, 20, '#6fa03a', 3); p.l(34, 20, 32, 11, '#6fa03a', 2); p.ball(32, 7, 3, 7, '#7a4a2c'); p.l(32, 0, 32, 2, '#d8b04e');
      p.ball(22, 30, 11, 6, '#8fbf52'); p.ball(20, 33, 8, 3, '#e6e3a0');
      p.l(28, 34, 31, 37, '#6fa03a', 2); p.l(16, 34, 14, 37, '#6fa03a', 2);
      p.ball(11, 24, 9, 7, '#8fbf52'); p.ball(10, 28, 6, 2.5, '#e6e3a0'); p.eye(6, 20); p.eye(14, 20); p.l(3, 17, 1, 13, '#6fa03a'); p.l(17, 17, 20, 13, '#6fa03a');
      for (const x of [20, 24, 28]) p.r(x, 26, 2, 2, '#557f2c');
    },
    puddlark(p) {
      p.e(20, 36, 17, 3, '#3a8fb5'); p.e(17, 35.5, 9, 1.5, '#a8e4f0');
      p.l(17, 30, 17, 35, '#e8a24a'); p.l(23, 30, 23, 35, '#e8a24a');
      p.poly([[28, 18], [38, 12], [36, 21], [29, 27]], '#2f7fa6'); p.ball(20, 22, 11, 10, '#5cb8d6'); p.ball(18, 26, 7, 5, '#e9f7f2');
      p.poly([[17, 14], [15, 3], [20, 9], [23, 2], [24, 14]], '#5cb8d6'); p.p(16, 6, '#c9f1f6');
      p.poly([[11, 19], [3, 21], [11, 24]], '#f0b04f'); p.eye(13, 16); p.poly([[23, 19], [32, 24], [24, 28]], '#2f7fa6');
    },
    pennip(p) {
      p.poly([[12, 8], [24, 10], [30, 18], [28, 26], [22, 30], [24, 36], [33, 33], [37, 24], [34, 11], [24, 3], [12, 2]], '#f4efe0');
      p.poly([[20, 2], [24, 3], [27, 13], [23, 10]], '#e4583f'); p.poly([[31, 8], [35, 14], [30, 19], [28, 15]], '#e4583f'); p.poly([[37, 24], [34, 31], [28, 25], [30, 20]], '#e4583f'); p.poly([[24, 36], [29, 35], [25, 28], [22, 30]], '#e4583f');
      p.ball(11, 14, 9, 11, '#dfeee6'); p.e(7, 16, 4, 7, '#33254a'); p.e(7, 18, 2, 4, '#7a5aa0'); p.eye(11, 9, 5); p.p(18, 5, '#caa24a');
    },
    cobblet(p) {
      p.ball(20, 33, 13, 5, '#8c8391'); p.ball(19, 22, 11, 7, '#b5a792'); p.ball(21, 10, 8, 6, '#9a9fb0');
      p.two((m) => p.ball(m(4), 25, 3, 3, '#8c8391'));
      p.eye(12, 20); p.eye(23, 20); p.r(17, 25, 4, 1, '#1b1226'); p.r(24, 6, 3, 2, '#9ccc55'); p.r(9, 31, 5, 1, '#6d6474'); p.r(16, 12, 4, 1, '#6f7488');
    },
    cairnox(p) {
      for (const x of [8, 15, 25, 32]) { p.ball(x, 35, 3.5, 4, '#7b7282'); }
      p.ball(23, 24, 15, 9, '#a3978a'); p.ball(27, 14, 9, 6, '#8c8391'); p.ball(29, 7, 5, 4, '#b5a792'); p.r(31, 3, 3, 2, '#9ccc55'); p.r(22, 17, 5, 1, '#9ccc55');
      p.poly([[3, 14], [0, 5], [6, 11]], '#e9dcc3'); p.poly([[17, 14], [21, 5], [15, 11]], '#e9dcc3');
      p.ball(10, 20, 9, 8, '#c0b29c'); p.eye(4, 18); p.eye(12, 18); p.ball(9, 26, 6, 3, '#8c8391'); p.p(7, 26, '#1b1226'); p.p(11, 26, '#1b1226'); p.r(26, 25, 7, 1, '#7b6e62'); p.r(20, 29, 5, 1, '#7b6e62');
    },
    sootmoth(p) {
      p.two((m) => {
        p.poly([[m(18), 18], [m(6), 3], [m(0), 8], [m(2), 22], [m(16), 26]], '#ff7a3a'); p.poly([[m(18), 18], [m(7), 6], [m(3), 9], [m(4), 20], [m(16), 24]], '#4a3b4f');
        p.poly([[m(17), 24], [m(5), 26], [m(6), 36], [m(12), 36], [m(18), 28]], '#ff7a3a'); p.poly([[m(17), 25], [m(8), 27], [m(8), 34], [m(12), 33], [m(18), 27]], '#3a2d42');
        p.e(m(9), 14, 3, 3, '#ffcf6b'); p.e(m(9), 14, 1.4, 1.4, '#3a2d42'); p.l(m(17), 10, m(13), 3, '#cbb8c4');
      });
      p.ball(19.5, 25, 4, 9, '#8d7a92'); p.ball(19.5, 14, 5.5, 5.5, '#cbb8c4'); p.eye(15, 12); p.eye(22, 12); p.r(17, 25, 6, 1, '#4a3b4f'); p.r(17, 29, 6, 1, '#4a3b4f');
    },
    geodger(p) {
      for (const [x, h, c] of [[17, 9, '#7a5ac4'], [22, 14, '#a98be8'], [28, 11, '#5cc4c0'], [33, 7, '#7a5ac4']]) p.poly([[x - 3, 22], [x - 1, 22 - h], [x + 1, 21 - h], [x + 4, 22]], c);
      p.poly([[21, 20], [21, 10], [22, 8], [23, 20]], '#e6dcff');
      p.ball(24, 27, 13, 8, '#6b6474'); p.r(13, 33, 5, 4, '#3e3848'); p.r(28, 33, 5, 4, '#3e3848');
      p.ball(11, 25, 9, 8, '#f1e7d6'); p.poly([[6, 18], [10, 18], [9, 30], [5, 30]], '#3e3848'); p.poly([[14, 18], [18, 19], [17, 30], [13, 30]], '#3e3848');
      p.ball(4, 17, 2, 2, '#3e3848'); p.ball(18, 16, 2, 2, '#3e3848'); p.p(7, 23, '#fff'); p.p(15, 23, '#fff'); p.r(7, 24, 1, 2, '#c8b8ff'); p.r(15, 24, 1, 2, '#c8b8ff'); p.r(9, 29, 4, 2, '#1b1226');
    },
    ocarowl(p) {
      p.two((m) => { p.poly([[m(8), 11], [m(5), 2], [m(15), 8]], '#c98a5a'); p.poly([[m(8), 18], [m(1), 24], [m(4), 33], [m(11), 30]], '#a86a40'); p.r(m(14) - 1, 36, 4, 2, '#e8b04a'); });
      p.ball(19.5, 22, 13, 15, '#d99a68'); p.ball(19.5, 29, 8, 7, '#f0d3a8');
      p.two((m) => { p.e(m(13.5), 16, 5, 5, '#f7ead2'); p.e(m(13.5), 16, 2.5, 3, '#1b1226'); }); p.p(12, 14, '#fff'); p.p(25, 14, '#fff');
      p.poly([[18, 18], [22, 18], [20, 23]], '#8a4a2c');
      for (const [x, y] of [[15, 27], [20, 26], [25, 27], [17, 31], [23, 31]]) p.e(x, y, 1.4, 1.4, '#5a2c1c');
      p.poly([[29, 7], [38, 3], [38, 8], [31, 12]], '#c98a5a'); p.r(37, 4, 2, 4, '#5a2c1c');
    },
    surfleece(p) {
      for (const x of [13, 18, 27, 32]) p.r(x, 31, 3, 7, '#274a6b');
      for (const [x, y, r] of [[15, 25, 7], [22, 21, 8], [30, 24, 7], [24, 28, 8], [33, 18, 4], [17, 17, 5]]) p.ball(x, y, r, r * 0.9, '#d9f2f0');
      for (const [x, y] of [[24, 18], [31, 22], [21, 27], [28, 30], [15, 27]]) { p.l(x, y, x + 3, y, '#7cc7d4'); p.p(x + 4, y - 1, '#7cc7d4'); }
      p.ball(10, 21, 7, 7, '#2f5f86'); p.eye(5, 18); p.eye(12, 18); p.r(8, 25, 3, 1, '#a8e4f0');
      p.ball(4, 13, 3, 3, '#5cc4e0'); p.e(4, 13, 1, 1, '#274a6b'); p.ball(16, 13, 3, 3, '#5cc4e0'); p.e(16, 13, 1, 1, '#274a6b');
    },
    heathhog(p) {
      for (let i = 0; i < 15; i++) { const a = Math.PI * (0.98 + i / 14 * 1.05), x = 23 + Math.cos(a) * 16, y = 28 + Math.sin(a) * 20; p.l(23 + Math.cos(a) * 8, 28 + Math.sin(a) * 9, x, y, '#5f8a3a', 2); p.ball(x, y, 2.4, 2.4, i % 2 ? '#c56bb0' : '#e39ad0'); }
      p.ball(23, 27, 13, 10, '#6f9a45'); for (let i = 0; i < 12; i++) p.r(14 + (i * 7) % 19, 19 + (i * 5) % 13, 2, 2, i % 2 ? '#c56bb0' : '#527a2f');
      p.ball(10, 30, 8, 6, '#e6c79c'); p.ball(3, 31, 1.6, 1.6, '#1b1226'); p.eye(8, 26); p.eye(14, 26, 3); p.r(12, 35, 4, 3, '#b08a5e'); p.r(27, 35, 4, 3, '#b08a5e');
    },
    gloamaw(p) { // drawn on a larger grid
      p.poly([[28, 4], [48, 20], [54, 50], [46, 46], [42, 54], [34, 47], [28, 55], [21, 47], [13, 54], [9, 46], [1, 50], [7, 20]], '#3a2a5e');
      p.ball(27.5, 28, 20, 20, '#4b3778'); p.two((m) => { p.poly([[m(9), 22], [m(1), 30], [m(3), 42], [m(11), 34]], '#2c1f49'); p.l(m(3), 42, m(1), 48, '#b193f0'); p.l(m(5), 41, m(5), 47, '#b193f0'); });
      p.e(27.5, 34, 15, 11, '#120b20');
      for (let i = 0; i < 6; i++) { p.poly([[14 + i * 5, 25], [18 + i * 5, 25], [16 + i * 5, 31]], '#efe3ff'); p.poly([[14 + i * 5, 44], [18 + i * 5, 44], [16 + i * 5, 38]], '#c9b3f0'); }
      p.e(27.5, 36, 4, 4, '#ffb84d'); p.e(27.5, 36, 2, 2.5, '#fff3c4');
      p.two((m) => { p.e(m(17), 18, 5, 3, '#ffcf6b'); p.e(m(18), 18, 1.4, 3, '#120b20'); p.l(m(11), 12, m(21), 16, '#1b1226', 2); });
      p.r(18, 7, 20, 2, '#caa24a'); for (const x of [18, 24, 30, 36]) p.r(x, 1, 2, 7, '#caa24a'); p.r(16, 0, 24, 2, '#8a6a2c');
    },
  };
  G.DRAW = DRAW; G.flame = flame;
  // Edges drawn over a tile where it meets something else. kind: path, water, sand, roof. mask bits: 1 south, 2 north, 4 east, 8 west
  const edges = {};
  G.edge = (kind, mask, mood, f) => {
    if (!mask) return null; const key = kind + mask + mood + f; if (key in edges) return edges[key];
    const M = MOOD[mood], c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'), r = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); }, S = mask & 1, N = mask & 2, E = mask & 4, W = mask & 8;
    if (kind === 'roof') { const R = ramp(M.roof || '#c4583f'); if (W) { r(0, 0, 1, 16, R[0]); r(1, 0, 1, 16, R[4]); } if (E) { r(15, 0, 1, 16, R[0]); r(13, 0, 2, 16, R[1]); } if (N) { r(0, 0, 16, 1, R[0]); r(0, 1, 16, 2, mood === 'snow' ? '#ffffff' : R[4]); } if (S) { r(0, 13, 16, 2, R[1]); r(0, 15, 16, 1, R[0]); } return (edges[key] = c); }
    const g = kind === 'water' && mood === 'sea' ? '#e4cb94' : M.pave && kind !== 'water' ? M.pave : M.g, wet = kind === 'water', line = wet ? mix(g, '#2a1650', 0.45) : mix(g, '#2a1650', 0.32), foam = mix(M.w, '#ffffff', 0.62), wave = [2, 3, 3, 2, 2, 1, 2, 3, 3, 2, 1, 1, 2, 3, 2, 2];
    for (let i = 0; i < 16; i++) {
      const d = M.pave && !wet ? 1 : wave[i], e = M.pave && !wet ? 1 : wave[(i + 7) % 16];
      if (N) { r(i, 0, 1, d - 1, g); r(i, d - 1, 1, wet ? 3 : 1, line); if (wet) r(i, d + 2 + (f && i % 4 < 2 ? 1 : 0), 1, 1, foam); }
      if (S) { r(i, 16 - e, 1, e, g); r(i, 15 - e, 1, 1, wet ? foam : line); }
      if (W) { r(0, i, d - 1, 1, g); r(d - 1, i, 1, 1, line); if (wet) r(d, i, 1, 1, foam); }
      if (E) { r(17 - e, i, e - 1, 1, g); r(16 - e, i, 1, 1, line); if (wet) r(15 - e, i, 1, 1, foam); }
    }
    if (!M.pave || wet) for (const [on, X, Y, a, b] of [[N && W, 0, 0, 1, 1], [N && E, 15, 0, -1, 1], [S && W, 0, 15, 1, -1], [S && E, 15, 15, -1, -1]]) if (on) for (let i = 0; i < 6; i++) for (let j = 0; j < 6 - i; j++) r(X + a * i, Y + b * j, 1, 1, i + j === 5 ? (wet ? foam : line) : i + j === 4 && wet ? line : g);
    return (edges[key] = c);
  };
  const cache = {};
  G.sprite = (sp) => { if (cache[sp]) return cache[sp]; const p = new P(G.SPECIES[sp].big ? 56 : 40, 2); if (sp === 'vanehart' && p.k > 1) G.stagInto(p, false, 0); else DRAW[sp](p); p.ink(TEX[sp]); return (cache[sp] = p.done()); };
  // ---- idle animation. Each Glim has a way of moving, worked out from its one drawing over eight frames
  const MOVE = {}; for (const [k, l] of Object.entries({
    tail: 'pennyfox guineafox barkhound kelpony kelpaladin glacetus barnaclown milestoat scuttlenut saltamander eiderdrake gullible mirelune mirazelle vanehart anvilisk rushlin pennip carillobster puddlark',
    flap: 'sootmoth quillbat scrivampire skytern epistrel coffinch', sway: 'thatchet ricklord fungrove mushamble huskern heathhog parasable matchkin lustern', hang: 'knellusa octern nocturn gloamaw', buzz: 'drumbee kettledrone', spin: 'whirligust' })) l.split(' ').forEach((q) => (MOVE[q] = k));
  const GLINT = new Set('glassowary lustern mirazelle glacetus halitor jarling octern geodger bulbeetle knellcrab carillobster'.split(' ')), FIRE = new Set('candelabeetle skytern brazern'.split(' '));
  const PAD = 3, frames = {}; G.PAD = PAD; G.FLOATS = new Set(Object.keys(MOVE).filter((k) => ['flap', 'hang', 'buzz', 'spin'].includes(MOVE[k])));
  G.P = P;
  const TEX = {}; for (const [k, l] of Object.entries({ fur: 'geodger milestoat scuttlenut pennyfox guineafox barkhound skarnling surfleece kelpony kelpaladin mirazelle vanehart canopaw hourhare parasable stalagmole quillbat scrivampire heathhog', clay: 'kilnub kilnarch kilnossus ocarowl saltamander halitor whirligust', stone: 'cobblet cairnox pagodern anchorite anvilisk', feather: 'puddlark eiderdrake coffinch glassowary gullible brazern skytern lustern epistrel mirelune', bark: 'thatchet ricklord barnemoth', leaf: 'rushlin huskern cactoad fungrove mushamble', wool: 'skarnram mittenkin', metal: 'knellcrab carillobster knellusa kettledrone drumbee nocturn', glass: 'bulbeetle candelabeetle octern jarling glacetus', shell: 'belbrine slagsnail dialtoise barnaclown blanktern pennip', murk: 'gloamaw sootmoth matchkin' })) l.split(' ').forEach((q) => (TEX[q] = k));
  G.TEX = TEX;
  G.frame = (sp, f = 0, shut = false, open = false, k = 2) => {
    const key = sp + f + shut + open + k; if (frames[key]) return frames[key];
    const n0 = G.SPECIES[sp].big ? 56 : 40, p = new P(n0, k), n = n0 * k, pad = PAD * k; FR = (f * 3) % 4; SHUT = shut; if (k > 1 && sp === 'vanehart') G.stagInto(p, shut, f & 6); else DRAW[sp](p); if (open) G.openFace(p, sp); FR = 0; SHUT = false; if (k > 1) p.ink(TEX[sp]);
    const src = p.done().getContext('2d').getImageData(0, 0, n, n).data, W = n + pad * 2, c = document.createElement('canvas'); c.width = c.height = W; const x = c.getContext('2d'), out = x.createImageData(W, W), o = out.data;
    const ph = f / 8 * Math.PI * 2, wave = Math.sin(ph), kind = MOVE[sp], amp = n / 40, hot = G.SPECIES[sp].el === 'ember' || FIRE.has(sp), sink = !G.FLOATS.has(sp) && f >= 4 ? 1 : 0;
    for (let Y = 0; Y < W; Y++) for (let X = 0; X < W; X++) {
      let i = X - pad, j = Y - pad; // walk back from the moved pixel to where it was drawn
      if (kind === 'tail' && i > n * 0.6) j -= Math.round(wave * 2.6 * amp * ((i / n - 0.6) / 0.4) * Math.max(0, Math.min(1, (0.86 - j / n) / 0.2)));
      if (kind === 'flap') j += Math.round(wave * 4.4 * amp * Math.max(0, Math.abs(i - n / 2) / (n / 2) - 0.32));
      if (kind === 'sway') i -= Math.round(wave * 1.9 * amp * Math.max(0, 0.8 - j / n));
      if (kind === 'hang' && j > n * 0.58) i -= Math.round(Math.sin(ph + j / k * 0.4) * 2.4 * amp * (j / n - 0.58) / 0.42);
      if (kind === 'buzz' && j < n * 0.34) j += (f % 2 ? 2 : -1) * k;
      if (kind === 'spin') i -= Math.round(Math.sin(ph + j / k * 0.45) * 2 * k);
      if (sink && j <= n * 0.58) j -= k > 1 ? 2 : 1; // breathing: the top half settles a pixel
      if (i < 0 || j < 0 || i >= n || j >= n) continue;
      const q = (j * n + i) * 4; if (!src[q + 3]) continue; let r = src[q], g = src[q + 1], b = src[q + 2];
      if (hot && r > 226 && g > 96 && b < 165) { const t = ((j / k | 0) + f * 2 + (i / k >> 1)) % 8; if (t < 2) { r = 255; g += (243 - g) * 0.5; b += (190 - b) * 0.5; } else if (t > 5) { r *= 0.96; g *= 0.8; b *= 0.8; } } // heat climbs through anything alight
      if (GLINT.has(sp) && r + g + b > 330) { const t = ((((i + j) / k - f * 13) % 104) + 104) % 104; if (t < 4) { r += (255 - r) * 0.6; g += (255 - g) * 0.6; b += (255 - b) * 0.6; } } // a shine crosses glass, ice and brass
      const z = (Y * W + X) * 4; o[z] = r; o[z + 1] = g; o[z + 2] = b; o[z + 3] = 255;
    }
    x.putImageData(out, 0, 0); return (frames[key] = c);
  };
  const still = globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches;
  G.live = (sp, t, seed = 0, k = 2) => (still ? G.frame(sp, 0, false, false, k) : G.frame(sp, Math.floor(t * 7 + seed * 3) % 8, (t + seed * 1.7) % 3.6 < 0.14, false, k)); // the drawing to show at time t
  const urls = {};
  G.liveURL = (sp, t) => { const c = G.live(sp, t); return (c.url ??= c.toDataURL()); };
  G.spriteURL = (sp) => (urls[sp] ??= G.sprite(sp).toDataURL());

  // Tiles
  const T = 16, tiles = {}, rnd = (n) => { let t = (n * 2654435761) >>> 0; t ^= t >>> 15; t = Math.imul(t, 2246822519) >>> 0; return ((t ^ (t >>> 13)) >>> 0) / 4294967296; };
  const MOOD = {
    town: { g: '#4f7a4c', path: '#b99a6e', w: '#2f7f95' }, marsh: { g: '#5b7f46', path: '#a08a5c', w: '#2f6f78' },
    cave: { g: '#6b5560', path: '#85695f', w: '#d8552f' }, cliff: { g: '#5f8a66', path: '#b8a888', w: '#2a6f9a' }, boss: { g: '#4a3b5e', path: '#6a5a7e', w: '#2a6f9a' },
    city: { g: '#5a7a52', path: '#c2a98a', w: '#2f6f95', pave: '#9a8f94', roof: '#3f7f86', wall: '#6b5a62' }, meadow: { g: '#8a9a48', path: '#c9a86e', w: '#3a86a0', roof: '#a8743a', reed: ['#e0c05a', '#c49a3e', '#f3dc8a'], tree: ['#7a8f3a', '#5a6e30', '#a8b858'] },
    wood: { g: '#3f5f52', path: '#8a7660', w: '#2a5f6a', roof: '#6a4a86', reed: ['#4f8f6a', '#3a7358', '#7ab88a'], tree: ['#28504a', '#1c3a3a', '#467a66'] }, snow: { g: '#d3dee8', path: '#a8a4b0', w: '#5fa3c4', roof: '#a8424a', rock: '#8a92a6', reed: ['#a8b8a0', '#8a9a90', '#f4f8fb'], tree: ['#3f6a6a', '#2c4c54', '#f4f8fb'] },
    ice: { g: '#6f8fae', path: '#8fb0c8', w: '#3f8fc0', roof: '#a8424a', cave: ['#34506e', '#b8dcee', '#e6f6fc'] }, salt: { g: '#e6cfae', path: '#c4a07a', w: '#5cbcc0', pave: '#c9a585', roof: '#c4643f', wall: '#a8805e', rock: '#c99a7a', reed: ['#a8a45a', '#8a8a48', '#d3c878'], tree: ['#6f9a4a', '#527a3a', '#a3c46a'] },
    glass: { g: '#7a5a5e', path: '#96706a', w: '#d8552f', roof: '#c4643f', cave: ['#4a2f3a', '#d98a5a', '#f2c08a'] }, sea: { g: '#c9b88a', path: '#c9b88a', w: '#2a6480', roof: '#3f7f86', reed: ['#4f8f6a', '#3a7358', '#8fbf7a'] }, vesper: { g: '#5f6f8a', path: '#b0a8c4', w: '#3a4f8a', pave: '#77708f', roof: '#4a4480', wall: '#4a4468' },
  };
  G.MOOD = MOOD;
  // low = ground layer, high = drawn over things standing behind it
  G.tile = (ch, mood, v, f, layer) => {
    const key = ch + mood + v + f + layer; if (key in tiles) return tiles[key];
    const M = MOOD[mood], c = document.createElement('canvas'); c.width = T; c.height = 32; const x = c.getContext('2d');
    const r = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b + 16, w, h); }; // y may be negative for tall things
    let q = v * 977 + ch.charCodeAt(0) * 131; const R = () => rnd(++q), n = (k) => Math.floor(R() * k);
    const gd = mix(M.g, '#1c2a5a', 0.2), gl = mix(M.g, '#fff6b8', 0.24);
    const ground = () => { // calm base with a few blades, drifts or ripples, so creatures and paths read clearly
      r(0, 0, 16, 16, M.g); const leafy = !['snow', 'salt', 'ice', 'glass', 'cave'].includes(mood);
      if (leafy) { for (const [a, b] of v % 3 === 0 ? [[3, 4], [11, 11]] : v % 3 === 1 ? [[9, 3]] : [[4, 11]]) { r(a, b, 1, 2, gd); r(a + 2, b - 1, 1, 3, gd); r(a + 4, b, 1, 2, gd); r(a + 1, b + 1, 1, 1, gl); r(a + 3, b + 1, 1, 1, gl); } if (v % 4 === 1) { r(2, 13, 2, 1, gl); r(12, 6, 2, 1, gl); } }
      else if (v % 3) { const a = 2 + v % 5, b = 4 + v % 7; r(a, b, 5, 1, gd); r(a + 1, b + 1, 6, 1, gl); if (v % 2) { r(a + 6, b + 7, 4, 1, gd); r(a + 7, b + 8, 3, 1, gl); } }
    };
    const low = {
      m: () => { ground(); for (let i = 0; i < 3; i++) { const a = 2 + n(10), b = 5 + n(8), k = ['#4a8f8a', '#c9973a', '#b8624a'][n(3)]; r(a + 1, b, 2, 3, '#efe0c4'); r(a, b - 2, 4, 2, k); r(a + 1, b - 2, 1, 1, '#fff3d0'); } }, y: ground, A: ground, q: ground, U: () => low.s(), Z: ground, J: () => (mood === 'sea' ? low.s() : low.o()), P: () => (M.pave ? low.o() : ground()), M: () => low[':'](), K: () => low.o(), Q: () => (mood === 'town' || mood === 'glass' ? (mood === 'glass' ? ground() : wood()) : M.pave ? low.o() : ground()), N: () => { const w = M.wall || '#6b5a62'; r(0, 0, 16, 16, w); r(0, 0, 16, 4, mix(w, '#fff3d0', 0.3)); r(0, 4, 16, 1, mix(w, '#1a1030', 0.4)); for (let j = 6; j < 16; j += 5) { r(0, j + 4, 16, 1, mix(w, '#1a1030', 0.3)); r((j * 3 + v) % 13, j, 1, 4, mix(w, '#1a1030', 0.3)); } },
      o: () => { const a = M.pave || '#9a8f94'; r(0, 0, 16, 16, a); r(0, 7, 16, 1, mix(a, '#1a1030', 0.16)); r(0, 15, 16, 1, mix(a, '#1a1030', 0.16)); r(v % 2 ? 4 : 10, 0, 1, 7, mix(a, '#1a1030', 0.16)); r(v % 2 ? 11 : 3, 8, 1, 7, mix(a, '#1a1030', 0.16)); if (v % 5 === 0) r(5, 2, 3, 2, mix(a, '#fff3d0', 0.16)); },
      '.': ground, '#': ground, ',': () => (mood === 'sea' ? low.s() : ground()), h: ground, F: ground, L: () => (mood === 'boss' ? wood() : M.pave ? low.o() : ground()), S: () => (M.pave ? low.o() : ground()), g: ground, C: ground, G: () => path(), O: () => wood(), f: () => { ground(); for (let i = 0; i < 3; i++) { const a = 2 + n(11), b = 3 + n(9), k = ['#f2c14e', '#e8745a', '#e9dcf5'][n(3)]; r(a, b, 3, 1, k); r(a + 1, b - 1, 1, 3, k); r(a + 1, b, 1, 1, '#fff3d0'); r(a + 1, b + 2, 1, 2, '#3c6a36'); } },
      ':': () => path(), s: () => { r(0, 0, 16, 16, '#e4cb94'); const a = 2 + v % 6, b = 3 + v % 8; r(a, b, 4, 1, '#cbab74'); r(a + 1, b + 1, 5, 1, '#f6e6b8'); if (v % 3 === 0) { r(11, 12, 2, 1, '#cbab74'); r(4, 13, 1, 1, '#f6e6b8'); } },
      '~': () => { const l = mix(M.w, '#d8fff8', 0.4), d = mix(M.w, '#1c1a5a', 0.24); r(0, 0, 16, 16, M.w); for (const [a, b] of v % 2 ? [[2, 4], [9, 11]] : [[8, 3], [1, 10]]) { const q = a + f; r(q, b, 4, 1, l); r(q - 1, b + 1, 1, 1, l); r(q + 4, b + 1, 1, 1, l); r(q, b + 2, 4, 1, d); } if (v % 5 === 0) r(6 + f, 7, 2, 1, '#ffffff'); },
      l: () => { r(0, 0, 16, 16, '#c8432a'); for (let i = 0; i < 4; i++) { const a = (n(12) + f) % 13, b = n(14); r(a, b, 4, 2, '#ff8a3c'); r(a + 1, b, 2, 1, '#ffe08a'); } },
      b: () => { r(0, 0, 16, 16, '#b0804e'); for (let i = 0; i < 16; i += 4) { r(0, i, 16, 1, '#d6a86e'); r(0, i + 3, 16, 1, '#744a30'); r((v * 5 + i * 3) % 13, i + 1, 3, 1, '#966a40'); r(1, i + 1, 1, 1, '#5e3c2a'); r(14, i + 1, 1, 1, '#5e3c2a'); } },
      k: () => { const R = ramp(M.rock || '#8f8798'), snow = mood === 'snow', top = snow ? '#f4f8fb' : R[3]; if (!(v & 1)) { r(0, 0, 16, 16, snow ? '#e4ecf4' : mix(R[2], R[3], 0.4)); if (v & 16) { r(4, 5, 4, 1, R[2]); r(10, 11, 3, 1, R[2]); } } else { r(0, 0, 16, 16, R[2]); r(0, 0, 16, 5, snow ? '#e4ecf4' : mix(R[2], R[3], 0.4)); r(0, 5, 16, 1, top); r(0, 6, 16, 1, R[1]); for (const a of v & 16 ? [2, 7, 12] : [4, 9, 14]) { r(a, 7, 1, 7, R[1]); r(a + 1, 7, 2, 5, R[3]); } r(0, 13, 16, 3, R[1]); r(0, 15, 16, 1, R[0]); }
        if (v & 2) r(0, 0, 16, 2, top); if (v & 4) r(14, 0, 2, 16, R[1]); if (v & 8) r(0, 0, 2, 16, top); },
      w: () => wood(), D: () => { wood(); r(2, 0, 12, 16, '#2a1a24'); r(3, 1, 10, 15, '#ffcf7a'); r(3, 11, 10, 5, '#e8a24a'); }, W: () => { r(0, 0, 16, 16, mood === 'boss' ? '#574a70' : '#8a6552'); r(0, 0, 16, 3, mood === 'boss' ? '#3a3050' : '#5e4238'); r(0, 13, 16, 3, mood === 'boss' ? '#3a3050' : '#6b4a3c'); r(5 + n(5), 3, 1, 10, mood === 'boss' ? '#473b5e' : '#7a5645'); },
      T: () => { wood(); r(0, 1, 16, 11, '#b07a4a'); r(0, 1, 16, 2, '#d09a66'); r(0, 11, 16, 2, '#7a5030'); r(1, 13, 2, 3, '#5e3c26'); r(13, 13, 2, 3, '#5e3c26'); },
      B: () => { wood(); r(2, 0, 12, 15, '#6b4a3c'); r(3, 1, 10, 4, '#f7ead2'); r(3, 5, 10, 9, '#d0533f'); r(3, 7, 10, 1, '#f0a080'); },
      V: () => { r(0, 0, 16, 16, '#5e3c2c'); for (const b of [2, 9]) { r(1, b, 14, 6, '#38221e'); for (let a = 2; a < 13; a += 3) r(a, b + 1 + n(2), 2, 5 - n(2), ['#e4583f', '#5cc4e0', '#e8c46a', '#9ccc55', '#e9dcc3'][n(5)]); } },
      H: () => { const R = ramp('#e8d8b4'); r(0, 0, 16, 16, R[2]); r(0, 0, 16, 3, mix(R[2], '#3d2470', 0.38)); for (let i = 6; i < 13; i += 4) r(0, i, 16, 1, mix(R[2], '#7a5a30', 0.18)); r(0, 12, 16, 4, '#9c8478'); r(0, 12, 16, 1, '#c4aca0'); r(0, 15, 16, 1, '#6a5458'); r((v * 3) % 14, 13, 1, 2, '#7c665e'); if (v % 3 !== 0) { r(3, 3, 10, 8, '#6b4434'); r(4, 4, 8, 6, '#ffd884'); r(4, 4, 8, 2, '#ffeeb8'); r(8, 4, 1, 6, '#6b4434'); r(4, 7, 8, 1, '#6b4434'); r(3, 11, 10, 1, '#c98a5c'); } },
      R: () => { const R = ramp(M.roof || '#c4583f'); r(0, 0, 16, 16, R[2]); for (let j = 0; j < 16; j += 4) { r(0, j, 16, 1, R[3]); r(0, j + 3, 16, 1, R[1]); for (let a = j % 8 ? 3 : 7; a < 16; a += 8) { r(a, j, 1, 4, R[1]); r(a + 1, j + 1, 1, 2, R[3]); } } if (mood === 'snow') { r(0, 0, 16, 6, '#f4f8fb'); r(2, 6, 4, 1, '#f4f8fb'); r(10, 6, 3, 2, '#f4f8fb'); r(0, 5, 2, 1, '#c4d4e4'); } },
      c: () => { r(0, 0, 16, 16, M.g); if (v % 3 === 0) { r(3, 5, 3, 2, gd); r(3, 5, 2, 1, gl); r(11, 11, 2, 1, gd); } else if (v % 3 === 1) { r(8, 9, 5, 1, gd); r(12, 10, 1, 3, gd); } else r(5, 12, 2, 1, gl); },
      x: () => { r(0, 0, 16, 16, '#efe3cb'); for (let i = 3; i < 16; i += 5) r(0, i, 16, 1, '#d3c2a4'); r(n(12), 5, 1, 4, '#d3c2a4'); }, X: () => { low.x(); if (mood === 'boss') { low.W(); r(3, 3, 10, 9, '#2a5f8a'); r(8, 3, 1, 9, '#caa24a'); r(5, 5, 1, 1, '#fff'); } else r(0, 4, 16, 7, '#d0533f'); },
    };
    const path = () => { const d = mix(M.path, '#4a2a50', 0.22), l = mix(M.path, '#fff6d0', 0.35); r(0, 0, 16, 16, M.path); if (v % 3 === 0) { r(4, 4, 3, 2, d); r(4, 4, 2, 1, l); r(11, 11, 2, 1, d); } else if (v % 3 === 1) { r(10, 5, 2, 1, l); r(3, 12, 3, 1, d); } else { r(7, 9, 2, 2, d); r(7, 9, 1, 1, l); } };
    const wood = () => { const b = mood === 'boss' ? '#6a5a7e' : '#a87a52'; r(0, 0, 16, 16, b); for (let i = 3; i < 16; i += 4) r(0, i, 16, 1, mix(b, '#1a1030', 0.28)); r(n(15), n(4) * 4, 1, 3, mix(b, '#1a1030', 0.28)); };
    const high = {
      '#': () => { // layered fir: each skirt has a lit left, a shaded right and a scalloped hem
        const [a, d, l] = M.tree || ['#3a7a56', '#24524a', '#7ab86a'], o = mix(d, '#160c2c', 0.6); r(6, 11, 4, 5, '#5a3830'); r(6, 11, 1, 5, '#8a5c40'); r(9, 11, 1, 5, '#3a2430');
        const skirt = (y, h, w) => { for (let j = 0; j < h; j++) { const q = Math.max(2, Math.round(w * (0.35 + 0.65 * (j + 1) / h) / 2) * 2), x0 = 8 - q / 2; r(x0 - 1, y + j, q + 2, 1, o); r(x0, y + j, q, 1, a); r(x0, y + j, Math.max(1, Math.round(q * 0.3)), 1, l); r(x0 + q - Math.max(1, Math.round(q * 0.3)), y + j, Math.max(1, Math.round(q * 0.3)), 1, d); } r(8 - w / 2, y + h, w, 1, o); for (let i = 8 - w / 2 + 1; i < 8 + w / 2 - 1; i += 4) r(i, y + h, 2, 1, i < 8 ? a : d); };
        r(7, -14, 2, 1, o); skirt(4, 6, 14); skirt(-3, 7, 12); skirt(-13, 9, 8); },
      C: () => { const k = M.cave || ['#3a2c3c', '#a88a8c', '#c9aca4'], R = ramp(mix(k[0], k[1], 0.3)); r(0, -8, 16, 24, mix(k[0], '#120c2a', 0.35)); // solid rock stays quiet, only its open edges are drawn
        if (v & 1) { r(0, 0, 16, 16, R[2]); for (const a of v & 16 ? [1, 6, 11] : [3, 9, 13]) { r(a, 1, 1, 13, R[1]); r(a + 1, 2, 2, 8, R[3]); } r(0, 13, 16, 3, R[0]); r(0, -3, 16, 3, k[1]); r(0, -4, 16, 1, k[2]); r(0, 0, 16, 1, R[0]); }
        if (v & 2) { r(0, -8, 16, 2, k[2]); r(0, -6, 16, 1, k[1]); } if (v & 4) r(14, -8, 2, v & 1 ? 8 : 24, k[1]); if (v & 8) r(0, -8, 2, v & 1 ? 8 : 24, k[2]); },
      ',': () => { const c = M.reed || ['#a8c84e', '#6f9a42', '#dff08a'], o = mix(c[1], '#160c2c', 0.45); r(0, 5, 16, 11, mix(c[1], mood === 'sea' ? '#e4cb94' : M.g, 0.4)); r(0, 14, 16, 2, o); for (const [a, h] of [[1, 11], [5, 13], [9, 10], [13, 12]]) { const k = f && a % 4 === 1 && a > 4 ? 1 : 0; r(a - 1, 16 - h + 3, 1, h - 3, o); r(a, 16 - h, 1, h, c[0]); r(a + 1, 16 - h + 2, 1, h - 2, c[1]); r(a + 2, 16 - h + 5, 1, h - 5, o); if (!M.reed && a % 8 !== 1) { r(a + k, 11 - h, 2, 6, '#8a5030'); r(a + k, 11 - h, 1, 5, '#c4804a'); } else r(a + k, 15 - h, 1, 2, c[2]); } },
      h: () => { r(0, 12, 16, 4, '#3a5a48'); for (const [a, b, c] of [[1, 6, 0], [6, 3, 1], [11, 6, 0], [3, 10, 1], [9, 10, 0], [13, 11, 1]]) { const k = f && c ? 1 : 0, R = ramp(c ? '#e08ac8' : '#b864b0'); r(a + 1, b + 3, 1, 4, '#5f9a54'); r(a - 1, b, 4, 3, R[1]); r(a - 1 + k, b - 1, 3, 3, R[2]); r(a - 1 + k, b - 1, 1, 1, R[4]); } },
      y: () => { const c = M.reed || ['#a8c84e', '#6f9a42', '#dff08a'], o = mix(c[1], '#160c2c', 0.4); r(0, 3, 16, 13, mix(c[1], M.g, 0.35)); r(0, 14, 16, 2, o); for (const [a, b] of [[0, 5], [8, 5], [4, 10], [12, 10]]) { const k = f && b === 5 ? 1 : 0; r(a, b, 7, 6, o); r(a, b + 1, 1, 5, c[1]); r(a + 1, b - 1, 1, 7, c[0]); r(a + 3 + k, b - 3, 1, 9, c[2]); r(a + 4, b - 2, 1, 8, c[0]); r(a + 6, b, 1, 6, c[1]); } },
      A: () => { if (mood === 'salt') { r(6, -8, 4, 24, '#5f8f4a'); r(6, -8, 1, 24, '#8fb86a'); r(1, -2, 3, 7, '#5f8f4a'); r(1, 4, 6, 3, '#5f8f4a'); r(12, -5, 3, 8, '#5f8f4a'); r(10, 1, 5, 3, '#5f8f4a'); r(7, -10, 2, 2, '#e87aa8'); return; } r(7, 6, 3, 10, '#6b4a30'); r(1, -8, 14, 14, '#5f8f3a'); r(3, -10, 10, 18, '#5f8f3a'); r(3, -9, 5, 4, '#8fb84a'); r(2, 3, 12, 3, '#466e30'); for (let i = 0; i < 5; i++) r(2 + n(11), -7 + n(11), 2, 2, '#e4583f'); },
      q: () => { const c = M.rock || '#8a8494', d = mix(c, '#1a1030', 0.35), l = mix(c, '#fff3d0', 0.35), t = v % 3 * 2; r(1, 3 - t, 14, 13 + t, d); r(2, 1 - t, 11, 13 + t, c); r(3, 1 - t, 7, 3, mood === 'snow' ? '#f4f8fb' : l); r(8, 7, 4, 1, d); r(4, 11, 3, 1, d); },
      N: () => { r(0, -4, 16, 4, mix(M.wall || '#6b5a62', '#fff3d0', 0.15)); if (v % 2) { r(0, -8, 7, 4, M.wall || '#6b5a62'); r(0, -8, 7, 1, mix(M.wall || '#6b5a62', '#fff3d0', 0.3)); } },
      P: () => { r(7, -4, 2, 20, '#3a2a35'); r(5, 14, 6, 2, '#3a2a35'); r(4, -13, 8, 9, '#3a2a35'); r(5, -12, 6, 7, v ? (v === 2 ? '#d9ccff' : '#ffd266') : '#2a2438'); if (v) { r(7, -10 + f, 2, 3, '#fff'); if (v === 2) { r(6, -9, 1, 1, '#4a3a78'); r(9, -9, 1, 1, '#4a3a78'); } } r(5, -15, 6, 2, '#3a2a35'); },
      M: () => { r(0, 8, 16, 8, '#8a8494'); r(0, 8, 16, 2, '#c9c2d4'); r(1, 10, 14, 3, '#5cbcd8'); r((f * 3 + v) % 9 + 2, 11, 4, 1, '#d9f4fa'); r(6, -4, 4, 13, '#a9a4b0'); r(3, -5, 10, 2, '#c9c2d4'); r(4 - f, -2, 1, 11, '#a8e4f0'); r(11 + f, -2, 1, 11, '#a8e4f0'); },
      K: () => { r(1, 2, 2, 14, '#6b4a30'); r(13, 2, 2, 14, '#6b4a30'); r(0, 8, 16, 5, '#b07a4a'); for (let i = 0; i < 4; i++) r(1 + i * 4, 6, 3, 3, ['#e4583f', '#f2c14e', '#8fb84a', '#d98ab0'][(i + v) % 4]); for (let i = 0; i < 4; i++) r(i * 4, -5, 4, 7, (i + v) % 2 ? '#f7ead2' : '#c4432f'); r(0, 1, 16, 1, '#8f2c26'); },
      Q: () => { r(1, 2, 14, 14, '#8a5a38'); r(1, 2, 14, 2, '#b98a5c'); r(1, 8, 14, 2, '#5e3c26'); r(1, 14, 14, 2, '#5e3c26'); r(4, 4, 1, 10, '#6e4a30'); r(10, 4, 1, 10, '#6e4a30'); if (mood === 'glass' || v % 4 === 0) { r(4, -3, 4, 5, '#a8dcd6'); r(5, -4, 2, 1, '#d9a441'); r(9, -2, 4, 4, '#c0b0f0'); } },
      J: () => { r(1, -12, 2, 28, '#6b4a30'); r(13, -12, 2, 28, '#6b4a30'); r(0, -14, 16, 3, '#8a6242'); r(7, -11, 2, 3, '#8a6a2c'); r(5, -8, 6, 6, '#d9a441'); r(4, -3, 8, 4, '#d9a441'); r(3, 0, 10, 2, '#a87629'); r(5, -7, 1, 7, '#ffe08a'); r(7, 2, 2, 2, '#8a6a2c'); },
      U: () => { for (const [a, b] of [[1, 8], [4, 5], [9, 5], [12, 8], [11, 12], [6, 13], [2, 12]]) { r(a, b, 4, 3, '#7d7788'); r(a, b, 4, 1, '#a9a4b0'); } r(5, 9, 6, 3, '#2a2438'); r(6, 8, 5, 1, '#5e3c26'); },
      Z: () => { r(0, -8, 16, 24, '#34506e'); r(0, -8, 16, 4, '#b8dcee'); r(2, -4, 12, 20, '#120c2a'); r(3, -3, 10, 19, '#1f1638'); r(7, 4, 2, 2, '#ffe27a'); },
      g: () => { for (let i = 0; i < 5; i++) { const a = n(13), b = 5 + n(8); if (mood === 'glass') { r(a, b - 2, 2, 7, ['#7fd6d0', '#c0b0f0', '#ffd98a'][i % 3]); r(a, b - 2, 1, 7, '#ffffff'); } else { r(a, b, 3, 4, mood === 'ice' ? '#6fa8e0' : '#3d8f86'); r(a, b - 1, 3, 2, f && i % 2 ? '#f0ffff' : mood === 'ice' ? '#c4e8ff' : '#7fe0cc'); } } },
      F: () => { r(0, 5, 16, 2, '#c9a878'); r(0, 10, 16, 2, '#a9855a'); r(2, 2, 3, 13, '#d9bb8c'); r(11, 2, 3, 13, '#d9bb8c'); },
      S: () => { r(7, 8, 2, 8, '#6e4a30'); r(1, 0, 14, 9, '#6e4a30'); r(2, 1, 12, 7, '#d0a670'); r(4, 3, 8, 1, '#6e4a30'); r(4, 5, 6, 1, '#6e4a30'); },
      O: () => { r(0, -4, 16, 20, '#7d6a68'); r(0, -4, 16, 3, '#a08a84'); r(3, 3, 10, 13, '#2a1418'); r(4, 9 - f, 8, 7 + f, '#e8562f'); r(6, 11 - f, 4, 5 + f, '#ffd36b'); },
      L: () => { r(3, 8, 10, 8, '#6d6474'); r(3, 8, 10, 2, '#a29cab'); r(4, -8, 8, 16, '#caa24a'); r(5, -6, 6, 12, v ? '#fff0b8' : '#33283f'); if (v) r(6, -4 + f, 4, 8, '#ff9a3c'), r(7, -1 + f, 2, 5, '#fff'); r(3, -10, 10, 3, '#8a6a2c'); r(6, -13, 4, 3, '#caa24a'); r(7, -6, 1, 12, '#8a6a2c'); },
      G: () => { for (let i = 0; i < 9; i++) { const a = n(12) - 1, b = -10 + n(20); r(a, b + (f && i % 2 ? 1 : 0), 6, 6, ['#2a1c44', '#3a2a5e', '#1b1226'][i % 3]); } r(4, -2, 2, 2, '#b193f0'); r(10, -2, 2, 2, '#b193f0'); },
    };
    const fn = (layer ? high : low)[ch];
    if (!fn) return (tiles[key] = null);
    fn(); return (tiles[key] = c);
  };
})(globalThis.GK = globalThis.GK || {});

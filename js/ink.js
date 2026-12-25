// The drawing kit. A creature is a handful of shapes; the kit lights each one from the upper left as if it were solid, softens the seams between them,
// drops a little shadow where one lies over another, and draws a dark tinted line only around the outside.
// Shapes sit on joints, so each frame of an animation is drawn again from its pose; nothing is stretched or bent afterwards.
// Everyone is drawn facing left, standing on y = 61 with the middle at x = 32.
(function (G) {
  const K = '#101010', X = '#f8f8f8', TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  G.pal = (s) => { const c = s.split(' ').map((v) => '#' + v); return [K, c[0], c[1], c[2], c[3] || c[2], c[4] || c[3] || c[2]]; }; // line, shade, base, light
  // a whole coat from one colour: line, deep, shade, base, light, shine. Shadows lean to violet and lights to gold, the way painted ones do
  const hsl = (c) => { const [a, b, d] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255), x = Math.max(a, b, d), n = Math.min(a, b, d), l = (x + n) / 2, e = x - n; return [e ? ((x === a ? (b - d) / e + 6 : x === b ? (d - a) / e + 2 : (a - b) / e + 4) * 60) % 360 : 260, e ? e / (1 - Math.abs(2 * l - 1)) : 0, l]; };
  const hex = (h, c, l) => { l = clamp(l, 0, 1); c = clamp(c, 0, 1); const k = (n) => { const q = (n + h / 30) % 12, v = l - c * Math.min(l, 1 - l) * Math.max(-1, Math.min(q - 3, 9 - q, 1)); return Math.round(v * 255).toString(16).padStart(2, '0'); }; return '#' + k(0) + k(8) + k(4); };
  const lean = (h, to, d) => { const e = ((to - h + 540) % 360) - 180; return (h + clamp(e, -d, d) + 360) % 360; };
  const coats = {}; G.coat = (c, o = {}) => { const key = c + (o.d || 1) + (o.sat || 1); if (coats[key]) return coats[key]; if (c[0] !== '#') c = '#' + c; const [h, q0, l] = hsl(c), q = Math.min(1, q0 * (o.sat || 1)), d = o.d || 1, pale = l > 0.82, S = pale ? clamp(q, 0.3, 0.5) : q, sh = pale ? 245 : 268; return (coats[key] = [hex(lean(h, sh, 18), Math.min(0.5, S * 0.6 + 0.08), Math.min(0.15, 0.06 + l * 0.14)), hex(lean(h, sh, 16), S * (pale ? 0.7 : 0.72), pale ? l * 0.7 : l * (1 - 0.42 * d)), hex(lean(h, sh, 8), S * (pale ? 0.75 : 0.84), pale ? l * 0.87 : l * (1 - 0.2 * d)), c, hex(lean(h, 52, 7), Math.min(1, q * 1.05), l + (1 - l) * 0.3), hex(lean(h, 54, 12), Math.min(1, q * 1.05), l + (1 - l) * 0.68)]); };
  G.far = (r) => { const v = [r[0], mix(r[0], r[1], 0.6), r[1], r[2], r[2], r[3]]; v.near = r; return v; }; // the same coat a step darker, for the limbs on the far side
  // near eye and far eye (f), then both closed (z). k lash and rim, p pupil, i iris, l its bright lower edge, w light
  const EYES = {
    big: '.kkkkk./kwwpppk/kwwpppk/kpppppk/kippplk/kiiillk/.kkkkk.', bigf: '.kkk./kwwpk/kwwpk/kpppk/kippk/kiilk/.kkk.', bigz: '......./......./k.....k/kk...kk/.kkkkk.', bigfz: '...../...../k...k/.kkk.',
    mid: '.kkkk./kwwppk/kwpppk/kippik/kiillk/.kkkk.', midf: '.kk./kwwk/kwpk/kppk/kilk/.kk.', midz: '....../....../k....k/.kkkk.', midfz: '..../..../k..k/.kk.',
    bead: '.kkk./kwwkk/kwkkk/kkkkk/.kkk.', beadf: '.kk./kwkk/kkkk/kkkk/.kk.', beadz: '...../...../k...k/.kkk.', beadfz: '..../..../k..k/.kk.',
    sly: '.....kkk/..kkkkkk/kkwwppik/.kwwpilk/..kkkkk.', slyf: 'kk.../kkkk./kwpkk/kwpik/.kkk.', slyz: '......../......kk/..kkkkk./kkk.....', slyfz: '...../kk.../.kkk./...kk',
    mad: '......kk/...kkkkk/.kkkkiik/kkwwipik/.kkwwkk./...kk...', madf: 'k..../kkk../kkkkk/kpiwk/.kkk.', madz: '......../......kk/..kkkkk./kkk.....', madfz: '...../kk.../.kkk./...kk',
    soft: '.kkkkk./kkkkkkk/kwwppik/kwwpilk/.kiilk./..kkk..', softf: '.kkk./kkkkk/kwppk/kwilk/.kkk.', softz: '......./......./k.....k/kk...kk/.kkkkk.', softfz: '...../...../k...k/.kkk.',
    glow: '......i/...iiil/.iillwl/iilwwll/.iilli.', glowf: 'i..../lii../lwlii/llwli/.iii.', glowz: '......./......./..iiii./iii....', glowfz: '...../ii.../.iiii',
  };
  Object.assign(EYES, { dot: EYES.bead, dotf: EYES.beadf, dotz: EYES.beadz, dotfz: EYES.beadfz, cool: EYES.sly, coolf: EYES.slyf, coolz: EYES.slyz, coolfz: EYES.slyfz });
  const TUFT = Array.from({ length: 64 }, (_, k) => { const w = Math.sin(k * 91.7 + 4.1) * 437.5; return w - Math.floor(w); }), dabs = [[1, 1], [1, 2], [0, 2]];
  const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
  class Ink {
    constructor(S, o = {}) { this.S = S; this.z = o.z || 1; this.f = o.f || 0; this.shut = o.shut; this.open = o.open; this.back = o.back; this.g = new Array(S * S).fill(null); this.P = new Array(S * S).fill(null); this.T = new Int8Array(S * S); this.L = new Uint8Array(S * S); this.ox = o.ox ?? (S / this.z - 64) / 2; this.oy = S / this.z - 62; { const k = this.size = o.size || 1; this.M = [k, 0, 0, k, 32 - 32 * k, 61 - 61 * k]; } this.fuzz = o.fuzz || 0; this.flies = o.flies; this.groups = []; this.breath = 1; this.act = o.act || null; this.gait = o.gait || 'calm'; }
    loop(ph = 0, n = 1) { return Math.sin((this.f / 8 * n + ph) * TAU); } // one idle loop is f from 0 to 8
    s(ph = 0, n = 1) { const a = this.act; return !a ? this.loop(ph, n) : (a.swing ? a.swing(ph) : a.sw || 0) + this.loop(ph, n) * (a.idle ? 1 : 0.25); } // what every joint swings on. In an attack the whole body swings together, thrown by the pose
    // a creature's own idle moment: k('0:0 .3:40 1:0') is a value that changes over it, and rests at the first number the rest of the time
    k(str) { return this.act && this.act.idle && this.act.own ? G.curve(this.act.q, str) : +str.slice(str.indexOf(':') + 1).split(' ')[0]; }
    flap(n = 2) { return this.act && !this.act.idle ? clamp((this.act.sw || 0) * 0.7 + Math.cos(this.f / 8 * TAU * 2) * (this.act.beat ?? 0.35), -1.1, 1.1) : Math.cos(this.f / 8 * TAU * n); } // wings: 1 is right up, -1 is right down
    move(o, fn) { // everything drawn inside turns and shifts about a joint
      const old = this.M, a = (o.r || 0) * Math.PI / 180, k = o.k || 1, c = Math.cos(a) * k * (o.fx || 1), s = Math.sin(a) * k, c2 = Math.cos(a) * k, [px, py] = o.at || [0, 0], n = [c, s, -s, c2, px + (o.x || 0) - c * px + s * py, py + (o.y || 0) - s * px - c2 * py], m = old;
      this.M = [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]]; fn(); this.M = old;
    }
    at(x, y) { const m = this.M, X2 = m[0] * x + m[2] * y + m[4], Y = m[1] * x + m[3] * y + m[5], [a, b] = this.act ? this.bend(...(this.act.idle && this.breath ? this.rest(X2, Y) : [X2, Y])) : this.breath ? this.rest(X2, Y) : [X2, Y]; return [(a + this.ox) * this.z, (b + this.oy) * this.z]; }
    // standing still: feet stay put and the rest of the body moves a little more the higher up it is, the head a beat behind the chest
    rest(X, Y) {
      const q = this.f / 8 * TAU, h = clamp((60 - Y) / 46, 0, 1.6), up = (1 - Math.cos(q)) / 2, late = (1 - Math.cos(q - 1)) / 2;
      switch (this.gait) {
        case 'spry': { const b = Math.abs(Math.sin(q)); return [X + (X - 32) * 0.035 * (1 - b) * Math.min(1, h * 2), Y + h * 2.4 * (1 - b)]; } // up on its toes, two bounces to the loop
        case 'sway': return [X + 2 * Math.sin(q) * h * h, Y + h * up];
        case 'heavy': return [X + (X - 34) * 0.022 * up * Math.min(1, h * 2), Y - Math.min(1, h * 1.6) * 1.5 * up + (X < 22 ? 1.4 * late * h : 0)]; // great slow breaths, head dipping after
        case 'perch': return [X - (late > 0.75 && h > 0.5 ? 1.2 : 0), Y + h * 1.5 * up]; // birds: settle, then a quick look
        default: return [X - 0.9 * late * Math.max(0, h - 0.4), Y + h * 1.5 * up];
      }
    }
    // mid-attack: the pose bends the skeleton and the drawing is made again around it. Facing left, so forward is -x
    bend(X, Y) {
      const a = this.act; if (a.k) { Y = 61 - (61 - Y) * a.k; X = 32 + (X - 32) * (1 + (1 - a.k) * 0.7); }
      if (a.rear) { const w = clamp((54 - X + Math.max(0, 22 - Y) * 0.7) / 28, 0, 1), t = a.rear * w * w * (3 - 2 * w) * Math.PI / 180, x = X - 46, y = Y - 58; X = 46 + x * Math.cos(t) - y * Math.sin(t); Y = 58 + x * Math.sin(t) + y * Math.cos(t); } // front end up, hind feet planted
      if (a.lean) { const h = clamp((60 - Y) / 46, 0, 1.5); X += a.lean * h ** 1.2; Y += Math.abs(a.lean) * 0.1 * h; }
      if (a.reach) { const f = clamp((38 - X) / 32, 0, 1.2) * clamp((60 - Y) / 20, 0, 1); X -= a.reach * f; Y += a.reach * (a.dip ?? 0.25) * f; } // head and shoulders thrown forward
      if (a.roll) { const c = this.flies ? 20 : 36, t = -a.roll, x = X - 32, y = Y - c; X = 32 + x * Math.cos(t) - y * Math.sin(t); Y = c + x * Math.sin(t) + y * Math.cos(t); }
      return [X + (a.dx || 0), Y + (a.dy || 0)];
    }

    curve(str, shut = true) {
      const P = str.trim().split(/\s+/).map((t) => { const e = t.endsWith('*'), [x, y] = (e ? t.slice(0, -1) : t).split(',').map(Number); return [...this.at(x, y), e]; }), n = P.length, out = [], at = (i) => (shut ? P[(i + n) % n] : P[clamp(i, 0, n - 1)]);
      for (let i = 0; i < (shut ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), m1 = b[2] ? [(c[0] - b[0]) * 0.4, (c[1] - b[1]) * 0.4] : [(c[0] - a[0]) * 0.5, (c[1] - a[1]) * 0.5], m2 = c[2] ? [(c[0] - b[0]) * 0.4, (c[1] - b[1]) * 0.4] : [(d[0] - b[0]) * 0.5, (d[1] - b[1]) * 0.5]; for (let j = 0; j < 8; j++) { const t = j / 8, t2 = t * t, t3 = t2 * t; out.push([0, 1].map((k) => (2 * t3 - 3 * t2 + 1) * b[k] + (t3 - 2 * t2 + t) * m1[k] + (-2 * t3 + 3 * t2) * c[k] + (t3 - t2) * m2[k])); } }
      if (!shut) out.push(P[n - 1]); return out;
    }
    mask(P) {
      const S = this.S, m = new Uint8Array(S * S); let y0 = S, y1 = 0, xa = S, xb = 0; for (const [x, y] of P) { if (y < y0) y0 = y; if (y > y1) y1 = y; if (x < xa) xa = x; if (x > xb) xb = x; } xa = clamp(Math.floor(xa), 0, S - 1); xb = clamp(Math.ceil(xb), 0, S - 1); y0 = clamp(Math.floor(y0), 0, S - 1); y1 = clamp(Math.ceil(y1), 0, S - 1); const c = new Float32Array(S);
      const rows = Array.from({ length: (y1 - y0 + 1) * 4 }, () => []); for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [ax, ay] = P[i], [bx, by] = P[j]; if (ay === by) continue; const lo = Math.min(ay, by), hi = Math.max(ay, by), e = by > ay ? 1 : -1; for (let q = Math.max(0, Math.ceil((lo - y0) * 4 - 0.5)); q < rows.length; q++) { const Y = y0 + (q + 0.5) / 4; if (Y >= hi) break; if (Y < lo) continue; rows[q].push([(bx - ax) * (Y - ay) / (by - ay) + ax, e]); } }
      for (let y = y0; y <= y1; y++) { c.fill(0); for (let k = 0; k < 4; k++) { const xs = rows[(y - y0) * 4 + k].sort((p, q) => p[0] - q[0]); let n = 0; for (let i = 0; i + 1 < xs.length; i++) { n += xs[i][1]; if (!n) continue; const L = xs[i][0], R = xs[i + 1][0]; for (let x = Math.max(0, Math.floor(L)); x <= Math.min(S - 1, Math.floor(R)); x++) c[x] += Math.max(0, Math.min(R, x + 1) - Math.max(L, x)) / 4; } } for (let x = xa; x <= xb; x++) if (c[x] >= 0.5) m[y * S + x] = 1; }
      m.box = [xa, xb, y0, y1]; return m;
    }
    add(fn, fresh, face) { if (fresh || !this.groups.length) this.groups.push([]); this.groups[this.groups.length - 1].push([fn, face]); return this; }
    // o.t moves the whole part lighter or darker; o.round how far the edge turns away; o.open: joints that melt into what is behind; o.cast 0 for no shadow; o.clip: a marking, painted on the last shape and lit with it; o.face: not seen from behind
    part(r, str, o = {}) {
      const PP = str.split('|').map((q) => this.curve(q)), J = (o.open || []).map(([x, y, q]) => [...this.at(x, y), q * this.z]);
      return this.add(() => {
        const S = this.S, { P, T, L, g } = this, m = this.mask(PP[0]), B = m.box; for (const q of PP.slice(1)) { const e = this.mask(q), [a, b, c, d] = e.box; for (let y = c; y <= d; y++) for (let i = y * S + a; i <= y * S + b; i++) if (e[i]) m[i] = 1; B[0] = Math.min(B[0], a); B[1] = Math.max(B[1], b); B[2] = Math.min(B[2], c); B[3] = Math.max(B[3], d); }
        if (o.clip) { for (let y = B[2]; y <= B[3]; y++) for (let i = y * S + B[0]; i <= y * S + B[1]; i++) if (m[i] && this.fill[i] && !L[i]) { P[i] = r; g[i] = null; if (o.t) T[i] = clamp(T[i] + o.t, 1, 5); } return; }
        let x0 = S, x1 = 0, y0 = S, y1 = 0; for (let y = B[2]; y <= B[3]; y++) for (let x = B[0]; x <= B[1]; x++) if (m[y * S + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (x1 < x0) return;
        this.fill = m; const on = (x, y) => x >= 0 && y >= 0 && x < S && y < S && m[y * S + x];
        // which way each point faces: the shape blurred, and its slope read off, plus the shape as one rounded whole
        const pad = 6, X = Math.max(0, x0 - pad), Y = Math.max(0, y0 - pad), W = Math.min(S - 1, x1 + pad) - X + 1, H = Math.min(S - 1, y1 + pad) - Y + 1, h = new Float32Array(W * H), q = new Float32Array(W * H), thick = Math.min(x1 - x0, y1 - y0), R = clamp(Math.round(o.round ?? thick * 0.16), 1, 5);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m[(y + Y) * S + x + X]) h[y * W + x] = 1; for (const [a, b, c] of J) for (let y = Math.max(0, Math.floor(b - c - 2 - Y)); y < Math.min(H, b + c + 3 - Y); y++) for (let x = Math.max(0, Math.floor(a - c - 2 - X)); x < Math.min(W, a + c + 3 - X); x++) if (Math.hypot(x + X - a, y + Y - b) < c + 2) h[y * W + x] = 1;
        for (let k = 0; k < 2; k++) { for (let y = 0; y < H; y++) { let a = 0; for (let x = -R; x < W; x++) { a += x + R < W ? h[y * W + x + R] : 0; a -= x - R - 1 >= 0 ? h[y * W + x - R - 1] : 0; if (x >= 0) q[y * W + x] = a; } } for (let x = 0; x < W; x++) { let a = 0; for (let y = -R; y < H; y++) { a += y + R < H ? q[(y + R) * W + x] : 0; a -= y - R - 1 >= 0 ? q[(y - R - 1) * W + x] : 0; if (y >= 0) h[y * W + x] = a / (2 * R + 1) ** 2; } } }
        const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2 + 1, ry = (y1 - y0) / 2 + 1, whole = o.whole ?? 0.5, t = o.t || 0, fz = o.fuzz ?? this.fuzz, tuft = (x, y) => { const f = TUFT[Math.floor((x * 0.8 + y * 0.45) / 3.2) & 63], v = ((y - x * 0.35 + f * 7) / 7) % 1; return (v < 0 ? v + 1 : v) - 0.5; };
        if (o.cast !== 0) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (m[y * S + x]) if (!m[(y + 2) * S + x] || !m[(y + 1) * S + x + 1]) for (const [a, b] of dabs) { const u = x + a, v = y + b; if (u >= S || v >= S) continue; const i = v * S + u; if (!m[i] && P[i] && !L[i] && !g[i] && this.under !== P[i]) this.dark[i] = 1; }
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const i = y * S + x; if (!m[i]) continue; P[i] = r; g[i] = null; L[i] = 0; this.dark[i] = 0;
          const a = x - X, b = y - Y, gx = h[b * W + Math.min(W - 1, a + 1)] - h[b * W + Math.max(0, a - 1)], gy = h[Math.min(H - 1, b + 1) * W + a] - h[Math.max(0, b - 1) * W + a], v = (gx * 0.5 + gy * 0.86) * (R + 0.6) * 1.05 - (((x - cx) / rx) * 0.42 + ((y - cy) / ry) * 0.8) * whole + (fz ? tuft(x - x0, y - y0) * fz : 0);
          T[i] = clamp((v > 0.72 ? 4 : v > -0.4 ? 3 : v > -0.98 ? 2 : 1) + t, 1, 5); if (o.shine && v > 0.92) T[i] = 5;
          if (o.noline || on(x - 1, y) && on(x + 1, y) && on(x, y - 1) && on(x, y + 1) || J.some(([c, d, e]) => Math.hypot(x - c, y - d) < e)) continue;
          let nx = 0, ny = 0; for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) if (!on(x + k, y + j)) { nx += k; ny += j; } L[i] = (-nx * 0.45 - ny * 0.9) / (Math.hypot(nx, ny) || 1) > 0.25 ? 1 : 2;
        }
      }, !o.clip, o.face ?? (o.clip && !o.b));
    }
    a(r, pts, auto, hi, o) { return this.part(r, pts, { shine: hi, ...o }); }
    puff(r, l, auto, hi, o) { return this.a(r, l.split(' ').map((q) => { const [x, y, w, h = w] = q.split(',').map(Number); return [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `${x + Math.cos(i * TAU / 8) * w},${y + Math.sin(i * TAU / 8) * h}`).join(' '); }).join('|'), auto, hi, o); } // round lumps that run together: wool, foam, cloud
    c(r, pts, o) { return this.part(r, pts, { clip: 1, ...o }); }
    line(c, str, w = 1, o = {}) { const P = this.curve(str, false); return this.add(() => { const s = [], soft = Array.isArray(c); for (let i = 0; i + 1 < P.length; i++) { const [a, b] = P[i], [d, e] = P[i + 1], n = Math.max(Math.abs(d - a), Math.abs(e - b), 0.01) * 3; for (let j = 0; j < n; j++) { const X2 = Math.floor(a + (d - a) * j / n), Y = Math.floor(b + (e - b) * j / n), q = s[s.length - 1]; if (!q || q[0] !== X2 || q[1] !== Y) s.push([X2, Y]); } } for (let i = 1; i + 1 < s.length; i++) { const [a, b, c2] = [s[i - 1], s[i], s[i + 1]]; if ((a[0] === b[0] || a[1] === b[1]) && (c2[0] === b[0] || c2[1] === b[1]) && a[0] !== c2[0] && a[1] !== c2[1]) { s.splice(i, 1); i--; } } for (const [x, y] of s) for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) if (soft) { const i = (y + j) * this.S + x + k; if (x + k >= 0 && x + k < this.S && this.P[i] && !this.L[i]) { this.P[i] = c; this.T[i] = Math.max(1, this.T[i] - (o.d ?? 1)); this.g[i] = null; } } else this.dot(x + k, y + j, c); }, o.fresh, o.face); }
    wire(c, str, w) { return this.line(c, str, w, { fresh: 1 }); }
    dot(x, y, c) { if (x >= 0 && y >= 0 && x < this.S && y < this.S) { const i = y * this.S + x; this.g[i] = c; this.L[i] = 0; } }
    px(x, y, rows, pal, b) { const [X0, Y0] = this.at(x, y).map(Math.round), z = this.z; return this.add(() => rows.split('/').forEach((r, j) => [...r].forEach((q, i) => { if (pal[q]) for (let v = Math.round(j * z); v < Math.round((j + 1) * z); v++) for (let u = Math.round(i * z); u < Math.round((i + 1) * z); u++) this.dot(X0 + u, Y0 + v, pal[q]); })), false, !b); }
    eye(x, y, kind, i = '#7a4a30', o = {}) { const c = G.coat(i), n = EYES[kind + (this.shut ? 'z' : '')], line = kind.startsWith('glow') ? i : o.line || '#1c1424'; return this.px(x, y, n, { k: line, w: X, p: kind.startsWith('glow') ? i : '#1c1424', i: c[3], l: c[4] }); }
    mouth(x, y, w, kind = 'smile', red = '#b83030') { if (this.open) return this.px(x, y, '.' + 'k'.repeat(w) + './k' + 'r'.repeat(w) + 'k/k' + 'r'.repeat(w) + 'k/.' + 'k'.repeat(w) + '.', { k: K, r: red }); const d = '.'.repeat(w), l = 'k'.repeat(w); return this.px(x, y, kind === 'smile' ? `k${d}k/.${l}.` : kind === 'frown' ? `.${l}./k${d}k` : `.${l}.`, { k: K }); }
    claws(x, y, n, gap = 2, c = X) { let r = ''; for (let i = 0; i < n; i++) r += 'w' + '.'.repeat(gap - 1); return this.px(x, y, r + '/' + r.replace(/\./g, 'k').replace(/k$/, ''), { w: c, k: K }); }
    // a flame with its foot at x,y: the tongues climb and fall out of step, and every frame is a new shape
    fire(x, y, w, h, o = {}) {
      const c = o.c || ['#c03020', '#f07020', '#f8b830', '#f8e8c0'], n = o.n || (w > 24 ? 5 : w > 9 ? 3 : 2), ph = o.ph || 0, lean = o.lean ?? 0;
      const layer = (k, j) => { const W = w * k, b = [`${x - W * 0.34},${y}`, `${x - W * 0.5},${y - h * k * 0.16}`]; for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0.5, u = this.loop(ph + i * 0.37 + j * 0.13, i % 2 ? 2 : 1), tall = (n > 1 ? 1 - Math.abs(t - 0.42) * (o.even ? 0.35 : 0.85) : 1) * (n > 3 && i % 2 ? 0.74 : 1) * (0.88 + 0.18 * u), sway = this.loop(ph + i * 0.21) * w * 0.05 + lean * tall * h, X2 = x - W * 0.4 + W * 0.8 * t + (t - 0.4) * W * 0.18, tip = y - h * k * tall, half = W / n * 0.42; b.push(`${X2 - half * 0.9 + sway * 0.3},${y - h * k * tall * 0.55}`, `${X2 + sway},${tip}*`, `${X2 + half * 0.8 + sway * 0.4},${y - h * k * tall * 0.62}`); if (i < n - 1) b.push(`${X2 + W * 0.4 / (n - 1) + sway * 0.2},${y - h * k * tall * (0.44 + 0.06 * this.loop(ph + i * 0.5, 2))}*`); } b.push(`${x + W * 0.5},${y - h * k * 0.18}`, `${x + W * 0.34},${y}`); return b.join(' '); };
      this.part([c[0], c[0], c[1], c[1], c[1], c[1]], layer(1, 0), { lit: -9, ...o }); this.part([c[2], c[2], c[2], c[2], c[2], c[2]], layer(0.68, 1), { clip: 1, b: 1 }); if (w > 6) this.part([c[3], c[3], c[3], c[3], c[3], c[3]], layer(0.36, 2), { clip: 1, b: 1 }); return this;
    }
    ink() { // put it all down. From behind, near and far swap over and the face is out of sight
      const { S, g, P, T, L } = this; this.dark = new Uint8Array(S * S); const list = this.back ? [...this.groups].reverse() : this.groups; for (const q of list) for (const [fn, face] of q) if (!(this.back && face)) fn();
      const N = S * S, full = new Uint8Array(N), out = new Array(N).fill(null), rim = new Uint8Array(N); for (let i = 0; i < N; i++) if (P[i] || g[i]) full[i] = 1;
      for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i++) if (full[i] && (x === 0 || y === 0 || x === S - 1 || y === S - 1 || !full[i - 1] || !full[i + 1] || !full[i - S] || !full[i + S])) rim[i] = 1; // the outside edge
      const low = (57 + this.oy) * this.z, thrown = (i) => rim[i] && L[i] === 2 && !g[i];
      for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i++) { if (!full[i]) continue; if (g[i]) { out[i] = g[i]; continue; } const r = P[i]; if (L[i]) { out[i] = rim[i] ? (L[i] === 1 ? r.rim ||= mix(r[0], r[1], 0.45) : r[0]) : L[i] === 1 ? r[2] : r.seam ||= mix(r[0], r[1], 0.6); continue; }
        const k = Math.max(1, T[i] - this.dark[i]); out[i] = k < 3 && y < low && x < S - 1 && (thrown(i + 1) || y < S - 1 && thrown(i + S + 1)) ? r.bounce ||= mix(r[2], '#b8c8ff', 0.34) : r[k]; } // light thrown back off the ground and sky catches the dark side
      for (let i = 0; i < N; i++) g[i] = out[i];
      // then close any pinholes between the shapes: whatever is empty and cannot be reached from the edge of the page
      const st = new Int32Array(N); let n = 0; const go = (i) => { if (!full[i]) { full[i] = 2; st[n++] = i; } }; for (let i = 0; i < S; i++) { go(i); go(N - 1 - i); go(i * S); go(i * S + S - 1); } while (n) { const i = st[--n], x = i % S; if (x > 0) go(i - 1); if (x < S - 1) go(i + 1); if (i >= S) go(i - S); if (i < N - S) go(i + S); }
      for (let i = 0; i < N; i++) if (!full[i]) { const c = [i]; full[i] = 3; for (let q = 0; q < c.length; q++) for (const d of [1, -1, S, -S]) if (!full[c[q] + d]) { full[c[q] + d] = 3; c.push(c[q] + d); } if (c.length < 5) for (const k of c) g[k] = '#241828'; }
      return g;
    }
  }
  // crab arms: a hard segment between two joints, and a pincer with a hinged finger
  Ink.prototype.seg = function (r, a, b, ra, rb) { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), u = [dx / l, dy / l], v = [-u[1], u[0]], q = (c, k, w) => `${c[0] + u[0] * k + v[0] * w},${c[1] + u[1] * k + v[1] * w}`; return this.part(r, [q(a, -ra * 0.7, 0), q(a, 0, -ra), q(b, 0, -rb), q(b, rb * 0.7, 0), q(b, 0, rb), q(a, 0, ra)].join(' '), { auto: Math.max(1.5, ra * 0.7) }); };
  Ink.prototype.pincer = function (r, w, deg, k, m = 1, gape = 0) { this.move({ x: w[0], y: w[1], r: deg, k, fx: m }, () => { this.part(r, '-2,-24 -1,-24* -7,-16 -8,-9 -6,-3 -2,1 2,1 6,-3 8,-8 7,-12 0,-12*'.replace('-2,-24 ', ''), { auto: 4, hi: 1 }); this.part(r, `0,-11 7,-11 9,-15 ${5 + gape},${-21 + gape}* 3,-16`, { auto: 2 }); }); return this; };
  // a front leg, or with `hind` one bent back at the hock
  Ink.prototype.leg = function (r, x, y, w, o = {}) { const h = 61 - y, f = o.foot ?? w * 0.8; return this.part(r, o.hind ? `${x - w},${y} ${x + w},${y - 1} ${x + w * 1.5},${y + h * 0.4} ${x + w * 0.9},${y + h * 0.66} ${x + w * 1.1},61 ${x - w * 0.6 - f},61 ${x - w * 0.6 - f},${61 - 3} ${x},${y + h * 0.68} ${x - w * 1.1},${y + h * 0.42}` : `${x - w},${y} ${x + w},${y} ${x + w * 0.85},${y + h * 0.55} ${x + w * 0.95},61 ${x - w - f * 0.6},61 ${x - w - f * 0.5},${61 - 3} ${x - w * 0.85},${y + h * 0.6}`, { auto: o.auto ?? w * 0.8, open: o.open === 0 ? [] : [[x, y, w * 1.1]], hi: o.hi }); };
  Ink.prototype.hoof = function (x, w, c = '#383040') { return this.c([c, c, c, c, c, c], `${x - w * 2},57* ${x + w * 2},57* ${x + w * 2},63* ${x - w * 2},63*`, { b: 1 }); };
  // a bird's foot: shin and toes
  Ink.prototype.claw = function (x, y, c = '#e8a030', d = '#905018') { this.wire(d, `${x + 1},${y} ${x + 1},60`).line(c, `${x},${y} ${x},60`).line(c, `${x - 4},61 ${x + 1},61`).line(d, `${x - 2},60 ${x},58`); return this.line(d, `${x + 2},61 ${x + 4},61`); };
  // a wing in flight, fixed at the shoulder: u runs from 1 (up) through 0 (spread towards us) to -1 (down), k is its size. Five long feathers, the first the longest
  const WING = ['-6,3 -7,-13 0,-30 16,-47* 17,-36 25,-32 20,-23 27,-17 20,-10 23,-3 13,5', '-6,1 1,-10 18,-16 45,-14* 35,-7 38,-1 27,1 28,8 17,6 17,13 9,6', '-6,-2 -7,11 -2,25 9,40* 11,29 19,28 15,19 22,15 17,8 20,2 12,-4'].map((w) => w.split(' ').map((v) => [...v.replace('*', '').split(',').map(Number), v.endsWith('*') ? '*' : '']));
  Ink.prototype.wing = function (r, x, y, u, k = 1, o = {}) {
    const [A, M, B] = o.keys || WING, up = Math.max(0, u), dn = Math.max(0, -u), at = (i) => [0, 1].map((j) => (j ? y : x) + k * (M[i][j] + (A[i][j] - M[i][j]) * up + (B[i][j] - M[i][j]) * dn)), P = A.map((_, i) => at(i)), S2 = P.map((q, i) => q.map((v) => v.toFixed(2)).join(',') + A[i][2]), mid = (a, b, t) => `${P[a][0] + (P[b][0] - P[a][0]) * t},${P[a][1] + (P[b][1] - P[a][1]) * t}`;
    this.part(r, S2.join(' '), { s: [[2, [mid(1, 9, 0.75), mid(2, 7, 0.62), mid(3, 5, 0.6), S2[4], S2[5], S2[6], S2[7], S2[8], S2[9], S2[10]].join(' ')], [4, [mid(0, 10, 0.3), S2[1], mid(1, 2, 0.9), mid(2, 7, 0.22), mid(1, 9, 0.28)].join(' ')]], ...o });
    if (o.tips) this.c(o.tips, `${mid(2, 3, 0.45)} ${P[3].map((v, j) => v + (v - P[2][j]) * 0.3).join(',')}* ${P[5].map((v, j) => v + (v - P[0][j]) * 0.2).join(',')}* ${mid(4, 5, 0.2)}`, { b: 1 });
    const q = o.line || r[1]; return this.line(q, `${mid(0, 10, 0.5)} ${mid(1, 9, 0.62)} ${mid(4, 5, 0.3)}`).line(q, `${mid(0, 10, 0.62)} ${mid(6, 7, 0.35)}`);
  };
  Ink.prototype.side = function () { if (this.back) this.groups.unshift(this.groups.pop()); return this; }; // seen from behind there is a wing on this side too
  Ink.prototype.both = function (fn, at = 32) { fn(1); this.move({ fx: -1, at: [at, 0] }, () => fn(-1)); return this; };
  // shapes to draw with. tube: a limb, tail or neck through points with a half-width at each, ending in a point if the last has a *. oval, petal (leaf, feather, scale) and fur (a ragged hem between two points)
  const f1 = (v) => Math.round(v * 100) / 100, pt = (x, y, e = '') => f1(x) + ',' + f1(y) + e;
  G.curve = (q, str) => { const P = (G.curve[str] ??= str.split(' ').map((v) => v.split(':').map(Number))); if (q <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (q <= P[i][0]) { const t = (q - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t * t * (3 - 2 * t); } return P[P.length - 1][1]; };
  G.tube = (str) => { const Q = str.trim().split(/\s+/).map((t) => { const e = t.endsWith('*'); return [...(e ? t.slice(0, -1) : t).split(',').map(Number), e]; }), n = Q.length, A = [], B = []; Q.forEach(([x, y, w, e], i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l; if (i === 0) A.push(pt(x - ux * w * 0.75, y - uy * w * 0.75)); if (e) { A.push(pt(x, y, '*')); return; } A.push(pt(x + uy * w, y - ux * w)); B.unshift(pt(x - uy * w, y + ux * w)); if (i === n - 1) A.push(pt(x + ux * w * 0.9, y + uy * w * 0.9)); }); return A.concat(B).join(' '); };
  G.oval = (x, y, w, h = w, r = 0) => { const c = Math.cos(r * Math.PI / 180), d = Math.sin(r * Math.PI / 180); return [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = Math.cos(i * TAU / 8) * w, b = Math.sin(i * TAU / 8) * h; return pt(x + a * c - b * d, y + a * d + b * c); }).join(' '); };
  G.petal = (x, y, r, l, w, k = 0.45) => { const c = Math.cos(r * Math.PI / 180), d = Math.sin(r * Math.PI / 180), P = [[0, -w * 0.3], [l * k * 0.6, -w * 0.85], [l * (k + 0.2), -w * 0.9], [l, 0, '*'], [l * (k + 0.2), w * 0.9], [l * k * 0.6, w * 0.85], [0, w * 0.3]]; return P.map(([a, b, e = '']) => pt(x + a * c - b * d, y + a * d + b * c, e)).join(' '); };
  G.ear = (x, y, r, l, w) => { const c = Math.cos(r * Math.PI / 180), d = Math.sin(r * Math.PI / 180); return [[-3, -w], [l * 0.35, -w * 0.82], [l * 0.75, -w * 0.38], [l, 0, '*'], [l * 0.7, w * 0.5], [l * 0.3, w * 0.95], [-3, w]].map(([a, b, e = '']) => pt(x + a * c - b * d, y + a * d + b * c, e)).join(' '); }; // a pointed ear, widest at the root
  G.fur = (x0, y0, x1, y1, n, d) => { const o = [], dx = (x1 - x0) / n, dy = (y1 - y0) / n, l = Math.hypot(dx, dy); for (let i = 0; i < n; i++) o.push(pt(x0 + dx * i, y0 + dy * i), pt(x0 + dx * (i + 0.8) - dy / l * d, y0 + dy * (i + 0.8) + dx / l * d, '*')); o.push(pt(x1, y1)); return o.join(' '); };
  // a tube that ripples: every point swings about the first, the far end later and further. deg is how far, lag how late
  Ink.prototype.whip = function (str, deg = 10, lag = 0.09, n = 1) { const Q = str.trim().split(/\s+/).map((t) => { const e = t.endsWith('*'); return [...(e ? t.slice(0, -1) : t).split(',').map(Number), e ? '*' : '']; }); let a = 0, [x, y] = Q[0]; const out = [Q[0]]; for (let i = 1; i < Q.length; i++) { a += clamp(this.s(-lag * i, n), -1.5, 1.5) * deg / (Q.length - 1) * (0.6 + i * 0.4) * Math.PI / 180; const dx = Q[i][0] - Q[i - 1][0], dy = Q[i][1] - Q[i - 1][1], c = Math.cos(a), d = Math.sin(a); x += dx * c - dy * d; y += dx * d + dy * c; out.push([x, y, Q[i][2], Q[i][3]]); } this.tip = [x, y, a * 180 / Math.PI]; return G.tube(out.map(([a, b, w, e]) => `${f1(a)},${f1(b)},${w}${e}`).join(' ')); };
  Ink.prototype.nose = function (x, y, w = 5, c = '#2a1828', hi = '#8a7088') { const a = 'k'.repeat(w); return this.px(x, y, `.${a.slice(2)}./k${'w'.repeat(Math.max(1, w - 4))}${a.slice(w - 3 > 0 ? Math.max(2, w - 2) - 0 : 2).padEnd(w - 1 - Math.max(1, w - 4), 'k')}/${w > 3 ? '.' + a.slice(2) + '.' : '.k.'}`, { k: c, w: hi }); };
  Ink.prototype.blush = function (x, y, c = '#ff8a80') { return this.px(x, y, 'oo.o/.oo.', { o: c }); };
  Ink.prototype.grin = function (x, y, w, o = {}) { const k = o.c || '#3a2030'; if (this.open) return this.px(x, y, '.' + 'k'.repeat(w) + './k' + 'r'.repeat(w) + 'k/k' + (w > 3 ? 'r' + 't'.repeat(w - 2) + 'r' : 'r'.repeat(w)) + 'k/.' + 'k'.repeat(w) + '.', { k, r: '#a83048', t: '#f87888' }); return this.px(x, y, o.cat ? 'k..k..k/.kk.kk.' : o.flat ? '.' + 'k'.repeat(w) + 'k' : `k${'.'.repeat(w)}k/.${'k'.repeat(w)}.`, { k }); };
  // a paw or foot with its toes marked
  Ink.prototype.paw = function (r, x, y, w = 6, o = {}) { this.a(r, G.oval(x, y, w, o.h || w * 0.55), 0, 0, { open: o.up ? [[x + (o.dx || 1), y - w * 0.5, w * 0.62]] : [], ...o }); const k = o.toe || r[1]; return this.px(x - w * 0.62, y + 0.2, o.n === 2 ? 'k.k/k.k' : 'k..k/k..k', { k }, 1); };
  G.Ink = Ink; G.BEAST = {}; G.INKBIG = new Set();
  // grown creatures are drawn larger, on a larger page
  G.GROWN = {}; 'kilnarch 1.06|kilnossus 1.24|knellcrab 1.06|carillobster 1.22|ricklord 1.11|barnemoth 1.2|cairnox 1.18|kettledrone 1.14|guineafox 1.14|fungrove 1.2|scrivampire 1.16|candelabeetle 1.16|skarnram 1.18|halitor 1.16|glassowary 1.12|kelpaladin 1.18|brazern 1.14|octern 1.12|huskern 1.12|pagodern 1.16|skytern 1.1|lustern 1.16|nocturn 1.14|anchorite 1.12|gloamaw 1.06|anvilisk 1.06|canopaw 1.08|glacetus 1.04'.split('|').forEach((l) => { const [k, v] = l.split(' '); G.GROWN[k] = +v; if (v > 1.1) G.INKBIG.add(k); });
  G.inkSize = (sp) => (G.INKBIG.has(sp) ? 146 : 114);
  G.FLOATS = new Set('pennip sootmoth drumbee kettledrone quillbat scrivampire bulbeetle barnaclown skytern epistrel glacetus knellusa'.split(' '));
  G.inkCanvas = (p) => {
    const c = document.createElement('canvas'); c.width = c.height = p.S; const x = c.getContext('2d'), im = x.createImageData(p.S, p.S), o = im.data; p.g.forEach((v, i) => { if (!v) return; const n = parseInt(v.slice(1), 16); o[i * 4] = n >> 16; o[i * 4 + 1] = n >> 8 & 255; o[i * 4 + 2] = n & 255; o[i * 4 + 3] = 255; }); x.putImageData(im, 0, 0); return c;
  };
  // how each one stands about: its way of moving, and how many seconds one loop takes
  const GAIT = {}; 'spry 1.5 kilnub thatchet scuttlenut whirligust matchkin mittenkin skarnling jarling pennyfox cobblet mushamble blanktern milestoat|perch 2.2 puddlark ocarowl coffinch gullible brazern octern huskern lustern nocturn glassowary mirelune eiderdrake|heavy 3 kilnossus cairnox fungrove skarnram halitor pagodern gloamaw anvilisk canopaw barnemoth carillobster kelpaladin candelabeetle geodger|sway 2.4 rushlin saltamander knellusa dialtoise slagsnail parasable hourhare|calm 2.1 belbrine'.split('|').forEach((l) => { const [g, t, ...n] = l.split(' '); n.forEach((k) => (GAIT[k] = [g, +t])); });
  'pennip skytern epistrel 1.15|drumbee kettledrone bulbeetle 0.9|quillbat scrivampire sootmoth 1.3'.split('|').forEach((l) => { const n = l.split(' '), t = +n.pop(); n.forEach((k) => (GAIT[k] = ['calm', t])); });
  G.FURRY = new Set('kilnub kilnarch kilnossus thatchet ricklord barnemoth cobblet cairnox geodger milestoat heathhog scuttlenut pennyfox guineafox fungrove quillbat scrivampire barkhound mittenkin skarnling skarnram stalagmole whirligust jarling gloamaw canopaw matchkin hourhare parasable'.split(' ')); // whose shadows break up like fur
  G.gait = (sp) => GAIT[sp] || ['calm', 2.1];
  G.glimArt = (sp, f = 0, shut = false, open = false, behind = false, act = null) => { if (behind) shut = open = false; return G.inkCanvas(G.plotBeast(sp, { f, shut, open, back: behind, act })); };
  // an attack may throw a limb well outside the usual page, so those are drawn on a larger one
  G.plotBeast = (sp, o = {}) => { const S = Math.round((G.inkSize(sp) + (o.act && !o.act.idle ? 40 : 0)) * (o.z || 1) / 2) * 2, p = new Ink(S, { gait: G.gait(sp)[0], size: G.GROWN[sp], fuzz: G.FURRY.has(sp) ? 0.34 : 0, flies: G.FLOATS.has(sp), ...o }); G.BEAST[sp](p); p.ink(); return p; };
})(globalThis.GK = globalThis.GK || {});

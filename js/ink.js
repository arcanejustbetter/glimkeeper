// The drawing kit. Every creature is a handful of flat shapes with shade placed by hand, a coloured line on the lit side and black underneath.
// Shapes sit on joints, so each frame of an animation is drawn again from its pose; nothing is stretched or bent afterwards.
// Everyone is drawn facing left, standing on y = 61 with the middle at x = 32.
(function (G) {
  const K = '#101010', X = '#f8f8f8', TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  G.pal = (s) => { const c = s.split(' ').map((v) => '#' + v); return [K, c[0], c[1], c[2], c[3] || c[2], c[4] || c[3] || c[2]]; }; // line, shade, base, light
  G.far = (r) => { const v = [r[0], r[1], r[1], r[2], r[3], r[3]]; v.near = r; return v; }; // the same coat a step darker, for the limbs on the far side
  const EYES = {
    big: '.kkkk./kwwkkk/kwwkkk/kkkkkk/kkkiik/.kkkk.', bigf: '.kk./kwkk/kkkk/kkik/.kk.', mid: '.kkk./kwwkk/kwkkk/kkkik/.kkk.', midf: '.kk/kwk/kkk/.k.', dot: '.kk./kwkk/kkkk/.kk.', dotf: 'kk/wk/kk',
    mad: '......kk/..kkkkkk/kkkkwwwk/.kkiwwk./..kkkk..', madf: 'kk../kkkk/.kwk/..kk', cool: 'kkkkkk./.kwwkkk/.kwikk./..kkk..', coolf: 'kkk./kwkk/.kik/..k.', glow: '.....ii/..iiiii/iiiwwi./.iiii..', glowf: 'ii../iiii/.iwi/..i.',
  };
  class Ink {
    constructor(S, o = {}) { this.S = S; this.z = o.z || 1; this.f = o.f || 0; this.shut = o.shut; this.open = o.open; this.back = o.back; this.g = new Array(S * S).fill(null); this.ox = o.ox ?? (S / this.z - 64) / 2; this.oy = S / this.z - 62; this.M = [1, 0, 0, 1, 0, 0]; this.groups = []; this.breath = 1; this.act = o.act || null; this.gait = o.gait || 'calm'; }
    loop(ph = 0, n = 1) { return Math.sin((this.f / 8 * n + ph) * TAU); } // one idle loop is f from 0 to 8
    s(ph = 0, n = 1) { return this.act ? (this.act.sw || 0) + this.loop(ph, n) * 0.25 : this.loop(ph, n); } // what every joint swings on. In an attack the whole body swings together, thrown by the pose
    flap(n = 2) { return this.act ? clamp((this.act.sw || 0) * 0.7 + Math.cos(this.f / 8 * TAU * 2) * (this.act.beat ?? 0.35), -1.1, 1.1) : Math.cos(this.f / 8 * TAU * n); } // wings: 1 is right up, -1 is right down
    move(o, fn) { // everything drawn inside turns and shifts about a joint
      const old = this.M, a = (o.r || 0) * Math.PI / 180, k = o.k || 1, c = Math.cos(a) * k * (o.fx || 1), s = Math.sin(a) * k, c2 = Math.cos(a) * k, [px, py] = o.at || [0, 0], n = [c, s, -s, c2, px + (o.x || 0) - c * px + s * py, py + (o.y || 0) - s * px - c2 * py], m = old;
      this.M = [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]]; fn(); this.M = old;
    }
    at(x, y) { const m = this.M, X2 = m[0] * x + m[2] * y + m[4], Y = m[1] * x + m[3] * y + m[5], [a, b] = this.act ? this.bend(X2, Y) : this.breath ? this.rest(X2, Y) : [X2, Y]; return [(a + this.ox) * this.z, (b + this.oy) * this.z]; }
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
      if (a.rear) { const w = clamp((54 - X) / 28, 0, 1), t = a.rear * w * w * (3 - 2 * w) * Math.PI / 180, x = X - 46, y = Y - 58; X = 46 + x * Math.cos(t) - y * Math.sin(t); Y = 58 + x * Math.sin(t) + y * Math.cos(t); } // front end up, hind feet planted
      if (a.lean) { const h = clamp((60 - Y) / 46, 0, 1.5); X += a.lean * h ** 1.2; Y += Math.abs(a.lean) * 0.1 * h; }
      if (a.reach) { const f = clamp((38 - X) / 32, 0, 1.2) * clamp((60 - Y) / 20, 0, 1); X -= a.reach * f; Y += a.reach * (a.dip ?? 0.25) * f; } // head and shoulders thrown forward
      if (a.roll) { const t = -a.roll, x = X - 32, y = Y - 36; X = 32 + x * Math.cos(t) - y * Math.sin(t); Y = 36 + x * Math.sin(t) + y * Math.cos(t); }
      return [X, Y];
    }

    curve(str, shut = true) {
      const P = str.trim().split(/\s+/).map((t) => { const e = t.endsWith('*'), [x, y] = (e ? t.slice(0, -1) : t).split(',').map(Number); return [...this.at(x, y), e]; }), n = P.length, out = [], at = (i) => (shut ? P[(i + n) % n] : P[clamp(i, 0, n - 1)]);
      for (let i = 0; i < (shut ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), m1 = b[2] ? [(c[0] - b[0]) * 0.4, (c[1] - b[1]) * 0.4] : [(c[0] - a[0]) * 0.5, (c[1] - a[1]) * 0.5], m2 = c[2] ? [(c[0] - b[0]) * 0.4, (c[1] - b[1]) * 0.4] : [(d[0] - b[0]) * 0.5, (d[1] - b[1]) * 0.5]; for (let j = 0; j < 8; j++) { const t = j / 8, t2 = t * t, t3 = t2 * t; out.push([0, 1].map((k) => (2 * t3 - 3 * t2 + 1) * b[k] + (t3 - 2 * t2 + t) * m1[k] + (-2 * t3 + 3 * t2) * c[k] + (t3 - t2) * m2[k])); } }
      if (!shut) out.push(P[n - 1]); return out;
    }
    mask(P) {
      const S = this.S, m = new Uint8Array(S * S); let y0 = S, y1 = 0; for (const [, y] of P) { if (y < y0) y0 = y; if (y > y1) y1 = y; } y0 = clamp(Math.floor(y0), 0, S - 1); y1 = clamp(Math.ceil(y1), 0, S - 1); const c = new Float32Array(S);
      const rows = Array.from({ length: (y1 - y0 + 1) * 4 }, () => []); for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [ax, ay] = P[i], [bx, by] = P[j]; if (ay === by) continue; const lo = Math.min(ay, by), hi = Math.max(ay, by), e = by > ay ? 1 : -1; for (let q = Math.max(0, Math.ceil((lo - y0) * 4 - 0.5)); q < rows.length; q++) { const Y = y0 + (q + 0.5) / 4; if (Y >= hi) break; if (Y < lo) continue; rows[q].push([(bx - ax) * (Y - ay) / (by - ay) + ax, e]); } }
      for (let y = y0; y <= y1; y++) { c.fill(0); for (let k = 0; k < 4; k++) { const xs = rows[(y - y0) * 4 + k].sort((p, q) => p[0] - q[0]); let n = 0; for (let i = 0; i + 1 < xs.length; i++) { n += xs[i][1]; if (!n) continue; const L = xs[i][0], R = xs[i + 1][0]; for (let x = Math.max(0, Math.floor(L)); x <= Math.min(S - 1, Math.floor(R)); x++) c[x] += Math.max(0, Math.min(R, x + 1) - Math.max(L, x)) / 4; } } for (let x = 0; x < S; x++) if (c[x] >= 0.5) m[y * S + x] = 1; }
      return m;
    }
    add(fn, fresh, face) { if (fresh || !this.groups.length) this.groups.push([]); this.groups[this.groups.length - 1].push([fn, face]); return this; }
    // o.s: shade shapes [tone, points]; o.auto: width of a shadow along the lower right; o.hi: a highlight; o.open: joints with no line; o.clip: paint inside the last shape only; o.face: not seen from behind
    part(r, str, o = {}) {
      if (this.back && r.near) r = r.near; const PP = str.split('|').map((q) => this.curve(q)), sh = (o.s || []).map(([t, s, d]) => [t, this.curve(s), d]), J = (o.open || []).map(([x, y, q]) => [...this.at(x, y), q * this.z]), z = this.z;
      return this.add(() => {
        const S = this.S, g = this.g, m = this.mask(PP[0]), t = new Int8Array(S * S).fill(-1); for (const q of PP.slice(1)) { const e = this.mask(q); for (let i = 0; i < m.length; i++) if (e[i]) m[i] = 1; } if (o.clip) for (let i = 0; i < m.length; i++) if (!this.fill[i]) m[i] = 0;
        let x0 = S, x1 = 0, y0 = S, y1 = 0; for (let i = 0; i < m.length; i++) if (m[i]) { const x = i % S, y = i / S | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; t[i] = o.base ?? 3; } if (x1 < x0) return;
        const on = (x, y) => x >= 0 && y >= 0 && x < S && y < S && m[y * S + x];
        if (!o.clip) { this.fill = m.slice(); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (m[y * S + x] && !(on(x - 1, y) && on(x + 1, y) && on(x, y - 1) && on(x, y + 1))) this.fill[y * S + x] = 0; }
        if (o.auto) { const d = Math.round(o.auto * z), e = Math.round(o.auto * 0.7 * z); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (m[y * S + x] && !on(x + d, y + e)) t[y * S + x] = 2; }
        if (o.hi) { const w = x1 - x0, h = y1 - y0, cx = x0 + w * 0.34, cy = y0 + h * 0.3, a = Math.max(1.6, w * 0.17), b = Math.max(1.2, h * 0.13); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (m[y * S + x] && t[y * S + x] === 3 && ((x - cx + (y - cy) * 0.5) / a) ** 2 + ((y - cy) / b) ** 2 < 1) t[y * S + x] = 4; }
        for (const [tone, s, d] of sh) { const k = this.mask(s); for (let i = 0; i < k.length; i++) if (k[i] && m[i] && !(d && (i % S + (i / S | 0)) % 2)) t[i] = tone; }
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const i = y * S + x; if (!m[i]) continue; g[i] = r[t[i]]; if (o.clip || o.noline || on(x - 1, y) && on(x + 1, y) && on(x, y - 1) && on(x, y + 1)) continue; if (J.some(([a, b, q]) => Math.hypot(x - a, y - b) < q)) continue;
          let nx = 0, ny = 0; for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) if (!on(x + k, y + j)) { nx += k; ny += j; } g[i] = (-nx * 0.45 - ny * 0.9) / (Math.hypot(nx, ny) || 1) > (o.lit ?? 0.1) ? r[1] : r[0];
        }
      }, !o.clip, o.face ?? (o.clip && !o.b));
    }
    a(r, pts, auto, hi, o) { return this.part(r, pts, { auto, hi, ...o }); } // the short way to say it
    puff(r, l, auto, hi, o) { return this.a(r, l.split(' ').map((q) => { const [x, y, w, h = w] = q.split(',').map(Number); return [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `${x + Math.cos(i * TAU / 8) * w},${y + Math.sin(i * TAU / 8) * h}`).join(' '); }).join('|'), auto, hi, o); } // round lumps that run together: wool, foam, cloud
    c(r, pts, o) { return this.part(r, pts, { clip: 1, ...o }); }
    line(c, str, w = 1, o = {}) { const P = this.curve(str, false); return this.add(() => { const s = []; for (let i = 0; i + 1 < P.length; i++) { const [a, b] = P[i], [d, e] = P[i + 1], n = Math.max(Math.abs(d - a), Math.abs(e - b), 0.01) * 3; for (let j = 0; j < n; j++) { const X2 = Math.floor(a + (d - a) * j / n), Y = Math.floor(b + (e - b) * j / n), q = s[s.length - 1]; if (!q || q[0] !== X2 || q[1] !== Y) s.push([X2, Y]); } } for (let i = 1; i + 1 < s.length; i++) { const [a, b, c2] = [s[i - 1], s[i], s[i + 1]]; if ((a[0] === b[0] || a[1] === b[1]) && (c2[0] === b[0] || c2[1] === b[1]) && a[0] !== c2[0] && a[1] !== c2[1]) { s.splice(i, 1); i--; } } for (const [x, y] of s) for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) this.dot(x + k, y + j, c); }, o.fresh, o.face); }
    wire(c, str, w) { return this.line(c, str, w, { fresh: 1 }); }
    dot(x, y, c) { if (x >= 0 && y >= 0 && x < this.S && y < this.S) this.g[y * this.S + x] = c; }
    px(x, y, rows, pal, b) { const [X0, Y0] = this.at(x, y).map(Math.round), z = this.z; return this.add(() => rows.split('/').forEach((r, j) => [...r].forEach((q, i) => { if (pal[q]) for (let v = Math.round(j * z); v < Math.round((j + 1) * z); v++) for (let u = Math.round(i * z); u < Math.round((i + 1) * z); u++) this.dot(X0 + u, Y0 + v, pal[q]); })), false, !b); }
    eye(x, y, kind, i = K, w = X) { const r = EYES[kind].split('/'); if (this.shut) { const n = r[2].length, k = r.length - 2; return this.px(x, y + k, n > 4 ? 'k' + '.'.repeat(n - 2) + 'k/.' + 'k'.repeat(n - 2) + '.' : 'k'.repeat(n), { k: kind.startsWith('glow') ? i : K }); } return this.px(x, y, EYES[kind], { k: K, w, i }); }
    mouth(x, y, w, kind = 'smile', red = '#b83030') { if (this.open) return this.px(x, y, '.' + 'k'.repeat(w) + './k' + 'r'.repeat(w) + 'k/k' + 'r'.repeat(w) + 'k/.' + 'k'.repeat(w) + '.', { k: K, r: red }); const d = '.'.repeat(w), l = 'k'.repeat(w); return this.px(x, y, kind === 'smile' ? `k${d}k/.${l}.` : kind === 'frown' ? `.${l}./k${d}k` : `.${l}.`, { k: K }); }
    claws(x, y, n, gap = 2, c = X) { let r = ''; for (let i = 0; i < n; i++) r += 'w' + '.'.repeat(gap - 1); return this.px(x, y, r + '/' + r.replace(/\./g, 'k').replace(/k$/, ''), { w: c, k: K }); }
    // a flame with its foot at x,y: the tongues climb and fall out of step, and every frame is a new shape
    fire(x, y, w, h, o = {}) {
      const c = o.c || ['#c03020', '#f07020', '#f8b830', '#f8e8c0'], n = o.n || (w > 24 ? 5 : w > 9 ? 3 : 2), ph = o.ph || 0, lean = o.lean ?? 0;
      const layer = (k, j) => { const W = w * k, b = [`${x - W * 0.34},${y}`, `${x - W * 0.5},${y - h * k * 0.16}`]; for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0.5, u = this.loop(ph + i * 0.37 + j * 0.13, i % 2 ? 2 : 1), tall = (n > 1 ? 1 - Math.abs(t - 0.42) * (o.even ? 0.35 : 0.85) : 1) * (n > 3 && i % 2 ? 0.74 : 1) * (0.88 + 0.18 * u), sway = this.loop(ph + i * 0.21) * w * 0.05 + lean * tall * h, X2 = x - W * 0.4 + W * 0.8 * t + (t - 0.4) * W * 0.18, tip = y - h * k * tall, half = W / n * 0.42; b.push(`${X2 - half * 0.9 + sway * 0.3},${y - h * k * tall * 0.55}`, `${X2 + sway},${tip}*`, `${X2 + half * 0.8 + sway * 0.4},${y - h * k * tall * 0.62}`); if (i < n - 1) b.push(`${X2 + W * 0.4 / (n - 1) + sway * 0.2},${y - h * k * tall * (0.44 + 0.06 * this.loop(ph + i * 0.5, 2))}*`); } b.push(`${x + W * 0.5},${y - h * k * 0.18}`, `${x + W * 0.34},${y}`); return b.join(' '); };
      this.part([c[0], c[0], c[1], c[1], c[1], c[1]], layer(1, 0), { lit: -9, ...o }); this.part([c[2], c[2], c[2], c[2], c[2], c[2]], layer(0.68, 1), { clip: 1, b: 1 }); if (w > 6) this.part([c[3], c[3], c[3], c[3], c[3], c[3]], layer(0.36, 2), { clip: 1, b: 1 }); return this;
    }
    ink() { // put it all down. From behind, near and far swap over and the face is out of sight
      const list = this.back ? [...this.groups].reverse() : this.groups; for (const q of list) for (const [fn, face] of q) if (!(this.back && face)) fn(); const { S, g } = this, seen = new Uint8Array(S * S); // then close any pinholes between the shapes
      for (let i = 0; i < g.length; i++) { if (g[i] || seen[i]) continue; const q = [i], c = []; seen[i] = 1; let edge = false; while (q.length) { const k = q.pop(), x = k % S, y = k / S | 0; c.push(k); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = x + a, v = y + b; if (u < 0 || v < 0 || u >= S || v >= S) { edge = true; continue; } const n = v * S + u; if (!g[n] && !seen[n]) { seen[n] = 1; q.push(n); } } } if (!edge && c.length < 5) for (const k of c) g[k] = K; }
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
  G.Ink = Ink; G.BEAST = {}; G.INKBIG = new Set();
  G.inkSize = (sp) => (G.INKBIG.has(sp) ? 124 : 100);
  G.FLOATS = new Set('pennip sootmoth drumbee kettledrone quillbat scrivampire bulbeetle barnaclown skytern epistrel glacetus knellusa'.split(' '));
  G.inkCanvas = (p) => {
    const c = document.createElement('canvas'); c.width = c.height = p.S; const x = c.getContext('2d'), im = x.createImageData(p.S, p.S), o = im.data; p.g.forEach((v, i) => { if (!v) return; const n = parseInt(v.slice(1), 16); o[i * 4] = n >> 16; o[i * 4 + 1] = n >> 8 & 255; o[i * 4 + 2] = n & 255; o[i * 4 + 3] = 255; }); x.putImageData(im, 0, 0); return c;
  };
  // how each one stands about: its way of moving, and how many seconds one loop takes
  const GAIT = {}; 'spry 1.5 kilnub thatchet scuttlenut whirligust matchkin mittenkin skarnling jarling pennyfox cobblet mushamble blanktern milestoat|perch 2.2 puddlark ocarowl coffinch gullible brazern octern huskern lustern nocturn glassowary mirelune eiderdrake|heavy 3 kilnossus cairnox fungrove skarnram halitor pagodern gloamaw anvilisk canopaw barnemoth carillobster kelpaladin candelabeetle geodger|sway 2.4 rushlin saltamander knellusa dialtoise slagsnail parasable hourhare|calm 2.1 belbrine'.split('|').forEach((l) => { const [g, t, ...n] = l.split(' '); n.forEach((k) => (GAIT[k] = [g, +t])); });
  'pennip skytern epistrel 1.15|drumbee kettledrone bulbeetle 0.9|quillbat scrivampire sootmoth 1.3'.split('|').forEach((l) => { const n = l.split(' '), t = +n.pop(); n.forEach((k) => (GAIT[k] = ['calm', t])); });
  G.gait = (sp) => GAIT[sp] || ['calm', 2.1];
  G.glimArt = (sp, f = 0, shut = false, open = false, behind = false, act = null) => { if (behind) shut = open = false; return G.inkCanvas(G.plotBeast(sp, { f, shut, open, back: behind, act })); };
  // an attack may throw a limb well outside the usual page, so those are drawn on a larger one
  G.plotBeast = (sp, o = {}) => { const S = Math.round((G.inkSize(sp) + (o.act ? 40 : 0)) * (o.z || 1) / 2) * 2, p = new Ink(S, { gait: G.gait(sp)[0], ...o }); G.BEAST[sp](p); p.ink(); return p; };
})(globalThis.GK = globalThis.GK || {});

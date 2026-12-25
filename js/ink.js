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
  const coats = {}; G.coat = (c, o = {}) => { const key = c + (o.d || 1) + (o.sat || 1); if (coats[key]) return coats[key]; const done = (v) => { v.coat = 1; return (coats[key] = v); }; if (c[0] !== '#') c = '#' + c; const [h, q0, l] = hsl(c), q = Math.min(1, q0 * (o.sat || 1)), d = o.d || 1, pale = l > 0.82, S = pale ? clamp(q, 0.3, 0.5) : q, sh = pale ? 245 : 268; return done([hex(lean(h, sh, 18), Math.min(0.5, S * 0.6 + 0.08), Math.min(0.15, 0.06 + l * 0.14)), hex(lean(h, sh, 16), S * (pale ? 0.7 : 0.72), pale ? l * 0.7 : l * (1 - 0.42 * d)), hex(lean(h, sh, 8), S * (pale ? 0.75 : 0.84), pale ? l * 0.87 : l * (1 - 0.2 * d)), c, hex(lean(h, 52, 7), Math.min(1, q * 1.05), l + (1 - l) * 0.3), hex(lean(h, 54, 12), Math.min(1, q * 1.05), l + (1 - l) * 0.68)]); };
  G.far = (r) => { const v = [r[0], mix(r[0], r[1], 0.6), r[1], r[2], r[2], r[3]]; v.near = r; v.tex = r.tex; v.coat = r.coat; v.rag = r.rag; return v; };
  G.as = (r, tex) => { const v = r.slice(); v.tex = tex; return v; }; // the same coat with another surface: fur, plume, scale, hide, leaf, horn, gem, soft, none
  const tone = (r, k) => (r.ten ||= Array.from({ length: 11 }, (_, i) => (i < 2 ? r[1] : i % 2 ? mix(r[i >> 1], r[(i >> 1) + 1], 0.5) : r[i >> 1])))[k]; // the same coat a step darker, for the limbs on the far side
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
  Object.assign(EYES, {
    fury: '.....kk/..kkkkk/kkkiikw/kwppwww/.wwwww.', furyf: 'kk..../kkkk../wiikkk/wwppwk/.wwww.', furyz: '......./.....kk/..kkkk./kkk....', furyfz: '....../kk..../.kkk../...kkk',
    pup: '.kkkk./kwwkkk/kwwkkk/kkkkkk/kkkwkk/kkkkkk/.kkkk.', pupf: '.kkk./kwwkk/kwwkk/kkkkk/kkkwk/kkkkk/.kkk.', pupz: '....../....../....../k....k/kk..kk/.kkkk.', pupfz: '...../...../...../k...k/kk.kk/.kkk.',
    ring: '..kkkk../.kwwwwk./kwwwwwwk/kwwppwwk/kwwppwwk/kwwwwwwk/.kwwwwk./..kkkk..', ringf: '.kkkk./kwwwwk/kwwwwk/kwppwk/kwppwk/kwwwwk/.kkkk.', ringz: '......../......../......../k......k/kk....kk/.kkkkkk.', ringfz: '....../....../....../k....k/.kkkk.',
    doze: '.kkkkkk./kkkkkkkk/kwppiiwk/.kpiikk./..kkk...', dozef: '.kkkk./kkkkkk/kwppik/.kkkk.', dozez: '......../k......k/.kkkkkk.', dozefz: '....../k....k/.kkkk.',
    slit: '..kkkk./.kllkik/kwlkkik/kllkkik/kilkik./.kkkk..', slitf: '.kkkk/klkik/klkkk/klkik/.kkk.', slitz: '......./......./k.....k/.kkkkk.', slitfz: '...../...../k...k/.kkk.',
    goat: '..kkkk./.kllllk/klllllk/kppppik/kiiiik./.kkkk..', goatf: '.kkkk/klllk/kpppk/kiiik/.kkk.', goatz: '......./......./k.....k/.kkkkk.', goatfz: '...../...../k...k/.kkk.',
    joy: '..kkk../.kk.kk./kk...kk/k.....k', joyf: '.kkk./kk.kk/k...k', joyz: '..kkk../.kk.kk./kk...kk/k.....k', joyfz: '.kkk./kk.kk/k...k',
    lash: '......kk/.kkkkkk./kkwppikk/.kwpilk./..kkkk..', lashf: 'k...../.kkkk./kkwpik/.kilk./..kk..', lashz: '......../k.....kk/.kkkkk../..k.k...', lashfz: '....../k...k./.kkk..',
    seed: '.kk./kwkk/kkkk/.kk.', seedf: '.k./kwk/kkk/.k.', seedz: '..../..../k..k/.kk.', seedfz: '.../.../kkk',
  });
  Object.assign(EYES, { dot: EYES.bead, dotf: EYES.beadf, dotz: EYES.beadz, dotfz: EYES.beadfz, cool: EYES.sly, coolf: EYES.slyf, coolz: EYES.slyz, coolfz: EYES.slyfz });
  const TUFT = Array.from({ length: 64 }, (_, k) => { const w = Math.sin(k * 91.7 + 4.1) * 437.5; return w - Math.floor(w); }), dabs = [[1, 1], [1, 2], [0, 2]];
  const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
  const rolls = {}; let roll = 0, cross = new Float64Array(0), way, cnt, cover = new Float32Array(0), hbuf = new Float32Array(0), qbuf = hbuf;
  class Ink {
    constructor(S, o = {}) { this.S = S; this.em = o.em; this.z = o.z || 1; this.u = this.z / 2; this.tex = o.tex || 'soft'; this.seed = 0; this.f = o.f || 0; this.shut = o.shut; this.open = o.open; this.back = o.back; this.g = new Array(S * S).fill(null); this.P = new Array(S * S).fill(null); this.T = new Int8Array(S * S); this.L = new Uint8Array(S * S); this.ox = o.ox ?? (S / this.z - 64) / 2; this.oy = S / this.z - 62; { const k = this.size = o.size || 1; this.lg = this.em ? 8 : 11; this.M = [k, 0, 0, k, 32 - 32 * k, 61 - 61 * k]; } this.fuzz = o.fuzz || 0; this.flies = o.flies; this.hind = o.hind || 50; this.heavy = o.heavy; this.groups = []; this.breath = 1; this.act = o.act || null; this.gait = o.gait || 'calm'; }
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
    // standing still: feet stay put, the body rides up and down on its legs in one piece, and the swayers rock from the ankles
    rest(X, Y) {
      const q = this.f / 8 * TAU, leg = clamp((61 - Y) / this.lg, 0, 1), h = clamp((60 - Y) / 46, 0, 1.6), up = (1 - Math.cos(q)) / 2;
      switch (this.gait) {
        case 'spry': return [X, Y + leg * 2.4 * (1 - Math.abs(Math.sin(q)))]; // up on its toes, two bounces to the loop
        case 'sway': return [X + 2 * Math.sin(q) * h * h, Y + leg * up];
        case 'heavy': return [X, Y - leg * 1.4 * up]; // great slow breaths
        case 'perch': return [X - ((1 - Math.cos(q - 1)) / 2 > 0.75 ? leg : 0), Y + leg * 1.3 * up]; // birds: settle, then a quick look
        default: return [X, Y + leg * 1.4 * up];
      }
    }
    // mid-attack: the pose bends the skeleton and the drawing is made again around it. Facing left, so forward is -x.
    // A body is solid: it tips, sinks and rises in one piece, and only the legs (the bottom eleven units) shorten, stretch or shear to follow
    bend(X, Y) {
      const a = this.act, leg = clamp((61 - Y) / this.lg, 0, 1), big = this.heavy ? 0.6 : 1;
      if (a.rear > 0) { const px = this.hind, front = clamp((px - 5 - X) / 14, 0, 1), w = Math.max(leg, front * front * (3 - 2 * front)), t = a.rear * big * w * Math.PI / 180, x = X - px, y = Y - 58, was = Y; X = px + x * Math.cos(t) - y * Math.sin(t); Y = 58 + x * Math.sin(t) + y * Math.cos(t); if (was <= 61 && Y > 61) Y = 61; } // front end up, hind feet planted
      else if (a.rear < 0) { const t = a.rear * 0.5 * big * leg * Math.PI / 180, x = X - 38, y = Y - 54; X = 38 + x * Math.cos(t) - y * Math.sin(t); Y = Math.min(Math.max(Y, 60), 54 + x * Math.sin(t) + y * Math.cos(t)); } // head down, all four feet planted
      if (a.k) Y += clamp((1 - a.k) * 26, -4, 5) * big * (this.em ? 0.65 : 1) * (this.flies ? 1 : leg);
      if (a.lean) { const t = a.lean / 50 * (this.heavy ? 0.6 : 1) * (this.flies ? 1 : leg), px = this.flies ? 32 : a.lean < 0 ? 24 : this.hind, py = this.flies ? 40 : 61, x = X - px, y = Y - py, was = Y; X = px + x * Math.cos(t) - y * Math.sin(t); Y = py + x * Math.sin(t) + y * Math.cos(t); if (!this.flies && Y > 61) Y = Math.max(61, was); } // tips over its feet, whole
if (a.reach) { X -= a.reach * leg * 0.9; Y += a.reach * (a.dip ?? 0.25) * leg; } // thrown forward over its own feet
      if (a.roll) { const c = this.flies ? 20 : 36, t = -a.roll, x = X - 32, y = Y - c; X = 32 + x * Math.cos(t) - y * Math.sin(t); Y = c + x * Math.sin(t) + y * Math.cos(t); }
      return [X + (a.dx || 0), Y + (a.dy || 0)];
    }

    curve(str, shut = true) {
      const P = str.replace(/@\S*/g, '').trim().split(/\s+/).map((t) => { const e = t.endsWith('*'), [x, y] = (e ? t.slice(0, -1) : t).split(',').map(Number); return [...this.at(x, y), e]; }), n = P.length, out = [], at = (i) => (shut ? P[(i + n) % n] : P[clamp(i, 0, n - 1)]);
      for (let i = 0; i < (shut ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), m1 = b[2] ? [(c[0] - b[0]) * 0.4, (c[1] - b[1]) * 0.4] : [(c[0] - a[0]) * 0.5, (c[1] - a[1]) * 0.5], m2 = c[2] ? [(c[0] - b[0]) * 0.4, (c[1] - b[1]) * 0.4] : [(d[0] - b[0]) * 0.5, (d[1] - b[1]) * 0.5]; for (let j = 0; j < 8; j++) { const t = j / 8, t2 = t * t, t3 = t2 * t; out.push([0, 1].map((k) => (2 * t3 - 3 * t2 + 1) * b[k] + (t3 - 2 * t2 + t) * m1[k] + (-2 * t3 + 3 * t2) * c[k] + (t3 - t2) * m2[k])); } }
      if (!shut) out.push(P[n - 1]); return out;
    }
    mask(P, hold) { // which pixels a shape covers. The working arrays are kept and reused, since a creature is fifty shapes and a fight is hundreds of drawings
      const S = this.S, R = (rolls[S] ??= Array.from({ length: 4 }, () => { const m = new Uint8Array(S * S); m.box = [0, -1, 0, -1]; return m; })); let m; do m = R[roll = (roll + 1) & 3]; while (m === this.fill || m === hold); { const [a, b, c, d] = m.box; for (let y = c; y <= d; y++) m.fill(0, y * S + a, y * S + b + 1); }
      let y0 = S, y1 = 0, xa = S, xb = 0; for (const [x, y] of P) { if (y < y0) y0 = y; if (y > y1) y1 = y; if (x < xa) xa = x; if (x > xb) xb = x; } xa = clamp(Math.floor(xa), 0, S - 1); xb = clamp(Math.ceil(xb), 0, S - 1); y0 = clamp(Math.floor(y0), 0, S - 1); y1 = clamp(Math.ceil(y1), 0, S - 1);
      const n4 = (y1 - y0 + 1) * 4, F = 48; if (cross.length < n4 * F) { cross = new Float64Array(n4 * F); way = new Int8Array(n4 * F); cnt = new Uint8Array(n4); } cnt.fill(0, 0, n4); if (cover.length < S) cover = new Float32Array(S);
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const ax = P[i][0], ay = P[i][1], bx = P[j][0], by = P[j][1]; if (ay === by) continue; const lo = Math.min(ay, by), hi = Math.max(ay, by), e = by > ay ? 1 : -1; for (let q = Math.max(0, Math.ceil((lo - y0) * 4 - 0.5)); q < n4; q++) { const Y = y0 + (q + 0.5) / 4; if (Y >= hi) break; if (Y < lo || cnt[q] >= F) continue; const v = (bx - ax) * (Y - ay) / (by - ay) + ax; let k = q * F + cnt[q]++; const k0 = q * F; while (k > k0 && cross[k - 1] > v) { cross[k] = cross[k - 1]; way[k] = way[k - 1]; k--; } cross[k] = v; way[k] = e; } }
      for (let y = y0; y <= y1; y++) { cover.fill(0, xa, xb + 1); for (let k = 0; k < 4; k++) { const q = (y - y0) * 4 + k, a = q * F, z = a + cnt[q]; let n = 0; for (let i = a; i + 1 < z; i++) { n += way[i]; if (!n) continue; const L = cross[i], R = cross[i + 1]; for (let x = Math.max(0, Math.floor(L)); x <= Math.min(S - 1, Math.floor(R)); x++) cover[x] += Math.max(0, Math.min(R, x + 1) - Math.max(L, x)) / 4; } } for (let x = xa; x <= xb; x++) if (cover[x] >= 0.5) m[y * S + x] = 1; }
      m.box = [xa, xb, y0, y1]; return m;
    }
    add(fn, fresh, face) { if (fresh || !this.groups.length) this.groups.push([]); this.groups[this.groups.length - 1].push([fn, face]); return this; }
    // o.t moves the whole part lighter or darker; o.round how far the edge turns away; o.open: joints that melt into what is behind; o.cast 0 for no shadow; o.clip: a marking, painted on the last shape and lit with it; o.face: not seen from behind
    part(r, str, o = {}) {
      const spine = [], tex = o.tex || r.tex || (r.coat ? this.tex : 'none'), PP = str.split('|').map((q) => { const k = q.indexOf('@'); if (k >= 0) { spine.push(q.slice(k + 1)); q = q.slice(0, k); } const c = this.curve(q); return (tex === 'fur' || tex === 'wool') && (o.rag ?? r.rag) !== 0 ? this.shag(c, q, o.rag || r.rag || 1) : c; }), seeds = this.sow(tex, str, spine, o), J = (o.open || []).map(([x, y, q]) => [...this.at(x, y), q * this.z]);
      return this.add(() => {
        const S = this.S, { P, T, L, g } = this, m = this.mask(PP[0]), B = m.box; for (const q of PP.slice(1)) { const e = this.mask(q, m), [a, b, c, d] = e.box; for (let y = c; y <= d; y++) for (let i = y * S + a; i <= y * S + b; i++) if (e[i]) m[i] = 1; B[0] = Math.min(B[0], a); B[1] = Math.max(B[1], b); B[2] = Math.min(B[2], c); B[3] = Math.max(B[3], d); }
        if (o.clip) { for (let y = B[2]; y <= B[3]; y++) for (let i = y * S + B[0]; i <= y * S + B[1]; i++) if (m[i] && this.fill[i] && !L[i]) { P[i] = r; g[i] = null; if (o.t) T[i] = clamp(T[i] + o.t * 2, 2, 10); } this.grain(r, seeds, m, 1); return; }
        let x0 = S, x1 = 0, y0 = S, y1 = 0; for (let y = B[2]; y <= B[3]; y++) for (let x = B[0]; x <= B[1]; x++) if (m[y * S + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (x1 < x0) return;
        this.fill = m; const on = (x, y) => x >= 0 && y >= 0 && x < S && y < S && m[y * S + x];
        // which way each point faces: the shape blurred, and its slope read off, plus the shape as one rounded whole
        const z = this.z, pad = Math.ceil(6 * z), X = Math.max(0, x0 - pad), Y = Math.max(0, y0 - pad), W = Math.min(S - 1, x1 + pad) - X + 1, H = Math.min(S - 1, y1 + pad) - Y + 1, h = (hbuf.length < W * H ? (qbuf = new Float32Array(W * H), hbuf = new Float32Array(W * H)) : hbuf.fill(0, 0, W * H)), q = qbuf, thick = Math.min(x1 - x0, y1 - y0), R = clamp(Math.round(o.round ? o.round * z : thick * 0.16), 1, Math.round(5 * z));
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m[(y + Y) * S + x + X]) h[y * W + x] = 1; for (const [a, b, c] of J) for (let y = Math.max(0, Math.floor(b - c - 2 - Y)); y < Math.min(H, b + c + 3 - Y); y++) for (let x = Math.max(0, Math.floor(a - c - 2 - X)); x < Math.min(W, a + c + 3 - X); x++) if (Math.hypot(x + X - a, y + Y - b) < c + 2) h[y * W + x] = 1;
        for (let k = 0; k < 2; k++) { for (let y = 0; y < H; y++) { let a = 0; for (let x = -R; x < W; x++) { a += x + R < W ? h[y * W + x + R] : 0; a -= x - R - 1 >= 0 ? h[y * W + x - R - 1] : 0; if (x >= 0) q[y * W + x] = a; } } for (let x = 0; x < W; x++) { let a = 0; for (let y = -R; y < H; y++) { a += y + R < H ? q[(y + R) * W + x] : 0; a -= y - R - 1 >= 0 ? q[(y - R - 1) * W + x] : 0; if (y >= 0) h[y * W + x] = a / (2 * R + 1) ** 2; } } }
        const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2 + 1, ry = (y1 - y0) / 2 + 1, whole = o.whole ?? 0.5, t = o.t || 0, fz = o.fuzz ?? this.fuzz, tuft = (x, y) => { const f = TUFT[Math.floor((x * 0.8 + y * 0.45) / 3.2 / z) & 63], v = ((y / z - x / z * 0.35 + f * 7) / 7) % 1; return (v < 0 ? v + 1 : v) - 0.5; };
        if (o.cast !== 0) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (m[y * S + x]) if (!m[(y + 2) * S + x] || !m[(y + 1) * S + x + 1]) for (const [a, b] of dabs) { const u = x + a, v = y + b; if (u >= S || v >= S) continue; const i = v * S + u; if (!m[i] && P[i] && !L[i] && !g[i] && this.under !== P[i]) this.dark[i] = 1; }
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const i = y * S + x; if (!m[i]) continue; P[i] = r; g[i] = null; L[i] = 0; this.dark[i] = 0;
          const a = x - X, b = y - Y, gx = h[b * W + Math.min(W - 1, a + 1)] - h[b * W + Math.max(0, a - 1)], gy = h[Math.min(H - 1, b + 1) * W + a] - h[Math.max(0, b - 1) * W + a], v = (gx * 0.5 + gy * 0.86) * (R + 0.6) * 1.05 - (((x - cx) / rx) * 0.42 + ((y - cy) / ry) * 0.8) * whole + (fz && z < 2 ? tuft(x - x0, y - y0) * fz : 0);
          T[i] = clamp((this.em ? (v > 0.62 ? 8 : v > -0.42 ? 6 : v > -1.5 ? 4 : 2) : v > 0.5 ? 8 : v > -0.34 ? 6 : v > -1.3 ? 4 : 2) + t * 2, 2, 10); if (o.shine && v > 1.12) T[i] = 10;
          if (o.noline || on(x - 1, y) && on(x + 1, y) && on(x, y - 1) && on(x, y + 1) || J.some(([c, d, e]) => Math.hypot(x - c, y - d) < e)) continue;
          let nx = 0, ny = 0; for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) if (!on(x + k, y + j)) { nx += k; ny += j; } L[i] = (-nx * 0.45 - ny * 0.9) / (Math.hypot(nx, ny) || 1) > 0.25 ? 1 : 2;
        }
        this.grain(r, seeds, m);
      }, !o.clip, o.face ?? (o.clip && !o.b));
    }
    a(r, pts, auto, hi, o) { return this.part(r, pts, { shine: hi, ...o }); }
    puff(r, l, auto, hi, o) { return this.a(r, l.split(' ').map((q) => { const [x, y, w, h = w] = q.split(',').map(Number); return [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `${x + Math.cos(i * TAU / 8) * w},${y + Math.sin(i * TAU / 8) * h}`).join(' '); }).join('|'), auto, hi, o); } // round lumps that run together: wool, foam, cloud
    c(r, pts, o) { return this.part(r, pts, { clip: 1, ...o }); }
    line(c, str, w = 1, o = {}) { const P = this.curve(str, false); return this.add(() => { const s = [], soft = Array.isArray(c); for (let i = 0; i + 1 < P.length; i++) { const [a, b] = P[i], [d, e] = P[i + 1], n = Math.max(Math.abs(d - a), Math.abs(e - b), 0.01) * 3; for (let j = 0; j < n; j++) { const X2 = Math.floor(a + (d - a) * j / n), Y = Math.floor(b + (e - b) * j / n), q = s[s.length - 1]; if (!q || q[0] !== X2 || q[1] !== Y) s.push([X2, Y]); } } for (let i = 1; i + 1 < s.length; i++) { const [a, b, c2] = [s[i - 1], s[i], s[i + 1]]; if ((a[0] === b[0] || a[1] === b[1]) && (c2[0] === b[0] || c2[1] === b[1]) && a[0] !== c2[0] && a[1] !== c2[1]) { s.splice(i, 1); i--; } } for (const [x, y] of s) for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) if (soft) { const i = (y + j) * this.S + x + k; if (x + k >= 0 && x + k < this.S && this.P[i] && !this.L[i]) { this.P[i] = c; this.T[i] = Math.max(2, this.T[i] - (o.d ?? 1) * 2); this.g[i] = null; } } else this.dot(x + k, y + j, c); }, o.fresh, o.face); }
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
      for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i++) { if (!full[i]) continue; if (g[i]) { out[i] = g[i]; continue; } const r = P[i]; if (L[i] && this.em) { out[i] = rim[i] ? (L[i] === 1 ? r.lit ||= mix(r[0], r[1], 0.35) : K) : L[i] === 1 ? r[2] : r[0]; continue; } if (L[i]) { out[i] = rim[i] ? (L[i] === 1 ? r.rim ||= mix(r[0], r[1], 0.45) : r[0]) : L[i] === 1 ? r[2] : r.seam ||= mix(r[0], r[1], 0.6); continue; }
        const k = Math.max(2, T[i] - this.dark[i] * 2); if (this.em) { out[i] = r[Math.min(5, k >> 1)]; continue; } out[i] = k < 5 && y < low && x < S - 1 && (thrown(i + 1) || y < S - 1 && thrown(i + S + 1)) ? r.bounce ||= mix(r[2], '#b8c8ff', 0.34) : tone(r, k); } // light thrown back off the ground and sky catches the dark side
      for (let i = 0; i < N; i++) g[i] = out[i];
      // then close any pinholes between the shapes: whatever is empty and cannot be reached from the edge of the page
      const st = new Int32Array(N); let n = 0; const go = (i) => { if (!full[i]) { full[i] = 2; st[n++] = i; } }; for (let i = 0; i < S; i++) { go(i); go(N - 1 - i); go(i * S); go(i * S + S - 1); } while (n) { const i = st[--n], x = i % S; if (x > 0) go(i - 1); if (x < S - 1) go(i + 1); if (i >= S) go(i - S); if (i < N - S) go(i + S); }
      for (let i = 0; i < N; i++) if (!full[i]) { const c = [i]; full[i] = 3; for (let q = 0; q < c.length; q++) for (const d of [1, -1, S, -S]) if (!full[c[q] + d]) { full[c[q] + d] = 3; c.push(c[q] + d); } if (c.length < 5 * this.z * this.z) for (const k of c) g[k] = '#241828'; }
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
    const [A, M, B] = o.keys || WING, up = Math.max(0, u), dn = Math.max(0, -u), at = (i) => [0, 1].map((j) => (j ? y : x) + k * (M[i][j] + (A[i][j] - M[i][j]) * up + (B[i][j] - M[i][j]) * dn)), P = A.map((_, i) => at(i)); if (o.film !== 1) return this.wing2(r, P, k, o); const S2 = P.map((q, i) => q.map((v) => v.toFixed(2)).join(',') + A[i][2]), mid = (a, b, t) => `${P[a][0] + (P[b][0] - P[a][0]) * t},${P[a][1] + (P[b][1] - P[a][1]) * t}`;
    this.part(r, S2.join(' '), { s: [[2, [mid(1, 9, 0.75), mid(2, 7, 0.62), mid(3, 5, 0.6), S2[4], S2[5], S2[6], S2[7], S2[8], S2[9], S2[10]].join(' ')], [4, [mid(0, 10, 0.3), S2[1], mid(1, 2, 0.9), mid(2, 7, 0.22), mid(1, 9, 0.28)].join(' ')]], ...o });
    if (o.tips) this.c(o.tips, `${mid(2, 3, 0.45)} ${P[3].map((v, j) => v + (v - P[2][j]) * 0.3).join(',')}* ${P[5].map((v, j) => v + (v - P[0][j]) * 0.2).join(',')}* ${mid(4, 5, 0.2)}`, { b: 1 });
    const q = o.line || r[1]; return this.line(q, `${mid(0, 10, 0.5)} ${mid(1, 9, 0.62)} ${mid(4, 5, 0.3)}`).line(q, `${mid(0, 10, 0.62)} ${mid(6, 7, 0.35)}`);
  };
  Ink.prototype.wing2 = function (r, P, k, o) { // built the way a wing is: long flight feathers, a row of coverts over their roots, small ones over the arm
    const mix2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], along = (L, t) => { const q = Math.min(0.9999, Math.max(0, t)) * (L.length - 1), i = Math.floor(q); return mix2(L[i], L[i + 1], q - i); }, lead = [P[0], P[1], P[2], mix2(P[2], P[3], 0.45)], trail = [P[10], mix2(P[9], P[8], 0.6), P[8], P[6], mix2(P[5], P[4], 0.4), P[3]];
    const plume = (c, a, b, w) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); this.a(c, G.petal(a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, l, w, 0.6), 0, 0, { cast: 0.5, tex: 'plume', whole: 0.35 }); }, dark = G.far(r), n = 9;
    this.a(dark, [P[0], P[1], P[2], mix2(P[2], P[3], 0.6), mix2(P[2], P[4], 0.6), mix2(P[1], P[7], 0.7), mix2(P[0], P[9], 0.8), P[10]].map((q) => q.map(f1).join(',')).join(' '), 0, 0, { tex: 'none' });
    for (let i = n - 1; i >= 0; i--) { const t = i / (n - 1), a = along(lead, 0.12 + t * 0.86), b = along(trail, t), e = [a[0] + (b[0] - a[0]) * 1.06, a[1] + (b[1] - a[1]) * 1.06]; plume(o.tips && t > 0.42 ? o.tips : i % 2 ? r : dark, a, e, k * 3.5); }
    for (let i = 6; i >= 0; i--) { const t = i / 6, a = along(lead, 0.04 + t * 0.72), b = along(trail, t * 0.86), e = mix2(a, b, 0.56); plume(r, a, e, k * 3.8); }
    const q = (t, u) => mix2(along(lead, t), along(trail, t * 0.84), u).map(f1).join(','); return this.a(r, [q(0, 0), q(0.3, -0.02), q(0.6, -0.03), q(0.86, 0), q(0.8, 0.13), q(0.55, 0.29), q(0.3, 0.33), q(0.05, 0.42)].join(' '), 0, 1, { tex: 'plume', cast: 1, fine: 0.8 });
  };
  // a folded wing: flight feathers at the back, two rows of coverts, and the shoulder over them. a is the way it lies, l its length, w its depth
  Ink.prototype.folded = function (r, d, x, y, a, l, w, o = {}) {
    const q = a * Math.PI / 180, c = Math.cos(q), s = Math.sin(q), at = (u, v) => [x + u * c - v * s, y + u * s + v * c], f = (k, u, v, b, L, W, cast) => { const [X2, Y] = at(u, v); this.a(k, G.petal(X2, Y, a + b, L, W, 0.6), 0, 0, { cast: cast ?? 0.6, whole: 0.4 }); };
    for (const [u, v, b, L] of [[0.3, 0.05, -3, 0.98], [0.26, 0.28, 2, 0.88], [0.2, 0.48, 7, 0.78], [0.12, 0.62, 13, 0.68]]) f(o.tip || d, l * u, w * v, b, l * L, w * 0.34);
    for (const [u, v, b, L] of [[0.3, -0.1, 0, 0.62], [0.24, 0.16, 6, 0.6], [0.14, 0.4, 13, 0.56], [0.02, 0.56, 22, 0.5]]) f(o.mid || r, l * u, w * v, b, l * L, w * 0.36);
    return this.a(r, [[-0.12, -0.05], [0.02, -0.5], [0.24, -0.58], [0.46, -0.36], [0.58, 0.02], [0.44, 0.3], [0.2, 0.62], [0, 0.56]].map(([u, v]) => at(l * u, w * v).map(f1).join(',')).join(' '), 0, 1, { cast: 0.6, tex: o.tex || 'plume', fine: 0.85 });
  };
  // several shapes that make one thing, such as a wing of feathers: seen from behind they keep their own order
  Ink.prototype.pack = function (fn) { const n = this.groups.length; fn(); const own = this.groups.splice(n); if (own.length) this.groups.push(own.flat()); return this; };
  for (const k of ['wing2', 'folded']) { const f = Ink.prototype[k]; Ink.prototype[k] = function (...a) { return this.pack(() => f.apply(this, a)); }; }
  Ink.prototype.side = function () { if (this.back) this.groups.unshift(this.groups.pop()); return this; }; // seen from behind there is a wing on this side too
  Ink.prototype.both = function (fn, at = 32) { fn(1); this.move({ fx: -1, at: [at, 0] }, () => fn(-1)); return this; };
  // shapes to draw with. tube: a limb, tail or neck through points with a half-width at each, ending in a point if the last has a *. oval, petal (leaf, feather, scale) and fur (a ragged hem between two points)
  const f1 = (v) => Math.round(v * 100) / 100, pt = (x, y, e = '') => f1(x) + ',' + f1(y) + e;
  G.curve = (q, str) => { const P = (G.curve[str] ??= str.split(' ').map((v) => v.split(':').map(Number))); if (q <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (q <= P[i][0]) { const t = (q - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t * t * (3 - 2 * t); } return P[P.length - 1][1]; };
  G.tube = (str) => { const Q = str.trim().split(/\s+/).map((t) => { const e = t.endsWith('*'); return [...(e ? t.slice(0, -1) : t).split(',').map(Number), e]; }), n = Q.length, A = [], B = []; Q.forEach(([x, y, w, e], i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l; if (i === 0) A.push(pt(x - ux * w * 0.75, y - uy * w * 0.75)); if (e) { A.push(pt(x, y, '*')); return; } A.push(pt(x + uy * w, y - ux * w)); B.unshift(pt(x - uy * w, y + ux * w)); if (i === n - 1) A.push(pt(x + ux * w * 0.9, y + uy * w * 0.9)); }); return A.concat(B).join(' ') + '@t' + Q.map((q) => q.slice(0, 3).map(f1).join(',')).join(';'); };
  G.oval = (x, y, w, h = w, r = 0) => { const c = Math.cos(r * Math.PI / 180), d = Math.sin(r * Math.PI / 180); return [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = Math.cos(i * TAU / 8) * w, b = Math.sin(i * TAU / 8) * h; return pt(x + a * c - b * d, y + a * d + b * c); }).join(' '); };
  G.petal = (x, y, r, l, w, k = 0.45) => { const c = Math.cos(r * Math.PI / 180), d = Math.sin(r * Math.PI / 180), P = [[0, -w * 0.3], [l * k * 0.6, -w * 0.85], [l * (k + 0.2), -w * 0.9], [l, 0, '*'], [l * (k + 0.2), w * 0.9], [l * k * 0.6, w * 0.85], [0, w * 0.3]]; return P.map(([a, b, e = '']) => pt(x + a * c - b * d, y + a * d + b * c, e)).join(' ') + (l > 6 ? `@${f1(x)},${f1(y)},${f1(r)},${f1(l)},${f1(w)}` : ''); };
  G.ear = (x, y, r, l, w) => { const c = Math.cos(r * Math.PI / 180), d = Math.sin(r * Math.PI / 180); return [[-3, -w], [l * 0.35, -w * 0.82], [l * 0.75, -w * 0.38], [l, 0, '*'], [l * 0.7, w * 0.5], [l * 0.3, w * 0.95], [-3, w]].map(([a, b, e = '']) => pt(x + a * c - b * d, y + a * d + b * c, e)).join(' '); }; // a pointed ear, widest at the root
  G.fur = (x0, y0, x1, y1, n, d) => { const o = [], dx = (x1 - x0) / n, dy = (y1 - y0) / n, l = Math.hypot(dx, dy); for (let i = 0; i < n; i++) o.push(pt(x0 + dx * i, y0 + dy * i), pt(x0 + dx * (i + 0.8) - dy / l * d, y0 + dy * (i + 0.8) + dx / l * d, '*')); o.push(pt(x1, y1)); return o.join(' '); };
  // a tube that ripples: every point swings about the first, the far end later and further. deg is how far, lag how late
  Ink.prototype.whip = function (str, deg = 10, lag = 0.09, n = 1) { const Q = str.trim().split(/\s+/).map((t) => { const e = t.endsWith('*'); return [...(e ? t.slice(0, -1) : t).split(',').map(Number), e ? '*' : '']; }); let a = 0, [x, y] = Q[0]; const out = [Q[0]]; for (let i = 1; i < Q.length; i++) { a += clamp(this.s(-lag * i, n), -1.5, 1.5) * deg / (Q.length - 1) * (0.6 + i * 0.4) * Math.PI / 180; const dx = Q[i][0] - Q[i - 1][0], dy = Q[i][1] - Q[i - 1][1], c = Math.cos(a), d = Math.sin(a); x += dx * c - dy * d; y += dx * d + dy * c; out.push([x, y, Q[i][2], Q[i][3]]); } this.tip = [x, y, a * 180 / Math.PI]; return G.tube(out.map(([a, b, w, e]) => `${f1(a)},${f1(b)},${w}${e}`).join(' ')); };
  Ink.prototype.nose = function (x, y, w = 5, c = '#2a1828', hi = '#8a7088') { const a = 'k'.repeat(w); return this.px(x, y, `.${a.slice(2)}./k${'w'.repeat(Math.max(1, w - 4))}${a.slice(w - 3 > 0 ? Math.max(2, w - 2) - 0 : 2).padEnd(w - 1 - Math.max(1, w - 4), 'k')}/${w > 3 ? '.' + a.slice(2) + '.' : '.k.'}`, { k: c, w: hi }); };
  Ink.prototype.blush = function (x, y, c = '#ff8a80') { return this.px(x, y, 'oo.o/.oo.', { o: c }); };
  Ink.prototype.grin = function (x, y, w, o = {}) { const k = o.c || '#3a2030'; if (this.open) return this.px(x, y, '.' + 'k'.repeat(w) + './k' + 'r'.repeat(w) + 'k/k' + (w > 3 ? 'r' + 't'.repeat(w - 2) + 'r' : 'r'.repeat(w)) + 'k/.' + 'k'.repeat(w) + '.', { k, r: '#a83048', t: '#f87888' }); return this.px(x, y, o.cat ? 'k..k..k/.kk.kk.' : o.flat ? '.' + 'k'.repeat(w) + 'k' : `k${'.'.repeat(w)}k/.${'k'.repeat(w)}.`, { k }); };
  const DARK = ['#240a10', '#4e1418', '#6a2018', '#6a2018', '#6a2018', '#6a2018'], TONGUE = ['#8a2430', '#b83440', '#e04850', '#e04850', '#f47870', '#f47870'];
  Ink.prototype.maw = function (shape, tongue, teeth = '', o = {}) { this.part(o.dark || DARK, shape, { face: 1, cast: 0, tex: 'none' }); if (tongue) this.c(o.tongue || TONGUE, tongue, { tex: 'none' }); for (const t of teeth.split(' ')) if (t) { const [x, y, k = 'a'] = t.split(','); this.px(+x, +y, { a: 'w', b: 'ww/.w', c: 'ww/ww/.w', d: '.w/ww', e: '.w/ww/ww', f: 'www/.w.' }[k], { w: '#ffffff' }); } return this; };
  // claws: bright, two or three pixels each, fanned across the front of a foot
  Ink.prototype.nails = function (l, c = '#f8f4ff', d = '#8a7a98') { for (const t of l.split(' ')) { const [x, y] = t.split(',').map(Number); this.px(x, y, '.ww/www/wwd', { w: c, d }, 1); } return this; };
  // a paw or foot with its toes marked
  Ink.prototype.paw = function (r, x, y, w = 6, o = {}) { this.a(r, G.oval(x, y, w, o.h || w * 0.55), 0, 0, { open: o.up ? [[x + (o.dx || 1), y - w * 0.5, w * 0.62]] : [], ...o }); const k = o.toe || r[1]; return this.px(x - w * 0.62, y + 0.2, o.n === 2 ? 'k.k/k.k' : 'k..k/k..k', { k }, 1); };

  // ---- surfaces: fur, feathers, scales, leaves, horn ----
  const h01 = (n) => { const w = Math.sin(n * 127.1 + 311.7) * 43758.5; return w - Math.floor(w); };
  // a ragged coat: here and there two or three locks break the outline. They are counted off along the shape itself, so they stay put as it moves
  Ink.prototype.shag = function (C, str, amt) {
    const n = C.length; if (n < 16) return C; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, area = 0; for (let i = 0; i < n; i++) { const [x, y] = C[i], [u, v] = C[(i + 1) % n]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); area += x * v - u * y; }
    const thick = Math.min(x1 - x0, y1 - y0); const u = this.u; if (thick < 26 * u) return C; const dir = area > 0 ? 1 : -1, amp = clamp(thick * 0.085, 1.4, 3) * amt, out = [], id = str.length * 7 + (str.charCodeAt(1) || 0), foot = (60.5 + this.oy) * this.z;
    for (let i = 0; i < n; i += 8) { // one side of the shape at a time: either left smooth, or broken into two or three clean locks
      const seg = i >> 3, at = (t) => { const q = i + t * 8, e = Math.floor(q), f = q - e, u = C[e % n], v = C[(e + 1) % n]; return [u[0] + (v[0] - u[0]) * f, u[1] + (v[1] - u[1]) * f]; }, a = at(0), b = at(1), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = dy / l * dir, ny = -dx / l * dir, want = nx * 0.45 + ny * 0.5;
      if (l < 11 * u || h01(id + seg * 3.7) > 0.5 + want * 0.75 || Math.max(a[1], b[1]) > foot - 2) { for (let j = 0; j < 8; j++) out.push(C[i + j]); continue; }
      const k = Math.max(1, Math.min(5, Math.round(l / 5))), fwd = dx * 0.5 + dy * 0.8 > 0 ? 1 : -1; for (let j = 0; j < k; j++) { const s = at(j / k), e = at((j + 1) / k), wl = l / k, g = clamp(wl * 0.5, 1.4, amp) * (0.75 + h01(id + seg * 5 + j) * 0.5) * (k > 2 && (j === 0 || j === k - 1) ? 0.7 : 1), [r0, ro] = fwd > 0 ? [s, e] : [e, s], tip = [ro[0] + nx * g + fwd * dx / l * wl * 0.12, ro[1] + ny * g + fwd * dy / l * wl * 0.12], belly = [r0[0] + (ro[0] - r0[0]) * 0.55 + nx * g * 0.62, r0[1] + (ro[1] - r0[1]) * 0.55 + ny * g * 0.62]; if (fwd > 0) out.push(s, belly, tip); else out.push(s, tip, belly); }
    } return out;
  };
  // where the marks of a surface go. They are sown in the shape's own space and carried through the pose, so nothing swims
  Ink.prototype.sow = function (tex, str, spine, o) {
    if (o.grain === 0 || tex === 'none') return null; const out = [], z = this.z, put = (kind, ...p) => out.push([kind, ...p.map(([x, y]) => this.at(x, y))]);
    const tubes = spine.filter((q) => q[0] === 't'); spine = spine.filter((q) => q[0] !== 't'); if (tex === 'horn' && !o.plain) for (const t of tubes) { // growth rings, closer together towards the tip
      const Q = t.slice(1).split(';').map((v) => v.split(',').map(Number)); let gap = 1.6; for (let i = 0; i + 1 < Q.length; i++) { const [a, b, w] = Q[i], [c, d, w2] = Q[i + 1], l = Math.hypot(c - a, d - b) || 1, ux = (c - a) / l, uy = (d - b) / l; for (; gap < l; gap += Math.max(2, (w + w2) * 0.42)) { const q = gap / l, x = a + (c - a) * q, y = b + (d - b) * q, W = (w + (w2 - w) * q) * 0.98; if (W < 0.9) continue; put('ring', [x + uy * W, y - ux * W], [x + uy * W * 0.4 + ux * W * 0.36, y - ux * W * 0.4 + uy * W * 0.36], [x - uy * W * 0.4 + ux * W * 0.36, y + ux * W * 0.4 + uy * W * 0.36], [x - uy * W, y + ux * W]); } gap -= l; } return out; }
    if (tex === 'hair' || tex === 'fin') { for (const t of tubes) { const Q = t.slice(1).split(';').map((v) => v.split(',').map(Number)), n = Q.length; for (const e of tex === 'hair' ? [-0.5, 0.05, 0.55] : [-0.3, 0.3]) put('strand', ...Q.map(([x, y, w], i) => { const [a, b] = Q[Math.max(0, i - 1)], [c, d] = Q[Math.min(n - 1, i + 1)], l = Math.hypot(c - a, d - b) || 1; return [x + (d - b) / l * w * e, y - (c - a) / l * w * e]; }).slice(tex === 'fin' ? Math.min(1, n - 2) : 0)); } for (const s of spine) { const [x, y, r, l, w] = s.split(',').map(Number), c = Math.cos(r * Math.PI / 180), d = Math.sin(r * Math.PI / 180), q = (a, b) => [x + a * c - b * d, y + a * d + b * c]; for (const e of w > 2.6 ? [-0.62, -0.22, 0.2, 0.6] : [0]) put('strand', q(l * 0.12, e * w * 0.3), q(l * 0.5, e * w * 1.1), q(l * 0.93, e * w * 0.35)); } return out; }
    for (const s of spine) { const [x, y, r, l, w] = s.split(',').map(Number), c = Math.cos(r * Math.PI / 180), d = Math.sin(r * Math.PI / 180), q = (a, b) => [x + a * c - b * d, y + a * d + b * c]; if (w < 1.6 || tex === 'fur' || tex === 'soft' || tex === 'hide' || tex === 'wool' || tex === 'pelt' || tex === 'wet' || tex === 'gloss') continue;
      if (tex === 'gem' || tex === 'horn') { put('rib', q(l * 0.06, w * 0.12), q(l * 0.96, 0)); continue; } put('rib', q(l * 0.04, 0), q(l * 0.9, 0)); const n = Math.max(2, Math.round(l / (tex === 'leaf' ? 4.4 : 3) / 1.7)); for (let i = 1; i < n; i++) { const a = l * i / n * 0.86, b = w * 0.78 * Math.sin(Math.min(1, i / n + 0.22) * Math.PI) ** 0.6; for (const e of [-1, 1]) put(tex === 'leaf' ? 'vein' : 'barb', q(a, 0), q(a + l * (tex === 'leaf' ? 0.13 : 0.1), b * e)); } }
    if (spine.length && !['fur', 'pelt', 'wet', 'gloss'].includes(tex)) return out; if (!['fur', 'pelt', 'plume', 'scale', 'hide', 'wool', 'shell', 'wet', 'gloss', 'knit'].includes(tex)) return out.length ? out : null;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const t of str.replace(/@[^|]*/g, '').split(/[\s|]+/)) { if (!t) continue; const [x, y] = t.replace('*', '').split(',').map(Number); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } const thick = Math.min(x1 - x0, y1 - y0); if (thick < 5) return out; const id = Math.round(x0 * 3 + y0 * 7), fine = o.fine || 1;
    if (tex === 'wet' || tex === 'gloss') { if (thick > 5) put('sheen', [x0, y0]); return out; }
    if (tex === 'fur' || tex === 'pelt') { const st = 2.7 * fine * (tex === 'pelt' ? 0.8 : 1) * 1.5, sh = tex === 'pelt' ? 0.62 : 1; let n = id; for (let y = y0; y < y1; y += st) for (let x = x0; x < x1; x += st) { n++; const u = x + (h01(n + 9) - 0.5) * st, v = y + (h01(n + 5) - 0.5) * st, a = (x - (x0 + x1) / 2) / (x1 - x0), l = (3 + h01(n + 3) * 2.4) * sh, dx = (0.4 + a * 1.1) * l, dy = (0.95 - Math.abs(a) * 0.5) * l; put('lock', [u, v], [u + dx * 0.6, v + dy * 0.4], [u + dx, v + dy]); } }
    else if (tex === 'plume' || tex === 'scale') { const st = (tex === 'scale' ? 3.4 : 4.6) * fine * 2; let row = 0; for (let y = y0 + st * 0.6; y < y1; y += st * 0.72, row++) for (let x = x0 + (row % 2 ? st / 2 : 0); x < x1; x += st) { const w = st * 0.44; if (h01(row * 31 + Math.round(x)) > 0.5) continue; put('cup', [x - w, y - w * 0.5], [x - w * 0.6, y + w * 0.35], [x + w * 0.2, y + w * 0.62], [x + w, y - w * 0.3]); } }
    else if (tex === 'knit') { for (let x = x0 + 0.8; x < x1; x += 2.2) for (let y = y0; y < y1; y += 1.7) put('knot', [x, y], [x + 1, y + 1], [x + 2, y]); }
    else if (tex === 'hide') { let n = id; for (let i = 0; i < (x1 - x0) * (y1 - y0) / 110; i++) { n++; const x = x0 + h01(n) * (x1 - x0), y = y0 + h01(n + 50) * (y1 - y0); put('dot', [x, y]); } }
    else if (tex === 'wool') { let n = id; for (let y = y0 + 3; y < y1 - 1; y += 5) for (let x = x0 + 2; x < x1 - 2; x += 5.4) { n++; if (h01(n) > 0.7) continue; const u = x + h01(n + 4) * 3, v = y + h01(n + 7) * 3, q = 1.7; put('cup', [u - q, v], [u - q * 0.5, v + q * 0.9], [u + q * 0.7, v + q * 0.8], [u + q, v - q * 0.3], [u + q * 0.2, v - q * 0.6]); } }
    return out;
  };
  // lay the marks on: always a step up or down from the paint already there, never a new colour
  Ink.prototype.grain = function (r, seeds, m, over) {
    if (!seeds) return; seeds.q = 0; const { S, T, P, L, g } = this, put = (x, y, d, cap = 2) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= S || y >= S) return; const i = y * S + x; if (m[i] && P[i] === r && !L[i] && !g[i]) T[i] = clamp(T[i] + d, cap, 10); };
    const walk = (p, fn) => { let t = 0, tot = 0; for (let i = 0; i + 1 < p.length; i++) tot += Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]); let lx = -1, ly = -1; for (let i = 0; i + 1 < p.length; i++) { const [a, b] = p[i], [c, d] = p[i + 1], l = Math.hypot(c - a, d - b), n = Math.max(1, Math.ceil(l * 1.5)); for (let j = 0; j < n; j++) { const x = Math.floor(a + (c - a) * j / n), y = Math.floor(b + (d - b) * j / n); if (x !== lx || y !== ly) fn(x, y, (t + l * j / n) / (tot || 1)); lx = x; ly = y; } t += l; } };
    for (const [kind, ...p] of seeds) {
      if (kind === 'sheen') { // a wet or polished surface: one long light along the top, a spark beside it, and the sky caught low on the dark side
        let a = S, b = 0, c = S, d = 0; const [bx0, bx1, by0, by1] = m.box; for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (m[y * S + x]) { if (x < a) a = x; if (x > b) b = x; if (y < c) c = y; if (y > d) d = y; } const w = b - a, h = d - c; if (over || w < 8 || h < 8) continue;
        const top = (x) => { for (let y = c; y <= d; y++) if (m[y * S + x]) return y; return d; }, xa = Math.round(a + w * 0.2), xb = Math.round(a + w * 0.5), deep = Math.max(3, h * 0.1), fat = clamp(h * 0.055, 1, 4); for (let x = xa; x <= xb; x++) { const t = (x - xa) / (xb - xa || 1), f = Math.sin(t * Math.PI) ** 0.5 * fat, y0 = top(x) + deep; for (let q = 0; q <= f; q++) put(x, y0 + q, 4); } const xs = Math.round(a + w * 0.56), ys = top(xs) + deep; for (const [i, j] of h > 24 ? [[0, 0], [1, 0], [0, 1], [1, 1], [2, 0], [2, 1]] : [[0, 0], [1, 0]]) put(xs + i, ys + j, 4);
        continue; }
      const [x0, y0] = p[0], i0 = Math.floor(y0) * S + Math.floor(x0), t0 = m[i0] ? T[i0] : 6;
      if (kind === 'lock') { // where light turns to shade, the lighter side runs down into the darker in tapering locks; on the flat, only the odd parting
        const e = p[2], i1 = Math.floor(e[1]) * S + Math.floor(e[0]), t1 = m[i1] ? T[i1] : 0; if (!m[i0] || L[i0] || P[i0] !== r) continue; const [c, d] = p[1], n = Math.ceil(Math.hypot(e[0] - x0, e[1] - y0) * 1.4), nx = -(e[1] - y0), ny = e[0] - x0, nl = Math.hypot(nx, ny) || 1;
        if (t1 && t1 !== t0 && Math.abs(t1 - t0) < 4) { for (let j = 0; j <= n; j++) { const t = j / n, a = (1 - t) ** 2, b = 2 * t * (1 - t), x = a * x0 + b * c + t * t * e[0], y = a * y0 + b * d + t * t * e[1], w = (2.1 * (1 - t) + 0.3) * 0.6; for (let q = -w; q <= w; q += 0.7) { const X2 = Math.floor(x + nx / nl * q), Y = Math.floor(y + ny / nl * q); if (X2 < 0 || Y < 0 || X2 >= S || Y >= S) continue; const i = Y * S + X2; if (m[i] && P[i] === r && !L[i] && !g[i]) T[i] = t0; } } }
        else if (h01(Math.round(p[0][2] ?? 0) + t0 * 3 + (seeds.q = (seeds.q || 0) + 1) * 1.7) > 0.93) walk(p, (x, y, t) => { put(x, y, t0 > 4 ? -1 : 1); if (t < 0.6) put(x + 1, y, t0 > 4 ? -1 : 1); });
      }
      else if (kind === 'cup') { walk(p, (x, y, t) => { put(x, y, -1); if (t > 0.2 && t < 0.8) put(x, y - 1, t0 > 5 ? 1 : 0); }); }
      else if (kind === 'knot') walk(p, (x, y) => put(x, y, -1));
      else if (kind === 'ring') walk(p, (x, y) => { put(x, y, -2); put(x - 1, y, 1); });
      else if (kind === 'strand') walk(p, (x, y, t) => { if (t > 0.06 && t < 0.95) { put(x, y, -1); if (t > 0.2 && t < 0.7) put(x - 1, y, 1); } });
      else if (kind === 'rib') walk(p, (x, y) => { put(x, y, -2); put(x, y - 1, 1); });
      else if (kind === 'vein') walk(p, (x, y) => put(x, y, -1)); else if (kind === 'barb') walk(p, (x, y, t) => { if (t > 0.35) put(x, y, -1); });
      else if (kind === 'dot') { put(x0, y0, -1); put(x0 + 1, y0, -1); put(x0, y0 - 1, 1); }
    }
  };
  G.Ink = Ink; G.BEAST = {}; G.INKBIG = new Set();
  // grown creatures are drawn larger, on a larger page
  G.GROWN = {}; 'cairnox 1.18|kettledrone 1.14|guineafox 1.14|fungrove 1.2|scrivampire 1.16|candelabeetle 1.16|skarnram 1.18|halitor 1.16|glassowary 1.12|kelpaladin 1.18|brazern 1.14|octern 1.12|huskern 1.12|pagodern 1.16|skytern 1.12|lustern 1.16|nocturn 1.14|anchorite 1.12|gloamaw 1.06|anvilisk 1.06|canopaw 1.08|glacetus 1.04'.split('|').forEach((l) => { const [k, v] = l.split(' '); G.GROWN[k] = +v; if (v > 1.1) G.INKBIG.add(k); });
  G.inkSize = (sp) => (G.INKBIG.has(sp) ? 146 : 114);
  G.FLOATS = new Set('pennip sootmoth drumbee kettledrone quillbat scrivampire bulbeetle barnaclown skytern epistrel glacetus knellusa'.split(' '));
  G.inkCanvas = (p) => {
    const c = document.createElement('canvas'); c.width = c.height = p.S; const x = c.getContext('2d'), im = x.createImageData(p.S, p.S), o = im.data; p.g.forEach((v, i) => { if (!v) return; const n = parseInt(v.slice(1), 16); o[i * 4] = n >> 16; o[i * 4 + 1] = n >> 8 & 255; o[i * 4 + 2] = n & 255; o[i * 4 + 3] = 255; }); x.putImageData(im, 0, 0); return c;
  };
  // how each one stands about: its way of moving, and how many seconds one loop takes
  const GAIT = {}; 'spry 1.5 kilnub thatchet scuttlenut whirligust matchkin mittenkin skarnling jarling pennyfox cobblet mushamble blanktern milestoat|perch 2.2 puddlark ocarowl coffinch gullible brazern octern huskern lustern nocturn glassowary mirelune eiderdrake|heavy 3 kilnossus cairnox fungrove skarnram halitor pagodern gloamaw anvilisk canopaw barnemoth carillobster kelpaladin candelabeetle geodger|sway 2.4 rushlin saltamander knellusa dialtoise slagsnail parasable hourhare|calm 2.1 belbrine'.split('|').forEach((l) => { const [g, t, ...n] = l.split(' '); n.forEach((k) => (GAIT[k] = [g, +t])); });
  'pennip skytern epistrel 1.15|drumbee kettledrone bulbeetle 0.9|quillbat scrivampire sootmoth 1.3'.split('|').forEach((l) => { const n = l.split(' '), t = +n.pop(); n.forEach((k) => (GAIT[k] = ['calm', t])); });
  G.FURRY = new Set('kilnub kilnarch kilnossus thatchet ricklord barnemoth cobblet cairnox geodger milestoat heathhog scuttlenut pennyfox guineafox fungrove quillbat scrivampire barkhound mittenkin skarnling skarnram stalagmole whirligust jarling gloamaw canopaw matchkin hourhare parasable'.split(' ')); // whose shadows break up like fur
  // what each one is covered in, unless a coat says otherwise
  const SKIN = {}; G.SKIN = SKIN; G.FURRY.forEach((k) => (SKIN[k] = 'fur')); 'puddlark pennip ocarowl eiderdrake coffinch gullible skytern epistrel brazern octern huskern pagodern lustern nocturn blanktern glassowary mirelune|surfleece skarnram sootmoth drumbee|rushlin halitor dialtoise barnaclown|anvilisk cactoad mushamble|cairnox stalagmole vanehart mirazelle kelpony kelpaladin|belbrine knellcrab carillobster saltamander slagsnail glacetus knellusa|kettledrone bulbeetle candelabeetle anchorite'.split('|').forEach((l, i) => l.split(' ').forEach((k) => (SKIN[k] = ['plume', 'fur', 'scale', 'hide', 'pelt', 'wet', 'gloss'][i])));
  G.gait = (sp) => GAIT[sp] || ['calm', 2.1];
  // drawn the way handhelds of 2005 did it: sixty-four pixels, four flat tones to a coat, black on the shadow side and no surface texture
  G.EM = new Set('kilnub kilnarch kilnossus belbrine knellcrab carillobster thatchet ricklord barnemoth'.split(' '));
  G.glimArt = (sp, f = 0, shut = false, open = false, behind = false, act = null) => { if (behind) shut = open = false; return G.inkCanvas(G.plotBeast(sp, { f, shut, open, back: behind, act })); };
  // where the hindmost foot stands, read off the still drawing: what a creature turns on when it rears
  const hinds = {}, hind = (sp) => (hinds[sp] ??= (() => { const p = G.plotBeast(sp, {}), S = p.S; let x = S - 1; const on = (x) => { for (let y = S - 5; y < S; y++) if (p.g[y * S + x]) return true; }; while (x > 0 && !on(x)) x--; return clamp(x - p.ox - 6, 44, 76); })());
  const talls = {}; G.tall = (sp) => (talls[sp] ??= (() => { const p = G.plotBeast(sp, {}), S = p.S, i = p.g.findIndex(Boolean); return S - Math.floor(i / S); })()); // how many pixels high it stands
  // an attack may throw a limb well outside the usual page, so those are drawn on a larger one
  G.plotBeast = (sp, o = {}) => { const S = Math.round((G.inkSize(sp) + (o.act ? 40 : 0)) * (o.z || 1) / 2) * 2, p = new Ink(S, { gait: G.gait(sp)[0], size: G.GROWN[sp], em: G.EM.has(sp), tex: G.EM.has(sp) ? 'none' : SKIN[sp], fuzz: G.FURRY.has(sp) && !G.EM.has(sp) ? 0.34 : 0, flies: G.FLOATS.has(sp), heavy: G.gait(sp)[0] === 'heavy' || G.GROWN[sp] > 1.1, hind: o.act ? hind(sp) : 50, ...o }); G.BEAST[sp](p); p.ink(); return p; };
})(globalThis.GK = globalThis.GK || {});

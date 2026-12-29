// The second wave's drawing kit, on top of js/ink.js. One unit is one pixel; everyone faces left and stands on y = 61.
// The rule for all of it: no plain balls. A big shape is modelled (tuck, lift), marked (cups, ticks, bars) and given an outline worth recognising.
(function (G) {
  const { tube, oval, petal, fur, ear } = G, C = G.coat, as = G.as, far = G.far, DEG = Math.PI / 180, K = '#101010', X = '#f8f8f8', cos = (a) => Math.cos(a * DEG), sin = (a) => Math.sin(a * DEG);
  const each = (l, f) => l.trim().split(/\s+/).forEach((q, i) => f(...q.split(',').map(Number), i));
  const kit = G.kit = {
    C, as, far, tube, oval, petal, fur, ear, DEG, K, X, cos, sin, each, INK: '#2a1828', B: G.BEAST,
    CREAM: C('fff0d0'), WHITE: C('f6f8ff'), GOLD: as(C('ffc838'), 'gloss'), BONE: as(C('fff0d8'), 'horn'), BEAK: as(C('f8a830'), 'gloss'),
    flat: (...c) => (c.length === 1 ? Array(6).fill(c[0]) : [c[0], c[0], c[1], c[1], c[1], c[1]]),
    // a ramp mixed by hand: line deep shade base light shine
    R: (s) => { const v = s.split(' ').map((c) => '#' + c); v.coat = 1; return v; },
    tuck: (p, r, s, t = -1, o = {}) => p.c(r, s, { b: 1, t, ...o }), // press a hollow into the last shape
    lift: (p, r, s, t = 1, o = {}) => p.c(r, s, { b: 1, t, ...o }), // or raise a muscle on it
    cups: (p, r, l, w = 3, o = {}) => each(l, (x, y) => p.line(r, `${x},${y} ${x + w / 2},${y + w * 0.45} ${x + w},${y}`, 1, o)), // scales and feathers
    ticks: (p, r, l, dx = 1, dy = 3, o = {}) => each(l, (x, y) => p.line(r, `${x},${y} ${x + dx},${y + dy}`, 1, o)), // locks of fur, wrinkles
    bars: (p, r, l, o = { b: 1 }) => l.split('|').forEach((s) => p.c(r, s.trim(), o)), // stripes and patches, each a shape
    dots: (p, r, l, o = { b: 1 }) => each(l, (x, y, w = 1.6, h = w) => p.c(r, oval(x, y, w, h), o)),
    // a leg with a thigh, a shin and a proper foot. o.k bends the knee, o.foot the coat of the foot, o.claws how many
    leg: (p, r, x, y, w, x2 = x, w2 = w * 0.62, o = {}) => { const ky = o.ky ?? (y + 57) / 2, f = o.foot || r, fw = o.fw ?? w2 + 2; p.a(r, tube(`${x},${y},${w} ${(x + x2) / 2 + (o.k || 0)},${ky},${(w + w2) / 2} ${x2},56.6,${w2}`), 0, 0, { open: o.open === 0 ? [] : [[x, y, w * 1.1]] }); if (o.hoof) return p.a(f, `${x2 - w2 - 0.8},55.6* ${x2 + w2 + 0.6},55.6* ${x2 + w2 + 1},61* ${x2 - w2 - 2.4},61*`, 0, 1, { cast: 0 }); p.a(f, oval(x2 - 1.6, 58.8, fw, 2.5), 0, 0, { cast: 0, open: o.foot ? [] : [[x2, 57, w2]] }); if (o.claws) for (let i = 0; i < o.claws; i++) p.px(x2 - 1.6 - fw + 0.6 + i * 3, 59, 'w/w', { w: o.cc || X }, 1); return p; },
    // a horn from x,y the way a points, curling by c
    horn: (p, r, x, y, a, l, w = 2.4, c = 30, o = {}) => { let X2 = x, Y = y, q = a; const P = [`${x},${y},${w}`]; for (let i = 1; i < 4; i++) { q += c / 3; X2 += cos(q) * l / 3; Y += sin(q) * l / 3; P.push(`${X2},${Y},${i === 3 ? '0.8*' : w * (1 - i * 0.26)}`); } return p.a(r, tube(P.join(' ')), 0, 1, { cast: 0.6, ...o }); },
    // a dragon's or bat's wing: an arm to the wrist, long fingers, two-tone skin scooped between them. a the way the arm goes, l its reach
    sail: (p, r, m, x, y, a, l, u = 0, o = {}) => { const n = o.n || 4, sp = o.spread || 26, q0 = a + u * 9, wx = x + cos(q0 + (o.elbow ?? 26)) * l * 0.42, wy = y + sin(q0 + (o.elbow ?? 26)) * l * 0.42, T = Array.from({ length: n }, (_, i) => { const q = q0 - 8 + i * sp + u * i * 4, L = l * (0.72 - i * (o.taper ?? 0.07)); return [wx + cos(q) * L, wy + sin(q) * L]; }), root = [x + cos(q0 + 100) * l * 0.2, y + sin(q0 + 100) * l * 0.2], pts = [`${x},${y}*`, `${wx},${wy}*`]; T.forEach(([a2, b], i) => { pts.push(`${a2},${b}*`); const [c, d] = T[i + 1] || root, k = o.scoop ?? 0.3, mx = (a2 + c) / 2, my = (b + d) / 2; if (i < n) pts.push(`${mx + (wx - mx) * k},${my + (wy - my) * k}`); }); pts.push(`${root[0]},${root[1]}*`);
      return p.pack(() => { p.a(m, pts.join(' '), 0, 0, { whole: 0.4, tex: 'none', cast: 0.6 }); T.forEach(([a2, b], i) => { const [c, d] = T[i + 1] || root; p.c(m, `${wx},${wy}* ${a2},${b}* ${(a2 * 2 + c) / 3},${(b * 2 + d) / 3}*`, { b: 1, t: 1 }); }); T.forEach(([a2, b], i) => i && p.line(r, `${wx},${wy} ${wx + (a2 - wx) * 0.96},${wy + (b - wy) * 0.96}`, 1, { d: 0 })); p.a(r, tube(`${x},${y},${o.w || 3} ${wx},${wy},${(o.w || 3) * 0.72} ${T[0][0]},${T[0][1]},0.8*`), 0, 1, { cast: 0 }); if (o.thumb !== 0) p.px(wx - 1, wy - 3, 'w./ww', { w: X }, 1); }); },
    spikes: (p, r, l, w = 2.6, o = {}) => each(l, (x, y, a, h) => p.a(r, `${x + cos(a - 90) * w},${y + sin(a - 90) * w}* ${x + cos(a) * h},${y + sin(a) * h}* ${x + cos(a + 90) * w},${y + sin(a + 90) * w}*`, 0, 0, { cast: 0, ...o })),
    hem: (p, x0, x1, y, n, d, lag = 0.12) => { const o = []; for (let i = 0; i < n; i++) { const w = (x1 - x0) / n, x = x0 + w * i, s = p.s(i * lag) * 2; o.push(`${x + w * 0.5 + s},${y + d * (i % 2 ? 0.7 : 1) + s * 0.6}*`, `${x + w},${y - d * 0.3}`); } o.pop(); return o.join(' '); },
    posy: (p, x, y, c, l, m, k) => p.px(x - 4, y - 4, '..kk.kk../.kllkcck./klllcccck/.klcmcck./..kmmmk../.kccmcck./kcccccxck/.kcckcck./..kk.kk..'.replace(/x/g, 'c'), { k, l, c, m }, 1),
    beak: (p, x, y, r, l = 8, d = 4) => (p.open ? p.a(r, `${x},${y - d * 0.6} ${x - l * 0.9},${y - d}* ${x - 1},${y + d * 0.2} ${x - l * 0.7},${y + d * 1.5}* ${x + 2},${y + d}`, 0, 0, { face: 1, cast: 0 }) : p.a(r, `${x + 1},${y - d * 0.7} ${x - l * 0.55},${y - d * 0.3} ${x - l},${y + d * 0.8}* ${x - l * 0.4},${y + d * 0.7} ${x + 1},${y + d}`, 0, 1, { face: 1, cast: 0 }).line(r, `${x - l * 0.7},${y + d * 0.42} ${x},${y + d * 0.3}`, 1, { face: 1 })),
    // a pair of eyes: near at x,y, far at x2,y2
    eyes: (p, x, y, x2, y2, kind, i) => { if (x2 != null) p.eye(x2, y2, kind + 'f', i); return p.eye(x, y, kind, i); },
    star: (p, x, y, c = '#fff0a0') => p.px(x - 1, y - 1, '.y./yyy/.y.', { y: c }, 1), bigstar: (p, x, y, c = '#fff0a0', w = X) => p.px(x - 2, y - 2, '..y../.yyy./yywyy/.yyy./..y..', { y: c, w }, 1),
    // teeth and lips of a muzzle that is shut
    lip: (p, s, c = '#2a1828', teeth = '') => { { const a = s.split(' ')[0].split(',').map(Number); p.mouthAt = p.at(...a); } p.line(c, s, 1, { face: 1 }); each(teeth || '-99,-99', (x, y) => x > -90 && p.px(x, y, 'w/w', { w: X })); return p; },
  };
  G.limb = kit.leg;
})(globalThis.GK = globalThis.GK || {});

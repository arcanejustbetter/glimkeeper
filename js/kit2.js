// Body plans and trimmings for the grown forms, on top of js/kit.js. The legs are always under the hips, because they are only worked out once.
(function (G) {
  const kit = G.kit, { R, C, as, far, tube, oval, petal, leg, tuck, cos, sin, each, X, K } = kit;
  // four legs and a barrel. mid() draws what lies along the flank, under the near legs. Give hoof a coat, or foot a coat and claws a number
  kit.quad = (p, N, o = {}) => {
    const { x0 = 16, x1 = 58, top = 28, bot = 47, w = 6.4, w2 = w * 0.62, k = 3, sag = 2, lift = 0, chest = 0 } = o, F = far(N), foot = (q) => (o.hoof ? { hoof: 1, foot: q ? far(o.hoof) : o.hoof } : { claws: o.claws ?? 3, foot: o.foot && (q ? far(o.foot) : o.foot), fw: o.fw });
    leg(p, F, x0 + 3, bot - 6, w * 0.88, x0 - 2, w2 * 0.92, foot(1)); leg(p, F, x1 - 4, bot - 6, w * 0.92, x1 + 2, w2 * 0.92, { ...foot(1), k });
    p.a(o.body || N, `${x0 - 5 - chest},${top + 11} ${x0 + 1},${top + 2} ${(x0 + x1) / 2},${top + sag} ${x1 - 7},${top - 1} ${x1 + 3},${top + 4} ${x1 + 5},${top + 13} ${x1 - 2},${bot - 1} ${(x0 + x1) / 2},${bot} ${x0 + 3},${bot + 2} ${x0 - 5 - chest},${bot - 5}`, 0, 1, { whole: 0.8 }); tuck(p, o.body || N, `${(x0 + x1) / 2 - 4},${bot - 5} ${x1 - 12},${top + 9} ${x1 + 8},${top + 8}* ${x1 + 6},${bot + 4}* ${(x0 + x1) / 2 - 6},${bot + 4}*`);
    o.mid?.(); leg(p, N, x1 - 5, bot - 9, w * 1.3, x1 - 6, w2, { ...foot(), k }); if (lift) p.move({ r: lift, at: [x0 + 8, bot - 8] }, () => leg(p, N, x0 + 8, bot - 7, w * 1.08, x0 + 6, w2, foot())); else leg(p, N, x0 + 8, bot - 7, w * 1.08, x0 + 6, w2, foot());
  };
  // sitting up: a belly, a haunch, two feet. Arms and head are drawn after it. x is the middle, g how big
  kit.sit = (p, N, Y, o = {}) => {
    const { x = 32, g = 1, claws = 3, top = 25 } = o, T = (a) => x + a * g, f = o.foot || N; p.a(far(f), oval(T(-10), 58.2, 8 * g, 3.1), 0, 0, { cast: 0 }); if (claws) p.px(T(-10) - 8 * g + 1, 58, 'w..w..w', { w: X }, 1);
    p.a(N, `${T(-14)},${top + 11} ${T(-8)},${top + 2} ${T(4)},${top} ${T(13)},${top + 6} ${T(18)},${top + 18} ${T(17)},54 ${T(8)},60 ${T(-7)},60 ${T(-15)},54 ${T(-17)},${top + 20}`, 0, 1, { whole: 0.75 });
    if (Y) { p.c(Y, `${T(-26)},${top + 2}* ${T(-9)},${top + 6} ${T(-3)},${top + 16} ${T(-1)},52 ${T(-3)},66* ${T(-26)},66*`); if (o.plates !== 0) for (let y = top + 12; y < 57; y += 5) p.line(Y, `${T(-15)},${y} ${T(-8)},${y + 1.6} ${T(-2)},${y}`, 1, { face: 1 }); } tuck(p, N, `${T(1)},49 ${T(7)},42 ${T(20)},45* ${T(20)},62* ${T(2)},62`); o.mid?.();
    p.a(N, oval(T(10), 51, 9.8 * g, 8.6), 0, 0, { open: [[T(11), 44, 7]] }); p.a(f, oval(T(3), 58.5, 9 * g, 2.9), 0, 0, { cast: 0 }); if (claws) p.px(T(3) - 9 * g + 1, 58, 'w..w..w/w..w..w', { w: X }, 1);
  };
  // a feathered wing: long flight feathers fanned from a to b, shorter ones over them
  kit.plumes = (p, A, D, x, y, a, b, l, o = {}) => p.pack(() => { const n = o.n || 6, w = o.w || 6; for (let i = 0; i < n; i++) { const q = i / (n - 1), t = a + (b - a) * q; p.a(i % 2 ? D : A, petal(x, y, t, l * (o.even ? 1 : 0.78 + 0.22 * Math.sin(q * 2.6 + 0.3)), w), 0, 1, { cast: 0.5 }); } for (let i = 0; i < n - 2; i++) { const t = a + (b - a) * (i + 0.8) / (n - 1); p.a(o.C || A, petal(x, y, t, l * 0.56, w * 1.12), 0, 1, { cast: 0.5 }); } if (o.arm !== 0) p.a(o.C || A, oval(x, y, w * 0.95, w * 0.8), 0, 1, { cast: 0 }); });
  // a cut crystal: two faces and an edge of light
  kit.gem = (p, r, x, y, a, l, w = 3) => { const P = (d, s) => `${x + cos(a) * d + cos(a + 90) * s},${y + sin(a) * d + sin(a + 90) * s}*`; p.a(r, `${P(0, -w * 0.7)} ${P(l * 0.62, -w)} ${P(l, 0)} ${P(l * 0.62, w)} ${P(0, w * 0.7)}`, 0, 1, { cast: 0.4 }); p.c(r, `${P(0, -w * 0.7)} ${P(l * 0.62, -w)} ${P(l, 0)} ${P(l * 0.55, -w * 0.1)} ${P(0, 0)}`, { b: 1, t: 1 }); };
  kit.gems = (p, r, l) => each(l, (x, y, a, h, w = 3) => kit.gem(p, r, x, y, a, h, w));
  // one tongue of flame, light at the root
  kit.flame = (p, r, x, y, w, h, i = 0, o = {}) => { const s = p.s(i * 0.17) * w * 0.3; p.a(r, `${x - w * 0.5},${y} ${x - w * 0.56},${y - h * 0.36} ${x - w * 0.1 + s * 0.5},${y - h * 0.62} ${x + s},${y - h}* ${x + w * 0.24 + s * 0.4},${y - h * 0.56} ${x + w * 0.54},${y - h * 0.3} ${x + w * 0.46},${y}`, 0, 1, { cast: 0, ...o }); };
  kit.blaze = (p, x, y, w, h, i = 0, a = 0, cs = kit.HEAT) => p.move({ r: a, at: [x, y] }, () => { kit.flame(p, cs[0], x, y, w, h, i); kit.flame(p, cs[1], x, y - 0.5, w * 0.64, h * 0.68, i + 1); kit.flame(p, cs[2], x, y - 0.5, w * 0.32, h * 0.38, i + 2); });
  kit.HEAT = [as(R('801808 c83010 f06018 ff9030 ffc060 ffe8a0'), 'none'), as(R('b04008 f08018 ffb030 ffd860 fff0a0 ffffe0'), 'none'), as(R('e09020 ffd850 fff090 ffffd0 ffffff ffffff'), 'none')].map(G.hot);
  kit.crack = (p, l, a = '#d83808', b = '#ffb828', c = '#ffe060', o = {}) => l.split('|').forEach((s) => { p.line(a, s, 2, o); p.line(p.f % 4 < 2 ? b : c, s, 1, o); });
  // twinkles that take turns
  kit.tw = (p, l, c = '#fff4b0') => each(l, (x, y, d = 0) => { const q = p.s(d) > 0.3; q ? p.px(x - 1, y - 1, '.y./ywy/.y.', { y: c, w: X }, 1) : p.px(x, y, 'y', { y: c }, 1); });
  // a crown: a band and five points, a stone in the middle
  kit.crown = (p, x, y, w, h, c = kit.GOLD, gem = '#e03050', a = 0) => p.move({ r: a, at: [x, y] }, () => { const q = w / 2; p.a(c, `${x - q},${y}* ${x - q * 1.16},${y - h * 0.8}* ${x - q * 0.62},${y - h * 0.4}* ${x - q * 0.5},${y - h}* ${x - q * 0.2},${y - h * 0.44}* ${x},${y - h * 1.24}* ${x + q * 0.2},${y - h * 0.44}* ${x + q * 0.5},${y - h}* ${x + q * 0.62},${y - h * 0.4}* ${x + q * 1.16},${y - h * 0.8}* ${x + q},${y}* ${x},${y + 2}`, 0, 1, { cast: 0.6 }); p.px(x - 1, y - 3, '.g./ggg/.g.', { g: gem }, 1); });
  kit.drops = (p, l, c = '#a8ecff') => each(l, (x, y, d = 0) => { const q = ((p.f / 8 + d) % 1 + 1) % 1; p.px(x, y - q * 9, q < 0.75 ? '.b./bwb/bbb/.b.' : 'b', { b: c, w: X }, 1); });
  kit.smoke = (p, r, l) => p.puff(r, l, 0, 1, { cast: 0.4 });
})(globalThis.GK = globalThis.GK || {});

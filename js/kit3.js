// Heads and trimmings for the last of a line, on top of js/kit2.js. Everything still faces left and stands on y = 61.
(function (G) {
  const kit = G.kit, { R, C, as, far, tube, oval, petal, tuck, cos, sin, each, X, K, horn } = kit;
  // a long-jawed head, drawn at the origin with the neck joining at 27,20 and then put where it is wanted. back() and front() add what grows out of it
  kit.drac = (p, N, Y, o = {}) => p.move({ at: [27, 20], x: (o.x ?? 27) - 27, y: (o.y ?? 20) - 20, k: o.k || 1, r: o.r || 0 }, () => {
    o.back?.(); const s = o.slim ? 2 : 0, L = o.long || 0, line = N[0];
    p.a(N, `${-8 - L},${16 + s * 0.4} ${-6 - L},${10 + s} 3,${6 + s} 11,${1 + s} 23,${-1 + s} 33,5 36,14 30,23 18,${26 - s} 4,${26 - s} ${-6 - L},${23 - s}`, 0, 1, { whole: 0.6 }); if (Y) p.c(Y, `${-18 - L},${19.6}* 2,20 15,22 25,38* ${-18 - L},38*`); tuck(p, N, '25,-1* 44,6* 38,26* 27,21 31,11'); if (o.brow !== 0) p.c(N, '12,1 23,-1 27,5 19,8 11,7', { b: 1, t: 1 });
    if (o.eye !== 0) p.eye(o.ex ?? 17, o.ey ?? 6, o.eye || 'fell', o.i || '#ffd040').eye((o.ex ?? 17) - 15, (o.ey ?? 6) + 2, (o.eye || 'fell') + 'f', o.i || '#ffd040'); p.px(-5 - L, 13 + s * 0.5, 'k..k', { k: line });
    if (p.open) p.mouth(-2 - L, 18, 12 + L); else kit.lip(p, `${-7 - L},19 4,21 15,20.4 25,15.4`, line, o.teeth === 0 ? '' : `${-3 - L},21 ${3 - L},22 10,22`); o.front?.();
  });
  // a hooked beak and a round skull, the same way
  kit.avian = (p, N, F, BK, o = {}) => p.move({ at: [24, 20], x: (o.x ?? 24) - 24, y: (o.y ?? 20) - 20, k: o.k || 1, r: o.r || 0 }, () => {
    o.back?.(); p.a(N, '2,13 5,4 14,-2 25,-1 34,7 35,18 29,26 17,28 7,23', 0, 1, { whole: 0.7 }); if (F) p.c(F, '-6,14* 6,13 14,17 20,30* -6,34*'); tuck(p, N, '26,-2* 42,6* 34,28* 26,24 31,12'); const q = o.beak || 1;
    if (p.open) { p.a(BK, `7,10 ${-4 * q},9 ${-13 * q},15 ${-15 * q},23* ${-6 * q},18 6,17`, 0, 1, { face: 1, cast: 0 }); p.a(BK, `7,18 -3,21 ${-10 * q},27* -1,27 8,23`, 0, 0, { face: 1, cast: 0 }); } else { p.a(BK, `8,9 ${-3 * q},8 ${-12 * q},13 ${-15 * q},24* ${-7 * q},20 0,21 8,21`, 0, 1, { face: 1, cast: 0 }); p.line(BK[0], `${-9 * q},19 0,17.6 8,17`, 1, { face: 1 }); } p.px(-3 * q, 12, 'kk', { k: BK[0] });
    p.eye(o.ex ?? 15, o.ey ?? 7, o.eye || 'sharp', o.i || '#ffd040').eye((o.ex ?? 15) - 12, (o.ey ?? 7) + 1, (o.eye || 'sharp') + 'f', o.i || '#ffd040'); o.front?.();
  });
  // a short muzzle: wolves, cats, bears, badgers. ears: 'x,y,angle,length,width' twice, near then far
  kit.beast = (p, N, W, o = {}) => p.move({ at: [27, 22], x: (o.x ?? 27) - 27, y: (o.y ?? 22) - 22, k: o.k || 1, r: o.r || 0 }, () => {
    o.back?.(); const E = o.ears === 0 ? [] : (o.ears || '31,4,-62,17,6 13,3,-112,15,5.4').split(' ').map((v) => v.split(',').map(Number)); if (E[1]) p.a(far(N), G.ear(...E[1]), 0, 0); const j = o.jaw ?? 0;
    p.a(N, `1,16 5,6 14,0 28,-1 38,6 41,18 ${kit.fur(41, 22, 28, 34, 3, 5)} 15,33 5,26`, 0, 1, { whole: 0.7 }); tuck(p, N, '30,-2* 48,8* 42,34* 31,28 36,14'); if (E[0]) { p.a(N, G.ear(...E[0]), 0, 1); if (o.inner) p.c(o.inner, G.ear(E[0][0], E[0][1], E[0][2], E[0][3] * 0.66, E[0][4] * 0.5)); }
    p.a(W, `${-8 - j},17 ${-4 - j},12 8,11 18,16 19,24 11,30 -2,29 ${-8 - j},24`, 0, 1, { face: 1, cast: 0, whole: 0.7 }); p.nose(-9 - j, 13.4, 6); if (p.open) p.mouth(-4 - j, 22, 11); else kit.lip(p, `${-5 - j},24 3,26 13,24.6 18,20`, N[0], o.teeth === 0 ? '' : `${-2 - j},26 ${8 - j},26`); p.eye(o.ex ?? 19, o.ey ?? 8, o.eye || 'glare', o.i || '#ffd040').eye((o.ex ?? 19) - 15, (o.ey ?? 8) + 1, (o.eye || 'glare') + 'f', o.i || '#ffd040'); o.front?.();
  });
  // a swept horn with rings of light in it
  kit.antlers = (p, r, x, y, s, k = 1, tips) => { const q = (a, b) => `${x + a * s * k},${y + b * k}`; p.a(r, tube(`${q(0, 2)},${3.2 * k} ${q(8, -10)},${2.8 * k} ${q(17, -20)},${2.2 * k} ${q(18, -35)},${1.7 * k} ${q(11, -46)},0.8*`), 0, 1, { cast: 0.4 }); for (const [a, b, c, d] of [[5, -7, -8, -17], [13, -17, 2, -30], [18, -26, 29, -33], [16, -38, 26, -48]]) { p.a(r, tube(`${q(a, b)},${2 * k} ${q((a + c) / 2 + 2, (b + d) / 2)},${1.5 * k} ${q(c, d)},0.7*`), 0, 1, { cast: 0 }); if (tips) p.a(tips, oval(x + c * s * k, y + d * k, 2.6 * k, 2.6 * k), 0, 1, { cast: 0 }); } };
  // lightning, thick and thin
  kit.boltline = (p, l, c = '#ffd840', w = '#ffffff') => l.split('|').forEach((s) => { p.wire(c, s, 2); p.wire(w, s, 1); });
  // a cape behind the shoulders
  kit.cape = (p, r, lining, x, y, w, h, o = {}) => { const s = p.s(-0.1) * 3; p.a(r, `${x - w * 0.36},${y} ${x + w * 0.36},${y} ${x + w * 0.62 + s * 0.4},${y + h * 0.55} ${x + w * 0.72 + s},${y + h}* ${kit.hem(p, x + w * 0.6 + s, x - w * 0.6 + s, y + h * 0.96, o.n || 5, o.d || -5)} ${x - w * 0.72 + s},${y + h}* ${x - w * 0.6 + s * 0.4},${y + h * 0.5}`, 0, 1, { whole: 0.5 }); if (lining) p.c(lining, `${x - w * 0.8},${y + h * 0.84}* ${x},${y + h * 0.78} ${x + w * 0.8 + s},${y + h * 0.84}* ${x + w},${y + h * 1.4}* ${x - w},${y + h * 1.4}*`, { b: 1 }); };
  // small stones, letters, gears that go round it: fn(x, y, front, i)
  kit.orbit = (p, x, y, rx, ry, n, front, fn, sp = 1) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + p.f / 8 * 6.283 * sp, z = Math.sin(a) > 0; if (z === front) fn(x + Math.cos(a) * rx, y + Math.sin(a) * ry, i); } };
})(globalThis.GK = globalThis.GK || {});

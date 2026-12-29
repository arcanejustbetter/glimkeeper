// How a battle begins: the wipe that takes the world away, the keepers drawn large, and the light a creature steps out of.
(function (G) {
  const K = '#101010', DARK = '#0c0818', PALE = '#fff3c8', clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), out = (t) => 1 - (1 - clamp(t)) ** 3, mix = G.mix, flat = (c) => [c, c, c, c, c, c];

  // ---------- people, large. One figure, dressed from the same colours as their small selves on the map
  const coat = (c) => { const r = G.ramp(c); return [K, r[0], r[1], r[2], r[3], r[4]]; };
  const draw = (p, look, way, lead) => {
    const [cc, hc, sc = '#e8b58c', hat = '#caa24a'] = look, C = coat(cc), H = coat(hc), S = [K, mix(sc, '#5a2030', 0.6), mix(sc, '#8a3a4a', 0.32), mix(sc, '#fff0d8', 0.1), mix(sc, '#fff6e8', 0.5), '#ffffff'], T = coat('#4a4660'), B = '#3a2830', GO = G.pal('6a3c10 b87820 f0b840 fff0b0'), t = p.s();
    if (lead) p.move({ r: t * 2, at: [36, 18] }, () => p.a(coat(mix(cc, '#1a1040', 0.45)), '27,17 42,17 49,32 53,46 55,57* 47,53 42,58* 36,53 28,57*', 5)); // wardens wear a cloak
    p.a(G.far(C), '25,20 20,26 17,34 19,38 24,37 27,30', 2).c(S, '14,35* 26,36* 24,42* 13,42*', { b: 1 });
    p.a(G.far(T), '26,42 34,42 33,54 32,61 21,61 22,57 26,55', 2).c(flat(B), '16,56* 40,56* 40,64* 16,64*', { b: 1 }); p.a(T, '32,42 42,42 41,54 42,61 30,61 31,57 34,55', 3).c(flat(B), '26,56* 46,56* 46,64* 26,64*', { b: 1 });
    if (way === 'long') p.a(H, '31,-4 43,-6 47,4 48,18 44,25 37,22 34,10', 4);
    p.part(C, '25,17 31,15 39,17 43,26 44,38 47,49 39,52 30,51 22,50 24,38 23,27', { s: [[2, '38,14 50,30 52,54 36,55 40,42 38,28'], [4, '26,20 31,18 30,26 26,30']] }).line(C[1], '29,18 28,34 27,50').c(flat(B), '20,36* 48,37* 48,40* 20,39*', { b: 1 }).c(GO, '26,35* 31,35* 31,41* 26,41*'); p.a(lead ? GO : coat(hat), '25,15 32,13 40,15 40,20 32,21 25,19', 2);
    if (lead) p.a(GO, '30,21 33,24 30,28 27,24', 1, 0, { face: 1 });
    if (way === 'hood') p.a(C, '20,8 20,-3 26,-11 35,-12 43,-6 45,5 42,15 34,18 25,15', 5, 1); else p.a(H, '25,-4 33,-9 41,-5 44,4 41,12 34,14', 3);
    p.part(S, '21,3 23,-4 30,-7 37,-4 39,3 37,10 31,14 25,12 22,8', { s: [[2, '35,-6 42,0 40,12 31,16 26,14 33,10 35,4']] });
    if (way === 'beard') p.part(H, '22,7 27,9 33,8 38,3 39,10 35,18 28,21 23,16', { auto: 3, face: 1 });
    if (way === 'hood') p.part(C, '19,3 21,-6 28,-11 37,-9 42,0 41,8 38,2 33,-3 26,-3 22,1', { auto: 3, face: 0 }); else p.part(H, '20,3 21,-6 27,-11 36,-11 43,-6 45,3 42,10 39,11* 39,4 35,-1 32,1* 30,-3 26,0* 25,-3 22,4*', { s: [[2, '38,-12 48,0 44,14 39,12 41,2'], [4, '25,-7 30,-9 34,-8 29,-6']] });
    if (way === 'curly') p.puff(H, '23,-6,4.5 29,-10,5 36,-9,5 41,-4,5 43,3,4.5', 3); if (way === 'bun') p.puff(H, '43,-9,4.6', 2);
    if (way === 'hat') p.a(coat(hat), '25,-4 26,-13 32,-16 39,-13 42,-4 34,-2', 3, 1).side().a(coat(hat), '15,-1 24,-6 36,-7 48,-3 47,0 36,-2 26,-1 17,2', 2).side();
    p.px(24, 2, p.shut ? '/kk' : 'kk/kk/kk', { k: '#2a2040' }).px(31, 2, p.shut ? '/kkk' : 'kkw/kkk/kkk', { k: '#2a2040', w: '#ffffff' }).px(23, 0, 'hh', { h: H[2] }).px(31, 0, 'hhhh', { h: H[2] }); if (way !== 'beard') p.px(25, 9, p.open ? 'kkkk/krrk/kkkk' : 'k..k/.kk.', { k: S[1], r: '#b83848' }); p.px(21, 5, 's', { s: S[1] });
    p.move({ r: p.lift || 0, at: [38, 21] }, () => { // the arm with the lantern
      p.line(GO[1], '11,31 12,27 16,27 17,31', 1, { fresh: 1 }).a(GO, '9,31 19,31 20,34 8,34', 1).a([K, '#a05818', '#f0a030', '#ffd860', '#fff6c8', '#ffffff'], '9,34 19,34 18,43 10,43', 2, 1).line(GO[1], '14,34 14,43').a(GO, '8,43 20,43 19,46 9,46', 1); p.a(S, '12,25 17,24 19,28 16,31 11,29', 1); p.a(C, '35,18 41,20 42,26 34,33 24,33 17,31 17,25 26,27 32,23', 3, 0, { open: [[38, 22, 5]] });
    });
  };
  const made = {};
  G.figure = (look, way, o = {}) => { const key = [look, way, o.f || 0, o.back, o.lead, o.lift, o.shut].join('|'); if (made[key]) return made[key]; const p = new G.Ink(100, { f: o.f, back: o.back, shut: o.shut }); p.lift = o.lift; draw(p, look, way, o.lead); p.ink(); let c = G.inkCanvas(p); if (o.back) { const m = document.createElement('canvas'); m.width = m.height = 100; const x = m.getContext('2d'); x.translate(100, 0); x.scale(-1, 1); x.drawImage(c, 0, 0); c = m; } return (made[key] = c); };

  // ---------- the wipes. q runs 0 to 1; at 1 the screen is a single colour. Everything sits on an 8 pixel grid or in hard-edged bars
  const rnd = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
  G.WIPE = { marsh: 'reeds', meadow: 'reeds', wood: 'reeds', town: 'reeds', city: 'reeds', cave: 'shards', ice: 'shards', glass: 'shards', cliff: 'gusts', snow: 'gusts', sea: 'gusts', salt: 'gusts', vesper: 'gusts', boss: 'ink' };
  G.wipeColour = (k) => (k === 'rays' ? PALE : DARK);
  G.wipe = (c, W, H, q, kind, X, Y) => {
    const r = (x, y, w, h, k) => { c.fillStyle = k; c.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h)); };
    if (q < 0.3) { const v = q / 0.3, a = Math.sin(v * Math.PI * 2) ** 2 * 0.42; c.globalAlpha = Math.round(a * 8) / 8; r(0, 0, W, H, kind === 'rays' ? PALE : DARK); c.globalAlpha = 1; return; } // two soft dips of the light, never a hard flash
    const t = (q - 0.3) / 0.7;
    if (t >= 1) return r(0, 0, W, H, G.wipeColour(kind));
    if (kind === 'reeds') { const n = Math.ceil(W / 9) + 1; for (let i = 0; i < n; i++) for (const up of [0, 1]) { const late = rnd(i * 2 + up) * 0.35, h = out((t - late * 0.8) / 0.55) * (H * 0.62 + rnd(i + 9) * H * 0.12), x = i * 9 + (up ? 0 : 4), lean = Math.sin(t * 7 + i) * 3; for (const [d, w] of [[0, 13], [0.72, 9], [0.86, 5], [0.95, 2]]) { const top = h * (1 - d), l = lean * d; r(x - w / 2 + l, up ? H - h * (d ? d + (1 - d) * 0.9 : 0.74) : h * (d ? d - (d > 0.9 ? 0.05 : 0.14) : 0) - (d ? 0 : 0), w, d ? h * 0.16 : h * 0.76, DARK); } } if (t > 0.72) { const k = (t - 0.72) / 0.28; r(0, H / 2 - H / 2 * k, W, H * k + 1, DARK); } return; }
    if (kind === 'shards') { const s = 16, far = Math.hypot(Math.max(X, W - X), Math.max(Y, H - Y)); for (let y = -1; y <= H / s + 1; y++) for (let x = -1; x <= W / s + 1; x++) { const cx = x * s + (y & 1 ? 8 : 0), cy = y * s, d = Math.hypot(cx - X, cy - Y) / far, k = clamp((t * 1.55 - (1 - d) * 0.95 - rnd(x * 31 + y * 7) * 0.12) / 0.42); if (k <= 0) continue; const z = Math.round(k * 17); for (let j = -z; j <= z; j += 2) { const w = z - Math.abs(j); r(cx - w, cy + j, w * 2, 2, DARK); } if (k < 0.55) r(cx - 1, cy - z, 2, 2, '#8a78b8'); } return; } // closing in around you
    if (kind === 'gusts') { const n = Math.ceil(H / 10); for (let i = 0; i < n; i++) { const w = out((t - rnd(i * 3) * 0.38) / 0.62) * (W + 24), left = i % 2, y = i * 10; r(left ? 0 : W - w, y, w, 11, DARK); if (w < W && w > 4) { r(left ? w : W - w - 10, y + 3, 10, 5, DARK); r(left ? w + 10 : W - w - 16, y + 5, 6, 1, '#cfe4f4'); } } return; }
    if (kind === 'keeper') { const n = 6, h = Math.ceil(H / n); for (let i = 0; i < n; i++) { const w = out((t - i * 0.055) / 0.62) * (W + h + 8), L = i % 2; for (let j = 0; j < h; j += 2) { const e = w - (L ? j : h - j); if (e <= 0) continue; r(L ? 0 : W - e, i * h + j, e, 2, DARK); if (e < W) r(L ? e : W - e - 3, i * h + j, 3, 2, '#f0b840'); } } return; } // two sides, crossing
    if (kind === 'warden') { const R = Math.hypot(W, H), a0 = -Math.PI / 2, s = 6, wide = t * Math.PI / 2 * 1.02; for (let y = 0; y < H; y += s) for (let x = 0; x < W; x += s) { const a = ((Math.atan2(y + 3 - H / 2, x + 3 - W / 2) - a0 + Math.PI * 4) % (Math.PI / 2)); if (a < wide) r(x, y, s, s, wide - a < 0.07 ? '#fff0b0' : wide - a < 0.14 ? '#f0b840' : DARK); } return; } // four blades of a lighthouse lamp
    if (kind === 'rays') { const n = 16, R = Math.hypot(W, H), s = 5; for (let y = 0; y < H; y += s) for (let x = 0; x < W; x += s) { const dx = x - X, dy = y - Y, d = Math.hypot(dx, dy) / R, a = Math.atan2(dy, dx) + t * 0.5, k = (Math.sin(a * n / 2) + 1) / 2, e = t * 1.24 - d * 0.75 - k * 0.42; if (e > 0) r(x, y, s, s, e > 0.12 ? PALE : '#f8d070'); } return; }
    { const s = 8; for (let y = 0; y < H; y += s) for (let x = 0; x < W; x += s) { const e = Math.min(x / W, 1 - x / W, y / H * 0.8, (1 - y / H) * 0.8) * 2, k = t * 1.35 - e - (Math.sin(x * 0.05 + t * 6) + Math.sin(y * 0.07 - t * 5)) * 0.05 - rnd(x + y * 77) * 0.05; if (k > 0) r(x, y, s, s, k > 0.07 ? DARK : '#2a1850'); } // the dark coming in from the edges, and then it looks at you
      if (t > 0.45) { const o = clamp((t - 0.45) / 0.18) * clamp((1 - t) / 0.08); for (const m of [-1, 1]) for (let j = -9; j <= 9; j++) { const w = Math.round(26 * Math.sqrt(Math.max(0, 1 - (j / (9 * o + 0.01)) ** 2))); if (w > 0) { r(W / 2 + m * 46 - w, H * 0.42 + j + m * 0, w * 2, 1, '#f8c040'); if (w > 8) r(W / 2 + m * 46 - 3, H * 0.42 + j, 6, 1, DARK); } } } }
  };

  // ---------- moving between places
  // a round window that closes on you at a door and opens again on the other side. r is how much is still open, 0 to 1
  G.iris = (c, W, H, open, X, Y, gold) => {
    const R = Math.round(open * (Math.hypot(Math.max(X, W - X), Math.max(Y, H - Y)) + 6)), k = gold ? PALE : DARK, edge = gold ? '#f8c050' : '#e0a83a', r = (x, y, w, h, q) => { if (w > 0) { c.fillStyle = q; c.fillRect(x, y, w, h); } }; X = Math.round(X); Y = Math.round(Y);
    for (let y = 0; y < H; y += 2) { const d = y + 1 - Y, w = Math.abs(d) < R ? Math.round(Math.sqrt(R * R - d * d) / 2) * 2 : 0, w2 = Math.abs(d) < R + 3 ? Math.round(Math.sqrt((R + 3) ** 2 - d * d) / 2) * 2 : 0; r(0, y, X - w, 2, k); r(X + w, y, W - X - w, 2, k); if (w2 && R > 3) { r(X - w2, y, w2 - w || 2, 2, edge); r(X + w, y, w2 - w || 2, 2, edge); } }
  };
  // the open road: a band the colour of where you are going comes to meet you, its edge cut in the shape of the place
  const LAND = { town: ['#1c3450', '#3f7a98', '#9ad0d8', 'wall'], city: ['#2a2048', '#6a58a0', '#c8b0f0', 'wall'], vesper: ['#221a50', '#7a5cc0', '#d8b8ff', 'wall'], marsh: ['#14332c', '#3f7a4a', '#a8d070', 'blade'], meadow: ['#38301a', '#a88438', '#f0d078', 'blade'], wood: ['#0c2a22', '#2f6a48', '#80c088', 'leaf'], cave: ['#170e1c', '#5a3c4a', '#c07858', 'rock'], ice: ['#10203c', '#4a86b8', '#c0ecff', 'rock'], glass: ['#280e1c', '#a84838', '#ffb070', 'rock'], cliff: ['#1e3258', '#6a98c8', '#e0f0ff', 'gust'], salt: ['#4a2e50', '#c88890', '#ffe0c0', 'gust'], snow: ['#40548a', '#b8d0ec', '#ffffff', 'drift'], sea: ['#10305a', '#3a86b8', '#d0f4ff', 'wave'], boss: ['#0c0818', '#3a2468', '#8a5ae0', 'rock'] };
  G.LANDWIPE = LAND;
  const CUT = { wall: (v) => (Math.floor(v / 14) % 2 ? 12 : 0) + (Math.floor(v / 14) % 6 === 1 ? 9 : 0), blade: (v) => { const i = Math.floor(v / 7), u = v % 7; return (1 - Math.abs(u - 3) / 3.5) * (14 + rnd(i) * 20); }, leaf: (v) => Math.abs(Math.sin(v * 0.13)) * 15 + Math.abs(Math.sin(v * 0.31 + 1)) * 6, rock: (v) => { const i = Math.floor(v / 17), u = (v % 17) / 17, a = rnd(i) * 26, b = rnd(i + 1) * 26; return a + (b - a) * u + (i % 2 ? (1 - Math.abs(u - 0.5) * 2) * 13 : 0); }, gust: (v) => { const i = Math.floor(v / 5); return rnd(i * 7) ** 2 * 64; }, drift: (v) => Math.abs(Math.sin(v * 0.055)) * 16 + Math.abs(Math.sin(v * 0.17 + 2)) * 7, wave: (v, t) => Math.sin(v * 0.07 + t * 9) * 8 + Math.sin(v * 0.19 - t * 6) * 3 + 11 };
  // into: how far it has come in, away: how far it has gone out again (both 0 to 1); dir is the way you are walking
  G.sweep = (c, W, H, into, away, mood, dir, t) => {
    const [deep, mid, pale, kind] = LAND[mood] || LAND.town, across = dir === 'l' || dir === 'r', long = across ? W : H, wide = across ? H : W, f = CUT[kind], M2 = 80, step = 1, ease = (v) => (v < 0.5 ? 2 * v * v : 1 - (2 - 2 * v) ** 2 / 2);
    const A = ease(into) * (long + M2), B = ease(away) * (long + M2) - M2 * 0.4 * (away > 0 ? 1 : 0), put = (v, a, b, k) => { a = Math.max(0, Math.round(a)); b = Math.min(long, Math.round(b)); if (b <= a) return; c.fillStyle = k; if (dir === 'r') c.fillRect(W - b, v, b - a, step); else if (dir === 'l') c.fillRect(a, v, b - a, step); else if (dir === 'u') c.fillRect(v, a, step, b - a); else c.fillRect(v, H - b, step, b - a); };
    for (let v = 0; v < wide; v += step) { const e = f(v, t), front = into >= 1 ? long + 99 : A - M2 + e + 22, back = away <= 0 ? -99 : B - f(v + 40, t) + 20; if (front <= back) continue; put(v, back, front, deep); if (into < 1) { put(v, Math.max(back, front - 13 - e * 0.25), front, mid); put(v, Math.max(back, front - 3), front, pale); } if (away > 0) { put(v, back, Math.min(front, back + 13 + f(v + 40, t) * 0.25), mid); put(v, back, Math.min(front, back + 3), pale); } }
    if (kind === 'drift' || kind === 'leaf') for (let i = 0; i < 26; i++) { const d = A - M2 + 34 + rnd(i) * 40, v = Math.floor(rnd(i + 50) * wide); if (into < 1) for (let j = 0; j < 3; j++) put(v + j, d, d + 3, i % 3 ? pale : mid); }
  };
  // the name of the place, on the way in
  G.placard = (c, W, H, name, a, mood) => { const [, mid, pale] = LAND[mood] || LAND.town, w = G.textWidth(name) * 2, x = Math.round(W / 2), y = Math.round(H / 2) - 8, n = Math.round((w / 2 + 14) * a), r = (i, j, q, h, k) => { c.fillStyle = k; c.fillRect(Math.round(i), j, Math.round(q), h); }; if (n < 3) return; r(x - n, y - 9, n * 2, 1, pale); r(x - n, y + 22, n * 2, 1, pale); r(x - n + 6, y - 7, n * 2 - 12, 1, mid); r(x - n + 6, y + 20, n * 2 - 12, 1, mid); for (const s of [-1, 1]) { r(x + s * n - 2, y - 11, 5, 5, pale); r(x + s * n - 1, y - 10, 3, 3, mid); r(x + s * n - 2, y + 20, 5, 5, pale); r(x + s * n - 1, y + 21, 3, 3, mid); } if (a > 0.6) G.text(c, name, x, y, '#fff6d0', '#120c24', true, 2); };

  // ---------- the running order. Times in seconds; `at` answers where everything is
  G.opening = (o) => { // o: man (their figure or null), team size, wild or not
    const T = { slide: 0.9, foe: o.man ? 2.5 : 0.95 }; T.manGo = o.man ? 2.0 : 0; T.cry = T.foe + (o.man ? 0.4 : 0.25); T.meGo = T.cry + 0.55; T.mine = T.meGo + 0.5; T.end = T.mine + 0.6; return { ...o, T, t: 0, end: T.end };
  };
  // a ball of lantern light crossing to where the creature will stand
  G.spark = (r, x0, y0, x1, y1, q, clock) => { if (q <= 0 || q >= 1) return null; const at = (v) => [x0 + (x1 - x0) * v, y0 + (y1 - y0) * v - Math.sin(v * Math.PI) * 26]; for (let i = 7; i > 0; i--) { const v = q - i * 0.035; if (v <= 0) continue; const [x, y] = at(v); r(Math.round(x + Math.sin(clock * 30 + i * 2) * 1.5), Math.round(y), i < 4 ? 2 : 1, i < 4 ? 2 : 1, i < 3 ? '#fff0b0' : i < 5 ? '#f8c050' : '#d07828'); } const [x, y] = at(q).map(Math.round); r(x - 3, y - 1, 7, 3, '#f8c050'); r(x - 1, y - 3, 3, 7, '#f8c050'); r(x - 2, y - 2, 5, 5, '#fff0b0'); r(x - 1, y - 1, 3, 3, '#ffffff'); return [x, y]; };
  // and the light opening up around it
  G.bloom = (r, x, y, q, tall) => { if (q <= 0 || q >= 1) return; const R = out(q) * tall * 0.75, n = 14; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + q, k = i % 2 ? 1 : 0.7, X = Math.round(x + Math.cos(a) * R * k), Y = Math.round(y - tall * 0.42 + Math.sin(a) * R * k * 0.9), z = q < 0.5 ? 3 : q < 0.8 ? 2 : 1; r(X - 1, Y - 1, z, z, i % 3 ? '#fff0b0' : '#ffffff'); } const w = Math.round(tall * 0.5 * (1 - Math.abs(q * 2 - 0.8))); if (w > 0) { r(x - w, y - 1, w * 2, 2, '#fff0b0'); r(x - (w >> 1), y - 2, w, 1, '#ffffff'); } };

  // ---------- catching. The lamp crosses over, the creature steps into it, and the lantern swings: up to three times, once for each time it decides to stay
  const METAL = { lamp: ['#a8b0c0', '#5a6070', '#e8ecf4'], brasslamp: ['#f0b840', '#a86820', '#fff0b0'], silverlamp: ['#d8e8f8', '#7890b8', '#ffffff'], starlamp: ['#c890f0', '#5a3090', '#f0d8ff'] };
  G.smallLamp = (x, X, Y, glass, on, k = 'brasslamp') => { const [a, b] = METAL[k], r = (i, j, w, h, c) => { x.fillStyle = c; x.fillRect(X + i, Y + j, w, h); }; r(3, -2, 4, 1, '#1b1226'); r(2, -1, 1, 2, '#1b1226'); r(7, -1, 1, 2, '#1b1226'); r(1, 1, 8, 2, '#1b1226'); r(2, 1, 6, 1, a); r(1, 3, 8, 6, '#1b1226'); r(2, 3, 6, 5, glass); if (on) r(4, 4, 2, 3, '#ffffff'); r(0, 8, 10, 3, '#1b1226'); r(1, 9, 8, 1, a); r(6, 9, 3, 1, b); };
  const STAR = [6, 5, 5, 4, 4, 5, 6, 7, 7, 2, 2, 1, 1, 1]; // half as wide as each line of the star inside a Star lamp, from its feet up
  G.snare = (held, kind = 'lamp') => {
    const ok = held === 3, swings = ok ? 3 : held + 1, S = 0.72, begin = 1.15, last = begin + swings * S; return {
      t: 0, ok, burst: last, end: last + (ok ? 0.9 : 0.45),
      lit() { return Math.max(0, Math.min(held, Math.floor((this.t - begin) / S + 0.28))); },
      size() { const t = this.t; return t < 0.5 ? 1 : t < 0.85 ? 1 - (t - 0.5) / 0.35 : ok || t < last ? 0 : Math.min(1, (t - last) / 0.25); },
      draw(r, x, y, clock, tint, calm, hx = 74, hy = 158) {
        const t = this.t; if (t < 0.5) { const q = t / 0.5, X = Math.round(hx + (x - hx) * q), Y = Math.round(hy + (y - 22 - hy) * q - Math.sin(q * Math.PI) * 34), [a, b, c] = METAL[kind], flat = Math.floor(t * 14) % 2; for (let i = 1; i < 5; i++) { const v = q - i * 0.05; if (v > 0) r(Math.round(hx + (x - hx) * v), Math.round(hy + (y - 22 - hy) * v - Math.sin(v * Math.PI) * 34), 2, 2, i < 3 ? c : a); } if (kind !== 'lamp') { G.lampArt(r, kind, X - 8, Y - 8, flat); return [X, Y]; } const box = (i, j, w, h, k) => (flat ? r(X + j, Y + i, h, w, k) : r(X + i, Y + j, w, h, k)); box(-5, -7, 10, 14, '#1b1226'); box(-4, -6, 8, 3, a); box(-4, -3, 8, 6, '#ffe9a0'); box(-2, -2, 4, 4, '#ffffff'); box(-4, 3, 8, 3, a); box(2, 3, 2, 3, b); return [X, Y]; } if (t > 0.45 && t < 0.9) G.bloom(r, x, y, (t - 0.45) / 0.45, 46);
        if (!ok && t > last + 0.08) { G.bloom(r, x, y, (t - last) / 0.45, 52); return [x, y - 20]; }
        const k = (t - begin) / S, now = k >= 0 && k < swings ? k - Math.floor(k) : -1, tilt = calm || now < 0 || now > 0.62 ? 0 : Math.sin(now / 0.62 * Math.PI * 2) * 0.34, drop = t < 0.95 ? Math.round((0.95 - t) * 60) : 0, done = ok && t > last, B = '#1b1226', [G1, G2, G3] = METAL[kind];
        const row = (j, a, w, c) => r(Math.round(x + a + tilt * j), y - drop - j, w, 1, c); if (t < 0.62) return [x, y - 20]; r(x - 11, y - 1, 23, 3, '#00000040');
        for (let j = 0; j < 34; j++) { // drawn a line at a time from its foot up, so it can lean
          if (j < 5) { row(j, -10, 21, B); if (j > 0) { row(j, -9, 19, j < 2 ? G2 : G1); if (j === 4) row(j, -9, 19, G3); row(j, 5, 5, G2); } }
          else if (j < 21) { row(j, -8, 17, B); const pulse = done || (now >= 0 && now < 0.3), c = done ? '#fff6d0' : tint; row(j, -7, 15, c); const w = Math.max(1, Math.round((8 - Math.abs(j - 12)) * (pulse ? 0.95 : 0.7 + Math.sin(clock * 9) * 0.06))); if (kind === 'starlamp' && !done) { const s = STAR[j - 6]; if (s) { row(j, -s, s * 2 + 1, '#ffd84a'); if (s > 2 && j > 8 && j < 17) row(j, 3 - s, s * 2 - 5, '#fffbe0'); } } else if (Math.abs(j - 12) < 8) row(j, -(w >> 1), w, '#ffffff'); row(j, -5, 1, G2); row(j, 5, 1, G2); row(j, 7, 1, B); }
          else if (j < 26) { const w = j < 23 ? 21 : 19 - (j - 22) * 4; row(j, -(w >> 1), w, B); if (j < 25) { row(j, -(w >> 1) + 1, w - 2, j < 23 ? G1 : G2); if (j === 22) row(j, -(w >> 1) + 1, w - 2, G3); } }
          else { const q = j - 26, w = Math.round(Math.sqrt(Math.max(0, 1 - (q / 8) ** 2)) * 6); row(j, -w - 1, 2, B); row(j, w, 2, B); if (q > 5) row(j, -w, w * 2, B); }
        }
        for (let i = 0; i < 3; i++) { const on = i < this.lit() || done, X = x - 17 + i * 14, Y = y - 48; if (on) { r(X + 2, Y, 3, 7, B); r(X, Y + 2, 7, 3, B); r(X + 3, Y, 1, 7, '#ffd860'); r(X, Y + 3, 7, 1, '#ffd860'); r(X + 2, Y + 2, 3, 3, '#ffffff'); } else { r(X + 2, Y + 2, 3, 3, B); } }
        if (done) G.bloom(r, x, y - 4, (t - last) / 0.85, 64); return [x, y - 14];
      } };
  };
})(globalThis.GK = globalThis.GK || {});

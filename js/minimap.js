// The little map in the corner, and the big one it opens into. One tile is one dot. Only what you have walked past is drawn:
// the country is kept in squares of four tiles, and a square is uncovered for good once you have had it on your screen.
(function (G) {
  const M = G.MAPS, mix = G.mix, SQ = 4, N = (G.mini = {}), pic = {}, fog = {};
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  // the whole place, a dot to a tile
  N.sheet = (m) => pic[m] ??= (() => {
    const t = M[m].t, w = t[0].length, h = t.length, c = canvas(w, h), x = c.getContext('2d'), mood = G.MOOD[M[m].mood], g = mood.g, dark = mix(g, '#101030', 0.52), road = mix(mood.path, '#ffffff', 0.18), room = M[m].inside;
    t.forEach((r, y) => [...r].forEach((q, X) => {
      let k = mix(g, '#ffffff', 0.1); if (room) k = 'wDOTBVx'.includes(q) ? (q === 'x' ? '#4a4660' : '#b98a5c') : '#c9a070'; else if ('#kqCxX%A'.includes(q)) k = (X + y) % 2 ? dark : mix(dark, '#000020', 0.14); else if ('~12'.includes(q)) k = mix(mood.w, '#101040', 0.12); else if (q === ':' || q === 'b' || q === 'G' || q === 'o') k = mood.pave && q === 'o' ? mix(mood.pave, '#ffffff', 0.1) : road; else if (q === 's') k = '#e4d0a0'; else if (q === 'R') k = mood.roof || '#a8504a'; else if ('HD'.includes(q)) k = '#f0dcb0'; else if ('NW'.includes(q)) k = '#4a4660'; else if (G.GRASS.has(q)) k = mix(g, '#e8f060', 0.26); else if (q === 'l') k = '#f08a3c'; else if (q === 'F') k = mix(g, '#8a5a3c', 0.4);
      x.fillStyle = k; x.fillRect(X, y, 1, 1);
    })); return c;
  })();

  // ---------- what you have seen of it
  const size = (m) => [Math.ceil(M[m].t[0].length / SQ), Math.ceil(M[m].t.length / SQ)];
  const load = (S, m) => { const id = m, was = S.fog?.[m]; if (fog.S === S && fog[id]) return fog[id]; if (fog.S !== S) { for (const k in fog) delete fog[k]; fog.S = S; } const [w, h] = size(m), a = new Uint8Array(w * h); if (was === 'all' || M[m].town || M[m].inside || M[m].exact) a.fill(1); else if (was) for (let i = 0; i < a.length; i++) a[i] = parseInt(was[i >> 2] || '0', 16) >> (i & 3) & 1; return (fog[id] = a); };
  N.see = (S, W, H) => { // called on every step. W and H: how many tiles are on the screen
    const m = S.map, a = load(S, m), [w, h] = size(m), rx = Math.min(13, W / 2 - 1), ry = Math.min(8, H / 2 - 1); let n = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!a[y * w + x] && Math.abs(x * SQ + 2 - S.x) < rx && Math.abs(y * SQ + 2 - S.y) < ry) { a[y * w + x] = 1; n++; }
    if (!n || S.fog?.[m] === 'all') return; let s = ''; for (let i = 0; i < a.length; i += 4) s += (a[i] | (a[i + 1] || 0) << 1 | (a[i + 2] || 0) << 2 | (a[i + 3] || 0) << 3).toString(16); (S.fog ??= {})[m] = s; N.stale = 1;
  };
  N.seen = (S, m, x, y) => { const a = load(S, m), [w] = size(m); return !!a[(y >> 2) * w + (x >> 2)]; };
  N.share = (S, m) => { const a = load(S, m); let n = 0; for (const v of a) n += v; return n / a.length; };

  // the sheet with the unseen parts left dark, kept until something new is seen
  let veil = null; const veiled = (S, m) => { if (veil && veil.m === m && veil.S === S && !N.stale) return veil.c; N.stale = 0; const src = N.sheet(m), a = load(S, m), [w, h] = size(m), c = canvas(src.width, src.height), x = c.getContext('2d'); x.drawImage(src, 0, 0); for (let y = 0; y < h; y++) for (let q = 0; q < w; q++) if (!a[y * w + q]) { x.fillStyle = (q + y) % 2 ? '#1c1840' : '#201c48'; x.fillRect(q * SQ, y * SQ, SQ, SQ); } veil = { m, S, c }; return c; };

  // ---------- marks. z: how many dots across a tile is
  const PIN = { me: ['..k..', '.kwk.', 'kwwwk', '.kkk.'], star: ['..k..', '.kyk.', 'kywyk', '.kyk.', '..k..'], gate: ['kkkk', 'kwwk', 'kwwk', 'kkkk'], foe: ['.k.', 'krk', '.k.'], home: ['..k..', '.krk.', 'krrrk', 'kwwwk', 'kkkkk'], lamp: ['.k.', 'kyk', 'kyk', '.k.'], pal: ['.kk.', 'kccK', 'kccK', '.kk.'] };
  const stamp = (x, rows, X, Y, col = {}) => { const h = rows.length, w = rows[0].length, C = { k: '#17123a', K: '#17123a', w: '#ffffff', y: '#ffd24a', r: '#ff6a5a', c: '#7cd8f0', ...col }; X = Math.round(X - w / 2); Y = Math.round(Y - h / 2); rows.forEach((r, j) => [...r].forEach((q, i) => { if (q !== '.') { x.fillStyle = C[q]; x.fillRect(X + i, Y + j, 1, 1); } })); };
  // which way the arrow for you points
  const me = (x, X, Y, dir, on) => { const R = { u: ['..k..', '.kwk.', 'kwwwk', 'kwkwk', 'kk.kk'], d: ['kk.kk', 'kwkwk', 'kwwwk', '.kwk.', '..k..'], l: ['..kkk', '.kwwk', 'kwwk.', '.kwwk', '..kkk'], r: ['kkk..', 'kwwk.', '.kwwk', 'kwwk.', 'kkk..'] }[dir]; stamp(x, R, X, Y, { w: on ? '#ffffff' : '#ffe070' }); };

  // what there is to mark in a place: ways out, people who want a fight, somewhere to rest, the lamp
  N.marks = (S, has, folk) => { const m = S.map, out = [], done = {}; if (M[m].inside) return out; for (const [k, e] of Object.entries(M[m].exits || {})) { const [x, y] = k.split(',').map(Number), to = e[0], room = M[to]?.inside; if (!N.seen(S, m, x, y)) continue; if (/roost$/.test(to)) out.push({ x, y, k: 'home', n: 'Roost' }); else if (!room && !done[to]) { done[to] = 1; out.push({ x, y, k: 'gate', n: S.been[to] ? M[to].n.replace('The ', '') : 'Somewhere new', to }); } } for (const p of folk) if (p.foe && !has('k_' + p.id) && N.seen(S, m, p.x, p.y)) out.push({ x: p.x, y: p.y, k: 'foe' }); M[m].t.forEach((r, y) => { const x = r.indexOf('L'); if (x >= 0 && N.seen(S, m, x, y)) out.push({ x, y, k: 'lamp', n: 'Lamp' }); }); return out; };

  // o: marks, aim {x,y}, pals, t. Draws the corner one: `z` dots to a tile, middle on you
  N.corner = (cv, S, o) => { const x = cv.getContext('2d'), W = cv.width, H = cv.height, z = 2, src = veiled(S, S.map), cl = (v, n, w) => (w <= n ? (w - n) / 2 : Math.max(0, Math.min(w - n, v))), vw = W / z, vh = H / z, X0 = Math.round(cl(S.x - vw / 2, vw, src.width)), Y0 = Math.round(cl(S.y - vh / 2, vh, src.height)); x.imageSmoothingEnabled = false; x.fillStyle = '#17123a'; x.fillRect(0, 0, W, H); x.drawImage(src, -X0 * z, -Y0 * z, src.width * z, src.height * z);
    const at = (a, b) => [(a - X0) * z + 1, (b - Y0) * z + 1], inn = ([a, b]) => a > 1 && b > 1 && a < W - 2 && b < H - 2; for (const q of o.marks) { const p = at(q.x, q.y); if (inn(p)) stamp(x, PIN[q.k], ...p); } for (const q of o.pals) { const p = at(q.x, q.y); if (inn(p)) stamp(x, PIN.pal, ...p, { c: q.c }); }
    if (o.aim) { let [a, b] = at(o.aim.x, o.aim.y); const far = !inn([a, b]); a = Math.max(4, Math.min(W - 5, a)); b = Math.max(4, Math.min(H - 5, b)); if (!far || o.t % 1 < 0.7) stamp(x, PIN.star, a, b); } me(x, ...at(S.x, S.y), S.dir, o.t % 0.8 < 0.55); };
  // the big one: the whole place, as large as whole dots allow, with the ways out named
  const span = (S, m) => { const a = load(S, m), [w, h] = size(m), W = M[m].t[0].length, H = M[m].t.length; let x0 = w, x1 = 0, y0 = h, y1 = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (a[y * w + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); } const fit = (p, q, n, max) => { p = p * SQ - 3; q = q * SQ + 3; const need = Math.min(max, n) - (q - p); if (need > 0) { p -= need / 2; q += need / 2; } if (p < 0) { q -= p; p = 0; } if (q > max) { p -= q - max; q = max; } return [Math.max(0, Math.round(p)), Math.round(q)]; }; return [fit(x0, x1, 56, W), fit(y0, y1, 40, H)]; }; // as much of it as you have seen, and a little of the dark round that
  N.whole = (S, o, room) => { const src = veiled(S, S.map), [[X0, X1], [Y0, Y1]] = span(S, S.map), w = X1 - X0, h = Y1 - Y0, z = Math.max(2, Math.min(12, Math.floor(Math.min(room[0] / w, room[1] / h)))), c = canvas(w * z, h * z), x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(src, -X0 * z, -Y0 * z, src.width * z, src.height * z); c.dataset.z = z;
    const at = (a, b) => [(a - X0 + 0.5) * z, (b - Y0 + 0.5) * z], edge = (v, n) => Math.max(10, Math.min(n - 10, v)), big = (rows, X, Y, col) => { x.save(); x.translate(Math.round(X), Math.round(Y)); x.scale(2, 2); stamp(x, rows, 0, 0, col); x.restore(); }; for (const q of o.marks) big(PIN[q.k], ...at(q.x, q.y)); for (const q of o.pals) big(PIN.pal, ...at(q.x, q.y), { c: q.c }); if (o.aim) { const [X, Y] = at(o.aim.x, o.aim.y); big(PIN.star, edge(X, w * z), edge(Y, h * z)); } { const [X, Y] = at(S.x, S.y); x.save(); x.translate(Math.round(X), Math.round(Y)); x.scale(2, 2); me(x, 0, 0, S.dir, true); x.restore(); }
    for (const q of o.marks) if (q.n && q.k !== 'lamp') { const [X, Y] = at(q.x, q.y), tw = G.textWidth(q.n); G.text(x, q.n, Math.max(tw / 2 + 3, Math.min(w * z - tw / 2 - 3, X)), Y > h * z - 26 ? Y - 18 : Y + 8, '#ffffff', '#17123a', true); } return c; };

  // ---------- flying: what is seen on the way. Q: { p: 0 to 3, t, im(t), him, mood }
  N.sky = (cx, W, H, Q, eye) => {
    const cl = (v) => Math.max(0, Math.min(1, v)), ez = (v) => { v = cl(v); return v * v * (3 - 2 * v); }, up = cl(Q.p), mid = cl(Q.p - 1), down = cl(Q.p - 2), g = Q.im(Q.t), veil = Q.p < 1 ? ez((up - 0.62) / 0.36) : Q.p < 2 ? 1 : 1 - ez(down / 0.3), P = ['#2a4f9c', '#3f72bc', '#67a0d8', '#9ccbec', '#d4ecf6', '#fbe8c8'];
    if (veil > 0) { cx.globalAlpha = Math.round(veil * 8) / 8; P.forEach((c, i) => { const y = Math.round(H * i / 6); cx.fillStyle = c; cx.fillRect(0, y, W, Math.ceil(H / 6) + 1); if (i) for (let x = 0; x < W; x += 4) { cx.fillRect(x, y - 1, 2, 1); cx.fillRect(x + 2, y - 3, 1, 1); } });
      for (let i = 0; i < 11; i++) { const near = i % 3, v = 60 + near * 95, X = Math.round(W + 60 - ((Q.t * v + i * 97) % (W + 160))), Y = Math.round(H * (0.12 + ((i * 0.37) % 1) * 0.8)), k = 0.7 + near * 0.5, r = (a, b, w, h, c) => { cx.fillStyle = c; cx.fillRect(Math.round(X + a * k), Math.round(Y + b * k), Math.round(w * k), Math.max(1, Math.round(h * k))); }; r(0, 8, 56, 8, '#ffffff'); r(8, 3, 36, 8, '#ffffff'); r(16, 0, 17, 5, '#ffffff'); r(4, 14, 50, 3, '#c4dcf0'); r(-8, 11, 74, 3, '#eef8ff'); }
      for (let i = 0; i < 16; i++) { const y = (i * 53 + 11) % H, X = W - ((Q.t * 520 + i * 131) % (W + 90)); cx.fillStyle = '#ffffff'; cx.globalAlpha = 0.5 * veil; cx.fillRect(Math.round(X), y, 18 + (i * 7) % 26, 1); } cx.globalAlpha = 1; }
    // it swoops in, takes hold of you, and goes; and the same the other way about
    const w = g.width, h = g.height, put = (X, Y, hold, flip) => { X = Math.round(X); Y = Math.round(Y); if (hold) { const q = Q.him; cx.drawImage(q.img, X - q.x, Y + 6 - q.y); } cx.save(); cx.translate(X, Y - 11); if (flip) cx.scale(-1, 1); cx.drawImage(g, -(w >> 1), -Math.round(h * 0.86)); cx.restore(); };
    const [ex, ey] = eye, hang = [ex, ey + 8]; if (Q.p < 1) { if (up < 0.4) { const v = ez(up / 0.4); put(hang[0] - (1 - v) * W * 0.62, hang[1] - 8 - (1 - v) ** 2 * H * 0.75, false, true); } else { const v = (up - 0.4) / 0.6; Q.held = 1; put(hang[0] + v * v * W * 0.5, hang[1] - 4 - v ** 1.6 * H * 0.95, true, true); } }
    else if (Q.p < 2) { Q.held = 1; put(W * (0.28 + 0.36 * mid), H * 0.36 + Math.sin(Q.t * 3.2) * 7, true, true); }
    else if (down < 0.62) { const v = 1 - ez(down / 0.62); Q.held = 1; put(hang[0] - v * W * 0.42, hang[1] - 2 - v ** 1.5 * H * 0.8, true, true); } else { const v = (down - 0.62) / 0.38; Q.held = 0; put(hang[0] + v * v * W * 0.8, hang[1] - 8 - v * v * H * 0.7, false, true); }
  };
})(globalThis.GK = globalThis.GK || {});

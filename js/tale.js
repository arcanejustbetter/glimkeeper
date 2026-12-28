// How the story works. The chapters themselves are in tales1.js to tales4.js; this file knows nothing about what happens in them.
// A chapter is a list of steps, one after another. Each step says what to do (`t`) and how it is done:
//   who: talk to somebody        all: talk to several people, in any order      spots: look at things lying about (trail: they appear one at a time)
//   go: arrive somewhere         near: get close to a place                     chase: something that will not be caught until the last place
//   dig: things buried, warmer and colder     need: a flag that has to be set first      with: who walks behind you
// `run` is what happens. If it answers false (you lost the fight, say) the step is still to do.
// Whoever had already played some of the game when the story arrived starts at the chapter they have got to; the ones before it stay open as extras.
(function (G) {
  const M = G.MAPS, P = G.PEOPLE, L = G.LANDS, DIR = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] }, AROUND = Object.entries(DIR), ANTI = { u: 'd', d: 'u', l: 'r', r: 'l' };
  const TALES = (G.TALES = []), T = (G.tale = {}); let H = null; // H: what game.js lends us
  const S = () => H?.S(), F = () => S().flags, has = (f) => !!S()?.flags[f], wait = (ms) => H.wait(ms), key = (x, y) => x + ',' + y;

  // ---------- where the story has got to ----------
  const at = (c) => F()['t_' + c.id] || 0, done = (c) => has('T_' + c.id), nth = (c) => TALES.indexOf(c), from = () => S().tale?.from ?? 0;
  const owed = (i) => { for (let j = 0; j < i; j++) for (const t of TALES[j].then || []) if (!has(t[0])) return t; return null; }; // the warden or the lamp that has to come first
  const first = () => { for (let i = from(); i < TALES.length; i++) if (!done(TALES[i])) return i; return TALES.length; };
  const main = () => { if (!S()?.tale) return null; const i = first(); return i < TALES.length && !owed(i) ? TALES[i] : null; };
  const open = (c) => !!S()?.tale && !done(c) && (nth(c) < from() || c === main());
  const step = (c) => { const s = c.steps[at(c)]; return s && (!s.need || has(s.need)) ? s : null; };
  const live = () => { if (!S()?.tale) return []; const l = TALES.filter(open).map((c) => [c, step(c)]).filter((q) => q[1]); if (l.length > 1 && l.at(-1)[0] === main()) l.unshift(l.pop()); return l; }; // the main story is always answered first
  const tag = (c, i) => `t_${c.id}_${at(c)}_${i}`, ticked = (c, i) => has(tag(c, i));
  Object.assign(T, { main, open, done, stage: at, from, step, first });
  // where a game that began before there was a story joins it: after the last chapter whose place is already behind it
  T.join = (s) => { const h = (f) => !!s.flags[f], b = s.been || {}; let i = 0; TALES.forEach((c, j) => { if (c.past(h, b)) i = j + 1; }); return i; };

  // ---------- putting people and things down ----------
  const taken = {}, wide = {};
  const ground = (m) => { // every bit of open ground you can walk to
    if (wide[m]) return wide[m]; const t = M[m].t, W = t[0].length, seen = new Uint8Array(W * t.length), q = [], men = new Set(P.filter((p) => p.m === m && !p.moved).map((p) => key(p.x, p.y))), push = (x, y) => { const c = t[y]?.[x]; if (!c || seen[y * W + x] || men.has(key(x, y)) || (G.SOLID.has(c) && !'G12'.includes(c))) return; seen[y * W + x] = 1; q.push([x, y]); };
    const ex = Object.keys(M[m].exits).map((k) => k.split(',').map(Number)); push(...(ex[0] || M[m].in)); for (let i = 0; i < q.length; i++) for (const [, [a, b]] of AROUND) push(q[i][0] + a, q[i][1] + b); return (wide[m] = { seen, W, q });
  };
  const roomy = (m, x, y, solid) => { // open ground, in plain sight, and nobody will be walled in by whatever stands there
    const t = M[m].t, g = ground(m), c = t[y]?.[x], ok = (a, b) => t[b]?.[a] && g.seen[b * g.W + a]; if (!c || !ok(x, y) || G.GRASS.has(c) || 'G12'.includes(c) || t[y + 1]?.[x] === 'R' || taken[m + key(x, y)]) return false;
    if (AROUND.some(([, [a, b]]) => taken[m + key(x + a, y + b)] || M[m].exits[key(x + a, y + b)]) || M[m].exits[key(x, y)]) return false;
    if (G.PICKUPS.some((i) => i[0] === m && i[1] === x && i[2] === y) || P.some((p) => p.m === m && Math.abs(p.x - x) + Math.abs(p.y - y) < 2)) return false;
    let n = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if ((i || j) && ok(x + i, y + j)) n++; return n >= (solid ? 7 : 3);
  };
  const lay = (spec, solid, c) => { if (spec[0][0] === '@') { const q = c.cast[spec[0].slice(1)]; spec = [q.m, q.x + spec[1], q.y + spec[2], spec[3]]; } // ['@win', 3, 0]: three to the right of somebody in the same chapter
    // ['marsh', 0.4, 2]: four tenths of the way through the marsh, second pick. ['brass', 24, 27]: as near to there as there is room
    const [m, a, b, dir] = spec; if (!M[m]) throw Error('no such place as ' + m); if (M[m].inside || M[m].exact || dir === '!') return [m, a, b, dir]; const g = ground(m); let best = null;
    if (a < 2) { const pick = []; for (const [x, y] of g.q) { const d = G.depth(m, x, y); if (Math.abs(d - a) < 0.03 && roomy(m, x, y, true)) pick.push([x, y]); } pick.sort((p, q) => ((p[0] * 7 + p[1] * 13 + b * 31) % 101) - ((q[0] * 7 + q[1] * 13 + b * 31) % 101)); best = pick[0]; }
    else for (let r = 0; r < 16 && !best; r++) for (let j = -r; j <= r && !best; j++) for (let i = -r; i <= r && !best; i++) if (Math.max(Math.abs(i), Math.abs(j)) === r && roomy(m, a + i, b + j, solid)) best = [a + i, b + j];
    if (!best) throw Error('no room at ' + spec); taken[m + key(...best)] = 1; return [m, ...best, dir];
  };
  T.settle = () => {
    for (const c of TALES) {
      for (const [k, q] of Object.entries(c.cast || {})) {
        const [m, x, y] = lay(q.at, true, c), id = `T_${c.id}_${k}`, [a, b] = q.on || [0, 0]; q.id = id; Object.assign(q, { m, x, y });
        P.push({ id, m, x, y, dir: q.dir || 'd', look: q.look, mon: q.mon, mask: q.mask, n: q.n, tale: c, hide: () => !(done(c) ? q.stay : open(c) && at(c) >= a && at(c) <= b && !(c.steps[at(c)]?.joins && ticked(c, k))), talk: async (g) => { const l = done(c) ? (typeof q.stay === 'function' ? q.stay((k) => done(TALES.find((e) => e.id === k))) : q.stay) : q.idle?.[Math.min(at(c) - a, q.idle.length - 1)] || q.idle?.[0]; await g.say(q.n, ...[].concat(l && l !== true ? l : 'Mind how you go.')); } });
      }
      for (const o of c.doors || []) { const [m, x, y] = lay(o.at, true, c); Object.assign(o, { m, x, y, solid: 1, xtra: 1 }); const to = [].concat(o.to)[0], ex = M[to]; for (const k of [].concat(o.to)) if (M[k].out) M[k].exits[M[k].out] = [m, x, y + 1]; o.run ||= async (g) => { if (o.words) await g.say('', ...o.words); await H.passTo(to, ...ex.in, o.how || 'door'); }; }
      for (const s of c.steps) {
        for (const o of s.spots || []) { const [m, x, y] = lay(o.at, o.solid, c); Object.assign(o, { m, x, y }); }
        if (s.near) s.near = lay(s.near, 0, c); if (s.chase) s.chase.path = s.chase.path.map((q) => lay(q)); if (s.dig) s.dig.at = s.dig.at.map((q) => lay(q)); for (const k in s.put || {}) s.put[k] = lay(s.put[k], true);
        if (s.warm) s.warm.to = lay(s.warm.to);
      }
    }
  };
  // somebody named in a chapter: one of its own cast, or anybody who lives in the world
  const person = (c, k) => { const q = c?.cast?.[k]; return P.find((p) => p.id === (q ? q.id : k)); };
  T.who = person; const LOOKS = {}; T.look = (n) => { if (!(n in LOOKS)) { for (const c of TALES) for (const q of Object.values(c.cast || {})) if (q.n === n) LOOKS[n] = q; LOOKS[n] ||= Object.values(T.FACES || {}).find((q) => q.n === n) || null; } return LOOKS[n]; };
  T.where = (p) => { for (const [, s] of live()) if (s.put?.[p.id]) return { ...p, x: s.put[p.id][1], y: s.put[p.id][2], dir: s.put[p.id][3] || p.dir }; return p; };

  // ---------- doing a step ----------
  let g = null, hurry = 0; const ACTORS = new Map(); let lens = null, bars = 0, wantBars = 0, pic = null, dusk = 0, wantDusk = 0, shake = 0;
  const clear = () => { ACTORS.clear(); lens = null; wantBars = 0; pic = null; wantDusk = 0; };
  T.calm = clear;
  const go = async (c, fn) => { try { return await fn(g, c); } finally { clear(); } };
  const onward = async (c) => {
    const n = at(c) + 1; F()['t_' + c.id] = n; hurry = 1.6; T.walked = 0; H.fx('note'); if (n >= c.steps.length) { F()['T_' + c.id] = 1; await finish(c); } H.save(); };
  const finish = async (c) => {
    const pay = c.pay || {}, I = G.ITEMS, got = Object.entries(pay).filter(([k]) => k !== 'shells').map(([k, n]) => { g.give(k, n); return `${n > 1 ? n + ' × ' : ''}${I[k].n}`; }); if (pay.shells) { g.shells(pay.shells); got.unshift(`${pay.shells} shells`); }
    H.fx('win'); await g.say('', `${c.n}: finished.${got.length ? ` You get ${got.length > 1 ? got.slice(0, -1).join(', ') + ' and ' + got.at(-1) : got[0]}.` : ''}`); H.save();
  };
  T.talk = async (id) => { // was this person waiting for you?
    for (const [c, s] of live()) {
      if (s.who && person(c, s.who)?.id === id) { if ((await go(c, s.run)) !== false) await onward(c); return true; }
      if (s.all) for (const k in s.all) if (person(c, k)?.id === id && !ticked(c, k)) { if ((await go(c, s.all[k])) === false) return true; F()[tag(c, k)] = 1; H.fx('note'); if (Object.keys(s.all).every((q) => ticked(c, q))) { if (s.run && (await go(c, s.run)) === false) delete F()[tag(c, k)]; else await onward(c); } H.save(); return true; }
    }
    const w = T.gated(id); if (w) { await g.say(P.find((p) => p.id === id).n, ...w); return true; }
    return false;
  };
  // wardens have other things on their minds until the trouble in their own town is dealt with
  T.gated = (id) => { const c = main(); if (!c) return null; for (let i = from(); i < TALES.length; i++) { const q = TALES[i]; if (q.gate?.[0] === id && !has('k_' + id) && !done(q) && !(q.gate[2] && at(q) >= q.gate[2])) return q === c || nth(q) >= nth(c) ? q.gate[1] : null; } return null; };
  const doorsOn = (c) => (c.doors || []).filter((o) => at(c) >= o.on[0] && at(c) <= o.on[1]);
  const spotsOn = (m) => live().flatMap(([c, s]) => { let l = (s.spots || []).map((o, i) => ({ o, i, c, s, off: ticked(c, i) })); if (s.trail) { const n = l.findIndex((q) => !q.off); l = l.slice(0, n + 1); } l.push(...doorsOn(c).map((o) => ({ o, i: 'door', c, s, off: false }))); return l.filter((q) => q.o.m === m && (!q.off || q.o.keep || s.keep)); });
  T.at = (x, y) => spotsOn(S().map).find((q) => q.o.x === x && q.o.y === y && (!q.off || q.s.until || q.o.xtra)); T.solid = (x, y) => spotsOn(S().map).some((q) => q.o.solid && q.o.x === x && q.o.y === y);
  T.touch = async ({ o, i, c, s }) => {
    const n = at(c), r = await go(c, async () => { if (o.say) await g.say('', ...o.say); return o.run ? o.run(g, c) : true; }); if (r === false || at(c) !== n || i === 'door') return H.save();
    if (!o.xtra) F()[tag(c, i)] = 1; H.fx('note');
    if (s.until ? s.until(g, c) : s.spots.every((q, j) => q.xtra || ticked(c, j))) { if (s.run && (await go(c, s.run)) === false) { delete F()[tag(c, i)]; return H.save(); } await onward(c); } H.save();
  };
  // buried things: how warm you are, 0 to 1
  const buried = () => { for (const [c, s] of live()) if (s.dig) { const l = s.dig.at.map((q, i) => ({ c, s, i, q })).filter(({ i, q }) => q[0] === S().map && !ticked(c, i)); if (l.length) return l.sort((a, b) => Math.hypot(a.q[1] - S().x, a.q[2] - S().y) - Math.hypot(b.q[1] - S().x, b.q[2] - S().y))[0]; } return null; };
  T.dig = (x, y) => { const b = buried(); if (!b) return null; const d = Math.min(Math.hypot(b.q[1] - x, b.q[2] - y), Math.hypot(b.q[1] - S().x, b.q[2] - S().y)); return d > 1.5 ? null : async () => { H.fx('earth'); const n = at(b.c); if ((await go(b.c, (g) => b.s.dig.found[b.i](g))) === false) return; F()[tag(b.c, b.i)] = 1; if (b.s.dig.at.every((_, i) => ticked(b.c, i)) && at(b.c) === n) { if (b.s.run && (await go(b.c, b.s.run)) === false) delete F()[tag(b.c, b.i)]; else await onward(b.c); } H.save(); }; };

  // ---------- things that happen without being asked ----------
  let soon = null; // set by the clock: caught by a guard, struck by lightning
  T.due = () => {
    const s = S(); if (!s) return null; if (!s.tale) return has('starter') ? T.catchUp : null; if (soon) { const f = soon; soon = null; return f; }
    for (const [c, q] of live()) {
      const run = (fn) => async () => { if ((await go(c, fn)) !== false) await onward(c); else if (q.near) T.shy = key(s.x, s.y) + s.map; };
      if (q.come === s.map && nth(c) >= from() && !M[s.map].inside) return run((g) => q.run(g, 'come'));
      if (q.paces && q.on === s.map && T.walked >= q.paces) return async () => { T.walked = 0; await run(q.run)(); };
      if (q.go && [].concat(q.go).includes(s.map)) return run(q.run || (() => {}));
      if (q.near && q.near[0] === s.map && Math.abs(q.near[1] - s.x) + Math.abs(q.near[2] - s.y) <= (q.r || 3) && T.shy !== key(s.x, s.y) + s.map) return run(q.run);
      if (q.chase) { const n = F()[tag(c, 'c')] || 0, [m, x, y] = q.chase.path[n]; if (m === s.map && Math.abs(x - s.x) + Math.abs(y - s.y) <= (n < q.chase.path.length - 1 ? 3 : 1)) return n < q.chase.path.length - 1 ? async () => { const a = put('_', q.chase, x, y); H.fx('miss'); a.hot = 1; const w = way(s.map, x, y, q.chase.path[n + 1][1], q.chase.path[n + 1][2]); F()[tag(c, 'c')] = n + 1; await march(a, w.slice(0, 9), 11); if (q.chase.taunt?.[n]) await g.say('', q.chase.taunt[n]); clear(); H.save(); } : run(q.run); }
      if (q.warm && q.warm.to[0] === s.map && Math.abs(q.warm.to[1] - s.x) + Math.abs(q.warm.to[2] - s.y) <= 2) return run(q.run);
    }
    return null;
  };

  // ---------- finding the way ----------
  const pass = (x, y) => { const c = H.tile(x, y); return c && !G.SOLID.has(c); };
  const FERRY = { saltmere: ['brass', 'fisher'], brass: ['saltmere', 'cassb'], vesper: ['briar', 'obol'], briar: ['vesper', 'obolb'] };
  const hop = (to) => { const now = S().map, seen = { [now]: null }, q = [now]; for (let i = 0; i < q.length; i++) { const a = q[i]; if (a === to) break; const next = Object.entries(M[a].exits).map(([k, e]) => [e[0], k]); if (FERRY[a] && has('sailed')) next.push([FERRY[a][0], '@' + FERRY[a][1]]); for (const [b, k] of next) if (!(b in seen)) { seen[b] = [a, k]; q.push(b); } } if (!(to in seen)) return null; let b = to; while (seen[b] && seen[b][0] !== now) b = seen[b][0]; if (!seen[b]) return null; const k = seen[b][1]; if (k[0] === '@') { const p = P.find((q) => q.id === k.slice(1)); return [p.x, p.y]; } return k.split(',').map(Number); };
  let field = null; const flood = (tx, ty) => { const t = M[S().map].t, W = t[0].length, id = [S().map, tx, ty, S().tide, Object.keys(F()).length].join(); if (field?.id === id) return field; const d = new Int32Array(W * t.length).fill(-1), q = [[tx, ty]], ex = M[S().map].exits; d[ty * W + tx] = 0; for (let i = 0; i < q.length; i++) { const [x, y] = q[i], n = d[y * W + x]; for (const [, [a, b]] of AROUND) { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= W || Y >= t.length || d[Y * W + X] >= 0 || !pass(X, Y) || ex[key(X, Y)]) continue; d[Y * W + X] = n + 1; q.push([X, Y]); } } return (field = { id, d, W }); };
  const way = (m, x, y, tx, ty) => { const f = flood(tx, ty), out = []; for (let n = f.d[y * f.W + x]; n > 0; ) { const s = AROUND.find(([, [a, b]]) => f.d[(y + b) * f.W + x + a] === n - 1); if (!s) break; out.push(s[0]); x += s[1][0]; y += s[1][1]; n--; } return out; };
  // what the arrow points at: [map, x, y], or nothing when finding it is the whole idea
  const beside = (m, x, y) => [m, x, y];
  T.aim = (blind, only) => { const a = target(blind, only); if (!a || a[0] === S().map || hop(a[0])) return a; for (const [c] of live()) for (const o of doorsOn(c)) if ([].concat(o.to).includes(a[0])) return [o.m, o.x, o.y]; return null; };
  const target = (blind, only) => {
    const c = only || T.track(), s = c && step(c), pos = (p) => { const q = T.where(p), mv = p.moved && has('k_' + p.id); return beside(p.m, mv ? p.moved[0] : q.x, mv ? p.moved[1] : q.y); };
    if (!s) { const t = c ? c.steps[at(c)]?.aim : owed(first()); if (!t) return null; const a = c ? t : t[1]; if (typeof a === 'string') { const p = P.find((q) => q.id === a); return p ? pos(p) : null; } if (a[1] === 'L' || a[1] === 'P') { for (let y = 0; y < M[a[0]].t.length; y++) for (let x = 0; x < M[a[0]].t[y].length; x++) if (M[a[0]].t[y][x] === a[1] && !(a[1] === 'P' && has(`p_${x},${y}`))) return [a[0], x, y]; return null; } return a; }
    if (s.blind && !blind) return s.spots && !s.spots.some((o) => o.m === S().map) ? [s.spots[0].m, s.spots[0].x, s.spots[0].y] : null; if (s.who) { const p = person(c, s.who); return p && pos(p); }
    const near = (l) => l.sort((a, b) => (a[0] === S().map ? 0 : 1e4) + Math.hypot(a[1] - S().x, a[2] - S().y) - (b[0] === S().map ? 0 : 1e4) - Math.hypot(b[1] - S().x, b[2] - S().y))[0];
    if (s.all) return near(Object.keys(s.all).filter((k) => !ticked(c, k)).map((k) => pos(person(c, k)))); if (s.spots) { const l = s.spots.map((o, i) => [o, i]).filter(([o, i]) => !o.xtra && !ticked(c, i)).map(([o]) => [o.m, o.x, o.y]); return s.trail ? l[0] : near(l); }
    if (s.paces) return pos(person(c, s.to)); if (s.near) return s.near.slice(0, 3); if (s.warm) return s.warm.to.slice(0, 3); if (s.chase) return s.chase.path[F()[tag(c, 'c')] || 0].slice(0, 3); if (s.dig) return blind || s.dig.at[0][0] !== S().map ? near(s.dig.at.filter((_, i) => !ticked(c, i)).map((q) => q.slice(0, 3))) : null; if (s.go) { const m = [].concat(s.go)[0]; const e = M[m]; return [m, ...(e.arrive && !Array.isArray(e.arrive) ? Object.values(e.arrive)[0] : e.arrive || Object.keys(e.exits)[0].split(',').map(Number))]; }
    return null;
  };
  // which chapter is on the card: an extra you have started, if this is where it happens, or else the main one
  T.track = () => { if (!S()?.tale) return null; { const f = S().follow, c = f && TALES.find((q) => q.id === f); if (c) { if (open(c)) return c; delete S().follow; } } const m = S().map.split('_')[0], now = main(); if (now && [now.home, ...(now.also || [])].includes(m)) return now; const e = TALES.find((c) => nth(c) < from() && open(c) && at(c) > 0 && [c.home, ...(c.also || [])].includes(m)); return e || now; };
  const count = (c, s) => { const l = s.all ? Object.keys(s.all) : s.dig ? s.dig.at.map((_, i) => i) : s.spots && !s.until ? s.spots.map((o, i) => (o.xtra ? null : i)).filter((i) => i !== null) : []; return l.length > 1 ? `${l.filter((k) => ticked(c, k)).length} of ${l.length}` : ''; };
  // where the arrow leads: the spot in this place to make for, whether that is the end of it, and how many steps away it is
  T.point = () => { if (!S()?.tale) return null; const s = S(), a = T.aim(); if (!a) return null; const here = a[0] === s.map, q = here ? [a[1], M[s.map].t[a[2] + 1]?.[a[1]] === 'T' ? a[2] + 2 : a[2]] : hop(a[0]); if (!q || q[0] === undefined) return null; const f = flood(q[0], q[1]), d = f.d[s.y * f.W + s.x]; let next = null; if (!here) { const e = M[s.map].exits[key(q[0], q[1])]; next = e ? e[0] : a[0]; } return { x: q[0], y: q[1], here, to: a[0], next, steps: d > 0 ? d : Math.abs(q[0] - s.x) + Math.abs(q[1] - s.y) }; };
  T.tied = () => live().some(([, q]) => q.warm && q.warm.to[0] === S().map || q.guards === S().map); // things you cannot fly away from in the middle
  T.card = () => { const c = T.track(); if (!S()?.tale) return null; const s = c && c.steps[at(c)]; if (!s || (s.need && !has(s.need))) { const t = owed(first()); return !c && first() >= TALES.length ? null : { n: c ? c.n : 'Next', t: G.goal0(has), c: '', no: c ? nth(c) + 1 : 0, place: c?.place || '' }; } return { n: c.n, t: s.t, c: count(c, s), no: nth(c) + 1, of: TALES.length, place: c.place, at: at(c), steps: c.steps.length, side: nth(c) < from(), blind: !!s.blind }; };
  G.goal0 = G.goal; G.goal = (h) => { if (!S()?.tale) return G.goal0(h); const c = main(), s = c && c.steps[at(c)]; return s && (!s.need || h(s.need)) ? s.t : G.goal0(h); };

  // ---------- people who come and go in a scene ----------
  const free = (x, y) => pass(x, y) && !H.folk().some((p) => p.x === x && p.y === y) && !T.solid(x, y) && !M[S().map].exits[key(x, y)];
  const put = (id, q, x, y, dir = 'd') => { const a = { id, look: q.look, mon: q.mon, orb: q.orb, art: q.art, x, y, px: x, py: y, dir, q: [], v: 5, t: 0 }; ACTORS.set(id, a); return a; };
  const march = (a, dirs, v = 5.5) => new Promise((r) => { if (G.fast || !dirs.length) { for (const d of dirs) { a.x += DIR[d][0]; a.y += DIR[d][1]; a.dir = d; } a.px = a.x; a.py = a.y; return r(); } a.v = v; a.q = [...dirs]; a.end = r; });
  const spread = (x0, y0, far) => { const from = { [key(x0, y0)]: null }, q = [[x0, y0, 0]]; for (let i = 0; i < q.length; i++) { const [x, y, n] = q[i]; if (n >= far) break; for (const [d, [a, b]] of AROUND) { const X = x + a, Y = y + b; if (key(X, Y) in from || !free(X, Y)) continue; from[key(X, Y)] = [x, y, d]; q.push([X, Y, n + 1]); } } return { from, q }; };
  T.acting = (id) => ACTORS.has(id) || [...ACTORS.values()].some((a) => a.of === id);
  const cast = (id) => { const c = T.track(); return person(c, id) || person(null, id); };
  const act = { // what a chapter can do besides talk
    come: async (id, q) => { q ||= T.FACES[id]; const p = P.find((x) => x.id === id), s = S(); wantBars = 1; if (G.fast) return; const { from, q: l } = spread(s.x, s.y, 8), [x, y] = l[l.length - 1]; const path = []; let k = [x, y]; const a = put(id, q || p, x, y); if (x === s.x && y === s.y) { a.x = a.px = s.x; ACTORS.delete(id); return; } while (from[key(...k)]) { const [a2, b2, d] = from[key(...k)]; path.push(ANTI[d]); k = [a2, b2]; } const last = path.pop(); H.fx('alert'); a.say = ['!', 0.9]; await march(a, path, 6.5); a.dir = last; s.dir = ANTI[last]; await wait(160); },
    enter: async (id, spec, walk = '', q) => { const p = cast(id); const a = put(id, q || T.FACES[id] || p, spec[0], spec[1], spec[2] || 'd'); a.of = p?.id; wantBars = 1; await march(a, [...walk]); },
    walk: async (id, dirs, v) => { let a = ACTORS.get(id); if (!a) { const p = H.folk().find((q) => q.id === (cast(id)?.id || id)); if (!p) return; a = put(id, p, p.x, p.y, p.dir); a.of = p.id; } wantBars = 1; await march(a, [...dirs], v); },
    leave: async (id, v = 6) => { if (G.fast) return ACTORS.delete(id); let a = ACTORS.get(id); if (!a) { const p = H.folk().find((q) => q.id === (cast(id)?.id || id)); if (!p) return; a = put(id, p, p.x, p.y, p.dir); a.of = p.id; } const { from, q } = spread(a.x, a.y, 10), dirs = []; let k = q[q.length - 1].slice(0, 2); while (from[key(...k)]) { const [x, y, d] = from[key(...k)]; dirs.unshift(d); k = [x, y]; } await march(a, dirs, v); a.gone = 1; },
    face: (id, d) => { const a = ACTORS.get(id); if (a) a.dir = d; }, emote: async (id, e) => { const p = id === 'me' ? null : ACTORS.get(id) || H.folk().find((q) => q.id === (cast(id)?.id || id)); T.bubble = { p, e, t: 1.1 }; H.fx(e === '!' ? 'alert' : 'note'); await wait(850); },
    look: async (x, y) => { if (x === undefined) { lens = lens && { ...lens, back: 1 }; return wait(500); } if (Array.isArray(x)) [, x, y] = x; lens = { x, y, k: lens?.k || 0, ox: lens?.ox, oy: lens?.oy }; wantBars = 1; await wait(900); },
    shake: (n = 3) => { shake = n; H.fx('earth'); }, dark: (n = 0.6) => { wantDusk = n; return wait(500); }, pause: (ms) => wait(ms),
    pic: async (id, ...lines) => { if (!G.fast) pic = { id, t: 0, k: 0 }; await wait(900); if (lines.length) await g.say('', ...lines); }, nopic: async () => { if (pic) pic.out = 1; await wait(500); pic = null; },
    // a fight that belongs to the story. 'kelpony 38, gullible 39'. True if you won
    duel: async (name, team, smart) => { const here = [...ACTORS]; clear(); const t = team.split(',').map((q) => { let [s, l] = q.trim().split(' '); for (let i = 0; i < 2; i++) { const n = G.SPECIES[s]?.grow; if (n && +l >= n[1]) s = n[0]; } if (!G.SPECIES[s]) throw Error('no Glim called ' + s); return [s, +l]; }); const won = (await g.fight(t, 'keeper', name, smart || 0)) === 'win'; if (won) for (const [k, a] of here) ACTORS.set(k, a); return won; },
    // one right answer. Wrong ones get a reply and another go. `wrong` can be one line, or one for each choice
    riddle: async (n, q, opts, right, wrong) => { for (;;) { const k = G.fast ? right : await g.ask(n, q, opts); if (k === right) return; await g.say(n, ...[].concat(Array.isArray(wrong) ? wrong[k] : wrong)); } },
    go: (m, x, y, how) => H.passTo(m, x, y, how), page: (c) => T.leaf(c), echo: (seq, n) => H.echo(seq, n), done: (id) => done(TALES.find((c) => c.id === id)),
  };
  T.bind = (h) => { H = h; g = T.g = { ...h.api, ...act }; };

  // ---------- who walks behind you ----------
  let trail = []; T.moved = (x, y) => { trail.unshift([x, y, S().dir]); trail.length = Math.min(trail.length, 12); T.idle = 0; T.walked = (T.walked || 0) + 1; breath(); };
  T.entered = () => { trail = []; T.idle = 0; T.shy = ''; field = null; T.air = M[S().map].air ? M[S().map].air.n : null; strikes = []; men = null; heat = null; };
  const party = () => live().flatMap(([c, s]) => { const w = typeof s.with === 'function' ? s.with((k) => ticked(c, k)) : s.with; return w && (nth(c) >= from() || c === T.track()) ? w.map((k) => (typeof k === 'string' ? c.cast?.[k] || T.FACES[k] : k)) : []; });
  T.party = party;

  // ---------- holding your breath, and keeping something warm ----------
  let heat = null, strikes = [], men = null;
  const breath = () => {
    const s = S(), A = M[s.map].air; if (A) { const c = H.tile(s.x, s.y); if (A.at.some(([x, y]) => Math.abs(x - s.x) + Math.abs(y - s.y) <= 1)) { if (T.air < A.n) H.fx('heal'); T.air = A.n; } else if (--T.air <= 0) soon = async () => { H.fx('dim'); await g.say('', 'Your lungs give up before you do. You kick for the last place that had air in it.'); H.enter(s.map, ...A.back); }; else if (T.air < 6) H.fx('bump'); void c; }
    for (const [c, q] of live()) if (q.warm && q.warm.to[0] === s.map) { const v = vents(c, q); heat ??= q.warm.n; if (v.some(([x, y]) => Math.abs(x - s.x) + Math.abs(y - s.y) <= 1)) { if (heat < q.warm.n) H.fx('ember'); heat = q.warm.n; F()['tw_' + c.id] = key(s.x, s.y); } else if (--heat <= 0) { heat = q.warm.n; const [x, y] = (F()['tw_' + c.id] || key(...v[0])).split(',').map(Number); soon = async () => { H.fx('dim'); await g.say('', ...q.warm.cold); H.enter(s.map, x, y); }; } }
  };
  const vents = (c, q) => { if (q.warm.v) return q.warm.v; const A = person(c, q.warm.from), d = way(S().map, A.x, A.y, q.warm.to[1], q.warm.to[2]), v = [[A.x, A.y]]; let x = A.x, y = A.y; d.forEach((k, i) => { x += DIR[k][0]; y += DIR[k][1]; if (i % q.warm.gap === q.warm.gap - 1 && i < d.length - 6) v.push([x, y]); }); return (q.warm.v = v); };

  // ---------- the clock ----------
  const GUARD = 2.1; // tiles a second
  T.tick = (dt, busy) => {
    const s = S(); if (!s) return; T.idle = (T.idle || 0) + dt; hurry = Math.max(0, hurry - dt); bars += (wantBars - bars) * Math.min(1, dt * 7); dusk += (wantDusk - dusk) * Math.min(1, dt * 4); shake = Math.max(0, shake - dt * 5); if (T.bubble && (T.bubble.t -= dt) <= 0) T.bubble = null; if (pic) { pic.t += dt; pic.k = pic.out ? Math.max(0, pic.k - dt * 2.4) : Math.min(1, pic.k + dt * 1.6); }
    if (lens) { lens.k = lens.back ? Math.max(0, lens.k - dt * 2.4) : Math.min(1, lens.k + dt * 1.5); if (lens.back && !lens.k) lens = null; }
    for (const a of ACTORS.values()) { a.t += dt; if (a.say && (a.say[1] -= dt) <= 0) a.say = null; if (!a.q.length) continue; let go = dt * a.v; while (go > 0 && a.q.length) { const d = a.q[0], [dx, dy] = DIR[d]; a.dir = d; const left = Math.abs(a.x + dx - a.px) + Math.abs(a.y + dy - a.py), n = Math.min(go, left); a.px += dx * n; a.py += dy * n; go -= n; if (n >= left - 1e-6) { a.x += dx; a.y += dy; a.px = a.x; a.py = a.y; a.q.shift(); } } if (!a.q.length) { a.end?.(); a.end = null; if (a.gone) ACTORS.delete(a.id); } }
    if (G.fast || busy) return;
    const w = live().find(([, q]) => q.guards === s.map)?.[1]; // people on patrol, who must not see you
    if (w) { men ||= M[s.map].guards.map((o) => ({ path: o.path, i: 0, x: o.path[0][0], y: o.path[0][1], dir: 'd', look: o.look, rest: 0 })); for (const o of men) { if (o.rest > 0) { o.rest -= dt; } else { const [tx, ty] = o.path[(o.i + 1) % o.path.length], dx = Math.sign(tx - o.x), dy = dx ? 0 : Math.sign(ty - o.y), n = dt * GUARD; if (dx) { o.dir = dx > 0 ? 'r' : 'l'; o.x += dx * Math.min(n, Math.abs(tx - o.x)); } else if (dy) { o.dir = dy > 0 ? 'd' : 'u'; o.y += dy * Math.min(n, Math.abs(ty - o.y)); } if (Math.abs(tx - o.x) + Math.abs(ty - o.y) < 0.01) { o.x = tx; o.y = ty; o.i = (o.i + 1) % o.path.length; o.rest = 0.7; } } if (!soon && sight(o).some(([x, y]) => x === s.x && y === s.y)) { o.saw = 1; soon = async () => { H.fx('alert'); o.say = ['!', 1]; await wait(650); await g.say('', pick(['"Oi!" You are walked back to the door by the collar.', 'A lantern swings round and finds you. Out you go.', '"And where do you think you are going?" Not that way, it turns out.'])); H.enter(s.map, ...M[s.map].back); }; } } } else men = null;
    const b = live().find(([, q]) => q.bolts === s.map)?.[1]; // lightning: the ground glows first
    if (b) { T.nextBolt = (T.nextBolt ?? 1) - dt; if (T.nextBolt <= 0) { T.nextBolt = 0.42; for (let i = 0; i < 3; i++) { const x = s.x + Math.round((Math.random() - 0.5) * 9), y = s.y + Math.round((Math.random() - 0.5) * 7); if (pass(x, y) && !strikes.some((q) => q.x === x && q.y === y)) strikes.push({ x, y, t: 0 }); } if (Math.random() < 0.35) strikes.push({ x: s.x, y: s.y, t: 0 }); } for (const q of strikes) { q.t += dt; if (!q.hit && q.t >= 1.05) { q.hit = 1; if (Math.abs(q.x - s.x) + Math.abs(q.y - s.y) < 7) H.fx('bolt'); if (q.x === s.x && q.y === s.y && !soon) soon = async () => { shake = 4; await g.say('', 'Every hair you own stands up, including the ones you were not aware of. You pick yourself up a little way back.'); const k = trail[Math.min(7, trail.length - 1)]; if (k) H.enter(s.map, k[0], k[1]); }; } } strikes = strikes.filter((q) => q.t < 1.4); } else strikes = [];
  };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const sight = (o) => { const out = [], [dx, dy] = DIR[o.dir]; let x = Math.round(o.x), y = Math.round(o.y); for (let i = 0; i < 4; i++) { out.push([x, y]); x += dx; y += dy; if (!pass(x, y)) break; } return out; };
  T.exit = (m, k) => (M[m].maze ? M[m].maze(k, g) : null);

  // ---------- drawing ----------
  const TS = 16;
  T.cam = [0, 0]; T.lens = (cx0, cy0, W, H1, w, h) => { let x = cx0, y = cy0; if (lens) { const e = lens.k * lens.k * (3 - 2 * lens.k), clampTo = (v, W, w) => (w < W ? (w - W) >> 1 : Math.max(0, Math.min(w - W, v))); x += (clampTo(lens.x * TS + 8 - (W >> 1), W, w) - cx0) * e; y += (clampTo(lens.y * TS + 8 - (H1 >> 1), H1, h) - cy0) * e; } if (shake > 0.1) { x += Math.sin(shake * 40) * shake; y += Math.cos(shake * 33) * shake * 0.6; } return (T.cam = [Math.round(x), Math.round(y)]); };
  T.under = (cx, clock, light) => { // on the ground, beneath everybody
    for (const q of strikes) { const k = Math.min(1, q.t / 1.05), X = q.x * TS, Y = q.y * TS; if (!q.hit) { cx.globalAlpha = 0.25 + k * 0.5; cx.fillStyle = '#ffe86a'; const n = Math.round(7 * k); for (let j = -n; j <= n; j++) { const v = Math.round(Math.sqrt(n * n - j * j)); cx.fillRect(X + 8 - v, Y + 9 + Math.round(j * 0.6), v * 2, 1); } cx.globalAlpha = 1; } light(X + 8, Y + 8, q.hit ? 70 : 16 + 16 * k, q.hit ? 1.4 : 0.5, '#fff2a0'); }
    const A = M[S().map].air; if (A) for (const [x, y] of A.at) for (let i = 0; i < 5; i++) { const v = (clock * 0.5 + i / 5) % 1, X = x * TS + 5 + ((i * 7) % 8), Y = y * TS + 13 - v * 20; cx.fillStyle = '#d8fbff'; cx.fillRect(Math.round(X), Math.round(Y), 2, 2); if (!i) light(x * TS + 8, y * TS + 6, 30, 0.7, '#a8f0ff'); }
    for (const [c, q] of live()) if (q.warm && q.warm.to[0] === S().map) for (const [x, y] of [...vents(c, q).slice(1), q.warm.to.slice(1, 3)]) { G.tale.draw?.(cx, 'vent', x * TS, y * TS, clock); light(x * TS + 8, y * TS + 6, 40, 0.8, '#ff9a4a'); }
  };
  const bubble = (cx, X, Y, e) => { const r = (a, b, w, h, c) => { cx.fillStyle = c; cx.fillRect(X + a, Y + b, w, h); }; r(-1, 0, 13, 12, '#1d1430'); r(0, -1, 11, 14, '#1d1430'); r(0, 0, 11, 12, '#fbf0d4'); r(3, 12, 4, 2, '#1d1430'); r(4, 12, 2, 1, '#fbf0d4'); if (e === '!') { r(4, 2, 3, 5, '#c4432f'); r(4, 8, 3, 2, '#c4432f'); } else if (e === '?') { r(3, 2, 5, 2, '#4a62a8'); r(6, 4, 2, 2, '#4a62a8'); r(4, 5, 3, 2, '#4a62a8'); r(4, 8, 2, 2, '#4a62a8'); } else if (e === '<3') { r(2, 3, 3, 3, '#e0506a'); r(6, 3, 3, 3, '#e0506a'); r(2, 5, 7, 2, '#e0506a'); r(3, 7, 5, 1, '#e0506a'); r(4, 8, 3, 1, '#e0506a'); } else for (let i = 0; i < 3; i++) r(2 + i * 3, 5, 2, 2, '#4a4060'); };
  T.ents = (o) => { // things to stand among the people. o: ents, cx, L (a light), clock, orb, foot, px, py, walk, step
    const { ents, cx, L, clock, orb, foot } = o, body = (q, X, Y, dir, st, id) => { if (q.art) return T.draw(cx, q.art, X, Y, clock); if (q.orb) { orb(X + 8, Y + 4 + Math.sin(clock * 3 + X) * 2, q.orb); return; } if (q.mon) { const s = G.live(q.mon, clock, 0, 1); cx.drawImage(s, Math.round(X + 8 - (s.width >> 1)), Math.round(Y + 17 - s.height)); L(X + 8, Y - 6, 44, 0.7, '#ffd890'); return; } foot(X, Y); cx.drawImage(G.person(q.look, dir, st, id), X, Y - 10); };
    for (const q of spotsOn(S().map)) { const X = q.o.x * TS, Y = q.o.y * TS, art = typeof q.o.art === 'function' ? q.o.art(q.off, (f) => F()[f]) : q.o.art; ents.push({ y: Y - (q.o.solid ? 0 : 6), draw: () => { if (art) T.draw(cx, art, X, Y, clock, q.off); if (!q.off && !q.o.mute) { const k = (clock * 1.4 + q.o.x) % 2; if (k < 1) { cx.fillStyle = '#fff6c8'; const h = q.o.tall || 0, z = k < 0.5 ? 1 : 0; cx.fillRect(X + 12, Y - 1 - h, 1, 1 + z * 2); cx.fillRect(X + 11 - z, Y - h, 3 + z * 2, 1); } L(X + 8, Y + 6 - (q.o.tall || 0), 26, 0.55, '#ffe9a0'); } } }); if (/brazier1|chalk/.test(art)) L(X + 8, Y + 2, art === 'chalk' ? 20 : 60, 0.8, '#ffc070'); }
    for (const [c, s] of live()) if (s.chase && s.chase.path[F()[tag(c, 'c')] || 0][0] === S().map && !ACTORS.has('_')) { const [, x, y] = s.chase.path[F()[tag(c, 'c')] || 0]; ents.push({ y: y * TS, late: 1, draw: () => body(s.chase, x * TS, y * TS, 'd', 0, 'x') }); }
    for (const a of ACTORS.values()) { const X = Math.round(a.px * TS), Y = Math.round(a.py * TS), st = a.q.length ? 1 + (Math.floor(a.t * a.v) & 1) * ((a.t * a.v) % 1 < 0.6 ? 1 : 0) : 0; ents.push({ y: a.py * TS + 0.05, draw: () => { body(a, X, Y, a.dir, st, a.of || a.id); if (a.say) bubble(cx, X + 3, Y - 26, a.say[0]); } }); if (!a.orb && !a.mon && !a.art) L(X + 8, Y + 4, 40, 0.5, '#ffd8a0'); }
    party().forEach((q, i) => { const a = trail[i], b = trail[i + 1] || a; if (!a) return; const p = o.walk ? o.walk.p : 1, X = Math.round((b[0] + (a[0] - b[0]) * p) * TS), Y = Math.round((b[1] + (a[1] - b[1]) * p) * TS); ents.push({ y: Y - 0.1 - i * 0.01, late: q.orb ? 1 : 0, draw: () => body(q, X, Y, a[0] > b[0] ? 'r' : a[0] < b[0] ? 'l' : a[1] < b[1] ? 'u' : a[1] > b[1] ? 'd' : a[2], o.walk && o.walk.p < 0.6 ? 1 + ((o.step + i) & 1) : 0, q.id || q.n) }); });
    if (men) for (const m of men) ents.push({ y: m.y * TS, draw: () => { const X = Math.round(m.x * TS), Y = Math.round(m.y * TS); foot(X, Y); cx.drawImage(G.person(m.look, m.dir, m.rest > 0 ? 0 : 1 + (Math.floor(clock * 4) & 1), 'guard'), X, Y - 10); L(X + 8, Y, 54, 0.8, '#ffd070'); if (m.say) bubble(cx, X + 3, Y - 26, '!'); } });
    for (const q of strikes) if (q.hit) ents.push({ y: q.y * TS + 1, draw: () => { let X = q.x * TS + 8; const Y = q.y * TS + 9; for (let y = Y; y > Y - 130; y -= 8) { const n = X + (((y * 37 + q.x * 11) % 9) - 4); cx.fillStyle = '#9ad8ff'; cx.fillRect(Math.min(X, n) - 1, y - 8, Math.abs(n - X) + 4, 8); cx.fillStyle = '#ffffff'; cx.fillRect(Math.min(X, n), y - 8, 2, 8); X = n; } } });
    if (T.bubble) { const b = T.bubble.p, X = b ? Math.round((b.px ?? b.x) * TS) : o.px, Y = b ? Math.round((b.py ?? b.y) * TS) : o.py; ents.push({ y: 1e6, draw: () => bubble(cx, X + 3, Y - 27, T.bubble?.e) }); }
    for (const p of H.folk()) if (p.mask) ents.push({ y: p.y * TS + 0.02, draw: () => { const X = p.x * TS, Y = p.y * TS, r = (a, b, w, h, c) => { cx.fillStyle = c; cx.fillRect(X + a, Y + b, w, h); }, [k, c, d] = p.mask; r(3, -2, 10, 5, '#1d1430'); r(4, -1, 8, 3, c); r(4, -1, 8, 1, d); r(5, 0, 2, 1, '#1d1430'); r(9, 0, 2, 1, '#1d1430'); if (k === 'beak') { r(7, 1, 2, 3, '#f0a030'); r(7, 3, 2, 1, '#a85a18'); } if (k === 'ears') { r(2, -9, 3, 5, '#1d1430'); r(11, -9, 3, 5, '#1d1430'); r(3, -8, 1, 4, c); r(12, -8, 1, 4, c); } if (k === 'horns') { r(1, -6, 3, 3, c); r(12, -6, 3, 3, c); r(1, -8, 1, 2, d); r(14, -8, 1, 2, d); } if (k === 'feelers') { r(4, -12, 1, 6, '#1d1430'); r(11, -12, 1, 6, '#1d1430'); r(3, -13, 2, 2, d); r(11, -13, 2, 2, d); } if (k === 'moon') { r(6, -9, 5, 1, d); r(5, -8, 3, 3, d); r(6, -5, 5, 1, d); } } });
    const marks = new Set(); for (const [c, s] of live()) { if (nth(c) < from() && at(c) > 0 && c !== T.track()) continue; for (const k of s.who ? [s.who] : Object.keys(s.all || {}).filter((k) => !ticked(c, k))) { const p = person(c, k); if (p) marks.add(p.id); } }
    for (const p of H.folk()) if (marks.has(p.id)) { const X = p.x * TS + 5, h = p.mon ? 46 : 24, Y = p.y * TS - h + (Math.floor(clock * 2.4) % 2); ents.push({ y: 1e5, draw: () => { cx.fillStyle = '#1d1430'; cx.fillRect(X - 1, Y - 1, 6, 11); cx.fillStyle = '#ffd24a'; cx.fillRect(X, Y, 4, 6); cx.fillRect(X, Y + 7, 4, 2); cx.fillStyle = '#fff6c8'; cx.fillRect(X, Y, 2, 5); } }); L(X + 2, Y + 4, 20, 0.7, '#ffe08a'); }
  };
  T.over = (cx, W, H1, eye, o) => { // over the finished picture: the arrow, the bars, the storybook pages
    const r = (x, y, w, h, c) => { cx.fillStyle = c; cx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }, s = S(); if (dusk > 0.02) { cx.globalAlpha = dusk; r(0, 0, W, H1, '#080614'); cx.globalAlpha = 1; }
    if (men) for (const q of men) sight(q).forEach(([x, y], i) => { if (!i) return; const X = x * TS - T.cam[0], Y = y * TS - T.cam[1]; cx.globalAlpha = 0.34 - i * 0.05; r(X, Y, 16, 16, q.say ? '#ff5a4a' : '#ffd25a'); cx.globalAlpha = 0.7; for (const [a, b] of [[1, 1], [11, 1], [1, 14], [11, 14]]) r(X + a, Y + b, 4, 1, '#ffe9a0'); cx.globalAlpha = 1; }); // what the guards can see
    if (o.guide && !o.busy && !o.walking && T.idle > 0.9) { const a = T.aim(); if (a) { const [tx, ty] = a[0] === s.map ? [a[1], M[s.map].t[a[2] + 1]?.[a[1]] === 'T' ? a[2] + 2 : a[2]] : hop(a[0]) || []; /* across a counter, not round behind it */ if (tx !== undefined && Math.abs(tx - s.x) + Math.abs(ty - s.y) > 2) { const d = way(s.map, s.x, s.y, tx, ty); let X = 0, Y = 0; if (d.length) for (const k of d.slice(0, 6)) { X += DIR[k][0]; Y += DIR[k][1]; } else { X = tx - s.x; Y = ty - s.y; } const n = Math.hypot(X, Y) || 1, q = 23 + Math.sin(o.clock * 4) * 2, ax = eye[0] + X / n * q, ay = eye[1] + Y / n * q, u = X / n, v = Y / n, k = Math.min(1, (T.idle - 0.9) * 3); cx.globalAlpha = k; const IN = (i, j) => { const f = i * u + j * v, w = Math.abs(j * u - i * v); return f > -5 && f < 7 && w <= (7 - f) * 0.62 && !(f < -1.5 && w < (-1.5 - f) * 0.9); }; for (let j = -9; j < 10; j++) for (let i = -9; i < 10; i++) { if (IN(i, j)) r(Math.round(ax) + i, Math.round(ay) + j, 1, 1, (j * u - i * v) > 0 ? '#f0a830' : '#ffe07a'); else if (IN(i - 1, j) || IN(i + 1, j) || IN(i, j - 1) || IN(i, j + 1)) r(Math.round(ax) + i, Math.round(ay) + j, 1, 1, '#1d1430'); } cx.globalAlpha = 1; } } }
    const meter = (k, a, b, n) => { const w = 60, X = (W - w) >> 1, Y = H1 - 22; r(X - 2, Y - 2, w + 4, 9, '#1d1430'); r(X, Y, w, 5, '#3a3458'); r(X, Y, w * k, 5, k < 0.3 && Math.floor(o.clock * 6) % 2 ? '#ffffff' : a); r(X, Y, w * k, 1, b); G.text(cx, n, W >> 1, Y - 12, '#ffffff', '#1d1430', true); };
    if (M[s.map].air && T.air !== null) meter(T.air / M[s.map].air.n, '#5cc4e0', '#d8fbff', 'Breath'); const wq = live().find(([, q]) => q.warm && q.warm.to[0] === s.map); if (wq) { heat ??= wq[1].warm.n; meter(heat / wq[1].warm.n, '#f08a3c', '#ffe0a0', 'Warmth'); }
    const b = !o.busy && buried(); if (b) { const d = Math.hypot(b.q[1] - s.x, b.q[2] - s.y), k = Math.max(0.04, 1 - d / 26); meter(k, k > 0.85 ? '#ff6a3c' : k > 0.55 ? '#ffb84a' : '#5c8ae0', '#ffffff', d <= 1.5 ? 'Dig here' : k > 0.85 ? 'Hot' : k > 0.55 ? 'Warm' : 'Cold'); }
    if (pic && G.PICS) { cx.globalAlpha = Math.round(pic.k * 8) / 8; G.PICS.draw(cx, W, H1, pic.id, pic.t); cx.globalAlpha = 1; }
    if (bars > 0.02) { const h = Math.round(H1 * 0.075 * bars); r(0, 0, W, h, '#080614'); r(0, H1 - h, W, h, '#080614'); }
  };
  T.busyPic = () => !!pic; T.fresh = () => hurry > 0;
})(globalThis.GK = globalThis.GK || {});

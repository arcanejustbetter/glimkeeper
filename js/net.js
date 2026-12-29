// Playing together. Everyone who has the game open is in one room and tells the others a few plain facts about themselves:
// where they stand, which way they face, what they look like, who is in their team, and the last thing they said.
// Nothing here is trusted: every fact from someone else is checked and trimmed before the game sees it. Your story, your save and your Glims stay yours.
// With no room to join (the desktop program, or someone the page cannot connect) none of this does anything.
(function (G) {
  const N = (G.net = { on: false, how: 'looking', waiting: 0, friends: [], news: null, talk: null, EMOTES: ['wave', 'heart', 'laugh', 'bang', 'huh', 'lamp'], MAX: 60 }), all = new Map(), HUES = ['#7cd8f0', '#ff9ab8', '#a8e07a', '#ffc860', '#c8a0ff', '#ff9a68', '#78e8c0', '#f0f0a0'];
  let room = null, seen = '', sent = {}, count = 0;
  const words = (t, n) => (typeof t === 'string' ? t.normalize('NFC').replace(/[^\p{L}\p{N}\p{P}\p{S} ]/gu, '').replace(/\s+/g, ' ').trim().slice(0, n) : ''), whole = (v, a, b) => (Number.isInteger(v) && v >= a && v <= b ? v : null);
  N.words = words;
  // one person's facts, or null if they are not out walking yet
  const read = (p) => {
    const a = p?.at, M = Array.isArray(a) && typeof a[0] === 'string' && Object.hasOwn(G.MAPS, a[0]) ? G.MAPS[a[0]] : null; if (!M) return null;
    const y = whole(a[2], 0, M.t.length - 1), x = y === null ? null : whole(a[1], 0, M.t[y].length - 1); if (x === null) return null;
    return { map: a[0], x, y, dir: 'udlr'.includes(a[3]) && a[3]?.length === 1 ? a[3] : 'd', doing: ['battle', 'menu', 'away'].includes(p.doing) ? p.doing : '', name: words(p.name, 10) || 'Keeper', team: (Array.isArray(p.team) ? p.team : []).slice(0, 4).filter((t) => Array.isArray(t) && Object.hasOwn(G.SPECIES, t[0]) && whole(t[1], 1, G.TOP)).map((t) => (t[2] === 1 ? [t[0], t[1], 1] : [t[0], t[1]])), lit: whole(p.lit, 0, 99) || 0 };
  };
  const hear = (c) => {
    const here = new Set(); N.waiting = 0; for (const p of c.peers) {
      if (p.sameTab || p.kind === 'agent') continue; let d = null; try { d = read(p.presence); } catch (e) {} if (!d) { N.waiting++; continue; } here.add(p.peer); let f = all.get(p.peer);
      if (!f) { let h = 0; for (const q of p.peer) h = (h * 31 + q.charCodeAt(0)) >>> 0; const used = [...all.values()].map((q) => q.hue); if (all.size < HUES.length) while (used.includes(HUES[h % HUES.length])) h++; /* no two alike while there are colours left */ f = { id: p.peer, hue: HUES[h % HUES.length], px: d.x, py: d.y, way: d.dir, path: [], gone: 0, said: '', saidAt: -99, n: whole(p.presence.say?.n, 0, 1e9) ?? -1, born: 1, lastTalk: -9 }; all.set(p.peer, f); N.news?.('here', { ...f, ...d }); }
      if (f.raw === p.presence) continue; f.raw = p.presence;
      if (f.map !== d.map || Math.abs(f.px - d.x) + Math.abs(f.py - d.y) > 6) { f.px = d.x; f.py = d.y; f.path = []; } else { const z = f.path[f.path.length - 1] || [f.x, f.y]; if (z[0] !== d.x || z[1] !== d.y) { f.path.push([d.x, d.y]); if (f.path.length > 8) f.path.shift(); } } Object.assign(f, d);
      const look = p.presence.look, key = look && typeof look === 'object' ? JSON.stringify(look) : ''; if (key !== f.lookKey) { f.lookKey = key; f.look = key && key.length < 1500 ? G.me.tidy(look) : null; f.face = null; }
      const s = p.presence.say, n = whole(s?.n, 0, 1e9); if (n !== null && n !== f.n) { f.n = n; const e = N.EMOTES[whole(s.e, 0, N.EMOTES.length - 1) ?? -1], t = e ? '' : words(s.t, N.MAX); if ((e || t) && !f.mute && N.now - f.lastTalk > 0.4) { f.lastTalk = f.saidAt = N.now; f.said = t; f.emote = e || null; N.talk?.(f); } }
    }
    for (const [k, f] of all) if (!here.has(k)) { all.delete(k); N.news?.('left', f); } N.friends = [...all.values()]; const now = N.waiting + N.friends.map((f) => [f.id, f.map, f.doing, f.name, f.team]).join('|'); if (now !== seen) { seen = now; N.change?.(); }
  };
  const gone = () => { N.on = false; N.how = 'none'; N.waiting = 0; all.clear(); N.friends = []; N.change?.(); };
  // step into a room: the web page's own, or one from js/online.js
  N.use = (r) => { sent = {}; room = r; N.how = 'on'; r.onConnection((v) => { if (room === r && N.on !== v) { N.on = v; N.change?.(); } }, () => room === r && gone()); r.onPeers((c) => room === r && hear(c), () => room === r && gone()); N.change?.(); };
  N.quit = () => { room = null; gone(); };
  N.start = async () => {
    if (G.online?.can) { N.how = 'none'; return; } for (let i = 0; !globalThis.claude?.use && i < 40; i++) await new Promise((r) => setTimeout(r, 250)); // the page's own helper can turn up a little after the game does
    let r = null; try { r = await globalThis.claude?.use?.('room'); } catch (e) {} if (r) N.use(r); else { N.how = 'none'; N.change?.(); }
  };
  // say where you are. Called on every step of the clock, sends only what has changed
  N.me = (facts) => { if (!room) return; const patch = {}; let any = 0; for (const k in facts) { const s = JSON.stringify(facts[k]); if (sent[k] !== s) { sent[k] = s; patch[k] = facts[k]; any = 1; } } if (any) room.presence(patch).catch(() => {}); };
  N.say = (t, e) => { const v = e === undefined ? { n: ++count, t: words(t, N.MAX) } : { n: ++count, e }; if (e === undefined && !v.t) return null; N.me({ say: v }); return e === undefined ? v.t : N.EMOTES[e]; };
  count = Math.floor(Math.random() * 1e6);
  // walk everyone along the tiles they told us about. The further behind somebody is, the faster they catch up
  N.now = 0;
  N.tick = (dt) => { N.now += dt; for (const f of N.friends) { let left = dt * Math.min(24, Math.max(5.5, (f.path.reduce((n, p, i) => { const q = i ? f.path[i - 1] : [f.px, f.py]; return n + Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]); }, 0)) / 0.14)); f.moving = f.path.length > 0; if (!f.moving) f.way = f.dir;
    while (left > 0 && f.path.length) { const [x, y] = f.path[0], dx = x - f.px, dy = y - f.py, d = Math.abs(dx) + Math.abs(dy); if (d < 1e-6) { f.path.shift(); continue; } const go = Math.min(left, Math.abs(dx) > 1e-6 ? Math.abs(dx) : Math.abs(dy)); if (Math.abs(dx) > 1e-6) { f.px += Math.sign(dx) * go; f.way = dx > 0 ? 'r' : 'l'; } else { f.py += Math.sign(dy) * go; f.way = dy > 0 ? 'd' : 'u'; } f.gone += go; left -= go; if (Math.abs(x - f.px) + Math.abs(y - f.py) < 1e-6) { f.px = x; f.py = y; f.path.shift(); } } } };
  N.here = (map) => N.friends.filter((f) => f.map === map);
  // Where you would come out if you went to meet them: a way into their place that you already know, the nearest one to them. Never past anything you have not got past yourself.
  N.way = (f, S, has) => {
    let to = f.map, [x, y] = [f.x, f.y]; const M = G.MAPS; if (M[to].inside) { const out = Object.values(M[to].exits || {})[0]; if (!out || !M[out[0]]) return null; [to, x, y] = out; if (M[to].town && S.been[to]) return [to, x, y]; } if (!S.been[to] || M[to].inside) return null; if (to === S.map) return null;
    const ways = Object.keys(M).filter((m) => m !== to && !M[m].inside && S.been[m]).flatMap((m) => Object.values(M[m].exits || {}).filter((e) => e[0] === to && (!e[3] || has(e[3])))); if (M[to].town && M[to].arrive) ways.push([to, ...M[to].arrive]);
    return ways.sort((a, b) => Math.hypot(a[1] - x, a[2] - y) - Math.hypot(b[1] - x, b[2] - y))[0]?.slice(0, 3) || null;
  };
})(globalThis.GK = globalThis.GK || {});

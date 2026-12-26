// Playing together from the desktop program. One player hosts and gets a five-letter code; the others type it in.
// The code is only used to find each other, through PeerJS's free meeting server. After that the games talk straight to one another,
// and the host passes along what each one says. This gives js/net.js the same few calls the web page's own room does.
(function (G) {
  const O = (G.online = { can: false, state: 'off', code: '', why: '', server: null, MAX: 8 }), LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', PRE = 'glimkeeper-v1-';
  let peer = null, up = null, links = new Map(), all = new Map(), me = '', mine = {}, ears = [], lines = [], due = 0, later = 0, turn = 0;
  O.can = typeof globalThis.Peer === 'function';
  const tell = () => { if (due) return; due = setTimeout(() => { due = 0; const peers = [...all.values()]; ears.forEach((f) => f({ peers })); }, 12); };
  const put = (id, p) => { all.set(id, Object.freeze({ peer: id, by: null, isMe: id === me, sameTab: id === me, kind: 'viewer', guest: true, presence: p })); tell(); };
  const set = (state, why = '') => { O.state = state; O.why = why; const on = state === 'host' || state === 'guest'; lines.forEach((f) => f(on)); O.change?.(); };
  const small = (p) => { try { return p && typeof p === 'object' && !Array.isArray(p) && JSON.stringify(p).length < 4096; } catch (e) { return false; } };
  const send = (c, m) => { try { if (c?.open) c.send(m); } catch (e) {} }, spread = (m, not) => { for (const [id, l] of links) if (id !== not) send(l.c, m); };
  const share = () => { if (later) return; later = setTimeout(() => { later = 0; if (O.state === 'host') spread({ id: me, p: mine }); else if (O.state === 'guest') send(up, { p: mine }); }, 40); };
  const room = { presence: async (patch) => { mine = { ...mine, ...patch }; for (const k in mine) if (mine[k] === null) delete mine[k]; put(me, mine); share(); }, onPeers: (f) => { ears.push(f); tell(); }, onConnection: (f) => { lines.push(f); f(O.state === 'host' || O.state === 'guest'); } };
  const clear = () => { turn++; clearTimeout(later); later = 0; const p = peer; peer = up = null; links = new Map(); all = new Map(); ears = []; lines = []; mine = {}; O.code = ''; setTimeout(() => { try { p?.destroy(); } catch (e) {} }, 60); }; // a moment for the goodbye to go out
  O.leave = (why = '') => { if (O.state === 'off') return; if (O.state === 'host') spread({ end: 1 }); else send(up, { bye: 1 }); G.net.quit(); clear(); set('off', why); };
  const WHY = { 'peer-unavailable': 'Nobody is hosting with that code. Check it, and that their game is still open.', network: 'Could not reach the meeting server. Check your internet and try again.', 'server-error': 'The meeting server is not answering. Try again in a minute.', 'socket-error': 'Lost the meeting server. Check your internet and try again.', 'socket-closed': 'Lost the meeting server. Check your internet and try again.', 'browser-incompatible': 'This computer cannot connect games directly.', slow: 'Found the game, but could not connect to it. One of your networks may be blocking direct connections: try another network or a phone hotspot.', far: 'Could not reach the meeting server. Check your internet and try again.', full: `That game is full. ${O.MAX} can play at once.`, old: 'You are on different versions of the game. Both of you need the newest one.' };
  const make = (id) => { const o = { debug: 0, ...(O.server || {}) }; return id ? new globalThis.Peer(id, o) : new globalThis.Peer(o); };
  const fail = (t, k) => { if (t !== turn) return; G.net.quit(); clear(); set('off', WHY[k] || 'That did not work. Try again.'); };

  O.host = () => {
    if (!O.can || O.state !== 'off') return; clear(); const t = turn; set('opening'); let tries = 0; const timer = setTimeout(() => t === turn && O.state === 'opening' && fail(t, 'far'), 15000);
    const open = () => {
      const r = crypto.getRandomValues(new Uint32Array(5)), code = [...r].map((v) => LETTERS[v % LETTERS.length]).join(''), p = (peer = make(PRE + code));
      p.on('open', () => { if (t !== turn || O.state === 'host') return; clearTimeout(timer); me = 'host'; O.code = code; put(me, mine); set('host'); G.net.use(room); });
      p.on('disconnected', () => { if (t === turn && !p.destroyed) setTimeout(() => { try { if (t === turn && p.disconnected && !p.destroyed) p.reconnect(); } catch (e) {} }, 3000); }); // the meeting server dozed off. Whoever is already here stays connected
      p.on('error', (e) => { if (t !== turn) return; if (e.type === 'unavailable-id' && O.state === 'opening' && tries++ < 4) { try { p.destroy(); } catch (x) {} return open(); } if (O.state === 'opening') { clearTimeout(timer); fail(t, e.type); } });
      p.on('connection', (c) => {
        const id = 'g' + Math.random().toString(36).slice(2, 10); let n = 0, since = 0, bye = false; const drop = () => { if (bye) return; bye = true; if (links.delete(id)) { all.delete(id); spread({ gone: id }); tell(); O.change?.(); } };
        c.on('open', () => { if (t !== turn) return; if (c.metadata?.v !== 1 || links.size >= O.MAX - 1) { send(c, { no: c.metadata?.v !== 1 ? 'old' : 'full' }); setTimeout(() => c.close(), 500); return; } links.set(id, { c, seen: Date.now() }); send(c, { you: id, list: [...all.values()].map((q) => [q.peer, q.presence]) }); O.change?.(); });
        c.on('data', (m) => { const l = links.get(id); if (t !== turn || !l || !m || typeof m !== 'object') return; l.seen = Date.now(); if (l.seen - since > 1000) { since = l.seen; n = 0; } if (++n > 60) return; if (m.bye) { drop(); return c.close(); } if (m.p && small(m.p)) { put(id, m.p); spread({ id, p: m.p }, id); } });
        c.on('close', drop); c.on('error', drop);
      });
    }; open();
    const beat = setInterval(() => { if (t !== turn) return clearInterval(beat); spread({ beat: 1 }); const now = Date.now(); for (const [id, l] of [...links]) if (now - l.seen > 25000) { l.c.close(); if (links.delete(id)) { all.delete(id); spread({ gone: id }); tell(); O.change?.(); } } }, 4000);
  };
  O.join = (text) => {
    const code = String(text).toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!O.can || O.state !== 'off') return; if (code.length !== 5) { set('off', 'A code is five letters and numbers.'); return; }
    clear(); const t = turn; set('joining'); O.code = code; let met = false, seen = Date.now(); const timer = setTimeout(() => t === turn && O.state === 'joining' && fail(t, met ? 'slow' : 'far'), 20000), p = (peer = make());
    p.on('error', (e) => { if (t === turn && O.state === 'joining') { clearTimeout(timer); fail(t, e.type); } });
    p.on('open', () => {
      if (t !== turn) return; met = true; const c = (up = p.connect(PRE + code, { reliable: true, serialization: 'json', metadata: { v: 1 } }));
      c.on('data', (m) => { if (t !== turn || !m || typeof m !== 'object') return; seen = Date.now();
        if (typeof m.no === 'string') { clearTimeout(timer); return fail(t, m.no); } if (typeof m.you === 'string' && O.state === 'joining') { clearTimeout(timer); me = m.you; all.clear(); put(me, mine); for (const q of Array.isArray(m.list) ? m.list.slice(0, O.MAX) : []) if (Array.isArray(q) && typeof q[0] === 'string' && small(q[1])) put(q[0].slice(0, 20), q[1]); O.code = code; set('guest'); G.net.use(room); return; }
        if (O.state !== 'guest') return; if (typeof m.id === 'string' && m.id !== me && small(m.p) && (all.has(m.id) || all.size < O.MAX)) put(m.id.slice(0, 20), m.p); if (typeof m.gone === 'string' && m.gone !== me) { all.delete(m.gone); tell(); } if (m.end) O.leave('The host closed the game.'); });
      const lost = () => { if (t !== turn) return; if (O.state === 'guest') { G.net.quit(); clear(); set('off', 'Lost the connection to the host.'); } }; c.on('close', lost); c.on('error', lost);
      const beat = setInterval(() => { if (t !== turn) return clearInterval(beat); if (O.state === 'guest') { send(up, { beat: 1 }); if (Date.now() - seen > 25000) lost(); } }, 4000);
    });
  };
  addEventListener('pagehide', () => { if (O.state === 'host') spread({ end: 1 }); else if (O.state === 'guest') send(up, { bye: 1 }); });
})(globalThis.GK = globalThis.GK || {});

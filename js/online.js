// Playing together from the desktop program. One player hosts and gets a five-letter code; the others type it in.
// The code is only used to find each other, through PeerJS's free meeting server. After that the games talk straight to one another,
// or through a relay when their networks will not have it (js/relay.js), and the host passes along what each one says. This gives js/net.js the same few calls the web page's own room does.
//
// Any player can be the host. Everyone keeps a list of who is here, in the order they came (the crew). When the host goes, whether they
// said goodbye or their computer died, the first of the crew takes over, the rest call on them, and they take up the same code.
(function (G) {
  const O = (G.online = { can: false, state: 'off', code: '', why: '', waits: '', listed: false, boss: '', server: null, MAX: 8 }), LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', PRE = 'glimkeeper-v1-', V = 3, ver = () => globalThis.GLIM?.v || 0;
  const QUIET = 14000, BEAT = 4000, DIAL = 7000, HEIR = 12000, GHOST = 14000, wait = (ms) => new Promise((r) => setTimeout(r, ms));
  let peer = null, door = null, doors = [], up = null, heard = 0, links = new Map(), all = new Map(), crew = [], held = [], strays = [], kept = new Map(), knock = null, me = '', mine = {}, ears = [], lines = [], due = 0, later = 0, crowd = 0, turn = 0, used = false, post = null, far = false; // post: our place at the relay. far: this game only gets through that way
  O.can = typeof globalThis.Peer === 'function';
  const live = () => ['host', 'guest', 'moving'].includes(O.state), tell = () => { if (due) return; due = setTimeout(() => { due = 0; const peers = [...all.values()]; ears.forEach((f) => f({ peers })); }, 12); };
  const put = (id, p) => { all.set(id, Object.freeze({ peer: id, by: null, isMe: id === me, sameTab: id === me, kind: 'viewer', guest: true, presence: p })); tell(); };
  const set = (state, why = '') => { O.state = state; O.why = why; const on = live(); lines.forEach((f) => f(on)); O.change?.(); };
  const small = (p) => { try { return p && typeof p === 'object' && !Array.isArray(p) && JSON.stringify(p).length < 4096; } catch (e) { return false; } }, name = (s) => typeof s === 'string' && s.length > 0 && s.length < 60, shut = (x) => { try { x?.close(); } catch (e) {} }, end = (x) => { try { x?.destroy(); } catch (e) {} };
  const send = (c, m) => { try { if (c?.open) c.send(m); } catch (e) {} }, spread = (m, not) => { for (const [id, l] of links) if (id !== not) send(l.c, m); };
  const share = () => { if (later) return; later = setTimeout(() => { later = 0; if (O.state === 'host') spread({ id: me, p: mine }); else if (O.state === 'guest') send(up, { p: mine }); }, up?.far ? 100 : 40); };
  const room = { presence: async (patch) => { mine = { ...mine, ...patch }; for (const k in mine) if (mine[k] === null) delete mine[k]; put(me, mine); share(); }, onPeers: (f) => { ears.push(f); tell(); }, onConnection: (f) => { lines.push(f); f(live()); } };
  const walkIn = () => { if (!used) { used = true; G.net.use(room); } };
  const clear = () => { turn++; clearTimeout(later); later = 0; const old = [peer, ...doors], mail = post; post = null; peer = door = up = knock = null; doors = []; links = new Map(); all = new Map(); kept = new Map(); crew = []; held = []; strays = []; ears = []; lines = []; mine = {}; used = false; O.code = O.boss = O.waits = ''; crowd = 0; O.listed = false; far = false; setTimeout(() => { old.forEach(end); mail?.then((r) => r?.close()); }, 150); }; // a moment for the goodbye to go out
  const bye = () => { if (O.state === 'host') spread({ over: 1 }); else send(up, { bye: 1 }); };
  O.leave = (why = '') => { if (O.state === 'off') return; bye(); held.forEach(shut); G.net.quit(); clear(); set('off', why); };
  addEventListener('pagehide', bye);
  const NET = 'Check your internet and try again.', WHY = { 'peer-unavailable': 'Nobody is hosting with that code. Check it, and that their game is still open.', network: `Could not reach the meeting server. ${NET}`, 'server-error': 'The meeting server is not answering. Try again in a minute.', 'socket-error': `Lost the meeting server. ${NET}`, 'socket-closed': `Lost the meeting server. ${NET}`, 'browser-incompatible': 'This computer cannot connect games directly.', slow: 'Found the game, but could not get through to it, neither straight nor through the relay. Check both internet connections, or try a phone hotspot.', far: `Could not reach the meeting server. ${NET}`, full: `That game is full. ${O.MAX} can play at once.`, old: `You and your friend have different versions, and the update could not be fetched. ${NET}`, apart: 'The host left, and your game could not reach the new host. Type the code again to get back in.', cut: 'Lost the connection to the game. Check your internet, then type the code again.' };
  const fail = (t, k) => { if (t !== turn) return; G.net.quit(); clear(); set('off', WHY[k] || 'That did not work. Try again.'); };

  // ---------- the meeting server ----------
  const make = (id) => { const o = { debug: 0, ...(O.server || {}) }; return id ? new globalThis.Peer(id, o) : new globalThis.Peer(o); };
  const wakes = (p, t) => p.on('disconnected', () => setTimeout(() => { try { if (t === turn && p.disconnected && !p.destroyed) p.reconnect(); } catch (e) {} }, 3000)); // it dozed off. Whoever is already here stays connected
  const awake = async (t, ms) => { for (let i = 0; t === turn && !peer.open && i < ms / 100; i++) { if (i % 30 === 0) try { if (peer.disconnected && !peer.destroyed) peer.reconnect(); } catch (e) {} await wait(100); } return t === turn && peer.open; };
  const start = () => { clear(); const t = turn, p = (peer = make()); wakes(p, t); p.on('connection', meet); if (G.relay?.can) p.on('open', (id) => { if (t === turn) post ??= G.relay.open(id, (c) => t === turn && meet(c)).catch(() => null); }); p.on('error', (e) => { if (t !== turn) return; if (e.type === 'peer-unavailable') return knock?.(String(e.message)); if (O.state === 'opening' || O.state === 'joining') fail(t, e.type); });
    const pulse = setInterval(() => { if (t !== turn) return clearInterval(pulse); const now = Date.now(); if (O.state === 'host') { spread({ beat: 1 }); for (const [id, l] of [...links]) if (now - l.seen > QUIET) drop(id, l.c); } else if (O.state === 'guest') { send(up, { beat: 1 }); if (now - heard > QUIET) lost(false); } }, BEAT); return t; };

  // ---------- being the host ----------
  const roster = () => [...links].map(([id, l]) => [id, l.c.peer]), roll = () => { crew = roster(); spread({ crew }); };
  const drop = (id, c, said) => { if (links.get(id)?.c !== c) return; links.delete(id); if (said) strays = strays.filter((q) => q !== c.peer); else { strays = [...strays.filter((q) => q !== c.peer), c.peer].slice(-O.MAX); if (!links.size) seek(turn); } all.delete(id); shut(c); spread({ gone: id }); roll(); tell(); O.change?.(); };
  // everybody vanished at once without a word. It may be us who dropped out, with the others carrying on: call them and see
  const seek = async (t) => { const who = strays; await wait(1500); for (const q of who) { if (t !== turn || O.state !== 'host' || links.size || !(await awake(t, 6000))) return; if (links.size || (await dial(t, q, HEIR)) === 'in') return; } };
  const deny = (c, no) => { send(c, { no }); setTimeout(() => shut(c), 500); };
  const admit = (c) => {
    const again = [...links].find(([, l]) => l.c.peer === c.peer)?.[0] || kept.get(c.peer); if (!again && links.size >= O.MAX - 1) return deny(c, 'full'); // somebody we know keeps their place
    const id = again || 'g' + Math.random().toString(36).slice(2, 10), was = links.get(id); links.set(id, { c, seen: Date.now(), n: 0, since: 0 }); if (was) shut(was.c);
    send(c, { you: id, host: me, list: [...all.values()].map((q) => [q.peer, q.presence]) }); roll(); O.change?.();
  };
  // somebody calls. A guest being called means they think the host has gone: hear them out until we know
  const meet = (c) => {
    const t = turn; const mineOf = () => [...links].find(([, l]) => l.c === c);
    c.on('open', () => { if (t !== turn) return; if (c.metadata?.v !== V) return deny(c, 'old'); const w = Number(c.metadata.ver) || 0; if (w < ver()) return deny(c, 'old'); if (w > ver()) { behind(w); deny(c, 'behind'); if (O.state === 'host') { crowd ||= Date.now(); if (Date.now() - crowd > 9000 && globalThis.GLIM?.how === 'ready') { spread({ aside: 1 }); aside(); } } return; } if (O.state === 'host') return admit(c); held.push(c); if (O.state === 'guest') setTimeout(() => t === turn && O.state === 'guest' && turnAway(), 2500); });
    c.on('data', (m) => { const [id, l] = mineOf() || []; if (t !== turn || !l || !m || typeof m !== 'object') return; l.seen = Date.now(); if (l.seen - l.since > 1000) { l.since = l.seen; l.n = 0; } if (++l.n > 60) return; if (m.bye) return drop(id, c, true); if (Number(m.fresh) > ver()) behind(Number(m.fresh)); if (m.p && small(m.p)) { put(id, m.p); spread({ id, p: m.p }, id); } });
    const off = () => { held = held.filter((q) => q !== c); const [id] = mineOf() || []; if (t === turn && id) drop(id, c); }; c.on('close', off); c.on('error', off);
  };
  // Everybody in a game has the very same version, or some would see things the others do not have. Whoever meets a newer one fetches it now
  const behind = (w) => { globalThis.GLIM?.now?.(); if (O.state === 'host') spread({ fresh: w }); };
  O.newer = (w) => (O.state === 'host' ? spread({ fresh: w }) : send(up, { fresh: w })); // we have an update waiting: let everybody fetch it now, so that we all restart together
  // our update is here but somebody is still in a battle. Let the others have the code meanwhile, and come after them
  const aside = () => { const code = O.code; G.net.quit(); clear(); set('off'); enter(code, O.MAX); };
  const turnAway = () => held.splice(0).forEach((c) => deny(c, 'with'));
  // hang the code on the door, so new friends can find the game. `fresh` makes up a new code
  const claim = (t, fresh, done) => {
    const since = Date.now(); let tries = 0;
    const go = () => {
      if (t !== turn || !(O.state === 'host' || O.state === 'opening' || done)) return; if (fresh) O.code = [...crypto.getRandomValues(new Uint32Array(5))].map((v) => LETTERS[v % LETTERS.length]).join(''); let was = false; const d = (door = make(PRE + O.code)), stale = () => t !== turn || d !== door; doors.push(d); wakes(d, t); d.on('connection', meet); if (done) setTimeout(() => { if (done && !stale()) { door = null; end(d); done(false); done = null; } }, 12000);
      d.on('open', () => { if (stale()) return; was = true; O.listed = true; hang(t); if (O.state === 'opening' || done) { O.waits = ''; me = O.boss = 'g' + Math.random().toString(36).slice(2, 10); put(me, mine); set('host'); walkIn(); done?.(true); done = null; } else O.change?.(); });
      d.on('error', async (e) => {
        if (stale()) return; if (done) { door = null; end(d); done(false); done = null; return; } if (O.state === 'opening') { if (e.type !== 'unavailable-id' || tries++ > 3) return fail(t, e.type); end(d); return go(); }
        if (e.type !== 'unavailable-id') { if (!was) { door = null; end(d); setTimeout(go, 3000); } return; }
        O.listed = false; door = null; if (!was) end(d); tries++; O.change?.();
        if (!links.size && (was || tries > 1) && (await dial(t, PRE + O.code, DIAL)) === 'in') return; // our friends carried on without us: go and join them
        if (was || Date.now() - since > 75000) fresh = true; setTimeout(go, 1500);
      });
    }; go();
  };
  const hang = async (t) => { const code = PRE + O.code; for (let i = 0; !post && i < 100; i++) { await wait(100); if (t !== turn) return; } const r = await post; if (t === turn && O.state !== 'guest' && PRE + O.code === code) r?.listen(code); }; // the code at the relay too
  O.host = () => { if (!O.can || O.state !== 'off') return; const t = start(); set('opening'); claim(t, true); setTimeout(() => t === turn && O.state === 'opening' && fail(t, 'far'), 15000); };

  // ---------- being a guest ----------
  // call somebody. Gives back 'in', or why not. Straight first; if that gets nowhere, through the relay
  const dial = (t, to, ms) => new Promise((done) => {
    let c = null, f = null, over = false, clock = 0; const meta = { v: V, ver: ver() }, out = (r, q) => { if (over) return; over = true; clearTimeout(clock); clearInterval(eye); if (knock === hit) knock = null; if (r === 'in') far = q === f; const a = c, b = f; c = f = null; [a, b].forEach((x) => x && x !== q && shut(x)); done(r); };
    const hit = (m) => m.includes(to) && out('peer-unavailable'); knock = hit;
    const wire = (q) => { const off = () => { if (over) return void (t === turn && up === q && lost(false)); if (q === f) out('slow'); else if (q === c) round(); }; q.on('close', off); q.on('error', off); q.on('data', (m) => { if (t !== turn || !m || typeof m !== 'object') return; if (over) return void (up === q && listen(m)); if (typeof m.no === 'string') out(m.no); else if (name(m.you)) { out('in', q); settle(q, m); } }); };
    const round = async () => { if (over || f) return; clearTimeout(clock); clock = setTimeout(() => out('slow'), 10000); const r = await post; if (over || f) return; if (!r || t !== turn) return out('slow'); if (O.state === 'joining' && !far) waits(t, 'relay'); f = r.connect(to, meta); f.on('open', () => { const a = c; c = null; a && shut(a); }); wire(f); };
    const eye = setInterval(() => { if (c && ['failed', 'closed'].includes(c.peerConnection?.iceConnectionState)) round(); }, 250);
    try { c = peer.connect(to, { reliable: true, serialization: 'json', metadata: meta }); } catch (e) {} if (!c) return out('far'); wire(c); if (far && post) round(); else clock = setTimeout(() => (post ? round() : out('slow')), Math.min(ms, 6500));
  });
  const settle = (c, m) => {
    for (const l of links.values()) shut(l.c); links = new Map(); doors.forEach(end); doors = []; door = null; post?.then((r) => r?.ignore(PRE + O.code)); up = c; heard = Date.now(); strays = []; O.waits = ''; me = m.you; const before = O.boss; O.boss = name(m.host) ? m.host : ''; const list = (Array.isArray(m.list) ? m.list.slice(0, O.MAX) : []).filter((q) => Array.isArray(q) && name(q[0]) && q[0] !== me && small(q[1])), ids = new Set(list.map((q) => q[0]));
    for (const id of [...all.keys()]) if (!ids.has(id)) all.delete(id); put(me, mine); list.forEach((q) => put(...q)); set('guest'); walkIn(); if (Object.keys(mine).length) send(c, { p: mine }); turnAway(); if (before && before !== O.boss) G.net.news?.('host', O.boss);
  };
  const listen = (m) => {
    heard = Date.now(); if (name(m.id) && m.id !== me && small(m.p) && (all.has(m.id) || all.size < O.MAX)) put(m.id, m.p); if (name(m.gone) && m.gone !== me) { all.delete(m.gone); tell(); }
    if (Array.isArray(m.crew)) crew = m.crew.slice(0, O.MAX).filter((q) => Array.isArray(q) && name(q[0]) && name(q[1])); if (Number(m.fresh) > ver()) behind(Number(m.fresh)); if (m.aside) return aside(); if (m.over) lost(true);
  };
  O.join = async (text) => {
    const code = String(text).toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!O.can || O.state !== 'off') return; if (code.length !== 5) { set('off', 'A code is five letters and numbers.'); return; }
    enter(code, null);
  };
  // After an update everybody comes back to the game they were in. `rank` is their place in line: if nobody is there yet, the first to be sure of it opens the door again
  O.again = () => (O.state === 'off' || O.state === 'opening' || !O.code ? null : { code: O.code, rank: O.state === 'host' ? 0 : 1 + Math.max(0, crew.findIndex((q) => q[1] === peer?.id)) });
  O.back = ({ code, rank }) => { if (O.can && O.state === 'off' && /^[A-Z0-9]{5}$/.test(code)) enter(code, Number.isInteger(rank) ? Math.min(rank, O.MAX) : O.MAX); };
  const waits = (t, w) => { if (t === turn && O.waits !== w) { O.waits = w; O.change?.(); } };
  const enter = async (code, rank) => {
    const t = start(), known = rank !== null, stop = Date.now() + 600000; O.code = code; if (known) O.waits = 'back'; set('joining'); let none = 0, slow = 0, old = 0;
    while (t === turn) {
      if (!(await awake(t, 15000))) { if (known && t === turn && Date.now() < stop) { await wait(2000); continue; } return fail(t, 'far'); }
      const r = await dial(t, PRE + code, 15000); if (t !== turn || r === 'in') return; if (Date.now() > stop) return fail(t, r);
      if (r === 'peer-unavailable') { none ||= Date.now(); if (!known && old === 0 && O.waits !== 'them' && Date.now() - none > 1900) return fail(t, r); /* it may be changing hands this very moment, so look twice */ if (known && Date.now() - none >= rank * 2500 && (await new Promise((done) => claim(t, false, done)))) return; await wait(known ? 1000 : 2000); continue; } none = 0;
      if (r === 'behind') { waits(t, 'them'); await wait(3000); continue; } // they are fetching the update now
      if (r === 'old') { waits(t, 'us'); if (old++ > 15 || !globalThis.GLIM?.now) return fail(t, r); globalThis.GLIM.now(); await wait(2000); if (['current', 'exe', 'off'].includes(globalThis.GLIM.how) && old > 2) return fail(t, r); while (t === turn && ['ready', 'getting'].includes(globalThis.GLIM.how)) await wait(500); continue; } // the program restarts by itself once it has it
      if (r !== 'slow' || !known || slow++ > 3) return fail(t, r); await wait(2000);
    }
  };

  // ---------- the host has gone ----------
  const lost = async (said) => {
    if (O.state !== 'guest') return; const t = turn, line = crew, old = up, stop = Date.now() + 75000; up = null; shut(old); if (said) { all.delete(O.boss); tell(); } set('moving');
    const back = async () => (await awake(t, 6000)) && (await dial(t, PRE + O.code, DIAL)) === 'in'; let deaf = 0;
    if (!said && (await back())) return; // it was only a hiccup, or somebody has taken over already
    while (t === turn && Date.now() < stop) {
      let sure = true; for (const [, who] of line) { // the first in line who is still here. Nobody steps up while somebody ahead of them might
        if (who === peer.id) { if (sure && (said || (await awake(t, 6000)))) return t === turn && rise(t); break; }
        if (!(await awake(t, 6000))) { deaf++; break; } const r = await dial(t, who, said ? DIAL : HEIR); if (t !== turn || r === 'in') return; if (r !== 'peer-unavailable') { sure = false; break; }
      }
      if (t !== turn || deaf > 3) break; if (await back()) return; await wait(1000);
    } fail(t, deaf > 3 ? 'cut' : 'apart');
  };
  const rise = (t) => {
    all.delete(O.boss); O.boss = me; O.listed = false; links = new Map(); kept = new Map(crew.map(([id, who]) => [who, id])); kept.delete(peer.id); set('host'); tell(); claim(t, false); held.splice(0).forEach(admit); G.net.news?.('host', me);
    setTimeout(() => { if (t !== turn || O.state !== 'host') return; kept = new Map(); for (const id of [...all.keys()]) if (id !== me && !links.has(id)) { all.delete(id); spread({ gone: id }); } tell(); }, GHOST); // whoever has not called by now is not coming
  };
})(globalThis.GK = globalThis.GK || {});

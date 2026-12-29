// The long way round. Some home and school networks do not let two computers talk straight to each other. Then the game's messages go
// through a relay: free public MQTT servers, over the same kind of secure web connection as any website. js/online.js only asks for this
// when a direct connection fails.
//
// Everybody has an address (their id at the meeting server, or the game's code). An address is turned into a channel name and a key, so
// people passing by on those servers see neither the code nor what is said. Connections look just like PeerJS's: peer, metadata, open, on, send, close.
(function (G) {
  const R = (G.relay = { SERVERS: ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'], ROUNDS: 100000 });
  const E = new TextEncoder(), D = new TextDecoder(), hex = (b) => [...b].map((v) => v.toString(16).padStart(2, '0')).join(''), rnd = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));
  const cache = new Map(), place = (a) => { if (!cache.has(a)) cache.set(a, (async () => { const base = await crypto.subtle.importKey('raw', E.encode(a), 'PBKDF2', false, ['deriveBits']), b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: E.encode('glimkeeper relay'), iterations: R.ROUNDS }, base, 512)); return { topic: 'glimkeeper/' + hex(b.slice(0, 16)), end: 'glimkeeper/' + hex(b.slice(16, 32)), key: await crypto.subtle.importKey('raw', b.slice(32), 'AES-GCM', false, ['encrypt', 'decrypt']) }; })()); return cache.get(a); };
  const seal = async (key, o) => { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, E.encode(JSON.stringify(o)))), out = new Uint8Array(12 + c.length); out.set(iv); out.set(c, 12); return out; };
  const unseal = async (key, b) => JSON.parse(D.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, key, b.slice(12))));

  // ---------- just enough MQTT 3.1.1 ----------
  const str = (s) => { const b = typeof s === 'string' ? E.encode(s) : s; return [b.length >> 8, b.length & 255, ...b]; };
  const packet = (head, body) => { const len = []; let n = body.length; do { let v = n % 128; n = Math.floor(n / 128); len.push(n ? v | 128 : v); } while (n); const out = new Uint8Array(1 + len.length + body.length); out[0] = head; out.set(len, 1); out.set(body, 1 + len.length); return out; };
  const server = (url, will, onUp, onMsg, onDown) => {
    const s = { up: false, dead: false, pub() {}, sub() {}, unsub() {} }; let ws = null, buf = new Uint8Array(0), beat = 0, seen = 0, pid = 0, tries = 0;
    const put = (p) => { try { if (ws?.readyState === 1) ws.send(p); } catch (e) {} }, down = () => { clearInterval(beat); const was = s.up; s.up = false; const old = ws; ws = null; try { old?.close(); } catch (e) {} if (was) onDown(s); if (!s.dead) setTimeout(open, Math.min(30000, 1500 * 2 ** tries++)); };
    const eat = () => { for (;;) { let i = 1, n = 0, m = 1, b; do { if (i >= buf.length) return; b = buf[i++]; n += (b & 127) * m; m *= 128; } while (b & 128 && i < 5); if (n > 300000) return down(); if (buf.length < i + n) return; const head = buf[0], body = buf.slice(i, i + n); buf = buf.slice(i + n);
      if (head >> 4 === 2) { if (body[1]) return down(); s.up = true; tries = 0; beat = setInterval(() => { if (Date.now() - seen > 45000) return down(); put(packet(0xc0, [])); }, 20000); onUp(s); } else if (head >> 4 === 3) { const t = (body[0] << 8) | body[1]; onMsg(s, D.decode(body.slice(2, 2 + t)), body.slice(2 + t + (head & 6 ? 2 : 0))); } } };
    const open = () => { if (s.dead) return; let w; try { w = ws = new WebSocket(url, 'mqtt'); } catch (e) { return down(); } w.binaryType = 'arraybuffer'; buf = new Uint8Array(0); const late = setTimeout(() => w === ws && !s.up && down(), 9000);
      w.onopen = () => put(packet(0x10, [...str('MQTT'), 4, will ? 6 : 2, 0, 50, ...str('glim' + rnd(8)), ...(will ? [...str(will), ...str('x')] : [])])); w.onmessage = (e) => { if (w !== ws) return; seen = Date.now(); const a = new Uint8Array(e.data), j = new Uint8Array(buf.length + a.length); j.set(buf); j.set(a, buf.length); buf = j; eat(); }; w.onclose = w.onerror = () => { clearTimeout(late); if (w === ws) down(); }; };
    s.pub = (topic, b) => { const t = str(topic), body = new Uint8Array(t.length + b.length); body.set(t); body.set(b, t.length); put(packet(0x30, body)); }; s.sub = (t) => { pid = (pid % 65000) + 1; put(packet(0x82, [pid >> 8, pid & 255, ...str(t), 0])); }; s.unsub = (t) => { pid = (pid % 65000) + 1; put(packet(0xa2, [pid >> 8, pid & 255, ...str(t)])); }; s.quit = () => { s.dead = true; down(); }; open(); return s;
  };

  // ---------- connections ----------
  // What is said within a tenth of a second goes out as one message, to go easy on those servers.
  // `me` is this player's own address. The servers are told beforehand what to announce if we vanish, so others notice at once
  R.open = async (me, meet) => {
    const mine = await place(me), heard = new Map([[mine.topic, mine]]), ends = new Map(), conns = new Map(); let shut = false, line = Promise.resolve(), inbox = Promise.resolve();
    const post = (to, o, s) => { line = line.then(async () => { const p = await place(to), b = await seal(p.key, { ...o, f: me }); for (const q of s ? [s] : all) if (q.up) q.pub(p.topic, b); }).catch(() => {}); };
    const make = (peer, id, metadata) => { const on = {}, c = { peer, metadata, open: false, far: true, s: null, id, on: (k, f) => ((on[k] ??= []).push(f), c), emit: (k, v) => (on[k] || []).forEach((f) => f(v)), send: (m) => { if (!c.open) return; c.q.push(m); if (!c.t) c.t = setTimeout(c.flush, Math.max(0, c.last + 90 - Date.now())); }, q: [], t: 0, last: 0, flush: () => { clearTimeout(c.t); c.t = 0; if (!c.open || !c.q.length) return; c.last = Date.now(); post(peer, { k: 'm', c: id, m: c.q.splice(0) }, c.s); }, close: () => { if (!conns.has(id)) return; c.flush(); if (c.s) post(peer, { k: 'x', c: id }, c.s); gone(c); } }; conns.set(id, c); return c; };
    const gone = (c) => { if (!conns.delete(c.id)) return; c.open = false; clearInterval(c.again); const e = ends.get(c.peer); if (e && ![...conns.values()].some((q) => q.peer === c.peer)) { ends.delete(c.peer); all.forEach((s) => s.up && s.unsub(e)); } c.emit('close'); };
    const follow = async (c) => { const p = await place(c.peer); if (!conns.has(c.id)) return; ends.set(c.peer, p.end); all.forEach((s) => s.up && s.sub(p.end)); };
    const got = async (s, topic, b) => {
      for (const [peer, e] of ends) if (e === topic) { [...conns.values()].filter((c) => c.peer === peer && c.s === s).forEach(gone); return; }
      const p = heard.get(topic); if (!p) return; let o; try { o = await unseal(p.key, b); } catch (e) { return; } if (shut || !o || typeof o.c !== 'string' || typeof o.f !== 'string' || o.f === me) return; const c = conns.get(o.c);
      if (o.k === 'hi') { if (c) { if (c.s === s) post(o.f, { k: 'ok', c: o.c }, s); return; } if (conns.size > 40) return; const n = make(o.f, o.c, o.m); n.s = s; n.open = true; follow(n); post(o.f, { k: 'ok', c: o.c }, s); meet(n); setTimeout(() => n.emit('open')); return; }
      if (!c || c.peer !== o.f && !c.calling) return; if (o.k === 'ok') { if (c.open || !c.calling) return; clearInterval(c.again); c.calling = false; c.s = s; c.peer = o.f; c.open = true; follow(c); c.emit('open'); } else if (c.s === s && o.k === 'm') (Array.isArray(o.m) ? o.m.slice(0, 200) : []).forEach((m) => c.open && c.emit('data', m)); else if (c.s === s && o.k === 'x') gone(c);
    };
    const all = shut ? [] : R.SERVERS.map((u) => server(u, mine.end, (s) => { heard.forEach((p, t) => s.sub(t)); ends.forEach((e) => s.sub(e)); conns.forEach((c) => c.calling && c.calling(s)); }, (s, t, b) => { inbox = inbox.then(() => got(s, t, b)).catch(() => {}); }, (s) => [...conns.values()].filter((c) => c.s === s).forEach(gone)));
    return {
      listen: async (a) => { const p = await place(a); if (shut) return; heard.set(p.topic, p); all.forEach((s) => s.up && s.sub(p.topic)); }, ignore: async (a) => { const p = await place(a); if (heard.delete(p.topic)) all.forEach((s) => s.up && s.unsub(p.topic)); },
      connect: (to, metadata) => { const c = make(to, rnd(9), metadata), hi = (s) => post(to, { k: 'hi', c: c.id, m: metadata }, s); c.calling = hi; hi(); c.again = setInterval(() => hi(), 2000); return c; },
      get ready() { return all.some((s) => s.up); }, close: () => { shut = true; [...conns.values()].forEach((c) => c.close()); line.then(() => setTimeout(() => all.forEach((s) => s.quit()), 200)); },
    };
  };
  R.can = typeof WebSocket === 'function' && !!globalThis.crypto?.subtle;
})(globalThis.GK = globalThis.GK || {});

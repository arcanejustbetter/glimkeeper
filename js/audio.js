// Which music plays when, and the sound effects. The title is js/theme.js; everything else is a score in js/scores*.js, played by js/band.js.
(function (G) {
  let ac, out, song = null, inside = false, step = 0, next = 0, start = 0, bus = null, wait = 0, held = 0, at = ''; const A = (G.audio = { on: true }), left = {}, FIGHTS = ['fight', 'keeper', 'collector', 'warden', 'fable', 'ashby', 'bossfight', 'won', 'evolve', 'grown'];
  const hz = (n) => 440 * 2 ** ((n - 69) / 12);
  const tone = (f, t, d, v, w, to) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = w; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + 0.02); };
  const score = () => G.SCORES[song];
  // Two jobs: put the next bars on the clock, and in the quiet moments get other places' instruments ready, a few milliseconds at a time.
  const tick = () => {
    setTimeout(tick, busy() ? 12 : 60); if (!song || !ac || ac.state !== 'running') return; const t = ac.currentTime;
    if (song === 'title') { // the theme keeps its own time, a bar at once
      if (!bus) { const g = ac.createGain(); g.gain.value = 1; g.connect(out); bus = G.theme.room(ac, g); bus.end = g; next = Math.max(next, t + 0.12); step = 0; }
      if (next < t) next = t + 0.1; while (next < t + 0.9) { G.theme.play(ac, bus, step++, next); next += G.theme.bar; } return idle();
    }
    const S = score(); if (!bus) { if (!G.band.ready(S, 8)) return; bus = G.band.stage(ac, out, S); room(0); next = Math.max(next, t + 0.06); start = next; if (step) { const g = bus.end.gain; g.setValueAtTime(0, t); g.linearRampToValueAtTime(1, next + 1.1); } }
    if (next < t) next = t + 0.05; const C = G.band.compile(S); while (next < t + 0.9) { G.band.play(bus, S, step++, next); next += C.len; } idle();
  };
  // indoors you hear the town through the wall
  const room = (s) => { if (!bus?.wall) return; const t = ac.currentTime, f = bus.wall.frequency, g = bus.front.gain, S = score(), v = (S.vol ?? 1) * (G.MIX?.[song]?.vol ?? 1); f.cancelScheduledValues(t); g.cancelScheduledValues(t); f.setValueAtTime(f.value, t); g.setValueAtTime(g.value, t); f.linearRampToValueAtTime(inside ? 850 : 15000, t + s + 0.01); g.linearRampToValueAtTime(inside ? v * 0.8 : v, t + s + 0.01); };
  let ahead = []; const busy = () => song && (!bus || ahead.length), idle = () => { while (ahead.length) { if (!G.band.ready(ahead[0], 2.5)) return; ahead.shift(); } };
  const songOf = (id) => { const [a, b] = id.split('_'), k = b || a; return k === 'roost' ? ['roost'] : k === 'shop' ? ['shop'] : b ? [a, 1] : k === 'keeper' || k === 'cottage' ? ['saltmere', 1] : [id]; };
  const drop = (s) => { if (!bus) return; const b = bus, g = b.end.gain, t = ac.currentTime; bus = null; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + s); setTimeout(() => b.end.disconnect(), s * 1000 + 300); };
  A.start = () => { if (ac) { if (ac.state === 'suspended') ac.resume(); return; } try { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = A.on ? 1 : 0; out.connect(ac.destination); tick(); } catch (e) { ac = null; } };
  // change the music. After a fight, or a visit indoors, a place takes its tune up where it left off
  A.play = (id, after = 0) => {
    clearTimeout(wait); if (song === id) return; const t = ac?.currentTime || 0, fight = FIGHTS.includes(id), was = song;
    if (was === 'won' && bus && !fight && id !== 'title') { const end = start + G.band.compile(score()).len * 2 - t; if (end > 0.15) { held = id; wait = setTimeout(() => A.place(at), end * 1000); return; } } // let the fanfare finish
    if (was && bus && !FIGHTS.includes(was) && was !== 'title') left[was] = { step: Math.max(0, step - 1), t };
    drop(fight ? 0.3 : 1.2); held = 0; song = id; inside = false; const L = left[id]; step = L && t - L.t < 240 ? L.step : 0; next = t + (after || (fight ? 0.05 : 0.7)); if (id !== 'title') ahead = ['fight', 'won', 'keeper'].map((k) => G.SCORES[k]).concat(ahead.slice(0, 2));
  };
  A.soon = (...ids) => { ahead = ids.map((n) => G.SCORES[n]).concat(ahead); }; // get these ready, they are about to be wanted
  // the music of a place, with the roads out of it got ready behind
  A.place = (id) => { at = id; const [k, indoors] = songOf(id); inside = false; A.play(k); if (held !== k) { inside = !!indoors; room(0.5); } const near = [...new Set(Object.values(G.MAPS[id]?.exits || {}).map((e) => songOf(e[0])[0]))].map((n) => G.SCORES[n]).filter(Boolean), set = ['fight', 'won', 'keeper', k].map((n) => G.SCORES[n]); if (G.band.tidy) G.band.tidy([...set, ...near]); ahead = [...set, ...near]; };
  globalThis.document?.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else ac.resume(); }); // quiet while you are in another tab
  A.state = () => ({ song, inside, on: A.on, running: ac?.state || 'not started', theme: !!bus, bar: step });
  A.toggle = () => { A.on = !A.on; if (out) out.gain.value = A.on ? 1 : 0; return A.on; };
  A.fx = (k) => {
    if (!ac || ac.state !== 'running' || !A.on) return; const t = ac.currentTime;
    ({ tap: () => tone(620, t, 0.05, 0.05, 'triangle'), hit: () => { tone(190, t, 0.16, 0.16, 'square', 60); tone(900, t, 0.05, 0.05, 'sawtooth', 200); }, big: () => { tone(140, t, 0.35, 0.2, 'sawtooth', 40); tone(700, t, 0.1, 0.07, 'square', 90); },
      heal: () => [0, 4, 7].forEach((n, i) => tone(hz(72 + n), t + i * 0.07, 0.25, 0.08, 'sine')), note: () => tone(hz(79), t, 0.3, 0.12, 'triangle'), miss: () => tone(160, t, 0.25, 0.1, 'sawtooth', 90),
      win: () => [0, 4, 7, 12, 16].forEach((n, i) => tone(hz(67 + n), t + i * 0.1, 0.35, 0.09, 'triangle')), dim: () => tone(420, t, 0.6, 0.1, 'triangle', 70), alert: () => { tone(hz(81), t, 0.1, 0.09, 'square'); tone(hz(86), t + 0.1, 0.18, 0.09, 'square'); }, meet: () => { for (let i = 0; i < 10; i++) { G.band.hit(ac, out, i % 3 ? 'u' : 't', t + i * 0.055, 0.35 + i * 0.09); G.band.hit(ac, out, 's', t + i * 0.055 + 0.027, 0.12 + i * 0.06); } G.band.hit(ac, out, 'c', t + 0.56, 1.2); G.band.hit(ac, out, 'K', t + 0.56, 1.3); }, mend: () => [0, 4, 7, 12, 7, 12, 16].forEach((n, i) => tone(hz(69 + n), t + i * 0.11, i > 5 ? 0.6 : 0.2, 0.08, 'triangle')), door: () => { tone(180, t, 0.09, 0.12, 'triangle', 120); tone(110, t + 0.1, 0.16, 0.12, 'triangle', 80); }, pass: () => { for (let i = 0; i < 5; i++) tone(300 + i * 70, t + i * 0.05, 0.22, 0.022, 'sawtooth', 160 + i * 40); }, dim2: () => { tone(520, t, 0.12, 0.09, 'square', 260); tone(130, t + 0.08, 0.2, 0.1, 'triangle'); }, slide: () => tone(240, t, 0.4, 0.05, 'triangle', 90), send: () => { tone(hz(76), t, 0.4, 0.07, 'sine', hz(95)); }, out: () => [0, 5, 12].forEach((n, i) => tone(hz(74 + n), t + i * 0.05, 0.4, 0.08, 'triangle')), omen: () => [0, 7, 11, 14, 18].forEach((n, i) => tone(hz(74 + n), t + i * 0.22, 1.6, 0.07, 'sine')), ember: () => { tone(110, t, 0.45, 0.09, 'sawtooth', 320); tone(640, t + 0.05, 0.3, 0.03, 'square', 160); }, tide: () => { tone(300, t, 0.4, 0.09, 'sine', 700); tone(900, t + 0.12, 0.3, 0.05, 'sine', 380); }, moss: () => { tone(220, t, 0.12, 0.08, 'triangle', 330); tone(260, t + 0.1, 0.2, 0.08, 'triangle', 180); }, stone: () => { tone(120, t, 0.3, 0.13, 'square', 50); tone(75, t + 0.14, 0.3, 0.13, 'square', 38); }, gale: () => { tone(500, t, 0.5, 0.05, 'sine', 1500); tone(700, t + 0.1, 0.4, 0.04, 'sine', 1900); }, lumen: () => [0, 7, 12].forEach((n, i) => tone(hz(79 + n), t + i * 0.06, 0.4, 0.06, 'sine')), gloam: () => { tone(200, t, 0.6, 0.1, 'triangle', 55); tone(207, t, 0.6, 0.08, 'triangle', 58); }, plain: () => tone(260, t, 0.12, 0.08, 'triangle', 180), own: () => [0, 5, 12].forEach((n, i) => tone(hz(62 + n), t + i * 0.09, 0.5, 0.09, 'square')), bump: () => tone(90, t, 0.06, 0.06, 'square'),
      lamp: () => [0, 7, 12, 16, 19, 24].forEach((n, i) => tone(hz(55 + n), t + i * 0.13, 1.2, 0.09, 'sine')) }[k] || (() => {}))();
  };
})(globalThis.GK = globalThis.GK || {});

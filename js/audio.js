// Small synth: original tunes composed from a seed over a chord loop, plus sound effects.
(function (G) {
  let ac, out, timer, song = null, step = 0, next = 0, bus = null; const A = (G.audio = { on: true });
  const SONGS = {
    town: { bpm: 84, root: 57, scale: [0, 3, 5, 7, 10], ch: [0, 5, 3, 7], seed: 11, wave: 'triangle', busy: 0.5 },
    marsh: { bpm: 96, root: 55, scale: [0, 2, 3, 7, 9], ch: [0, 3, 5, 3], seed: 23, wave: 'triangle', busy: 0.55 },
    cave: { bpm: 72, root: 50, scale: [0, 2, 3, 7, 8], ch: [0, 8, 3, 7], seed: 5, wave: 'sine', busy: 0.35 },
    cliff: { bpm: 108, root: 60, scale: [0, 2, 4, 7, 9], ch: [0, 9, 5, 7], seed: 42, wave: 'triangle', busy: 0.6 },
    boss: { bpm: 60, root: 47, scale: [0, 1, 5, 7, 8], ch: [0, 1, 0, 8], seed: 9, wave: 'sine', busy: 0.25 },
    fight: { bpm: 144, root: 57, scale: [0, 3, 5, 7, 10], ch: [0, 0, 8, 10], seed: 77, wave: 'square', busy: 0.75 },
    bossfight: { bpm: 156, root: 52, scale: [0, 1, 3, 7, 8], ch: [0, 1, 0, 8], seed: 66, wave: 'square', busy: 0.85 },
  };
  Object.assign(SONGS, {
    city: { bpm: 92, root: 58, scale: [0, 2, 4, 7, 9], ch: [0, 9, 5, 7], seed: 314, wave: 'triangle', busy: 0.55 }, meadow: { bpm: 112, root: 62, scale: [0, 2, 4, 7, 9], ch: [0, 5, 9, 7], seed: 88, wave: 'triangle', busy: 0.65 },
    wood: { bpm: 76, root: 52, scale: [0, 2, 3, 7, 10], ch: [0, 10, 8, 7], seed: 131, wave: 'sine', busy: 0.45 }, snow: { bpm: 80, root: 64, scale: [0, 2, 4, 7, 11], ch: [0, 4, 5, 7], seed: 205, wave: 'sine', busy: 0.5 },
    ice: { bpm: 64, root: 59, scale: [0, 2, 3, 7, 8], ch: [0, 3, 8, 7], seed: 19, wave: 'sine', busy: 0.35 }, salt: { bpm: 100, root: 57, scale: [0, 1, 4, 5, 8], ch: [0, 5, 1, 0], seed: 460, wave: 'triangle', busy: 0.55 },
    glass: { bpm: 88, root: 50, scale: [0, 3, 6, 7, 10], ch: [0, 3, 6, 7], seed: 72, wave: 'triangle', busy: 0.45 }, sea: { bpm: 70, root: 55, scale: [0, 2, 5, 7, 9], ch: [0, 5, 2, 7], seed: 600, wave: 'sine', busy: 0.5 },
    vesper: { bpm: 120, root: 61, scale: [0, 2, 4, 6, 9], ch: [0, 2, 9, 4], seed: 999, wave: 'triangle', busy: 0.6 }, warden: { bpm: 152, root: 55, scale: [0, 2, 3, 7, 10], ch: [0, 8, 10, 7], seed: 404, wave: 'square', busy: 0.8 }, fable: { bpm: 132, root: 62, scale: [0, 2, 4, 7, 11], ch: [0, 9, 4, 5], seed: 777, wave: 'triangle', busy: 0.8 },
  });
  const compose = (s) => { let a = s.seed; const r = () => ((a = (a * 16807) % 2147483647) / 2147483647), bar = () => { let i = 2; return Array.from({ length: 16 }, (_, k) => { if (k % 4 && r() > s.busy) return null; i = Math.max(0, Math.min(7, i + Math.round(r() * 4 - 2))); return i; }); }; const x = bar(), y = bar(), z = bar(); return [x, y, x, z]; };
  const hz = (n) => 440 * 2 ** ((n - 69) / 12);
  const tone = (f, t, d, v, w, to) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = w; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + 0.02); };
  const tick = () => {
    if (!song || !ac || ac.state !== 'running') return;
    if (song === 'title') { // the theme keeps its own time, a bar at once
      if (!bus) { const g = ac.createGain(); g.gain.value = 1; g.connect(out); bus = G.theme.room(ac, g); bus.end = g; next = ac.currentTime + 0.12; step = 0; }
      if (next < ac.currentTime) next = ac.currentTime + 0.1; while (next < ac.currentTime + 0.9) { G.theme.play(ac, bus, step++, next); next += G.theme.bar; } return;
    }
    const s = SONGS[song], len = 60 / s.bpm / 2; s.bars ??= compose(s);
    if (next < ac.currentTime) next = ac.currentTime + 0.05;
    while (next < ac.currentTime + 0.25) {
      const b = (step >> 4) & 3, k = step & 15, c = s.root + s.ch[b], n = s.bars[b][k];
      if (n !== null) tone(hz(s.root + 12 + s.scale[n % 5] + 12 * Math.floor(n / 5)), next, len * 1.7, s.wave === 'square' ? 0.028 : 0.07, s.wave);
      if (k % 4 === 0) tone(hz(c - 12), next, len * 3, 0.09, 'triangle');
      if (k % 8 === 4) tone(hz(c + 7), next, len * 3, 0.03, 'sine');
      step++; next += len;
    }
  };
  A.start = () => { if (ac) { if (ac.state === 'suspended') ac.resume(); return; } try { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = A.on ? 1 : 0; out.connect(ac.destination); timer = setInterval(tick, 80); } catch (e) { ac = null; } };
  A.play = (id) => { if (song === id) return; if (bus) { const b = bus, g = b.end.gain, t = ac.currentTime; bus = null; g.setValueAtTime(1, t); g.linearRampToValueAtTime(0, t + 1.2); setTimeout(() => b.end.disconnect(), 1500); next = t + 0.9; } song = id; step = 0; };
  globalThis.document?.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else ac.resume(); }); // quiet while you are in another tab
  A.state = () => ({ song, on: A.on, running: ac?.state || 'not started', theme: !!bus, bar: step });
  A.toggle = () => { A.on = !A.on; if (out) out.gain.value = A.on ? 1 : 0; return A.on; };
  A.fx = (k) => {
    if (!ac || ac.state !== 'running' || !A.on) return; const t = ac.currentTime;
    ({ tap: () => tone(620, t, 0.05, 0.05, 'triangle'), hit: () => { tone(190, t, 0.16, 0.16, 'square', 60); tone(900, t, 0.05, 0.05, 'sawtooth', 200); }, big: () => { tone(140, t, 0.35, 0.2, 'sawtooth', 40); tone(700, t, 0.1, 0.07, 'square', 90); },
      heal: () => [0, 4, 7].forEach((n, i) => tone(hz(72 + n), t + i * 0.07, 0.25, 0.08, 'sine')), note: () => tone(hz(79), t, 0.3, 0.12, 'triangle'), miss: () => tone(160, t, 0.25, 0.1, 'sawtooth', 90),
      win: () => [0, 4, 7, 12, 16].forEach((n, i) => tone(hz(67 + n), t + i * 0.1, 0.35, 0.09, 'triangle')), dim: () => tone(420, t, 0.6, 0.1, 'triangle', 70), alert: () => { tone(hz(81), t, 0.1, 0.09, 'square'); tone(hz(86), t + 0.1, 0.18, 0.09, 'square'); }, meet: () => { for (let i = 0; i < 12; i++) tone(hz(57 + (i % 4) * 4 + (i / 4 | 0) * 3), t + i * 0.062, 0.09, 0.055, 'square'); tone(70, t, 0.8, 0.14, 'triangle', 190); }, mend: () => [0, 4, 7, 12, 7, 12, 16].forEach((n, i) => tone(hz(69 + n), t + i * 0.11, i > 5 ? 0.6 : 0.2, 0.08, 'triangle')), door: () => { tone(180, t, 0.09, 0.12, 'triangle', 120); tone(110, t + 0.1, 0.16, 0.12, 'triangle', 80); }, pass: () => { for (let i = 0; i < 5; i++) tone(300 + i * 70, t + i * 0.05, 0.22, 0.022, 'sawtooth', 160 + i * 40); }, dim2: () => { tone(520, t, 0.12, 0.09, 'square', 260); tone(130, t + 0.08, 0.2, 0.1, 'triangle'); }, slide: () => tone(240, t, 0.4, 0.05, 'triangle', 90), send: () => { tone(hz(76), t, 0.4, 0.07, 'sine', hz(95)); }, out: () => [0, 5, 12].forEach((n, i) => tone(hz(74 + n), t + i * 0.05, 0.4, 0.08, 'triangle')), omen: () => [0, 7, 11, 14, 18].forEach((n, i) => tone(hz(74 + n), t + i * 0.22, 1.6, 0.07, 'sine')), ember: () => { tone(110, t, 0.45, 0.09, 'sawtooth', 320); tone(640, t + 0.05, 0.3, 0.03, 'square', 160); }, tide: () => { tone(300, t, 0.4, 0.09, 'sine', 700); tone(900, t + 0.12, 0.3, 0.05, 'sine', 380); }, moss: () => { tone(220, t, 0.12, 0.08, 'triangle', 330); tone(260, t + 0.1, 0.2, 0.08, 'triangle', 180); }, stone: () => { tone(120, t, 0.3, 0.13, 'square', 50); tone(75, t + 0.14, 0.3, 0.13, 'square', 38); }, gale: () => { tone(500, t, 0.5, 0.05, 'sine', 1500); tone(700, t + 0.1, 0.4, 0.04, 'sine', 1900); }, lumen: () => [0, 7, 12].forEach((n, i) => tone(hz(79 + n), t + i * 0.06, 0.4, 0.06, 'sine')), gloam: () => { tone(200, t, 0.6, 0.1, 'triangle', 55); tone(207, t, 0.6, 0.08, 'triangle', 58); }, plain: () => tone(260, t, 0.12, 0.08, 'triangle', 180), own: () => [0, 5, 12].forEach((n, i) => tone(hz(62 + n), t + i * 0.09, 0.5, 0.09, 'square')), bump: () => tone(90, t, 0.06, 0.06, 'square'),
      lamp: () => [0, 7, 12, 16, 19, 24].forEach((n, i) => tone(hz(55 + n), t + i * 0.13, 1.2, 0.09, 'sine')) }[k] || (() => {}))();
  };
})(globalThis.GK = globalThis.GK || {});

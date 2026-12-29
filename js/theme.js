// The Glimkeeper theme, for the start screen. Written out by hand, a bar at a time: a music box over slow chords, with the sea underneath.
// D major, four beats to a bar. A tune is "note length" pairs, with lengths in half beats; a dash is a rest.
(function (G) {
  const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, midi = (s) => N[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0) + 12 * (+s.at(-1) + 1), hz = (n) => 440 * 2 ** ((n - 69) / 12);
  // chord: bass note, then the notes held above it
  const CH = { D: 'D2 A3 D4 F#4 E5', Dl: 'D2 A3 D4 F#4 A4', Bm: 'B1 F#3 B3 D4 A4', G: 'G2 G3 B3 D4 F#4', As: 'A2 E3 A3 D4 E4', A: 'A2 E3 A3 C#4 E4', Ac: 'C#3 E3 A3 C#4 E4', Df: 'F#2 A3 D4 F#4 A4', Em: 'E2 G3 B3 D4 G4', Fm: 'F#2 F#3 A3 C#4 E4', Gm: 'G2 G3 Bb3 D4 E4' };
  const SONG = [ // chord, tune
    // the coast, before anything has happened
    ['D', ''], ['Bm', ''], ['G', '- 4 F#5 2 E5 2'], ['As', 'D5 4 - 4'],
    // the tune
    ['Dl', 'F#5 3 E5 1 D5 2 A4 2'], ['Ac', 'E5 3 D5 1 C#5 2 A4 2'], ['Bm', 'D5 3 C#5 1 B4 2 D5 2'], ['G', 'B4 6 - 2'],
    ['Df', 'A4 2 D5 2 F#5 2 A5 2'], ['G', 'B5 3 A5 1 G5 2 D5 2'], ['Em', 'E5 2 G5 2 F#5 2 E5 2'], ['A', 'E5 6 - 2'],
    // out over the water
    ['Bm', 'F#5 2 B5 4 A5 2'], ['Fm', 'A5 3 F#5 1 C#5 4'], ['G', 'D5 2 G5 4 F#5 2'], ['D', 'F#5 3 D5 1 A4 4'],
    ['Em', 'G4 2 B4 2 E5 2 G5 2'], ['Bm', 'F#5 3 E5 1 D5 4'], ['G', 'B4 2 D5 2 G5 2 B5 2'], ['A', 'A5 4 C#6 2 A5 2'],
    // home again, with more in it
    ['Dl', 'F#5 3 E5 1 D5 2 A5 2'], ['Ac', 'E5 3 F#5 1 E5 2 C#5 2'], ['Bm', 'D5 3 E5 1 F#5 2 D5 2'], ['G', 'G5 3 F#5 1 D5 4'],
    ['Df', 'A5 3 F#5 1 D5 2 F#5 2'], ['G', 'B5 3 A5 1 G5 2 F#5 2'], ['As', 'E5 4 F#5 2 E5 2'], ['D', 'D5 8'],
    // the lamp goes round once more
    ['G', 'B4 2 D5 2 G5 4'], ['Gm', 'Bb4 2 D5 2 G5 4'], ['Dl', 'F#5 3 E5 1 D5 4'], ['As', 'E5 4 C#5 4'],
  ].map(([c, t]) => { const [b, ...h] = CH[c].split(' ').map(midi), q = t.split(' ').filter(Boolean), tune = []; let at = 0; for (let i = 0; i < q.length; i += 2) { if (q[i] !== '-') tune.push([midi(q[i]), at, +q[i + 1]]); at += +q[i + 1]; } return { b, h, tune }; });
  const BEAT = 60 / 78, BAR = BEAT * 4;
  G.theme = {
    bars: SONG.length, bar: BAR, song: SONG,
    // the room it plays in: a soft echo and a low-pass so nothing is sharp
    room(ac, out) {
      const bus = ac.createGain(); bus.gain.value = 1.25; const warm = ac.createBiquadFilter(), echo = ac.createDelay(1.5), back = ac.createGain(), wet = ac.createGain(), dark = ac.createBiquadFilter(); warm.type = dark.type = 'lowpass'; warm.frequency.value = 5200; dark.frequency.value = 1900; echo.delayTime.value = BEAT * 0.75; back.gain.value = 0.36; wet.gain.value = 0.34;
      bus.connect(warm).connect(out); warm.connect(echo); echo.connect(dark).connect(back).connect(echo); dark.connect(wet).connect(out);
      const len = ac.sampleRate * 4, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0); let v = 0; for (let i = 0; i < len; i++) { v = v * 0.96 + (Math.random() * 2 - 1) * 0.04; d[i] = v * 6; } for (let i = 0; i < 4000; i++) d[i] = d[i] * (i / 4000) + d[len - 4000 + i] * (1 - i / 4000); bus.sea = buf; return bus;
    },
    // put one bar on the clock, starting at time t
    play(ac, bus, n, t) {
      const first = n < SONG.length, i = n % SONG.length, { b, h, tune } = SONG[i], full = i >= 12 && i < 28, voice = (f, at, len, vol, type, rise, fall) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(vol, at + rise); if (fall) g.gain.exponentialRampToValueAtTime(0.0001, at + len); else { g.gain.setValueAtTime(vol, at + len - 0.7); g.gain.linearRampToValueAtTime(0.0001, at + len + 0.5); } o.connect(g).connect(bus); o.start(at); o.stop(at + len + 0.6); };
      for (const m of h) { voice(hz(m) * 0.9985, t, BAR, 0.017, 'triangle', first && i === 0 ? 1.8 : 0.7); voice(hz(m) * 1.0015, t, BAR, 0.013, 'sine', 0.9); } // the chord, breathing in
      voice(hz(b), t, BAR * 0.98, 0.085, 'sine', 0.06, 1); voice(hz(b) * 2, t, BAR * 0.6, 0.022, 'triangle', 0.04, 1); if (full) voice(hz(b + 7), t + BEAT * 2, BAR * 0.5, 0.045, 'sine', 0.06, 1);
      const up = [0, 2, 1, 3, 2, 3, 1, 2]; if (i > 0 || !first) for (let k = 0; k < 8; k++) voice(hz(h[up[k]] + 12), t + k * BEAT / 2 + (k % 2 ? 0.012 : 0), 0.9, (k % 4 ? 0.011 : 0.016) * (full ? 1.25 : 1), 'triangle', 0.006, 1); // a quiet plucked figure
      for (const [m, at, len] of tune) { const s = t + at * BEAT / 2 + 0.01, d = Math.max(1.3, len * BEAT / 2 + 0.9), v = (at === 0 ? 0.088 : 0.074) * (m > 80 ? 0.82 : 1); voice(hz(m), s, d, v, 'sine', 0.005, 1); voice(hz(m) * 2, s, d * 0.6, v * 0.26, 'sine', 0.004, 1); voice(hz(m) * 3.01, s, d * 0.28, v * 0.13, 'sine', 0.003, 1); if (i >= 20 && i < 28) voice(hz(m - 12), s, d * 0.8, v * 0.3, 'triangle', 0.02, 1); } // the music box
      if (n % 2 === 0) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), L = BAR * 2; s.buffer = bus.sea; s.loop = true; f.type = 'lowpass'; f.frequency.setValueAtTime(300, t); f.frequency.linearRampToValueAtTime(950, t + L * 0.42); f.frequency.linearRampToValueAtTime(260, t + L); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.05, t + L * 0.42); g.gain.linearRampToValueAtTime(0.0001, t + L * 1.04); s.connect(f).connect(g).connect(bus); s.start(t); s.stop(t + L * 1.05); } // a wave coming in and going out
    },
  };
})(globalThis.GK = globalThis.GK || {});

// The band. Instruments are worked out in code, a few pitches each, and kept as short recordings; the scores in js/scores.js are then played on them, a bar at a time.
//
// A score is { bpm, bar (half beats to a bar), form: 'I A A2 B', from: section to go round again from, and one object per section }.
//   ch  chords, bars split by |, several to a bar share it evenly.   m, c  the tune and a second line: "note length" pairs in half beats. - rests, _ holds on, ' cuts short, ` adds a grace note, > leans on it
//   mi, ci  who plays them: 'flute, box+12:.4, strings/3' (shift in semitones, :loudness, /3 follows underneath in harmony)
//   on  everybody else: 'harp=0 2 1 3' picks notes from the held chord, 'bass=R ~ 5 ~' from its root, 'pad' just holds it, 'kit=k:x... s:..x.' is drums.   like  starts from another section
(function (G) {
  const SR = 32000, TAU = Math.PI * 2, hz = (n) => 440 * 2 ** ((n - 69) / 12), B = (G.band = {}); let sd = 7; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 1073741823.5) - 1;
  // ---------- making the sounds ----------
  const level = (d, rms, over = 0.35) => { let s = 0, n = Math.min(d.length, over * SR | 0), pk = 0; for (let i = 0; i < n; i++) { s += d[i] * d[i]; pk = Math.max(pk, Math.abs(d[i])); } const k = Math.min(rms / (Math.sqrt(s / n) || 1), 0.9 / (pk || 1)); for (let i = 0; i < d.length; i++) d[i] *= k; return d; };
  const cycle = (f, amp) => { const n = 1024, w = new Float32Array(n + 1), H = Math.min(40, Math.floor(SR * 0.42 / f)); for (let k = 1; k <= H; k++) { const a = amp(k, f * k); if (a < 0.0008) continue; const p = k * k * 0.7; for (let i = 0; i <= n; i++) w[i] += a * Math.sin(TAU * k * i / n + p); } return level(w, 0.25, 1); };
  // a note that can be held for as long as you like: a start, then a stretch that joins up with itself
  const held = function* (f, { tone, edge, voices = [0], vib = [5, 0], breath = 0, start = 0.45, swell = 0.12 }) {
    const A = (start * SR / 32 | 0) * 32, L = 2 * SR, n = A + L, d = new Float32Array(n), lo = cycle(f, tone), hi = edge ? cycle(f, edge) : lo; let real = 0; yield;
    for (let i = 0; i < voices.length; i++) { const c = voices[i], cyc = Math.round(f * 2 ** (c / 1200) * 2), inc = cyc / L, vc = Math.round(vib[0] * 2) + (i % 3 - (i ? 1 : 0)), dep = vib[1] / 1731, off = i * 0.37; real += cyc / 2 / voices.length; let ph = i * 0.618 % 1;
      for (let q = 0; q < n; q += 32) { const u = (q - A) / L, grow = q < A ? Math.max(0, (q / A - 0.3) / 0.7) : 1, go = inc * (1 + dep * grow * Math.sin(TAU * (vc * u + off))), b = 0.5 + swell * Math.sin(TAU * (u + i * 0.21)) * 2 + (q < A ? 0.35 * Math.sin(Math.PI * q / A) : 0);
        for (let j = q; j < q + 32; j++) { ph += go; ph -= ph | 0; const x = ph * 1024, a = x | 0, t = x - a; d[j] += (lo[a] + (lo[a + 1] - lo[a]) * t) * (1 - b) + (hi[a] + (hi[a + 1] - hi[a]) * t) * b; } if (q % 9216 === 9184) yield; } }
    if (breath) { const z = new Float32Array(L), w = 2 * Math.sin(Math.PI * Math.min(f * 2.2, 5000) / SR); let l = 0, b = 0; for (let q = 0; q < 2; q++) { sd = 99; for (let j = 0; j < L; j++) { l += w * b; b += w * (rnd() - l - 0.5 * b); z[j] = b; } } for (let j = 0; j < n; j++) d[j] += z[(j - A + L) % L] * breath * voices.length * (j < A ? 1 + 1.6 * (1 - j / A) : 1); }
    return { d: level(d, 0.2, 2), f: real, loop: [A, n] };
  };
  // something hit: each part of the sound rings at its own pitch and dies at its own speed
  const struck = function* (f, parts, { len = 2.2, tap = 0, twin = 0, soft = 0.002, keep = 0.5 } = {}) {
    const slow = Math.min(2.2, Math.max(0.45, (330 / f) ** keep)), n = Math.min(len * slow, 4) * SR | 0, d = new Float32Array(n);
    for (const [r, a, dec] of parts) for (const c of twin ? [-twin, twin] : [0]) { const F = f * r * 2 ** (c / 1200); if (F > SR * 0.45) continue; const w = TAU * F / SR, k = 2 * Math.cos(w), g = Math.exp(-6.9 / (dec * slow * SR)); let y1 = 0, y2 = -Math.sin(w), e = a; for (let i = 0; i < n; i++) { d[i] += y1 * e; const y = k * y1 - y2; y2 = y1; y1 = y; e *= g; } yield; }
    if (tap) { let l = 0; for (let i = 0; i < 0.03 * SR; i++) { l += 0.35 * (rnd() - l); d[i] += l * tap * (1 - i / (0.03 * SR)) ** 3; } }
    const s = soft * SR | 0; for (let i = 0; i < s; i++) d[i] *= i / s; const q = 0.08 * SR | 0; for (let i = 0; i < q; i++) d[n - 1 - i] *= i / q; return { d: level(d, 0.2), f };
  };
  // a string pulled and let go
  const plucked = function* (f, { bright = 0.5, damp = 0.5, len = 2, dies = 1.6, at = 0.18, body = 0, soft = 24 }) {
    damp *= Math.min(1, 480 / f); const n = len * SR | 0, d = new Float32Array(n), P = SR / f - damp, N = Math.floor(P), fr = P - N, ex = new Float32Array(N + 2); let l = 0; for (let q = 0; q < 2; q++) { sd = 1234 + (f | 0); for (let i = 0; i < N; i++) { l += bright * (rnd() - l); ex[i] = l; } } let m = 0; for (let i = 0; i < N; i++) m += ex[i] / N; for (let i = 0; i < N; i++) ex[i] -= m; const cut = Math.max(1, at * N | 0), g = Math.exp(-6.9 * (P / SR) / (dies * Math.min(1.6, Math.max(0.5, (260 / f) ** 0.4))));
    for (let i = 0; i < n; i++) { if (i < N) d[i] = ex[i] - 0.8 * ex[(i - cut + N) % N]; if (i > N + 1) { const k = i - N, a = d[k] * (1 - fr) + d[k - 1] * fr, b = d[k - 1] * (1 - fr) + d[k - 2] * fr; d[i] += g * ((1 - damp) * a + damp * b); } }
    yield; if (body) { let b = 0, z = 0; const w = 2 * Math.sin(Math.PI * 210 / SR); for (let i = 0; i < n; i++) { z += w * b; b += w * (d[i] - z - 0.6 * b); d[i] += b * body; } }
    for (let i = 0; i < soft; i++) d[i] *= i / soft; const q = 0.15 * SR | 0; for (let i = 0; i < q; i++) d[n - 1 - i] *= i / q; return { d: level(d, 0.2), f };
  };
  const now = (it) => { let r; do r = it.next(); while (!r.done); return r.value; };
  const hump = (x, c, w) => Math.exp(-(((x - c) / w) ** 2)), saw = (k, p) => 1 / k ** p, list = (...a) => (k) => a[k - 1] || 0;
  const violin = (k, F) => saw(k, 1) * (0.35 + hump(F, 480, 260) + 0.9 * hump(F, 1250, 500) + 0.7 * hump(F, 2700, 700)) * (F > 5200 ? 0.15 : 1), ah = (k, F) => saw(k, 0.8) * (0.08 + 1.1 * hump(F, 650, 230) + 0.7 * hump(F, 1080, 240) + 0.28 * hump(F, 2700, 450));
  const long = { held: 1, a: 0.05, r: 0.09, s: 0.32 }, ring = { a: 0, r: 0.5, s: 0.3 };
  // v loudness, a rise, r how it lets go, s how much of the room it gets, p left or right
  const I = (B.instruments = {
    flute: { ...long, v: 0.3, p: 0.12, make: (f) => held(f, { tone: list(1, 0.3, 0.14, 0.05, 0.02), edge: list(1, 0.55, 0.28, 0.1, 0.05, 0.02), vib: [5, 9], breath: 0.07 }) },
    ocarina: { ...long, v: 0.3, s: 0.45, p: 0.1, make: (f) => held(f, { tone: list(1, 0.07, 0.05), edge: list(1, 0.16, 0.12, 0.03), vib: [4.5, 11], breath: 0.05 }) },
    whistle: { ...long, v: 0.25, a: 0.03, p: 0.15, make: (f) => held(f, { tone: list(1, 0.42, 0.1, 0.06, 0.02), edge: list(1, 0.75, 0.25, 0.14, 0.06), vib: [5.5, 8], breath: 0.045 }) },
    ney: { ...long, v: 0.3, a: 0.09, s: 0.5, p: 0.1, make: (f) => held(f, { tone: list(1, 0.5, 0.35, 0.12, 0.08, 0.03), edge: list(1, 0.8, 0.6, 0.25, 0.18, 0.08), vib: [5, 16], breath: 0.16 }) },
    clarinet: { ...long, v: 0.27, p: -0.15, make: (f) => held(f, { tone: list(1, 0.04, 0.5, 0.05, 0.22, 0.05, 0.1, 0.03, 0.05), edge: list(1, 0.08, 0.7, 0.1, 0.42, 0.1, 0.22, 0.08, 0.12), vib: [4.5, 4], breath: 0.012 }) },
    fiddle: { ...long, v: 0.23, a: 0.045, p: 0.16, make: (f) => held(f, { tone: (k, F) => violin(k, F) * saw(k, 0.35), edge: violin, vib: [5.5, 15], breath: 0.012 }) },
    cello: { ...long, v: 0.3, a: 0.07, r: 0.14, p: -0.2, make: (f) => held(f, { tone: (k, F) => saw(k, 1.3) * (0.4 + hump(F, 300, 180) + 0.5 * hump(F, 900, 400)), edge: (k, F) => saw(k, 0.95) * (0.4 + hump(F, 320, 200) + 0.7 * hump(F, 1000, 450)), vib: [5, 13] }) },
    strings: { ...long, v: 0.21, a: 0.16, r: 0.24, s: 0.42, make: (f) => held(f, { tone: (k, F) => saw(k, 1.5) * (F > 5000 ? 0.3 : 1), edge: (k, F) => saw(k, 1.05) * (0.6 + 0.6 * hump(F, 1300, 700)), voices: [-11, -5, 0, 6, 12], vib: [5, 6] }) },
    chop: { ...long, v: 0.23, a: 0.012, r: 0.045, s: 0.26, make: (f) => held(f, { start: 0.2, tone: (k) => saw(k, 1.15), edge: (k, F) => saw(k, 0.85) * (0.6 + 0.7 * hump(F, 1500, 800)), voices: [-9, 0, 9], vib: [5, 0] }) },
    horn: { ...long, v: 0.28, a: 0.06, r: 0.13, s: 0.42, p: -0.18, make: (f) => held(f, { tone: (k, F) => Math.exp(-F / 620) * (k === 1 ? 1.3 : 1), edge: (k, F) => Math.exp(-F / 1150), voices: [-4, 4], vib: [5, 3] }) },
    brass: { ...long, v: 0.23, a: 0.025, r: 0.08, s: 0.3, p: 0.1, make: (f) => held(f, { start: 0.3, tone: (k, F) => Math.exp(-F / 1500) * (0.6 + hump(F, 1100, 600)), edge: (k, F) => Math.exp(-F / 2700) * (0.6 + 0.9 * hump(F, 1300, 800)), voices: [-6, 0, 7], vib: [5, 5] }) },
    reeds: { ...long, v: 0.21, a: 0.035, p: -0.1, make: (f) => held(f, { tone: list(1, 0.6, 0.5, 0.32, 0.24, 0.2, 0.12, 0.1, 0.06, 0.05), edge: list(1, 0.8, 0.75, 0.5, 0.42, 0.36, 0.24, 0.2, 0.13, 0.1), voices: [-6, 6], vib: [5, 0], breath: 0.01 }) },
    choir: { ...long, v: 0.24, a: 0.22, r: 0.35, s: 0.55, make: (f) => held(f, { tone: (k, F) => ah(k, F) * saw(k, 0.3), edge: ah, voices: [-13, -6, 0, 7, 14], vib: [5, 13], breath: 0.03 }) },
    organ: { ...long, v: 0.17, a: 0.02, r: 0.12, s: 0.5, make: (f) => held(f, { tone: list(1, 0.8, 0.35, 0.6, 0.1, 0.25, 0, 0.35), edge: list(1, 0.9, 0.5, 0.7, 0.2, 0.35, 0, 0.45, 0, 0, 0, 0.12, 0, 0, 0, 0.15), voices: [-3, 3], vib: [5, 2] }) },
    pad: { ...long, v: 0.16, a: 0.5, r: 0.5, s: 0.4, make: (f) => held(f, { tone: list(1, 0.16, 0.12, 0.03, 0.03), edge: list(1, 0.3, 0.2, 0.08, 0.05), voices: [-7, 0, 8] }) },
    synth: { ...long, v: 0.21, a: 0.012, r: 0.08, s: 0.28, make: (f) => held(f, { start: 0.3, tone: (k, F) => Math.abs(Math.sin(k * 1.1)) * saw(k, 1.15) * Math.exp(-F / 4200), edge: (k, F) => Math.abs(Math.sin(k * 0.95)) * saw(k, 0.9) * Math.exp(-F / 5000), voices: [-7, 0, 7], vib: [5.5, 7] }) },
    deep: { ...long, v: 0.26, a: 0.012, r: 0.05, s: 0.03, make: (f) => held(f, { start: 0.25, tone: (k, F) => saw(k, 1.5) * Math.exp(-F / 900), edge: (k, F) => saw(k, 1.1) * Math.exp(-F / 1300), voices: [-3, 3] }) },
    box: { ...ring, v: 0.21, s: 0.42, p: 0.06, make: (f) => struck(f, [[1, 1, 1.9], [2, 0.26, 1.1], [3.01, 0.13, 0.5], [5.4, 0.045, 0.16]], { len: 2.4, tap: 0.05, keep: 0.4 }) },
    celesta: { ...ring, v: 0.2, s: 0.42, p: 0.2, make: (f) => struck(f, [[1, 1, 1.5], [2, 0.12, 0.8], [4, 0.2, 0.55], [10, 0.03, 0.08]], { len: 1.9, tap: 0.09, twin: 1.5 }) },
    glass: { ...ring, v: 0.19, s: 0.6, p: -0.15, make: (f) => struck(f, [[1, 1, 3], [2.76, 0.2, 1.7], [5.4, 0.09, 0.8], [8.9, 0.03, 0.3]], { len: 2.8, soft: 0.012, twin: 2 }) },
    bell: { ...ring, v: 0.18, s: 0.5, make: (f) => struck(f, [[0.5, 0.4, 3], [1, 1, 2.6], [1.19, 0.32, 1.8], [1.5, 0.22, 1.7], [2, 0.5, 1.5], [2.74, 0.16, 0.8], [3.01, 0.14, 0.7], [4.1, 0.08, 0.4]], { len: 2.8 }) },
    marimba: { ...ring, v: 0.25, s: 0.25, p: -0.22, make: (f) => struck(f, [[1, 1, 0.75], [3.93, 0.22, 0.16], [9.3, 0.07, 0.05]], { len: 0.9, tap: 0.35 }) },
    kalimba: { ...ring, v: 0.23, s: 0.4, p: 0.15, make: (f) => struck(f, [[1, 1, 1.3], [2.01, 0.12, 0.6], [5.9, 0.14, 0.17], [8.2, 0.05, 0.08]], { len: 1.5, tap: 0.3 }) },
    piano: { ...ring, v: 0.25, r: 0.22, damp: 1, s: 0.26, p: -0.08, make: (f) => struck(f, Array.from({ length: 11 }, (_, i) => { const k = i + 1; return [k * Math.sqrt(1 + 0.0004 * k * k), k ** -1.25 * Math.exp(-f * k / 3600), 2.6 / k ** 0.75]; }).concat([[1.0005, 0.35, 4.5]]), { len: 3, tap: 0.16, twin: 0.9 }) },
    keys: { ...ring, v: 0.25, r: 0.25, damp: 1, s: 0.3, p: 0.1, make: (f) => struck(f, [[1, 1, 2.4], [2, 0.3, 1.5], [3, 0.14, 0.8], [4, 0.05, 0.4], [14, 0.06, 0.11]], { len: 2.6, tap: 0.08, twin: 3.5 }) },
    dulcimer: { ...ring, v: 0.21, s: 0.35, p: 0.18, make: (f) => struck(f, Array.from({ length: 12 }, (_, i) => [(i + 1) * (1 + 0.0003 * i * i), (i + 1) ** -0.85 * Math.exp(-f * i / 5200), 1.9 / (i + 1) ** 0.5]), { len: 2, tap: 0.2, twin: 4 }) },
    harp: { ...ring, v: 0.24, s: 0.36, p: -0.25, make: (f) => plucked(f, { bright: 0.2, damp: 0.42, len: 2.4, dies: 2.6, at: 0.4, soft: 90 }) },
    guitar: { ...ring, v: 0.24, r: 0.25, damp: 1, s: 0.22, p: 0.24, make: (f) => plucked(f, { bright: 0.42, damp: 0.5, len: 2, dies: 2, at: 0.2, body: 0.35 }) },
    uke: { ...ring, v: 0.22, s: 0.22, p: 0.26, make: (f) => plucked(f, { bright: 0.5, damp: 0.5, len: 1.2, dies: 1.4, at: 0.24, body: 0.3 }) },
    banjo: { ...ring, v: 0.19, s: 0.18, p: -0.24, make: (f) => plucked(f, { bright: 0.85, damp: 0.42, len: 1, dies: 1.1, at: 0.1 }) },
    oud: { ...ring, v: 0.26, s: 0.28, p: -0.2, make: (f) => plucked(f, { bright: 0.55, damp: 0.5, len: 1.8, dies: 1.9, at: 0.13, body: 0.5 }) },
    pizz: { ...ring, v: 0.25, s: 0.32, p: -0.16, make: (f) => plucked(f, { bright: 0.3, damp: 0.5, len: 0.8, dies: 0.62, at: 0.3, body: 0.5 }) },
    bass: { ...ring, v: 0.36, r: 0.12, damp: 1, s: 0.05, make: (f) => struck(f, [[1, 1, 1.5], [2, 0.55, 0.9], [3, 0.24, 0.5], [4, 0.12, 0.3], [5, 0.06, 0.2]], { len: 1.5, tap: 0.18, keep: 0.25 }) },
    drive: { ...ring, v: 0.25, r: 0.05, damp: 1, s: 0.04, make: (f) => struck(f, Array.from({ length: 12 }, (_, i) => [i + 1, (i + 1) ** -0.8 * Math.exp(-f * (i + 1) / 1100), 1.7 / (i + 1) ** 0.6]), { len: 1.4, tap: 0.3, keep: 0.2, twin: 1.5 }) },
    timpani: { ...ring, v: 0.4, s: 0.4, make: (f) => struck(f, [[1, 1, 1.1], [1.5, 0.5, 0.7], [1.99, 0.28, 0.5], [2.44, 0.14, 0.3]], { len: 1.5, tap: 0.7, keep: 0.2 }) },
  });
  // drums: a pitch that drops, and noise shaped by two filters
  const thud = (len, f0, f1, fall, dec, body, n0 = 0, nd = 0.02, hp = 0.1, lp = 0.9) => { const n = len * SR | 0, d = new Float32Array(n); let ph = 0, l = 0, h = 0; sd = 4321; for (let i = 0; i < n; i++) { const t = i / SR; ph += TAU * (f1 + (f0 - f1) * Math.exp(-t / fall)) / SR; l += lp * (rnd() - l); h += hp * (l - h); d[i] = Math.sin(ph) * body * Math.exp(-t / dec) + (l - h) * n0 * Math.exp(-t / nd); } for (let i = 0; i < 200; i++) d[n - 1 - i] *= i / 200; return d; };
  const metal = (len, dec, fs, mix) => { const n = len * SR | 0, d = new Float32Array(n); let h = 0; sd = 777; for (let i = 0; i < n; i++) { let x = 0; for (const f of fs) x += (i * f / SR) % 1 < 0.5 ? 1 : -1; x = x / fs.length * mix + rnd() * (1 - mix); h += 0.62 * (x - h); d[i] = (x - h) * Math.exp(-i / SR / dec); } for (let i = 0; i < 200; i++) d[n - 1 - i] *= i / 200; return d; };
  const several = (len, gaps, one) => { const d = new Float32Array(len * SR | 0); for (const [t, v] of gaps) { const o = t * SR | 0; for (let i = 0; i < one.length && i + o < d.length; i++) d[i + o] += one[i] * v; } return d; }, HAT = [3170, 4530, 5310, 6120, 7390];
  const KIT = (B.kit = { // letter: [loudness, left or right, room, how it is made]
    k: [0.42, 0, 0.05, () => thud(0.4, 150, 48, 0.028, 0.13, 1, 0.35, 0.004)], K: [0.4, 0, 0.35, () => thud(1, 105, 52, 0.05, 0.32, 1, 0.5, 0.02, 0.02, 0.25)], // kick, big skin drum
    s: [0.3, 0.05, 0.2, () => thud(0.35, 240, 180, 0.02, 0.06, 0.7, 1.1, 0.075, 0.22, 0.9)], b: [0.13, 0.05, 0.2, () => thud(0.3, 200, 180, 0.02, 0.03, 0.1, 1, 0.07, 0.3, 0.7)], // snare, brush
    r: [0.17, -0.2, 0.25, () => thud(0.1, 1750, 1650, 0.01, 0.016, 1, 0.4, 0.006, 0.4)], w: [0.17, 0.35, 0.35, () => thud(0.16, 900, 860, 0.01, 0.03, 1, 0.2, 0.004)], v: [0.17, -0.35, 0.35, () => thud(0.16, 640, 610, 0.01, 0.035, 1, 0.2, 0.004)], // rim, high and low wood blocks
    h: [0.1, 0.25, 0.08, () => metal(0.09, 0.022, HAT, 0.5)], o: [0.1, 0.25, 0.1, () => metal(0.45, 0.14, HAT, 0.5)], z: [0.075, -0.3, 0.12, () => { const d = metal(0.12, 0.05, HAT, 0.05), a = 0.018 * SR; for (let i = 0; i < a; i++) d[i] *= i / a; return d; }], // hats, shaker
    c: [0.17, -0.2, 0.3, () => metal(1.9, 0.5, [2910, 3870, 4410, 5230, 6890, 7710], 0.35)], q: [0.1, -0.25, 0.2, () => metal(1, 0.28, [3450, 4870, 5990, 6750], 0.7)], // crash, ride
    j: [0.12, 0.3, 0.25, () => several(0.4, [[0, 1], [0.021, 0.7], [0.047, 0.45]], metal(0.3, 0.07, [4890, 6130, 7460], 0.75))], i: [0.09, 0.4, 0.5, () => now(struck(4200, [[1, 1, 3], [1.52, 0.5, 2.5], [2.05, 0.4, 2]], { len: 1.6, keep: 0 })).d], // sleigh bells, triangle
    t: [0.32, 0.2, 0.25, () => thud(0.5, 230, 135, 0.06, 0.15, 1, 0.35, 0.01)], u: [0.36, -0.2, 0.25, () => thud(0.6, 170, 88, 0.07, 0.19, 1, 0.35, 0.01)], // toms
    d: [0.33, -0.05, 0.25, () => thud(0.45, 170, 92, 0.03, 0.15, 1, 0.25, 0.01, 0.1, 0.5)], e: [0.2, 0.12, 0.25, () => thud(0.18, 520, 410, 0.015, 0.03, 0.6, 1, 0.025, 0.35)], // hand drum, the middle and the rim
    a: [0.15, 0.2, 0.45, () => { const d = now(struck(1370, [[1, 1, 0.5], [1.47, 0.8, 0.4], [2.09, 0.6, 0.35], [2.71, 0.5, 0.25], [4.3, 0.3, 0.1]], { len: 0.8, tap: 0.8, keep: 0 })).d; return d; }], y: [0.2, 0.1, 0.3, () => several(0.35, [[0, 0.6], [0.011, 0.7], [0.024, 1]], thud(0.28, 100, 100, 1, 0.01, 0, 1, 0.05, 0.3, 0.6))], // anvil, clap
  });
  const bank = {}, zone = (m) => Math.round(m / 4) * 4, key = (n, m) => (n === 'kit' ? 'kit' + m : n + zone(m)); B.make = (n, f) => now(I[n].make(f));
  const making = function* (k) { const [, n, m] = /^(kit|[a-z]+?)(-?\d+|[a-zA-Z])$/.exec(k), s = n === 'kit' ? { d: level(KIT[m][3](), 0.3, 0.05) } : yield* I[n].make(hz(+m)); s.size = s.d.length; bank[k] = s; };
  const fetch1 = (n, m) => { const k = key(n, m); if (!bank[k]) now(making(k)); return bank[k]; };
  // ---------- reading the scores ----------
  const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, pc = (s) => NOTE[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0), midi = (s) => { const m = /^([A-G][#b]?)(-?\d)$/.exec(s); if (!m) throw Error('not a note: ' + s); return pc(m[1]) + 12 * (+m[2] + 1); };
  const Q = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], M7: [0, 4, 7, 11], m7: [0, 3, 7, 10], mM7: [0, 3, 7, 11], sus4: [0, 5, 7], sus2: [0, 2, 7], '7sus4': [0, 5, 7, 10], add9: [2, 4, 7, 0], madd9: [2, 3, 7, 0], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9], 9: [2, 4, 7, 10], m9: [2, 3, 7, 10], M9: [2, 4, 7, 11], '7b9': [1, 4, 7, 10], dim: [0, 3, 6], dim7: [0, 3, 6, 9], m7b5: [0, 3, 6, 10], aug: [0, 4, 8], 5: [0, 7] };
  const chord = (s) => { const [a, b] = s.split('/'), m = /^([A-G][#b]?)(.*)$/.exec(a); if (!m || !Q[m[2]]) throw Error('not a chord: ' + s); const r = pc(m[1]) + 12; return { n: s, r: r % 12, bass: (b ? pc(b) + 12 : r) % 12, pcs: Q[m[2]].map((x) => (x + r) % 12), third: Q[m[2]].find((x) => x >= 3 && x <= 5) ?? 7, fifth: Q[m[2]].find((x) => x >= 6 && x <= 8) ?? 7 }; };
  // set each chord so the fingers move as little as possible from the last one
  const voice = (c, prev, mid) => { const p = c.pcs.length === 4 ? c.pcs : c.pcs.length === 3 ? [...c.pcs, c.pcs[0]] : [...c.pcs, ...c.pcs]; let best, cost = 1e9; const s0 = [...new Set(c.pcs)].sort((a, b) => a - b); for (let low = mid - 13; low <= mid - 1; low++) { if (!s0.includes(low % 12)) continue; const up = [low]; let x = low; while (up.length < p.length) { do x++; while (!s0.includes(x % 12)); up.push(x); } for (const v of [up, [up[0], up[2], up[3], up[1] + 12].sort((a, b) => a - b)]) { if (v[1] - v[0] < 3 && v[0] < 55 || v[3] - v[2] < 2) continue; const k = (prev ? v.reduce((t, n, i) => t + Math.abs(n - prev[i]), 0) : 0) + Math.abs(v.reduce((t, n) => t + n, 0) / 4 - mid) * 1.6 + (new Set(v.map((n) => n % 12)).size < s0.length ? 9 : 0); if (k < cost) { cost = k; best = v; } } } return best; };
  const tune = (txt, bar, where) => { const out = []; let at = 0; txt.trim().split('|').forEach((b, i) => { const q = b.trim().split(/\s+/).filter(Boolean); let sum = 0; for (let j = 0; j < q.length; j += 2) { const len = +q[j + 1], [, n, marks] = /^([A-G][#b]?\d|-|_)(.*)$/.exec(q[j]) || []; if (!(len > 0) || !n) throw Error(`${where} bar ${i + 1}: ${q[j]} ${q[j + 1]}`); if (n === '_') out.at(-1).len += len; else if (n !== '-') out.push({ m: midi(n), at, len, cut: marks.includes("'"), grace: marks.includes('`'), hard: marks.includes('>') }); at += len; sum += len; } if (q.length && Math.abs(sum - bar) > 0.01) throw Error(`${where} bar ${i + 1} adds up to ${sum}, not ${bar}`); if (!q.length) at += bar; }); return out; };
  const who = (s) => s.split(',').map((x) => { const [, n, sh, under, v] = /^\s*([a-z]+)([+-]\d+)?(\/3)?(?::([\d.]+))?\s*$/.exec(x) || []; if (!I[n]) throw Error('nobody plays ' + x); return { n, sh: +(sh || 0), under: !!under, v: +(v || 1) }; });
  const PATTERNS = (B.patterns = {});
  B.compile = (S) => {
    if (S.done) return S.done; const bar = S.bar || 8, sec = (n) => { const x = S[n]; if (!x) throw Error('no section ' + n); return x.like ? { ...sec(x.like), ...x, like: 0 } : x; }, bars = [], starts = []; let prev = null, salt = 1; const jit = () => { salt = (salt * 16807) % 2147483647; return salt / 2147483647 - 0.5; };
    const names = S.form.split(' '), desk = G.MIX?.[S.id] || {};
    for (const name of names) {
      const s = sec(name), first = bars.length; starts.push(first);
      const chords = s.ch.split('|').map((b) => { const c = b.trim().split(/\s+/).map(chord); return c.map((x, i) => ({ ...x, at: i * bar / c.length, len: bar / c.length })); }), N = chords.length; chords.forEach((b) => b.forEach((c) => { c.v = prev = voice(c, prev, S.mid || 60); }));
      const mine = chords.map((c) => ({ name, chords: c, ev: [] })), at = (t) => { const b = Math.min(N - 1, Math.floor(t / bar + 1e-6)), q = t - b * bar, c = mine[b].chords; return [b, q, c[Math.max(0, c.findIndex((x) => q < x.at + x.len - 1e-6))]]; }, loud = s.v || (name === 'I' && !S.big ? 1.6 : 1); // an opening is thin, so it is played louder
      const put = (n, m, t, len, v, extra) => { const [b, q] = at(t); mine[b].ev.push({ n, m, at: q, len, v: v * loud, ...extra }); };
      const line = (txt, by, k) => { if (!txt || !by) return; const L = tune(txt, bar, `${S.id || ''} ${name}`), hi = Math.max(...L.map((x) => x.m)), P = who(by); for (const x of L) { const [, q, c] = at(x.at), strong = q % (S.beat || 2) === 0, v = k * (0.88 + (q === 0 ? 0.1 : strong ? 0.05 : 0) + (x.m > hi - 3 ? 0.05 : 0) + (x.hard ? 0.18 : 0) + jit() * 0.07); for (const p of P) { let m = x.m + p.sh; if (p.under) { const low = [...Array(8)].map((_, i) => m - 3 - i).find((y) => c.pcs.includes(((y % 12) + 12) % 12)); m = low ?? m - 12; } put(p.n, m, x.at, x.cut ? Math.min(x.len * 0.45, 0.8) : x.len, v * p.v, { lead: txt === s.m, grace: x.grace && !p.under, legato: !x.cut }); } } };
      line(s.m, s.mi, desk[name] || 1); line(s.c, s.ci, 0.72);
      for (const o of s.on || []) {
        const [, n, sh, v0, pat0] = /^([a-z]+)([+-]\d+)?(?::([\d.]+))?(?:=(.*))?$/.exec(o) || []; if (n !== 'kit' && !I[n]) throw Error('nobody plays ' + o); const vol = +(v0 || 1), up = +(sh || 0), pat = PATTERNS[pat0] || pat0;
        if (!pat) { mine.forEach((b, i) => b.chords.forEach((c) => c.v.forEach((m) => put(n, m + up, i * bar + c.at, c.len, 0.6 * vol)))); continue; }
        for (let i = 0; i < N; i++) {
          if (n === 'kit') { const use = i === N - 1 && s.fill ? PATTERNS[s.fill] || s.fill : pat; for (const g of use.trim().split(/\s+/)) { const [k, h] = g.split(':'), row = h.replace(/\|/g, ''); [...row].forEach((ch, j) => { if (ch !== '.') put('kit', k, i * bar + j * bar / row.length, 1, vol * ({ X: 1, x: 0.72, o: 0.42, '-': 0.22 }[ch] || 0.5) * (1 + jit() * 0.14)); }); } if (i === 0 && s.crash) put('kit', 'c', 0, 1, vol * s.crash); continue; }
          const T = pat.trim().split(/\s+/), step = bar / T.length, low5 = T.includes('R'); // with an R in it the numbers are steps above the bass, otherwise they pick notes of the chord
          T.forEach((tok, j) => {
            if (tok === '.' || tok === '~') return; let len = 1; while (j + len < T.length && T[j + len] === '~') len++; const t = i * bar + j * step, [, , c] = at(t), nx = at(Math.min(N * bar - 0.01, (i + 1) * bar))[2], D = step * len, acc = tok.includes('>') ? 1.2 : j === 0 ? 1.06 : 0.94, vv = 0.8 * vol * acc * (1 + jit() * 0.1), tk = tok.replace('>', '').replace("'", ''), short = tok.includes("'") ? 0.5 : 1;
            const low = (x, lo) => { let y = x; while (y < lo) y += 12; return y; }, B0 = low(c.bass, S.low || 28);
            if (low5 && /^[R358a]/.test(tk)) { const m = tk[0] === 'R' ? B0 : tk[0] === '5' ? low(c.r + c.fifth, B0 + (tk[1] === '-' ? -7 : 1)) : tk[0] === '3' ? low(c.r + c.third, B0 + 1) : tk[0] === '8' ? B0 + 12 : (low(nx.bass, S.low || 28) + (low(nx.bass, S.low || 28) > B0 ? -1 : 1) * (S.chroma ? 1 : 2)); put(n, m + up, t, D * short, vv); }
            else if (tk === 'x') c.v.forEach((m, k) => put(n, m + up, t, D * short, vv * 0.72, { late: k * (S.strum ?? 0.011) }));
            else if (/^\[/.test(tk)) [...tk.slice(1, -1)].forEach((d) => put(n, c.v[+d % 4] + 12 * Math.floor(+d / 4) + up, t, D * short, vv * 0.8));
            else { const [, d, plus] = /^(\d)(\+?)$/.exec(tk) || []; if (d === undefined) throw Error('what is ' + tok + ' in ' + o); put(n, c.v[+d % 4] + 12 * (Math.floor(+d / 4) + (plus ? 1 : 0)) + up, t, D * short, vv); }
          });
        }
      }
      mine.forEach((b) => b.ev.forEach((e) => { e.late = (e.late || 0) + (e.n === 'kit' ? 0.002 : 0.006) * (1 + jit()); if (S.swing && Math.abs(e.at % 2 - 1) < 0.01) e.at += S.swing; })); bars.push(...mine);
    }
    const need = new Set(); bars.forEach((b) => b.ev.forEach((e) => need.add(key(e.n, e.m)))); const step = 60 / S.bpm / (S.beat || 2);
    return (S.done = { bars, starts, from: starts[S.from ?? 0], step, len: step * bar, need: [...need], bar });
  };
  // work out the sounds a score needs, for about `ms` at a go. True when there is nothing left to do
  let job = null; B.ready = (S, ms = 1e9) => { const C = B.compile(S), t = performance.now(); for (;;) { if (!job) { const k = C.need.find((x) => !bank[x]); if (!k) return true; job = making(k); } do if (job.next().done) { job = null; break; } while (performance.now() - t < ms); if (performance.now() - t >= ms) return !C.need.some((x) => !bank[x]); } };
  // let go of sounds nobody is about to need, once there are a lot of them
  B.tidy = (keep, limit = 14e6) => { let n = 0; for (const k in bank) n += bank[k].size; if (n < limit) return n; const want = new Set(keep.flatMap((S) => B.compile(S).need)); for (const k in bank) if (!want.has(k)) { n -= bank[k].size; delete bank[k]; } return n; };
  // ---------- playing ----------
  const audio = (ac, s) => { if (!s.b) { s.b = ac.createBuffer(1, s.d.length, SR); s.b.copyToChannel(s.d, 0); s.d = null; } return s.b; };
  let hall; const room = (ac) => { if (hall) return hall; const R = ac.sampleRate, n = 2.3 * R | 0; hall = ac.createBuffer(2, n, R); for (let c = 0; c < 2; c++) { const d = hall.getChannelData(c); let l = 0; sd = 31 + c * 77; for (let i = 0; i < n; i++) { const t = i / R, lp = (0.55 * Math.exp(-t * 1.5) + 0.06) * SR / R; l += lp * (rnd() - l); d[i] = l * Math.exp(-t * 2.9) * (t < 0.012 ? t / 0.012 : 1) * (1 + 0.8 * Math.exp(-t * 30)); } } return hall; };
  // a place for the band to stand: everyone goes to the front, and partly to the room behind
  B.stage = (ac, out, S) => {
    const end = ac.createGain(), wall = ac.createBiquadFilter(), front = ac.createGain(), send = ac.createGain(), rev = ac.createConvolver(), soft = ac.createBiquadFilter(), wet = ac.createGain(), top = ac.createBiquadFilter(); top.type = 'highshelf'; top.frequency.value = 2600; top.gain.value = S.top ?? -4; wall.type = soft.type = 'lowpass'; wall.frequency.value = 15000; wall.Q.value = 0.3; soft.frequency.value = 4200; rev.normalize = true; rev.buffer = room(ac); wet.gain.value = (S.room ?? 1) * 1.5; front.gain.value = (S.vol ?? 1) * (G.MIX?.[S.id]?.vol ?? 1);
    send.connect(rev).connect(soft).connect(wet).connect(front); front.connect(top).connect(wall).connect(end).connect(out); const st = { ac, end, wall, front, send, ch: {} };
    if (S.echo) { const e = ac.createDelay(2), b = ac.createGain(), k = ac.createBiquadFilter(), w = ac.createGain(); e.delayTime.value = B.compile(S).step * S.echo; b.gain.value = 0.36; k.type = 'lowpass'; k.frequency.value = 2200; w.gain.value = 0.3; send.connect(e); e.connect(k).connect(b).connect(e); k.connect(w).connect(front); }
    return st;
  };
  const channel = (st, n, m) => { const id = n === 'kit' ? n + m : n; if (st.ch[id]) return st.ch[id]; const ac = st.ac, g = ac.createGain(), p = ac.createStereoPanner(), s = ac.createGain(), X = n === 'kit' ? { p: KIT[m][1], s: KIT[m][2] } : I[n]; p.pan.value = X.p || 0; s.gain.value = X.s; g.connect(p); p.connect(st.front); p.connect(s).connect(st.send); return (st.ch[id] = g); };
  const sound = (st, n, m, t, dur, v, legato) => {
    const ac = st.ac, s = ac.createBufferSource(), g = ac.createGain(), S = fetch1(n, m); s.buffer = audio(ac, S); s.connect(g).connect(channel(st, n, m)); if (n === 'kit') { g.gain.value = v * KIT[m][0]; s.start(t); return; }
    const X = I[n], V = v * X.v; s.playbackRate.value = hz(m) / S.f;
    if (X.held) { s.loop = true; s.loopStart = S.loop[0] / SR; s.loopEnd = S.loop[1] / SR; const a = Math.min(X.a, dur * 0.5), end = t + Math.max(dur - (legato ? 0 : 0.02), a); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(V, t + a); if (dur > 0.9) g.gain.linearRampToValueAtTime(V * 0.86, end); else g.gain.setValueAtTime(V, end); g.gain.setTargetAtTime(0, end, X.r); s.start(t); s.stop(end + X.r * 6); }
    else { g.gain.setValueAtTime(V, t); if (X.damp) { g.gain.setValueAtTime(V, t + dur); g.gain.setTargetAtTime(0, t + dur, X.r); s.start(t); s.stop(t + dur + X.r * 6); } else s.start(t); }
  };
  B.hit = (ac, to, k, t, v = 1) => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = audio(ac, fetch1('kit', k)); g.gain.value = v * KIT[k][0]; s.connect(g).connect(to); s.start(t); };
  // weather: the sea coming in and out, or wind moving about
  const weather = (st, S, L, t, n) => { const ac = st.ac; if (!st.noise) { const len = SR * 4, b = ac.createBuffer(1, len, SR), d = b.getChannelData(0); let v = 0; sd = 555; for (let i = 0; i < len; i++) { v = v * 0.96 + rnd() * 0.04; d[i] = v * 6; } for (let i = 0; i < 4000; i++) d[i] = d[i] * (i / 4000) + d[len - 4000 + i] * (1 - i / 4000); st.noise = b; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), wind = S.air === 'wind', V = S.airs || 0.05; s.buffer = st.noise; s.loop = true; f.type = wind ? 'bandpass' : 'lowpass'; f.Q.value = wind ? 1.6 : 0.5; const lo = wind ? 380 : 300, hi = wind ? 620 + (n * 137) % 420 : 950; f.frequency.setValueAtTime(lo, t); f.frequency.linearRampToValueAtTime(hi, t + L * 0.42); f.frequency.linearRampToValueAtTime(lo, t + L); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(V, t + L * 0.42); g.gain.linearRampToValueAtTime(0.0001, t + L * 1.04); s.connect(f).connect(g).connect(st.front); s.start(t); s.stop(t + L * 1.05); };
  // which bar comes at step n, going round from `from` once the whole thing has been heard
  B.at = (S, n) => { const C = B.compile(S), N = C.bars.length; return n < N ? n : C.from + ((n - N) % (N - C.from)); };
  B.play = (st, S, n, t) => {
    const C = B.compile(S), b = C.bars[B.at(S, n)]; if (!b) return;
    for (const e of b.ev) { const s = t + e.at * C.step + e.late, d = e.n === 'kit' ? 0 : Math.max(0.05, e.len * C.step); if (e.grace) { const up = b.chords[0].pcs.includes((e.m + 2) % 12) || !(e.m % 2) ? 2 : 1; sound(st, e.n, e.m + up, s, 0.06, e.v * 0.6, 0); sound(st, e.n, e.m, s + 0.065, Math.max(0.05, d - 0.065), e.v, e.legato); } else sound(st, e.n, e.m, s, d, e.v, e.legato); }
    if (S.air) { const every = Math.max(1, Math.round(6.2 / C.len)); if (n % every === 0) weather(st, S, C.len * every, t, n); }
  };
})(globalThis.GK = globalThis.GK || {});

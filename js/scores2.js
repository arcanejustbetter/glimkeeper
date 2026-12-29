// The scores for the roads and the wild places. How to read them is at the top of js/band.js.
(function (G) {
  const S = G.SCORES, j = (...a) => a.join(' | ');

  // ---------- Reedmarsh: frogs keep the time, something with a round voice sings over the water. Six in a bar ----------
  const mar = 'E5 2 A5 1 G5 2 E5 1 | F#5 3 D5 2 E5 1 | C5 2 E5 1 D5 2 C5 1 | A4 6 | E5 2 G5 1 C6 2 B5 1 | B5 2 G5 1 D5 3', fr = 'v:x..x.....o. w:......x..x.. z:x.o.x.o.x.o.';
  S.marsh = { bpm: 70, bar: 6, beat: 3, vol: 1, room: 1.1, form: 'I A A2 B A3 C B2 A4', from: 1,
    I: { ch: 'Am7 | D9 | Am7 | D9', on: ['marimba=0 2 3 1 3 2', 'kit:.8=' + fr, 'pad:.7'], m: '- 6 | - 6 | - 3 E5 2 G5 1 | F#5 6', mi: 'ocarina:.7' },
    A: { ch: 'Am7 | D | Am7 | D | C | G | Bm7 | E7sus4', m: j(mar, 'F#5 2 E5 1 D5 2 B4 1 | E5 6'), mi: 'ocarina', on: ['marimba=0 2 3 1 3 2', 'pad', 'bass=R ~ ~ 5 ~ 8', 'kit=' + fr] },
    A2: { like: 'A', ch: 'Am7 | D | Am7 | D | C | G | E7 | Am', m: 'E5 2 A5 1 G5 2 E5 1 | F#5 2 G5 1 A5 3 | G5 2 E5 1 D5 2 C5 1 | D5 3 A4 3 | C5 2 D5 1 E5 2 G5 1 | D5 2 B4 1 G4 3 | B4 2 D5 1 E5 2 D5 1 | C5 2 B4 1 A4 3', mi: 'ocarina, clarinet/3:.7', on: ['marimba=0 2 3 1 3 2', 'strings:.4', 'bass=R ~ ~ 5 ~ 8', 'harp:.6=. . . 4 5 6', 'kit=' + fr] },
    B: { ch: 'F | G | Em | Am | F | G | C | E7', m: 'A5 3 C6 2 A5 1 | B5 2 A5 1 G5 3 | G5 2 B5 1 E5 3 | C5 2 D5 1 E5 3 | F5 2 A5 1 C6 3 | B5 2 C6 1 D6 2 B5 1 | C6 2 G5 1 E5 2 G5 1 | G#5 3 B4 3', mi: 'flute, strings/3:.7', on: ['harp=0 1 2 3 2 1', 'strings:.5', 'bass=R ~ 8 5 ~ 8', 'kit=' + fr + ' j:x.....o.....'] },
    A3: { like: 'A2', mi: 'clarinet, box+12:.5' },
    C: { ch: 'Dm7 | G | C | Am | Dm7 | F | E7sus4 | E7', m: 'F4 3 A4 3 | B4 4 A4 1 G4 1 | E4 3 G4 2 C5 1 | A4 6 | D5 3 C5 2 A4 1 | C5 3 A4 2 F4 1 | E4 3 A4 3 | G#4 6', mi: 'cello, horn:.4', on: ['kalimba=0 2 4 3 5 4', 'pad', 'bass=R ~ ~ ~ ~ ~', 'kit:.6=v:x..x.....o. w:......x..x..'] },
    B2: { like: 'B', mi: 'ocarina, flute+12:.35, strings/3:.8', crash: 0.25 },
    A4: { like: 'A2', mi: 'ocarina, box+12:.4, clarinet/3:.6' } };

  // ---------- Kiln Hollow: old fire under the ground. Thumb pianos, a slow cello, one deep drum ----------
  const hol = 'D5 3 E5 1 F5 2 A5 2 | D5 6 C5 2 | Bb4 3 C5 1 D5 2 G5 2 | E5 4 C#5 4 | F5 3 G5 1 A5 2 D6 2 | Bb5 4 A5 2 F5 2', hk = 'K:x.......o..o.... e:....o.....o...o. z:o.o.x.o.o.o.x.o.';
  S.hollow = { bpm: 84, vol: 1, room: 1.5, echo: 3, form: 'I A A2 B A3 C B2', from: 1,
    I: { ch: 'Dm | Dm | Bb/D | Dm', on: ['kalimba=0 . 3 2 . 3 1 .', 'kit:.8=K:x.......o.......', 'pad:.8'], m: '- 8 | - 8 | - 4 F5 2 A5 2 | D5 8', mi: 'glass:.6' },
    A: { ch: 'Dm | Bb | Gm | A | Dm | Bb | Gm | A7', m: j(hol, 'G5 3 F5 1 E5 2 D5 2 | E5 4 C#5 4'), mi: 'kalimba+12, kalimba:.6', on: ['kalimba:.55=0 . 3 2 . 3 1 .', 'pad', 'bass=R ~ ~ ~ ~ ~ 5 ~', 'kit=' + hk], c: 'D4 8 | F4 8 | G4 6 D4 2 | E4 8 | F4 8 | D4 8 | Bb3 4 D4 4 | C#4 8', ci: 'cello:.8' },
    A2: { like: 'A', mi: 'clarinet, kalimba+12:.7', c: 'A4 8 | F4 8 | D4 8 | A4 8 | A4 8 | F4 8 | G4 4 D4 4 | E4 8', ci: 'horn:.6' },
    B: { ch: 'F | C | Dm | Am | Bb | F | Gm | A', m: 'C5 2 F5 2 A5 3 G5 1 | G5 3 E5 1 C5 4 | F5 3 E5 1 D5 2 A4 2 | C5 4 E5 4 | D5 2 F5 2 Bb5 3 A5 1 | A5 3 F5 1 C5 4 | Bb4 2 D5 2 G5 2 F5 2 | E5 4 C#5 4', mi: 'cello, strings:.8', on: ['harp=rise', 'pad', 'kalimba:.5=. 4 . 5 . 6 . 5', 'bass=R ~ ~ ~ 5 ~ 8 ~', 'kit=' + hk + ' j:....o.......o...'], crash: 0.2 },
    A3: { like: 'A2', mi: 'ney, kalimba+12:.7' },
    C: { ch: 'Gm | Dm | Eb | A | Gm | Dm | Eb | A7', m: 'D5 4 Bb4 2 G4 2 | A4 6 F4 2 | G4 2 Bb4 2 Eb5 3 D5 1 | C#5 6 - 2 | Bb4 3 C5 1 D5 2 G5 2 | F5 3 E5 1 D5 4 | Eb5 3 D5 1 Bb4 2 G4 2 | A4 4 C#5 4', mi: 'horn', on: ['choir:.5', 'kalimba=0 . 3 2 . 3 1 .', 'bass=R ~ ~ ~ ~ ~ ~ ~', 'kit:.8=K:x..x....o.......'] },
    B2: { like: 'B', mi: 'strings, flute:.6, cello-12:.6', crash: 0.3 } };

  // ---------- Galehead: all cliff and sky. A tin whistle into the wind, then the whole crew behind it ----------
  const gal = 'E5 2 A5 4 B5 1 C#6 1 | B5 3 G#5 1 E5 4 | A5 2 F#5 2 C#5 2 F#5 2 | F#5 3 E5 1 D5 4 | C#5 2 E5 2 A5 3 C#6 1 | B5 3 A5 1 G#5 2 E5 2 | F#5 2 A5 2 D6 2 C#6 2', gk = 'd:x..o..x.x..o..x. e:....x..o....x.oo', gs = 'x . x 2 x . x 3';
  S.gale = { bpm: 116, vol: 1, air: 'wind', airs: 0.05, room: 1, form: 'I A A2 B A3 C B2 A4', from: 1,
    I: { ch: 'Aadd9 | E/A | D/A | Esus4', on: ['harp=0 2 3 5 4 3 2 1', 'pad'], m: '- 8 | - 8 | - 4 A5 2 C#6 2 | B5 8', mi: 'whistle:.7' },
    A: { ch: 'A | E/G# | F#m | D | A | E | D | E', m: j(gal, 'B5 6 E5 2'), mi: 'whistle', on: ['guitar=' + gs, 'pad', 'bass=R ~ ~ R 5 ~ 8 5', 'kit:.8=' + gk] },
    A2: { like: 'A', ch: 'A | E/G# | F#m | D | A | E | D E | A', m: j(gal.split(' | ').slice(0, 6).join(' | '), 'F#5 2 A5 2 B5 1 A5 1 G#5 2 | A5 6 - 2'), mi: 'fiddle, whistle:.5', c: 'C#5 4 E5 4 | G#4 4 B4 4 | A4 8 | F#4 4 A4 4 | E4 4 A4 4 | G#4 4 B4 4 | A4 4 G#4 4 | A4 8', ci: 'horn:.7', on: ['guitar=' + gs, 'strings:.4', 'bass=R ~ 5 R 8 ~ 5 a', 'kit=' + gk + ' j:....x.......x...'] },
    B: { ch: 'F#m | C#m | D | A | Bm | F#m | D | E', m: 'C#6 3 B5 1 A5 2 F#5 2 | E5 2 G#5 2 C#6 4 | D6 3 C#6 1 A5 2 F#5 2 | E5 6 C#5 1 D5 1 | D5 2 F#5 2 B5 3 A5 1 | A5 3 G#5 1 F#5 4 | F#5 2 A5 2 D6 3 A5 1 | B5 4 G#5 2 B5 2', mi: 'strings, horn-12:.9, flute:.5', on: ['chop:.55=0 0 2 0 3 0 2 0', 'guitar=' + gs, 'bass=R ~ 5 R 8 ~ 5 a', 'kit=' + gk + ' k:x.......x....... j:....x.......x...'], fill: 'd:x..o..x.x.x.xxxx e:....x..o..x.xxxx', crash: 0.4 },
    A3: { like: 'A2', mi: 'fiddle, whistle+12:.35, clarinet/3:.6', crash: 0.3 },
    C: { ch: 'D | A/C# | Bm | E | D | A/C# | Bm7 | E7sus4 E7', m: 'F#5 6 E5 1 D5 1 | C#5 4 A4 4 | B4 3 C#5 1 D5 2 F#5 2 | E5 8 | F#5 3 E5 1 F#5 2 A5 2 | A5 3 E5 1 C#5 4 | D5 2 F#5 2 B5 2 A5 2 | A5 4 G#5 4', mi: 'horn-12, flute:.6', on: ['harp=rise', 'strings:.5', 'bass=R ~ ~ ~ ~ ~ ~ ~', 'kit:.7=d:x.......o.......'] },
    B2: { like: 'B', mi: 'brass-12:.7, strings, whistle:.5', crash: 0.5 },
    A4: { like: 'A2', mi: 'whistle, fiddle-12:.6, reeds/3:.5' } };

  // ---------- The lamp room, at the top of the stairs. The lamp's own tune, on a box that is running down ----------
  S.lamp = { bpm: 58, vol: 1.15, room: 1.9, echo: 3, air: 'wind', airs: 0.04, form: 'A B A2', from: 0,
    A: { ch: 'Dm | Dm/C | Bb | Gm6 | Dm | Dm/C | Em7b5 | A7', m: 'F5 3 E5 1 D5 2 A4 2 | - 8 | D5 3 C5 1 Bb4 2 F5 2 | E5 8 | F5 3 E5 1 D5 2 A5 2 | G5 3 F5 1 E5 2 C5 2 | Bb4 4 G4 4 | A4 4 C#5 4', mi: 'box', on: ['choir:.6', 'cello-12:.5=0 ~ ~ ~ ~ ~ ~ ~', 'kit:.7=K:x...............'] },
    B: { ch: 'Bb | F/A | Gm | Dm | Eb | Bb/D | Gm6 | A7sus4 A7', m: 'F5 4 D5 2 Bb4 2 | C5 4 A4 4 | Bb4 3 A4 1 G4 2 D5 2 | F5 6 E5 1 D5 1 | Eb5 4 G5 2 Bb5 2 | Bb5 3 F5 1 D5 4 | E5 4 D5 2 Bb4 2 | D5 4 C#5 4', mi: 'cello, strings:.7', on: ['choir:.5', 'harp:.8=0 2 3 4 5 4 3 2', 'bass=R ~ ~ ~ ~ ~ ~ ~'] },
    A2: { like: 'A', mi: 'box, celesta+12:.4', on: ['choir:.7', 'strings:.4', 'cello-12:.5=0 ~ ~ ~ ~ ~ ~ ~', 'timpani:.5=R . . . . . . R', 'kit:.7=K:x...............'] } };

  // ---------- The Tollroad: eleven miles, good boots, a tune to walk to ----------
  const tol = 'G4 1 C5 1 E5 2 D5 1 C5 1 G5 2 | D5 3 B4 1 G4 4 | A4 1 C5 1 E5 2 A5 2 G5 1 E5 1 | F5 3 E5 1 C5 4', tk = 'k:x.....x.x....... b:....x..o....x..o z:x.x.x.x.x.x.x.x.';
  S.toll = { bpm: 122, vol: 1, room: 0.7, form: 'I A A2 B A3 C B2 A4', from: 1,
    I: { ch: 'C | F/C | C | G7sus4', on: ['banjo=0 2 3 1 4 2 3 1', 'guitar=strum', 'kit:.8=b:....x.......x... z:x.x.x.x.x.x.x.x.'], m: '- 8 | - 8 | - 6 E5 1 F5 1 | G5 8', mi: 'whistle:.7' },
    A: { ch: 'C | G/B | Am | F | C/E | F | Dm7 | G', m: j(tol, 'G5 2 E5 1 G5 1 C6 3 G5 1 | A5 3 G5 1 F5 2 A5 2 | G5 1 F5 1 D5 2 F5 2 A5 2 | G5 6 - 2'), mi: 'whistle', on: ['banjo=0 2 3 1 4 2 3 1', 'guitar=strum', 'bass=R ~ ~ . 5 ~ . a', 'kit=' + tk] },
    A2: { like: 'A', ch: 'C | G/B | Am | F | C/E | F | G | C', m: j(tol, 'G5 2 E5 1 G5 1 C6 3 G5 1 | A5 3 C6 1 A5 2 F5 2 | D5 1 E5 1 G5 2 F5 1 E5 1 D5 2 | C5 6 - 2'), mi: 'fiddle, whistle:.5, clarinet/3:.6', c: 'E4 8 | D4 8 | C5 4 A4 4 | A4 4 F4 4 | G4 8 | A4 8 | B4 4 G4 4 | G4 8', ci: 'horn:.6', on: ['banjo=0 2 3 1 4 2 3 1', 'guitar=strum', 'strings:.35', 'bass=walk2', 'kit=' + tk], fill: 'k:x.....x.x...x... b:....x..o..xxxxxx z:x.x.x.x.x.x.x.x.' },
    B: { ch: 'F | G | Em | Am | F | G | C | C7', m: 'A5 3 G5 1 F5 2 C5 2 | D5 2 G5 2 B5 4 | B5 3 A5 1 G5 2 E5 2 | C5 2 E5 2 A5 4 | A5 1 B5 1 C6 2 A5 2 F5 2 | B5 3 A5 1 G5 2 D5 2 | E5 2 G5 2 C6 2 D6 2 | C6 4 Bb5 4', mi: 'strings, flute:.6, horn-12:.7', on: ['banjo=0 2 3 1 4 2 3 1', 'strings:.45', 'guitar=strum', 'bass=walk2', 'kit=' + tk], crash: 0.35 },
    A3: { like: 'A2', mi: 'reeds, flute+12:.4', crash: 0.25 },
    C: { ch: 'Am | Em | F | C | Dm | Am | F | G7sus4 G7', m: 'E5 3 D5 1 C5 2 A4 2 | B4 6 G4 2 | A4 2 C5 2 F5 3 E5 1 | E5 6 - 2 | F5 3 E5 1 D5 2 A4 2 | C5 3 B4 1 A4 2 E5 2 | F5 2 A5 2 C6 2 A5 2 | G5 4 F5 4', mi: 'clarinet, cello-12:.5', on: ['harp=rise', 'pad', 'bass=walk', 'kit:.6=z:x.o.x.o.x.o.x.o. b:....o.......o...'] },
    B2: { like: 'B', mi: 'fiddle, strings:.6, whistle:.4, horn-12:.8', crash: 0.45 },
    A4: { like: 'A2', mi: 'whistle, box+12:.4, clarinet/3:.6' } };

  // ---------- The Hollowwood: big trees, no birds. A cello walks between them, in three ----------
  const woo = 'G4 4 C5 2 | Eb5 3 D5 1 C5 2 | Ab4 4 C5 2 | F5 4 Eb5 2 | D5 4 B4 2 | C5 3 D5 1 Eb5 2';
  S.wood = { bpm: 96, bar: 6, vol: 1.05, room: 1.5, echo: 4, form: 'I A A2 B A3 C B2', from: 1,
    I: { ch: 'Cm | Abadd9 | Cm | Gsus4', on: ['harp=0 2 3 5 3 2', 'pad'], m: '- 6 | - 6 | - 2 G5 2 Eb5 2 | D5 6', mi: 'ocarina:.6' },
    A: { ch: 'Cm | Ab | Ab | Fm7 | G7 | Cm | Fm | G | Cm | Ab | Fm | Bb | Eb | Fm | Gsus4 | G', m: j(woo, 'Ab5 4 F5 2 | D5 6 | G4 4 C5 2 | Eb5 3 D5 1 C5 2 | Ab4 4 F5 2 | D5 3 C5 1 Bb4 2 | G5 4 Eb5 2 | C5 3 D5 1 Ab4 2 | D5 4 C5 2 | B4 6'), mi: 'cello', on: ['harp=0 2 3 5 3 2', 'pad', 'bass=R ~ ~ ~ 5 ~', 'kit:.6=v:x.......o...'] },
    A2: { like: 'A', ch: 'Cm | Ab | Ab | Fm7 | G7 | Cm | Fm | G | Cm | Ab | Fm | Bb | Eb | Fm G | Cm | Cm', m: j(woo, 'Ab5 4 F5 2 | D5 6 | G4 4 C5 2 | Eb5 3 D5 1 C5 2 | Ab4 4 F5 2 | D5 3 C5 1 Bb4 2 | G5 4 Eb5 2 | C5 3 D5 3 | C5 6 | - 6'), mi: 'ocarina, strings-12:.5', on: ['harp=0 2 3 5 3 2', 'strings:.4', 'bass=R ~ ~ ~ 5 ~', 'celesta:.5=. . 6 . 7 .', 'kit:.7=v:x.......o... z:x.o.x.o.x.o.'] },
    B: { ch: 'Ab | Eb/G | Fm | Cm | Db | Ab/C | Fm | G', m: 'C6 3 Bb5 1 Ab5 2 | G5 4 Eb5 2 | F5 3 G5 1 Ab5 2 | G5 6 | F5 3 Ab5 1 Db6 2 | C6 4 Ab5 2 | Ab5 3 G5 1 F5 2 | D5 4 B4 2', mi: 'strings, flute:.6', on: ['harp=0 1 2 3 4 3', 'choir:.4', 'bass=R ~ ~ ~ 5 ~', 'kit:.8=K:x........... z:x.o.x.o.x.o.'], crash: 0.2 },
    A3: { like: 'A2', mi: 'clarinet, celesta+12:.45' },
    C: { ch: 'Fm | Cm | Db | G | Fm | Cm/Eb | Db | G7', m: 'F5 4 Eb5 1 C5 1 | G4 6 | Ab4 2 Db5 2 F5 2 | D5 6 | C5 2 F5 2 Ab5 2 | G5 3 F5 1 Eb5 2 | F5 3 Db5 1 Ab4 2 | B4 4 D5 2', mi: 'horn, cello-12:.6', on: ['glass:.6=. 4 . 6 . 5', 'pad', 'choir:.35', 'bass=R ~ ~ ~ ~ ~'] },
    B2: { like: 'B', mi: 'fiddle, strings:.8, ocarina+12:.3, horn-12:.6', crash: 0.3 } };

  // ---------- Snowmelt Pass: bright air and running water. Glass and strings, and a horn from the next peak ----------
  const pas = 'B4 2 E5 2 G#5 3 F#5 1 | F#5 3 E5 1 C#5 4 | A4 2 C#5 2 E5 2 A5 2 | G#5 6 E5 2 | C#5 2 E5 2 G#5 3 B5 1 | A5 3 G#5 1 E5 2 C#5 2';
  S.pass = { bpm: 94, vol: 1, room: 1.4, air: 'wind', airs: 0.05, form: 'I A A2 B A3 C B2 A4', from: 1,
    I: { ch: 'Eadd9 | Aadd9/E | Eadd9 | Bsus4', on: ['glass:.8=4 . 6 . 5 . 7 .', 'pad'], m: '- 8 | - 8 | - 4 B5 2 E6 2 | F#5 8', mi: 'horn-12:.6' },
    A: { ch: 'E | F#m7 | A | E/G# | C#m | A | F#m7 | B', m: j(pas, 'F#5 2 A5 2 C#6 2 A5 2 | F#5 6 - 2'), mi: 'flute', on: ['harp=0 2 3 5 4 5 3 2', 'pad', 'bass=R ~ ~ ~ 5 ~ ~ ~', 'kit:.6=i:x............... j:o...o...o...o...'] },
    A2: { like: 'A', ch: 'E | F#m7 | A | E/G# | C#m | A | B7 | E', m: j(pas, 'F#5 3 G#5 1 A5 2 D#5 2 | E5 6 - 2'), mi: 'strings, glass+12:.4', c: 'G#4 4 B4 4 | A4 8 | C#5 4 A4 4 | B4 8 | G#4 4 E4 4 | E4 4 A4 4 | A4 4 F#4 4 | G#4 8', ci: 'horn:.7', on: ['harp=0 2 3 5 4 5 3 2', 'strings:.4', 'bass=walk2', 'kit:.7=i:x............... j:x...o...x...o... z:x.o.x.o.x.o.x.o.'] },
    B: { ch: 'A | B | G#m | C#m | A | B | E/G# | A B', m: 'C#6 3 B5 1 A5 2 E5 2 | D#5 2 F#5 2 B5 4 | B5 3 A#5 1 G#5 2 D#5 2 | E5 3 D#5 1 C#5 4 | A5 2 C#6 2 E6 3 C#6 1 | D#6 3 C#6 1 B5 2 F#5 2 | G#5 3 F#5 1 E5 2 B5 2 | A5 2 C#6 2 B5 2 F#5 2', mi: 'strings, horn-12:.9, flute:.5', on: ['harp=0 2 3 5 4 5 3 2', 'chop:.45=0 2 3 2 0 2 3 2', 'bass=step', 'kit=k:x.......x....... j:x.o.x.o.x.o.x.o. b:....x.......x...'], fill: 'k:x.......x...x... j:x.o.x.o.x.x.xxxx t:........x.x..... u:............x.x.', crash: 0.4 },
    A3: { like: 'A2', mi: 'clarinet, box+12:.5' },
    C: { ch: 'C#m | G#m | A | E | F#m | C#m | D | Bsus4 B', m: 'E5 4 D#5 2 C#5 2 | B4 6 G#4 2 | A4 3 B4 1 C#5 2 E5 2 | B4 8 | A4 2 C#5 2 F#5 3 E5 1 | E5 4 G#5 4 | F#5 3 E5 1 D5 2 A4 2 | E5 4 D#5 4', mi: 'horn, cello:.5', on: ['glass:.7=4 . 6 . 5 . 7 .', 'choir:.4', 'harp:.6=rise', 'bass=R ~ ~ ~ ~ ~ ~ ~'] },
    B2: { like: 'B', mi: 'brass-12:.6, strings, flute+12:.3', crash: 0.5 },
    A4: { like: 'A2', mi: 'flute, glass+12:.35' } };

  // ---------- The Undercroft: a cathedral nobody built, made of ice ----------
  const und = 'C#5 4 A4 2 F#4 2 | A4 6 B4 2 | C#5 4 E5 2 D5 2 | C#5 8 | F#5 4 E5 2 C#5 2 | D5 3 C#5 1 B4 4';
  S.under = { bpm: 66, vol: 1.15, room: 2, echo: 3, form: 'I A A2 B A3 C', from: 1,
    I: { ch: 'F#m | D | F#m | C#sus4', on: ['glass:.8=0 . . 3 . . 2 .', 'pad'], m: '- 8 | - 8 | - 4 A5 2 C#6 2 | F#5 8', mi: 'glass:.6' },
    A: { ch: 'F#m | D | A | F#m | D | Bm | G | C#7', m: j(und, 'B4 3 C#5 1 D5 2 G5 2 | G#5 4 C#5 4'), mi: 'glass+12, glass:.6', on: ['choir:.45', 'celesta:.6=0 2 3 5 3 2 4 2', 'bass=R ~ ~ ~ ~ ~ ~ ~', 'kit:.6=w:..........o..... v:...o............'] },
    A2: { like: 'A', ch: 'F#m | D | A | F#m | D | Bm | C#7 | F#m', m: j(und, 'B4 3 A4 1 G#4 4 | F#4 8'), mi: 'clarinet, glass+12:.4', c: 'A4 8 | F#4 8 | E4 8 | A4 8 | F#4 8 | B4 8 | G#4 8 | A4 8', ci: 'cello:.8', on: ['strings:.4', 'choir:.3', 'harp=0 2 3 5 3 2 4 2', 'bass=R ~ ~ ~ ~ ~ ~ ~', 'kit:.6=w:..........o..... v:...o............ i:x...............'] },
    B: { ch: 'Bm | F#m7 | G | D | Em | Bm | G | C#7sus4 C#7', m: 'D5 3 C#5 1 B4 2 F#5 2 | E5 3 D5 1 C#5 4 | B4 2 D5 2 G5 3 F#5 1 | F#5 8 | G5 4 E5 2 B4 2 | D5 3 E5 1 F#5 4 | D5 3 B4 1 G4 2 D5 2 | C#5 4 B4 4', mi: 'strings, choir:.8', on: ['harp=rise', 'choir:.35', 'bass=R ~ ~ ~ 5 ~ ~ ~', 'kit:.8=K:x......o........ i:x.......o.......'], crash: 0.2 },
    A3: { like: 'A2', mi: 'ocarina, glass+12:.4' },
    C: { ch: 'D | E | C#m | F#m | D | E | Bm7 | C#7', m: 'F#5 4 A5 2 F#5 2 | G#5 3 F#5 1 E5 4 | E5 3 D#5 1 C#5 2 G#4 2 | A4 8 | D5 2 F#5 2 A5 3 G#5 1 | B5 4 G#5 2 E5 2 | F#5 3 E5 1 D5 2 B4 2 | C#5 4 G#4 4', mi: 'cello, box+12:.4', on: ['glass:.6=. . 4 . . 6 . 5', 'choir:.5', 'bass=R ~ ~ ~ ~ ~ ~ ~'] } };

  // ---------- The Saltpans: white ground, a sky that lies. A reed flute over a long slow sway ----------
  const slt = 'B4 3 C5 1 D5 1 C5 1 B4 2 | A4 2 C5 2 F5 4 | E5 1 F5 1 E5 1 D5 1 C5 1 B4 1 A4 2 | B4 6 G#4 1 A4 1 | C5 3 D5 1 E5 2 A5 2 | A5 3 G5 1 F5 4', sk = 'd:x.....o.x....... e:....x.o.....x.o. z:o.o.x.o.o.o.x.o.';
  S.salt = { bpm: 96, vol: 1, room: 1.3, echo: 3, air: 'wind', airs: 0.045, form: 'I A A2 B A3 C B2', from: 1,
    I: { ch: 'E | E | F/E | E', on: ['oud=R . . 8 5 . 8 .', 'pad'], m: '- 8 | - 8 | - 4 A4 2 C5 2 | B4 8', mi: 'ney:.7' },
    A: { ch: 'E | F | Am | E | Am | F | Dm | E', m: j(slt, 'D5 2 F5 2 E5 1 D5 1 C5 1 D5 1 | B4 6 - 2'), mi: 'ney', on: ['oud=0 . 2 3 . 2 1 .', 'pad', 'bass=R ~ ~ ~ ~ 5 8 ~', 'kit=' + sk] },
    A2: { like: 'A', ch: 'E | F | Am | E | Am | F | E | Am', m: j(slt, 'E5 2 D5 1 C5 1 B4 2 G#4 2 | A4 6 - 2'), mi: 'fiddle, ney:.6', on: ['oud=0 . 2 3 . 2 1 .', 'strings:.45', 'bass=R ~ ~ R 5 ~ 8 ~', 'kit=' + sk + ' j:....o.......o...'] },
    B: { ch: 'Am | G | F | E | Dm | Am | F | E', m: 'E5 2 A5 2 C6 3 B5 1 | B5 3 A5 1 G5 4 | A5 3 G5 1 F5 2 C5 2 | E5 6 G#5 2 | A5 3 G5 1 F5 2 D5 2 | E5 3 D5 1 C5 2 A4 2 | C5 2 F5 2 A5 2 F5 2 | E5 4 B4 4', mi: 'strings, clarinet:.6', on: ['dulcimer:.8=0 2 3 5 3 2 3 2', 'strings:.45', 'bass=R ~ ~ R 5 ~ 8 ~', 'kit=' + sk + ' j:x...o...x...o...'], crash: 0.3 },
    A3: { like: 'A2', mi: 'dulcimer, ney:.7' },
    C: { ch: 'F | G | Am | Am/G | F | Dm | Bm7b5 | E7', m: 'C5 6 A4 2 | B4 4 D5 4 | C5 3 B4 1 A4 4 | E4 8 | F4 2 A4 2 C5 3 A4 1 | D5 4 F5 4 | D5 3 C5 1 B4 2 A4 2 | G#4 4 B4 4', mi: 'cello, horn:.4', on: ['harp=rise', 'choir:.35', 'bass=R ~ ~ ~ ~ ~ ~ ~', 'kit:.6=K:x.........o.....'] },
    B2: { like: 'B', mi: 'fiddle, strings-12:.8, ney:.7', crash: 0.4 } };

  // ---------- The Glassworks: seven beats to the bar, because the machine has a limp ----------
  const gla = 'E5 2 G5 2 B5 3 | A5 2 F#5 2 E5 3 | G5 2 E5 2 C5 3 | B4 4 D#5 3 | E5 2 G5 2 B5 2 C6 1 | B5 2 A5 2 G5 3', ga = 'a:x...x...x..... k:x.......x..... h:x.x.x.x.x.x.x.', gb = 'a:x...x...x...x. k:x...x...x..x.. s:....x...x..... h:x.x.x.x.x.x.x.', go = '0 2 3 2 0 2 3';
  S.glass = { bpm: 132, bar: 7, vol: 0.95, top: -5, room: 1.1, form: 'I A A2 B A3 C B2 A4', from: 1,
    I: { ch: 'Em | Em | Em | Em', on: ['deep:.7=R . R . R . 8', 'kit:.8=' + ga, 'chop:.5=' + go], m: '- 7 | - 7 | - 7 | - 4 B4 1 D#5 2', mi: 'clarinet:.7' },
    A: { ch: 'Em | D/F# | C | B7 | Em | G | Am | B', m: j(gla, 'C6 2 A5 2 E5 3 | F#5 4 D#5 3'), mi: 'clarinet, pizz+12:.5', on: ['chop:.55=' + go, 'deep:.8=R . R . R . 8', 'pad:.6', 'kit=' + ga] },
    A2: { like: 'A', ch: 'Em | D/F# | C | B7 | Em | G | B7 | Em', m: j(gla, 'A5 2 F#5 2 D#5 3 | E5 7'), mi: 'brass-12, clarinet:.7', on: ['chop:.55=' + go, 'deep:.8=R . R . R . 8', 'strings:.4', 'kit=' + gb], crash: 0.3 },
    B: { ch: 'C | G/B | Am | Em | C | D7 | Bsus4 | B7', m: 'G5 4 E5 3 | D5 2 G5 2 B5 3 | C6 4 A5 3 | G5 2 F#5 2 E5 3 | E5 2 G5 2 C6 3 | A5 2 D6 2 C6 3 | B5 4 E5 3 | D#5 4 F#5 3', mi: 'strings, glass+12:.5', on: ['glass:.7=4 . 5 . 6 . 7', 'strings:.4', 'deep:.8=R ~ ~ ~ 5 ~ ~', 'kit=' + gb], fill: 'k:x...x...x.x.x. s:....x...xxxxxx a:x...x...x...x.', crash: 0.4 },
    A3: { like: 'A2', mi: 'fiddle, clarinet/3:.7, brass-12:.6' },
    C: { ch: 'Am | Em | F | C | Am | Em | F#m7b5 | B7', m: 'C5 4 B4 1 A4 2 | B4 4 G4 3 | A4 4 C5 3 | G4 7 | E5 4 D5 1 C5 2 | B4 4 G4 3 | A4 2 C5 2 E5 3 | D#5 7', mi: 'cello, choir:.6', on: ['glass:.6=4 . 5 . 6 . .', 'pad', 'bass=R ~ ~ ~ ~ ~ ~', 'kit:.6=a:x.............'] },
    B2: { like: 'B', mi: 'brass:.7, strings, horn-12', crash: 0.5 },
    A4: { like: 'A2', mi: 'clarinet, pizz+12:.5, fiddle:.6' } };

  // ---------- The Drowned Mile: a road that belongs to the sea. A rowing song for nobody. Six in a bar ----------
  const mil = 'A4 2 D5 1 F5 2 E5 1 | D5 2 C5 1 A4 3 | Bb4 2 D5 1 F5 2 G5 1 | A5 6 | A5 2 F5 1 D5 2 F5 1 | G5 2 E5 1 C5 3', mk = 'K:x.....o..... z:o.o.x.o.o.x.';
  S.mile = { bpm: 54, bar: 6, beat: 3, vol: 1, air: 'sea', airs: 0.085, room: 1.5, form: 'I A A2 B A3 C B2 A4', from: 1,
    I: { ch: 'Dm9 | Bbadd9 | Dm9 | Asus4', on: ['harp=0 2 3 5 3 2', 'choir:.5'], m: '- 6 | - 6 | - 3 A5 2 F5 1 | E5 6', mi: 'box:.7' },
    A: { ch: 'Dm | F/C | Bb | F | Dm/F | C | Gm7 | A', m: j(mil, 'F5 2 D5 1 Bb4 2 D5 1 | C#5 6'), mi: 'clarinet', on: ['harp=0 2 3 5 3 2', 'pad', 'bass=R ~ ~ 5 ~ ~', 'kit:.7=' + mk] },
    A2: { like: 'A', ch: 'Dm | F/C | Bb | F | Dm/F | C | Gm A | Dm', m: j(mil, 'Bb4 2 D5 1 E5 2 C#5 1 | D5 6'), mi: 'reeds, box+12:.45', c: 'F4 6 | A4 3 F4 3 | D4 6 | F4 3 C5 3 | A4 6 | G4 6 | G4 3 E4 3 | F4 6', ci: 'cello', on: ['harp=0 2 3 5 3 2', 'strings:.4', 'bass=R ~ ~ 5 ~ 8', 'kit:.7=' + mk] },
    B: { ch: 'Bb | C | Am | Dm | Bb | C | F | A7', m: 'D6 3 C6 2 Bb5 1 | G5 2 C6 1 E5 3 | E5 2 A5 1 C6 3 | A5 3 F5 2 D5 1 | D5 2 F5 1 Bb5 2 D6 1 | C6 2 Bb5 1 G5 3 | A5 2 G5 1 F5 2 C5 1 | E5 3 C#5 3', mi: 'strings, flute:.6', on: ['harp=0 1 2 3 4 5', 'choir:.45', 'bass=R ~ ~ 5 ~ 8', 'kit:.8=' + mk + ' j:x.....o.....'], crash: 0.25 },
    A3: { like: 'A2', mi: 'fiddle, box+12:.4' },
    C: { ch: 'Gm | Dm | Eb | Bb | Gm | Dm | Em7b5 | A7', m: 'G4 3 Bb4 2 D5 1 | F5 3 E5 2 D5 1 | Eb5 3 Bb4 3 | D5 6 | D5 2 G5 1 Bb5 3 | A5 2 F5 1 D5 3 | E5 2 D5 1 Bb4 2 G4 1 | A4 3 C#5 3', mi: 'horn, choir:.7', on: ['glass:.7=. . 4 . . 6', 'pad', 'harp:.6=0 2 3 5 3 2', 'bass=R ~ ~ ~ ~ ~'] },
    B2: { like: 'B', mi: 'strings, choir:.8, horn-12:.8, flute:.5', crash: 0.35 },
    A4: { like: 'A2', mi: 'clarinet, box+12:.5' } };
})(globalThis.GK = globalThis.GK || {});

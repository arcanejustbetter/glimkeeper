// The scores, one to a place. How to read them is at the top of js/band.js.
(function (G) {
  const S = (G.SCORES = {}), P = G.band.patterns; const j = (...a) => a.join(' | ');
  Object.assign(P, {
    roll: '0 2 1 3 2 3 1 2', rise: '0 1 2 3 4 3 2 1', rock: '0 2 3 2 1 2 3 2', walk: 'R ~ ~ ~ 5 ~ ~ ~', walk2: 'R ~ ~ 5 8 ~ 5 a', step: 'R ~ 3 ~ 5 ~ a ~', oom: 'R . . . 5- . . .', pah: '. . x . . . x .', strum: 'x . x x . x x .',
    brush: 'b:o...x..oo...x..o z:x.x.x.x.x.x.x.x. k:x.......x.......', brushfill: 'b:o...x..oo.x.xxxx z:x.x.x.x.x.x.x.x. k:x.......x.....x.',
  });

  // ---------- Saltmere: home. A guitar on a doorstep, a flute, the sea at the end of the lane ----------
  const sal = 'B4 2 D5 2 G5 3 F#5 1 | A5 3 F#5 1 D5 4 | G5 3 F#5 1 E5 2 B4 2 | D5 6 B4 1 C5 1';
  S.saltmere = { bpm: 92, vol: 1, air: 'sea', airs: 0.045, echo: 3, form: 'I A A2 B A3 C B2 A4', from: 1,
    I: { ch: 'G | Cadd9 | G | D7sus4', on: ['guitar=roll', 'pad:.7', 'bass:.7=R ~ ~ ~ ~ ~ ~ ~'], m: '- 8 | - 8 | - 4 D5 2 E5 2 | D5 8', mi: 'box:.7' },
    A: { ch: 'G | D/F# | Em7 | D | C | G/B | Am7 | D7sus4 D7', m: j(sal, 'E5 3 D5 1 C5 2 E5 2 | D5 3 B4 1 G4 4 | A4 2 C5 2 E5 2 G5 2 | G5 4 F#5 2 D5 2'), mi: 'flute', on: ['guitar=roll', 'pad', 'bass=walk'] },
    A2: { like: 'A', ch: 'G | D/F# | Em7 | D | C | D | G | G', m: j(sal, 'E5 2 G5 2 A5 2 G5 2 | F#5 3 E5 1 D5 2 A4 2 | B4 3 A4 1 G4 4 | G4 6 - 2'), mi: 'flute, box+12:.35', c: '- 8 | - 8 | E4 4 G4 4 | F#4 8 | G4 4 C5 4 | A4 4 F#4 4 | D4 4 E4 4 | D4 8', ci: 'cello', on: ['guitar=roll', 'pad', 'bass=walk2', 'kit:.7=z:x.o.x.o.x.o.x.o. b:....o.......o...'] },
    B: { ch: 'Em | Bm | C | G | Am7 | Em | C | D', m: 'B5 3 A5 1 G5 2 E5 2 | D5 3 E5 1 F#5 4 | G5 3 F#5 1 E5 2 C5 2 | D5 6 - 2 | C5 2 E5 2 A5 3 G5 1 | G5 3 F#5 1 E5 4 | E5 2 G5 2 C6 2 B5 2 | A5 4 F#5 2 D5 2', mi: 'flute, strings/3:.6', on: ['guitar=rock', 'strings:.55', 'bass=walk2', 'harp:.6=. . 4 5 6 5 4 .', 'kit:.9=brush'], fill: 'brushfill' },
    A3: { like: 'A2', mi: 'reeds, flute+12:.3', on: ['guitar=strum', 'pad', 'strings:.4', 'bass=walk2', 'kit:.9=brush'], crash: 0.3 },
    C: { ch: 'Em7 | A7 | D | G | C | G/B | Am7 | D7', m: 'G4 3 A4 1 B4 2 E5 2 | C#5 3 B4 1 A4 4 | F#4 2 A4 2 D5 3 C5 1 | B4 6 - 2 | E5 3 D5 1 C5 2 G4 2 | D5 3 C5 1 B4 2 G4 2 | C5 2 B4 2 A4 2 G4 2 | F#4 4 A4 2 C5 2', mi: 'clarinet', on: ['harp=rise', 'pad', 'bass=R ~ ~ ~ ~ ~ ~ ~'] },
    B2: { like: 'B', mi: 'fiddle, flute:.6, strings/3:.7', crash: 0.35 },
    A4: { like: 'A2', mi: 'box+12:.9, flute:.5', on: ['guitar=roll', 'pad', 'harp:.6=. . . . 4 5 6 7', 'bass=walk'] } };

  // ---------- Brasswick: a harbour town that never stops hammering. Concertina, plucked strings, bells on the quay ----------
  const bra = 'C5 1 F5 1 A5 2 G5 1 A5 1 F5 2 | E5 1 G5 1 C6 2 Bb5 1 G5 1 E5 2 | F5 1 A5 1 D6 2 C6 1 A5 1 F5 2 | D5 3 F5 1 Bb5 4 | A5 1 Bb5 1 C6 2 A5 2 F5 2 | G5 1 A5 1 Bb5 2 G5 2 D5 2 | C5 1 E5 1 G5 2 Bb5 1 A5 1 G5 2';
  S.brass = { bpm: 116, vol: 1, room: 0.8, form: 'I A A2 B A3 C B2 A4', from: 1, swing: 0.12,
    I: { ch: 'F | Bb/F | F | C7', on: ['pizz=0 . 2 . 1 . 3 .', 'bass=oom', 'kit:.8=w:x...o...x...o.o. v:..o...o...o...o.'], m: '- 8 | - 8 | - 4 A5 2 F5 2 | G5 4 E5 4', mi: 'bell:.5' },
    A: { ch: 'F | C7/E | Dm | Bb | F/A | Gm7 | C7 | F', m: j(bra, 'F5 3 E5 1 F5 2 - 2'), mi: 'reeds', on: ['pizz=pah', 'guitar:.8=pah', 'bass=R . . . 5 . a .', 'kit=brush'], fill: 'brushfill' },
    A2: { like: 'A', mi: 'reeds, clarinet/3:.7, bell+12:.12', c: 'F4 4 C5 4 | C5 4 G4 4 | A4 4 F4 4 | F4 4 D4 4 | F4 4 A4 4 | Bb4 4 G4 4 | E4 4 G4 4 | A4 4 F4 4', ci: 'horn:.7' },
    B: { ch: 'Dm | Am | Bb | F | Gm | Dm | G7 | C7', m: 'D6 3 C6 1 A5 2 F5 2 | E5 2 A5 2 C6 4 | Bb5 3 A5 1 F5 2 D5 2 | C5 2 F5 2 A5 4 | Bb5 3 A5 1 G5 2 D5 2 | F5 3 E5 1 D5 4 | B4 2 D5 2 G5 2 F5 2 | E5 2 G5 2 Bb5 2 G5 2', mi: 'fiddle, strings-12:.6', on: ['strings:.5', 'pizz=0 2 3 2 1 2 3 2', 'bass=step', 'kit=brush'], fill: 'brushfill' },
    A3: { like: 'A2', mi: 'clarinet, flute+12:.4, pizz+12:.5', crash: 0.35 },
    C: { ch: 'Bb | C/Bb | Am7 | Dm | Gm7 | C7 | F | C7sus4 C7', m: 'D5 3 F5 1 Bb5 2 D6 2 | C6 3 Bb5 1 G5 2 E5 2 | G5 2 C6 2 A5 2 E5 2 | F5 6 A5 2 | Bb5 3 A5 1 G5 2 F5 2 | E5 2 G5 2 C5 2 E5 2 | F5 2 A5 2 C6 4 | F5 4 E5 4', mi: 'horn-12, flute:.6', on: ['harp=rise', 'strings:.6', 'bass=walk', 'kit:.8=z:x.o.x.o.x.o.x.o. i:x...............'] },
    B2: { like: 'B', mi: 'reeds, fiddle:.7, strings-12:.6', crash: 0.4 },
    A4: { like: 'A2', mi: 'reeds, bell:.35, clarinet/3:.7', on: ['pizz=pah', 'banjo:.7=0 2 3 1 0 2 3 1', 'guitar:.8=pah', 'bass=R . 8 . 5 . a .', 'kit=brush'], fill: 'k:x...x...x...x.x. s:o.o.x.o.o.x.xxxx z:x.x.x.x.x.x.x.x.' } };

  // ---------- Wexmoor: orchards, a barn, everyone's cousin on the fiddle. A waltz ----------
  const wx = 'F#5 3 E5 1 D5 2 | D5 2 F#5 2 B5 2 | B5 3 A5 1 G5 2 | E5 6 | F#5 3 G5 1 A5 2 | A5 2 F#5 2 C#5 2 | D5 2 G5 2 B5 2 | A5 6 | B5 3 C#6 1 D6 2 | B5 2 G5 2 D5 2 | A5 3 F#5 1 D5 2 | E5 2 G5 2 B5 2', wc = 'D | Bm | G | A | D | F#m | G | A | Bm | G | D/F# | Em';
  S.wex = { bpm: 138, bar: 6, vol: 1, room: 0.8, form: 'I A A2 B A3 C A4', from: 1,
    I: { ch: 'D | G/D | D | A7', on: ['guitar=R ~ x . x .', 'pad:.6'], m: '- 6 | - 6 | - 6 | - 4 C#5 1 E5 1', mi: 'fiddle:.7' },
    A: { ch: wc + ' | A7 | A7 | D | D', m: j(wx, 'C#5 2 E5 2 A5 2 | G5 3 F#5 1 E5 2 | D5 6 | - 6'), mi: 'fiddle', on: ['guitar=. . x . x .', 'bass=R ~ ~ ~ 5 ~', 'pad:.7'] },
    A2: { like: 'A', mi: 'clarinet, fiddle/3:.7', on: ['guitar=. . x . x .', 'bass=R ~ ~ ~ 5 ~', 'strings:.4', 'kit:.8=b:....o...o... z:x.o.x.o.x.o. k:x...........'] },
    B: { ch: 'G | D/F# | Em | Bm | G | D/F# | E7 | A | G | A/G | F#m | Bm | Em | G | A7sus4 | A7', m: 'G5 3 A5 1 B5 2 | A5 2 F#5 2 D5 2 | E5 3 F#5 1 G5 2 | F#5 6 | B5 3 C#6 1 D6 2 | A5 2 F#5 2 A5 2 | G#5 3 F#5 1 E5 2 | C#6 6 | D6 3 C#6 1 B5 2 | C#6 2 A5 2 E5 2 | A5 3 G#5 1 F#5 2 | D5 2 F#5 2 B5 2 | G5 3 F#5 1 E5 2 | B4 2 D5 2 G5 2 | E5 2 A5 2 D5 2 | C#5 6', mi: 'flute, strings/3:.55', on: ['harp=0 1 2 3 2 1', 'strings:.45', 'bass=R ~ ~ ~ 5 ~', 'kit:.8=b:....o...o... z:x.o.x.o.x.o. k:x...........'] },
    A3: { like: 'A2', mi: 'fiddle, whistle:.45, clarinet/3:.7', on: ['guitar=R . x . x .', 'banjo:.6=0 2 3 2 1 2', 'bass=R ~ ~ ~ 5 ~', 'strings:.4', 'kit=b:....x...x... z:x.o.x.o.x.o. k:x...........'], crash: 0.25 },
    C: { ch: 'Bm | F#m | G | D | Em | Bm | G | A', m: 'D5 4 C#5 2 | A4 6 | B4 4 D5 2 | A4 6 | G4 2 B4 2 E5 2 | D5 4 B4 2 | B4 2 D5 2 G5 2 | E5 6', mi: 'cello, clarinet:.4', on: ['harp=0 2 3 4 3 2', 'pad'] },
    A4: { like: 'A3', mi: 'fiddle, reeds-12:.5, whistle:.45' } };

  // ---------- Lanternfold: always dusk. A clockmaker's window, a hundred small lights, everything a little asleep ----------
  const fol = 'F#5 3 D5 1 B4 2 F#5 2 | A5 3 F#5 1 C#5 4 | B4 2 D5 2 G5 3 F#5 1 | F#5 4 D5 4 | E5 3 G5 1 B5 2 G5 2 | F#5 3 E5 1 D5 2 B4 2';
  S.fold = { bpm: 80, vol: 1, room: 1.2, echo: 3, form: 'I A A2 B A3 C B2', from: 1,
    I: { ch: 'Bm9 | GM7 | Bm9 | F#7sus4', on: ['harp=0 . 2 . 3 . 2 .', 'kit:.55=w:x.......x....... v:....x.......x...', 'pad:.8'], m: '- 8 | - 8 | - 4 F#5 2 B5 2 | C#6 8', mi: 'celesta:.7' },
    A: { ch: 'Bm | F#m | GM7 | D | Em7 | Bm | C#m7b5 | F#7', m: j(fol, 'E5 2 G5 2 B5 2 G5 2 | A#5 4 F#5 4'), mi: 'celesta', on: ['harp=roll', 'pad', 'bass=R ~ ~ ~ ~ ~ ~ ~', 'kit:.5=w:x.......x....... v:....x.......x...'] },
    A2: { like: 'A', ch: 'Bm | F#m | GM7 | D | Em7 | Bm/F# | F#7 | Bm', m: j(fol, 'C#5 3 D5 1 E5 2 A#4 2 | B4 8'), mi: 'clarinet, celesta+12:.4', c: 'D4 4 F#4 4 | A4 4 F#4 4 | D4 4 G4 4 | A4 4 F#4 4 | G4 4 E4 4 | F#4 4 D4 4 | E4 4 C#4 4 | D4 8', ci: 'cello' },
    B: { ch: 'G | A | F#m | Bm | G | A | D | F#7', m: 'B5 3 A5 1 G5 2 D5 2 | C#5 2 E5 2 A5 4 | A5 3 G#5 1 F#5 2 C#5 2 | D5 3 C#5 1 B4 4 | B4 2 D5 2 G5 2 B5 2 | C#6 3 B5 1 A5 2 E5 2 | F#5 3 A5 1 D6 4 | C#6 2 A#5 2 F#5 4', mi: 'strings, flute:.6', on: ['harp=rise', 'pad', 'choir:.35', 'bass=walk', 'kit:.6=w:x.......x....... v:....x.......x... i:x...............'] },
    A3: { like: 'A2', mi: 'flute, celesta:.5', on: ['harp=roll', 'strings:.5', 'bass=walk', 'glass:.5=. . . . . . 4 6', 'kit:.6=w:x.......x....... v:....x.......x...'] },
    C: { ch: 'Em9 | F#m7 | GM7 | F#m7 | Em9 | A | D | F#7sus4 F#7', m: 'G5 6 F#5 2 | E5 4 C#5 4 | D5 3 E5 1 F#5 2 B4 2 | C#5 8 | G5 4 B5 2 A5 2 | A5 3 E5 1 C#5 4 | F#5 3 E5 1 D5 2 A4 2 | B4 4 A#4 4', mi: 'cello, box+12:.35', on: ['harp=0 2 3 5 4 3 2 1', 'choir:.4', 'bass=R ~ ~ ~ ~ ~ ~ ~'] },
    B2: { like: 'B', mi: 'fiddle, celesta+12:.4, strings/3:.6' } };

  // ---------- Highcairn: snow to the windowsills and a stove lit in every house ----------
  const cai = 'Bb4 2 Eb5 2 G5 4 | F5 1 G5 1 Eb5 2 C5 4 | C5 2 Eb5 2 Ab5 3 G5 1 | F5 6 Bb4 2 | D5 2 G5 2 Bb5 3 A5 1 | Ab5 3 G5 1 Eb5 2 C5 2';
  S.cairn = { bpm: 88, vol: 1, room: 1.1, form: 'I A A2 B A3 C B2 A4', from: 1,
    I: { ch: 'Ebadd9 | Abadd9 | Eb/G | Bb7sus4', on: ['celesta:.8=4 . 6 . 5 . 7 .', 'pad:.8', 'kit:.6=j:x...o...x...o...'], m: '- 8 | - 8 | - 4 G5 2 Bb5 2 | F5 8', mi: 'horn-12:.6' },
    A: { ch: 'Eb | Cm7 | Ab | Bb | Gm | Ab | Fm7 | Bb7', m: j(cai, 'Ab4 2 C5 2 F5 2 Eb5 2 | D5 4 F5 2 D5 2'), mi: 'piano+12, piano:.5', on: ['pad', 'harp:.7=roll', 'bass=walk', 'kit:.6=j:x...o...x...o...'] },
    A2: { like: 'A', ch: 'Eb | Cm7 | Ab | Bb | Gm | Ab | Bb7 | Eb', m: j(cai, 'F5 3 G5 1 Ab5 2 D5 2 | Eb5 6 - 2'), mi: 'clarinet, celesta+12:.4', c: 'G4 4 Bb4 4 | Eb4 4 G4 4 | Ab4 4 Eb4 4 | D4 4 F4 4 | Bb4 4 G4 4 | Eb4 4 Ab4 4 | F4 4 Ab4 4 | G4 8', ci: 'horn:.6', on: ['strings:.45', 'harp=roll', 'bass=walk2', 'kit:.8=j:x...o...x...o... b:....o.......o...'] },
    B: { ch: 'Ab | Bb | Gm | Cm | Ab | Bb | Eb/G | F7 Bb7', m: 'C6 3 Bb5 1 Ab5 2 Eb5 2 | D5 2 F5 2 Bb5 4 | Bb5 3 A5 1 G5 2 D5 2 | Eb5 6 G5 2 | Ab5 2 C6 2 Eb6 3 C6 1 | D6 3 C6 1 Bb5 2 F5 2 | G5 3 F5 1 Eb5 2 Bb4 2 | A4 2 C5 2 D5 2 F5 2', mi: 'strings, flute:.6', on: ['strings:.45', 'celesta:.7=4 5 6 7 6 5 4 5', 'bass=step', 'kit=j:x.o.o.o.x.o.o.o. b:....x.......x... k:x.......x.......'], crash: 0.25 },
    A3: { like: 'A2', mi: 'horn, piano+12:.5' },
    C: { ch: 'Cm | Gm | Ab | Eb | Fm | Cm | Db | Bb7', m: 'Eb5 3 D5 1 C5 2 G4 2 | Bb4 4 D5 4 | C5 3 Bb4 1 Ab4 2 C5 2 | Bb4 6 G4 2 | Ab4 2 C5 2 F5 2 Ab5 2 | G5 3 F5 1 Eb5 4 | F5 3 Eb5 1 Db5 2 Ab4 2 | Bb4 4 D5 4', mi: 'cello, piano+12:.5', on: ['harp=rise', 'pad', 'bass=R ~ ~ ~ ~ ~ ~ ~', 'glass:.5=. . . . 5 . 7 .'] },
    B2: { like: 'B', mi: 'strings, horn-12:.8, flute:.6', crash: 0.4 },
    A4: { like: 'A2', mi: 'piano+12, flute:.5', on: ['pad', 'harp:.7=roll', 'strings:.35', 'bass=walk', 'kit:.6=j:x...o...x...o...'] } };

  // ---------- Dunmarrow: glass, salt and dates. A hammered dulcimer in the shade, hand drums across the square ----------
  const dnm = 'D5 1 Eb5 1 F#5 2 G5 1 F#5 1 Eb5 1 D5 1 | G5 1 A5 1 Bb5 2 A5 1 G5 1 Eb5 2 | F#5 1 G5 1 A5 2 C6 1 Bb5 1 A5 2 | G5 3 F#5 1 Eb5 1 D5 1 C5 2 | D5 1 G5 1 Bb5 2 D6 2 C6 1 Bb5 1 | A5 2 F#5 2 D5 4', mq = 'd:x.......x..o.... e:..x...x.....x.o. z:x.o.x.o.x.o.x.o.';
  S.dun = { bpm: 104, vol: 1, room: 0.8, form: 'I A A2 B A3 C B2 A4', from: 1,
    I: { ch: 'D | D | Eb/D | D', on: ['oud=R . 8 . 5 . 8 .', 'kit:.9=' + mq], m: '- 8 | - 8 | - 4 Bb4 1 A4 1 G4 2 | F#4 6 - 2', mi: 'ney' },
    A: { ch: 'D | Eb | D | Cm | Gm | D | Eb | D', m: j(dnm, 'Eb5 1 F5 1 G5 2 Bb5 1 G5 1 Eb5 2 | F#5` 2 Eb5 1 D5 5'), mi: 'dulcimer', on: ['oud=0 . 2 1 . 2 3 .', 'pad:.6', 'bass=R ~ ~ R 5 ~ R .', 'kit=' + mq] },
    A2: { like: 'A', mi: 'dulcimer, ney:.8', on: ['oud=0 . 2 1 . 2 3 .', 'strings:.45', 'bass=R ~ ~ R 5 ~ R .', 'kit=' + mq] },
    B: { ch: 'Gm | Cm | D | Eb | Gm | Cm | Eb | D', m: 'Bb5 3 A5 1 G5 2 D5 2 | Eb5 2 G5 2 C6 4 | A5 3 G5 1 F#5 2 D5 2 | G5 6 F5 1 G5 1 | Bb5 2 D6 3 C6 1 Bb5 2 | C6 3 Bb5 1 G5 2 Eb5 2 | G5 3 F5 1 Eb5 2 Bb4 2 | D5 4 F#5 2 A5 2', mi: 'fiddle, strings-12:.7', on: ['strings:.5', 'dulcimer:.7=0 2 3 2 1 2 3 2', 'bass=R ~ ~ R 5 ~ 8 .', 'kit=' + mq + ' j:....x.......x...'], crash: 0.25 },
    A3: { like: 'A2', mi: 'oud, clarinet:.7', on: ['dulcimer:.6=. 4 . 5 . 6 . 5', 'strings:.4', 'bass=R ~ ~ R 5 ~ R .', 'kit=' + mq + ' j:....o.......o...'] },
    C: { ch: 'Gm | F | Eb | D | Gm | F | Eb | D', m: 'D5 6 C5 1 Bb4 1 | C5 4 A4 4 | Bb4 3 C5 1 D5 1 Eb5 1 G5 2 | F#5 6 - 2 | G5` 4 Bb5 2 A5 2 | A5 3 G5 1 F5 4 | G5 2 F5 1 Eb5 1 D5 2 Bb4 2 | A4 3 Bb4 1 A4 1 G4 1 F#4 2', mi: 'ney', on: ['harp=0 2 3 4 5 4 3 2', 'pad', 'bass=R ~ ~ ~ ~ ~ ~ ~', 'kit:.6=d:x.......o.......'] },
    B2: { like: 'B', mi: 'fiddle, ney:.8, strings-12:.7', crash: 0.4 },
    A4: { like: 'A2', mi: 'dulcimer, fiddle:.6, dulcimer-12:.5', on: ['oud=0 . 2 1 . 2 3 .', 'strings:.45', 'bass=R ~ ~ R 5 ~ R .', 'kit=' + mq + ' j:x...x...x...x...'] } };

  // ---------- Vesper: the city without a night. Electric piano, slow neon, a bass that has never been to bed ----------
  const ves = 'G#5 1 - 1 G#5 1 F#5 1 E5 1 C#5 2 E5 1 | _ 2 F#5 1 G#5 1 F#5 1 D#5 1 B4 2 | D#5 1 - 1 D#5 1 F#5 1 B5 2 G#5 2 | G#5 3 E5 1 C#5 4 | E5 1 - 1 E5 1 G#5 1 C#6 2 B5 1 A5 1 | B5 2 F#5 2 D#5 2 F#5 2', vb = 'k:x.....x...x..... s:....x.......x..o h:x.xxx.x.x.xxx.x. o:..............o.', vv = 'k:x.....x...x..... s:....x..o..o.xoxx h:x.xxx.x.x.x.....';
  S.vesper = { bpm: 100, vol: 1, room: 0.9, echo: 3, chroma: 1, form: 'I A A2 B A3 C B2 A4', from: 1,
    I: { ch: 'AM7 | B | G#m7 | C#m7', on: ['keys=x ~ ~ . x ~ . .', 'pad', 'kit:.7=h:x.o.x.o.x.o.x.o. r:....x.......x...'], m: '- 8 | - 8 | - 4 B5 2 D#6 2 | G#5 8', mi: 'glass:.7' },
    A: { ch: 'AM7 | B | G#m7 | C#m7 | AM7 | B | E | E', m: j(ves, 'G#5 3 F#5 1 E5 4 | - 4 B4 1 C#5 1 E5 1 F#5 1'), mi: 'clarinet', on: ['keys=x ~ ~ x . x ~ .', 'pad:.7', 'bass=R ~ . R 8 . 5 a', 'kit=' + vb], fill: vv },
    A2: { like: 'A', ch: 'AM7 | B | G#m7 | C#m7 | AM7 | B | E | G#7', m: j(ves, 'G#5 3 F#5 1 E5 4 | - 4 D#5 2 F#5 2'), mi: 'synth, clarinet-12:.5', c: 'E4 8 | D#4 8 | F#4 8 | E4 8 | C#5 8 | B4 8 | B4 6 G#4 2 | C5 8', ci: 'strings:.7' },
    B: { ch: 'C#m7 | F#7 | B | G#m7 | AM7 | B7 | E/G# | AM7 B', m: 'E5 3 G#5 1 C#6 4 | A#5 3 G#5 1 F#5 2 C#5 2 | D#5 2 F#5 2 B5 3 A#5 1 | B5 6 G#5 2 | C#6 3 B5 1 A5 2 E5 2 | D#5 2 F#5 2 A5 2 B5 2 | G#5 3 F#5 1 E5 2 B4 2 | C#5 2 E5 2 D#5 2 F#5 2', mi: 'strings, flute:.7', on: ['strings:.4', 'keys=0 2 3 5 4 3 2 1', 'bass=R ~ . R 8 . 5 a', 'kit=' + vb], fill: vv, crash: 0.35 },
    A3: { like: 'A2', mi: 'keys+12, glass+12:.4, synth:.4' },
    C: { ch: 'AM7 | G#7 | C#m7 | F#m7 | AM7 | G#7 | C#m7 | B7sus4 B7', m: 'C#5 2 E5 2 G#5 4 | F#5 3 D#5 1 C5 4 | E5 3 D#5 1 C#5 2 B4 2 | A4 6 C#5 2 | E5 2 G#5 2 C#6 3 B5 1 | C6 2 G#5 2 D#5 4 | E5 2 G#5 2 B5 2 G#5 2 | E5 4 D#5 4', mi: 'horn, box+12:.3', on: ['harp:.8=rise', 'pad', 'choir:.35', 'bass=R ~ ~ ~ ~ ~ 5 ~', 'kit:.8=r:....x.......x... h:o.o.o.o.o.o.o.o. k:x...............'] },
    B2: { like: 'B', mi: 'synth, strings:.8, flute+12:.3', crash: 0.45 },
    A4: { like: 'A2', mi: 'clarinet, glass+12:.35' } };

  // ---------- A Roost: somebody has kept the fire in ----------
  S.roost = { bpm: 90, vol: 1, room: 0.8, form: 'A A2 B A3', from: 0,
    A: { ch: 'C | G/B | Am7 | FM7 | C/E | F | Dm7 G7 | C', m: 'E5 3 D5 1 C5 2 G4 2 | D5 3 E5 1 D5 4 | C5 2 E5 2 G5 3 E5 1 | A5 6 G5 2 | G5 3 E5 1 C5 2 E5 2 | F5 3 E5 1 C5 2 A4 2 | D5 2 F5 2 E5 1 D5 1 B4 2 | C5 6 - 2', mi: 'piano+12:.7, piano', on: ['uke=roll', 'pad:.8', 'bass=walk'] },
    A2: { like: 'A', mi: 'clarinet, box+12:.4', on: ['uke=roll', 'strings:.35', 'bass=walk2', 'kit:.6=z:x.o.x.o.x.o.x.o. b:....o.......o...'] },
    B: { ch: 'F | G | Em7 | Am | F | C/E | Dm7 | G7sus4 G7', m: 'A5 3 G5 1 F5 2 C5 2 | B4 2 D5 2 G5 4 | G5 3 F#5 1 E5 2 B4 2 | C5 6 E5 2 | F5 2 A5 2 C6 3 A5 1 | G5 3 E5 1 C5 4 | D5 2 F5 2 A5 2 F5 2 | C5 4 B4 4', mi: 'flute, cello-12:.6', on: ['uke=rock', 'strings:.4', 'bass=walk', 'kit:.6=z:x.o.x.o.x.o.x.o. b:....o.......o...'] },
    A3: { like: 'A', mi: 'flute, piano+12:.5', on: ['uke=roll', 'pad', 'harp:.6=. . . . 4 5 6 7', 'bass=walk2'] } };

  // ---------- The Chandlery: small jars, high shelves, a shopkeeper who hums ----------
  S.shop = { bpm: 118, vol: 1, room: 0.6, swing: 0.3, form: 'A A2 B A3', from: 0,
    A: { ch: 'Bb | G7 | Cm7 | F7 | Bb/D | Eb | Cm7 F7 | Bb', m: "D5' 1 F5' 1 Bb5 2 A5 1 F5 1 D5 2 | B4' 1 D5' 1 G5 2 F5 1 D5 1 B4 2 | C5' 1 Eb5' 1 G5 2 Bb5 1 G5 1 Eb5 2 | A5' 2 F5' 2 C5 4 | D5' 1 F5' 1 Bb5 2 D6 1 Bb5 1 F5 2 | G5' 1 Bb5' 1 Eb6 2 D6 1 Bb5 1 G5 2 | Eb5 2 G5 2 F5 1 Eb5 1 A4 2 | Bb4' 2 F5' 2 Bb4' 2 - 2", mi: 'clarinet, pizz+12:.6', on: ['pizz=pah', 'guitar:.7=pah', 'bass=R . 5 . 3 . a .', 'kit:.8=b:....x..o....x..o z:x..ox..ox..ox..o'] },
    A2: { like: 'A', mi: 'celesta+12, pizz', on: ['pizz=pah', 'strings:.3', 'bass=R . 5 . 3 . a .', 'kit:.8=b:....x..o....x..o z:x..ox..ox..ox..o w:..........x..x..'] },
    B: { ch: 'Eb | Edim7 | Bb/F | G7 | C7 | C7 | F7 | F7', m: "G5 3 Bb5 1 Eb6 2 Bb5 2 | G5 3 Bb5 1 C#6 4 | D6 3 Bb5 1 F5 2 D5 2 | F5 2 D5 2 B4 4 | E5 1 G5 1 Bb5 2 G5' 2 E5' 2 | C5 1 E5 1 G5 2 Bb5 2 G5 2 | A5 1 G5 1 F5 2 Eb5' 2 C5' 2 | F5' 2 A5' 2 C6 4", mi: 'flute, clarinet/3:.6', on: ['guitar:.8=pah', 'pizz=0 . 2 . 1 . 3 .', 'bass=R . 5 . 3 . a .', 'kit:.8=b:....x..o....x..o z:x..ox..ox..ox..o'] },
    A3: { like: 'A', mi: 'clarinet, marimba+12:.6, celesta+12:.4' } };
})(globalThis.GK = globalThis.GK || {});

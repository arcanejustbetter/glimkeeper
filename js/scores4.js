// The scores for the far side. How to read them is at the top of js/band.js.
// One tune runs through all of it: the skipping rhyme from Wyrmrest ("Porter, porter, down the hall"). It is a game there, a memory in the Last Dark, and the whole battle at the end.
(function (G) {
  const S = G.SCORES, j = (...a) => a.join(' | ');

  // ---------- The Briarwold: a waltz for something with too many legs. Music box, plucked strings, an owl ----------
  const bri = 'B4 2 E5 2 G5 2 | F#5 3 G5 1 F#5 2 | D5 2 G5 2 B5 2 | A5 4 G5 1 F#5 1 | G5 2 E5 2 C5 2 | B4 3 D5 1 G5 2 | E5 2 C5 2 A4 2', wz = 'k:x........... z:....x...x.o. w:..........o.';
  S.briar = { bpm: 126, bar: 6, vol: 1, room: 1.4, echo: 3, form: 'I A A2 B A3 C B2 A4', from: 1,
    I: { ch: 'Em | B7/D# | Em | B7', on: ['pizz=R . 3 . 5 .', 'pad:.7'], m: '- 6 | - 6 | - 2 B5 2 G5 2 | F#5 4 D#5 2', mi: 'box+12:.6' },
    A: { ch: 'Em | B7/D# | G/D | D | C | G/B | Am | B7', m: j(bri, 'B4 4 D#5 2'), mi: 'box, box+12:.4', on: ['pizz=0 . 2 . 3 .', 'pad', 'bass=R ~ ~ ~ ~ ~', 'kit:.8=' + wz] },
    A2: { like: 'A', ch: 'Em | B7/D# | G/D | D | C | G/B | Am B7 | Em', m: j(bri.split(' | ').slice(0, 6).join(' | '), 'E5 2 C5 1 B4 1 D#5 2 | E5 4 - 2'), mi: 'clarinet, box+12:.4', c: 'G4 6 | F#4 6 | G4 4 B4 2 | A4 6 | E4 6 | G4 4 D4 2 | C5 3 B4 3 | G4 6', ci: 'cello:.7', on: ['harp=0 2 3 5 3 2', 'pizz:.8=0 . 2 . 3 .', 'strings:.35', 'bass=R ~ ~ ~ 5 ~', 'kit=' + wz] },
    B: { ch: 'C | D | G | Em | C | D | B7sus4 | B7', m: 'G5 3 A5 1 G5 2 | F#5 2 A5 2 D6 2 | B5 3 C6 1 B5 2 | G5 4 B4 2 | E5 2 G5 2 C6 2 | A5 3 B5 1 A5 2 | E5 2 F#5 2 B5 2 | A5 3 F#5 1 D#5 2', mi: 'strings, flute:.8', on: ['harp=0 1 2 3 4 3', 'choir:.35', 'bass=R ~ ~ ~ 5 ~', 'kit=' + wz + ' j:x...........'], crash: 0.25 },
    A3: { like: 'A2', mi: 'ocarina, box+12:.5, pizz+12:.4' },
    C: { ch: 'Am | Em | F | C | Am | Em | F#7 | B7', m: 'C5 2 E5 2 A5 2 | G5 4 E5 2 | A4 2 C5 2 F5 2 | E5 4 G4 2 | A4 2 C5 2 E5 2 | B4 4 G4 2 | A#4 2 C#5 2 F#5 2 | D#5 4 B4 2', mi: 'cello, clarinet+12:.3', on: ['glass:.6=. 4 . 6 . 5', 'pad', 'choir:.3', 'bass=R ~ ~ ~ ~ ~', 'kit:.6=w:..........o. z:....x...x...'] },
    B2: { like: 'B', mi: 'fiddle, strings/3:.7, ocarina+12:.3', crash: 0.35 },
    A4: { like: 'A2', mi: 'box, clarinet-12:.6, flute:.35' } };

  // ---------- Mothlight: the night market. Everything is for sale, and the band has had some of it ----------
  const mot = 'D5 1 G5 1 Bb5 2 A5 1 G5 1 F#5 1 G5 1 | A5 3 F#5 1 D5 4 | D5 1 G5 1 Bb5 2 C6 1 Bb5 1 A5 1 G5 1 | Eb5 3 G5 1 C5 4 | G5 2 Bb5 2 Eb6 2 D6 1 C6 1 | Bb5 3 A5 1 F5 2 D5 2', mk = 'd:x..o..x.x..o.... e:....x..o....x.oo z:x.o.x.o.x.o.x.o.';
  S.moth = { bpm: 116, vol: 1, room: 1, swing: 0.16, chroma: 1, form: 'I A A2 B A3 C B2 A4', from: 1,
    I: { ch: 'Gm | Gm | Cm | D7', on: ['pizz=0 . 2 3 . 2 0 .', 'bass=R . . . 5 . . .', 'kit:.8=' + mk], m: '- 8 | - 8 | - 4 G5 2 Eb5 2 | F#5 4 A5 4', mi: 'dulcimer:.7' },
    A: { ch: 'Gm | D7 | Gm | Cm | Eb | Bb | Cm | D7', m: j(mot, "Eb5 1 D5 1 C5 2 G5 2 Eb5 2 | F#5 3 G5 1 A5 2 D5 2"), mi: 'clarinet', on: ['dulcimer:.7=. x . x . x . x', 'pizz=0 . 2 . 1 . 3 .', 'bass=R . . . 5 . 8 .', 'kit=' + mk] },
    A2: { like: 'A', ch: 'Gm | D7 | Gm | Cm | Eb | Bb | Cm D7 | Gm', m: j(mot, 'Eb5 1 D5 1 C5 2 F#5 2 A5 2 | G5 6 - 2'), mi: 'fiddle, clarinet:.6', c: 'Bb4 4 D5 4 | A4 4 F#4 4 | Bb4 4 G4 4 | G4 8 | G4 4 Bb4 4 | F4 4 D5 4 | G4 4 A4 4 | Bb4 6 - 2', ci: 'reeds:.6', on: ['dulcimer:.7=. x . x . x . x', 'strings:.35', 'bass=R . 5 . 8 . 5 .', 'kit=' + mk + ' j:....x.......x...'], fill: 'd:x..o..x.x.x.xxxx e:....x..o....xxxx' },
    B: { ch: 'Bb | F | Gm | Dm | Eb | Bb | Cm | D7', m: 'D6 3 C6 1 Bb5 2 F5 2 | A5 3 C6 1 F5 4 | Bb5 3 A5 1 G5 2 D5 2 | F5 6 A5 2 | G5 2 Bb5 2 Eb6 3 D6 1 | D6 2 Bb5 2 F5 4 | G5 2 C6 2 Eb6 2 C6 2 | A5 4 F#5 2 A5 2', mi: 'strings, clarinet:.7', on: ['harp=0 2 3 5 4 3 2 1', 'dulcimer:.5=. x . x . x . x', 'bass=R ~ 5 . 8 ~ 5 .', 'kit=' + mk + ' j:....x.......x...'], crash: 0.35 },
    A3: { like: 'A2', mi: 'dulcimer+12:.8, reeds, flute:.3', crash: 0.3 },
    C: { ch: 'Eb | Bb/D | Cm | Gm | Eb | Bb/D | Am7b5 | D7', m: 'Bb4 3 C5 1 Eb5 4 | D5 3 C5 1 Bb4 2 F4 2 | G4 2 C5 2 Eb5 2 G5 2 | D5 6 Bb4 2 | G5 3 F5 1 Eb5 2 Bb4 2 | F5 3 D5 1 Bb4 4 | C5 2 Eb5 2 A5 2 G5 2 | F#5 6 - 2', mi: 'cello, ocarina+12:.4', on: ['glass:.6=. . 4 . 6 . 5 .', 'pad', 'bass=R ~ ~ ~ 5 ~ ~ ~', 'kit:.7=d:x.......x....... z:o.o.o.o.o.o.o.o. j:....o.......o...'] },
    B2: { like: 'B', mi: 'fiddle, strings/3:.7, horn-12:.6', crash: 0.5 },
    A4: { like: 'A2', mi: 'clarinet, dulcimer+12:.5, fiddle/3:.5' } };

  // ---------- The Sunken Court: a court dance, heard through four thousand years of water ----------
  const cou = 'F5 4 Ab5 2 | Db6 3 Bb5 1 F5 2 | Bb4 2 Db5 2 Gb5 2 | Eb5 6 | Ab5 4 C6 2 | Bb5 3 Ab5 1 F5 2 | Gb5 2 F5 2 Eb5 2', cw = 'i:x........... z:o.....o.....';
  S.court = { bpm: 78, bar: 6, vol: 1, room: 2, echo: 3, form: 'I A A2 B A3 C B2', from: 1,
    I: { ch: 'DbM9 | Bbm7 | GbM7 | Ab7sus4', on: ['harp=0 2 3 5 6 5', 'pad'], m: '- 6 | - 6 | - 2 Bb5 2 Db6 2 | Ab5 6', mi: 'glass:.7' },
    A: { ch: 'Db | Bbm | Gb | Ab7sus4 | Fm7 | Bbm | Ebm7 | Ab7', m: j(cou, 'Eb5 3 C5 1 Ab4 2'), mi: 'celesta, glass+12:.35', on: ['harp=0 2 3 5 3 2', 'choir:.4', 'bass=R ~ ~ ~ ~ ~', 'kit:.7=' + cw] },
    A2: { like: 'A', ch: 'Db | Bbm | Gb | Ab7sus4 | Fm7 | Bbm | Ebm7 Ab7 | Db', m: j(cou, 'Db5 6'), mi: 'flute, celesta+12:.4', c: 'Ab4 6 | F4 6 | Db4 6 | Ab4 6 | Ab4 6 | F4 6 | Gb4 3 Eb4 3 | F4 6', ci: 'cello:.8', on: ['harp=0 2 3 5 6 5', 'strings:.4', 'choir:.25', 'bass=R ~ ~ ~ 5 ~', 'kit:.8=' + cw + ' v:......o.....'] },
    B: { ch: 'Gb | Ab | Fm | Bbm | Gb | Ab | Db | Ab7', m: 'Db6 4 Bb5 2 | C6 3 Bb5 1 Ab5 2 | Ab5 3 F5 1 C5 2 | F5 6 | Bb5 3 Ab5 1 Gb5 2 | Ab5 2 C6 2 Eb6 2 | Db6 3 C6 1 Ab5 2 | Gb5 4 Eb5 2', mi: 'strings, flute:.6', on: ['harp=0 1 2 3 4 5', 'choir:.45', 'bass=R ~ ~ ~ 5 ~', 'kit=' + cw + ' K:x...........'], crash: 0.25 },
    A3: { like: 'A2', mi: 'ocarina, harp+12:.5' },
    C: { ch: 'Bbm | F7 | Bbm | Gb | Ebm | Bbm/F | Gb | Ab7', m: 'F5 3 Eb5 1 Db5 2 | C5 4 A4 2 | Bb4 2 Db5 2 F5 2 | Db5 6 | Gb5 3 F5 1 Eb5 2 | Db5 3 C5 1 Bb4 2 | Bb4 2 Db5 2 Gb5 2 | Eb5 4 C5 2', mi: 'cello, horn:.5', on: ['glass:.7=4 . 6 . 5 .', 'choir:.5', 'bass=R ~ ~ ~ ~ ~', 'kit:.6=i:x...........'] },
    B2: { like: 'B', mi: 'choir, strings, celesta+12:.4', crash: 0.35 } };

  // ---------- The Cinderbarrow: a slow march over people you ought to be polite to ----------
  const cin = 'G#4 3 B4 1 C#5 4 | E5 3 D#5 1 C#5 2 A4 2 | C#5 2 F#5 2 A5 3 G#5 1 | G#5 6 E5 2 | C#5 3 E5 1 G#5 4 | A5 3 G#5 1 E5 2 C#5 2 | B4 2 E5 2 G#5 2 F#5 2', cd = 'K:x.....x...x..... u:....o.......o.oo e:..o...o...o...o.';
  S.cinder = { bpm: 92, vol: 1, room: 1.4, air: 'wind', airs: 0.03, form: 'I A A2 B A3 C B2', from: 1,
    I: { ch: 'C#m | C#m | A | G#7', on: ['timpani:.7=R . . 5 R . . .', 'kit=' + cd, 'pad'], m: '- 8 | - 8 | - 4 C#5 2 E5 2 | D#5 8', mi: 'horn:.7' },
    A: { ch: 'C#m | A | F#m | C#m | C#m | A | E | G#7', m: j(cin, 'D#5 6 C5 2'), mi: 'horn, cello:.6', on: ['choir:.35', 'harp:.7=0 . 2 . 3 . 2 .', 'bass=R ~ ~ R 5 ~ ~ ~', 'kit=' + cd] },
    A2: { like: 'A', ch: 'C#m | A | F#m | C#m | C#m | A | F#m G#7 | C#m', m: j(cin.split(' | ').slice(0, 6).join(' | '), 'C#5 2 F#5 2 D#5 2 C5 2 | C#5 6 - 2'), mi: 'fiddle, horn-0:.6', c: 'E4 8 | E4 4 C#4 4 | A4 4 F#4 4 | G#4 8 | G#4 4 E4 4 | E4 8 | A4 4 G#4 4 | E4 8', ci: 'choir:.7', on: ['chop:.5=0 . 0 2 0 . 0 2', 'strings:.4', 'bass=R ~ ~ R 5 ~ 8 ~', 'kit=' + cd + ' a:....o.......o...'], fill: 'K:x.....x...x.x.x. u:....o.....o.oxxx' },
    B: { ch: 'A | B | G#m | C#m | A | B | E/G# | G#7', m: 'E5 2 A5 2 C#6 3 B5 1 | B5 3 A5 1 F#5 2 D#5 2 | D#5 2 G#5 2 B5 3 G#5 1 | E5 6 G#5 2 | C#6 3 B5 1 A5 2 E5 2 | F#5 2 B5 2 D#6 3 C#6 1 | B5 3 G#5 1 E5 4 | D#5 4 C5 2 D#5 2', mi: 'strings, brass-12:.7, choir:.5', on: ['chop:.5=0 2 3 2 0 2 3 2', 'timpani:.7=R . . 5 R . . .', 'bass=R ~ 5 R 8 ~ 5 ~', 'kit=' + cd + ' s:....x.......x..o'], crash: 0.55 },
    A3: { like: 'A2', mi: 'cello, reeds:.7, glass+12:.3', crash: 0.3 },
    C: { ch: 'F#m | C#m | D | A | F#m | C#m/E | D#m7b5 | G#7', m: 'C#5 4 A4 2 F#4 2 | G#4 6 E4 2 | F#4 2 A4 2 D5 3 C#5 1 | C#5 6 A4 2 | A4 2 C#5 2 F#5 3 E5 1 | E5 3 C#5 1 G#4 4 | A4 2 C#5 2 F#5 2 A5 2 | G#5 4 C5 4', mi: 'ocarina, horn-12:.4', on: ['choir:.55', 'glass:.5=. . 4 . . 6 . 5', 'bass=R ~ ~ ~ ~ ~ ~ ~', 'kit:.6=K:x............... e:..o...o...o...o.'] },
    B2: { like: 'B', mi: 'brass, strings+12:.4, choir:.7, horn-12', crash: 0.7 } };

  // ---------- Wyrmrest: the skipping rhyme. Fiddle, stamping, the whole hall joining in on the second verse ----------
  const por = 'A5 1 F5 1 A5 1 F5 1 G5 1 E5 1 D5 2', wy = j(por, 'A5 1 F5 1 A5 1 C6 1 Bb5 1 A5 1 G5 2', 'F5 1 G5 1 A5 1 F5 1 G5 1 E5 1 C5 2', 'D5 3 E5 1 F5 2 A4 2', por, 'F5 1 A5 1 C6 2 A5 1 G5 1 F5 2', 'E5 1 F5 1 G5 2 E5 1 D5 1 C5 2'), wd = 'd:x..x..x.x..x.o.. e:....o..o....o.oo y:....x.......x...';
  S.wyrm = { bpm: 108, vol: 1, room: 0.9, form: 'I A A2 B A3 C B2 A4', from: 1,
    I: { ch: 'Dm | Dm | Dm | Am', on: ['fiddle:.5=0 ~ ~ ~ ~ ~ ~ ~', 'kit=' + wd], m: '- 8 | - 8 | - 4 A5 1 F5 1 G5 1 E5 1 | C5 8', mi: 'whistle:.7' },
    A: { ch: 'Dm | Dm Gm | F C | Dm | Dm | F | C | Dm', m: j(wy, 'D5 6 - 2'), mi: 'fiddle', on: ['guitar=x . x x . x x .', 'bass=R . 5 . R . 5 .', 'kit:.9=' + wd] },
    A2: { like: 'A', ch: 'Dm | Dm Gm | F C | Dm | Dm | F | C Am | Dm', m: j(wy.split(' | ').slice(0, 6).join(' | '), 'E5 1 F5 1 G5 2 E5 1 D5 1 C5 2 | D5 6 - 2'), mi: 'whistle, fiddle/3:.7', c: "D4' 2 A4' 2 D4' 2 A4' 2 | D4' 2 A4' 2 G4' 2 Bb4' 2 | F4' 2 A4' 2 E4' 2 G4' 2 | D4 4 F4 4 | D4' 2 A4' 2 D4' 2 A4' 2 | F4' 2 C5' 2 A4' 2 F4' 2 | G4 4 E4 4 | F4 6 - 2", ci: 'choir, reeds:.6', on: ['guitar=x . x x . x x .', 'strings:.3', 'bass=R . 5 . 8 . 5 .', 'kit=' + wd + ' j:..x...x...x...x.'], crash: 0.25 },
    B: { ch: 'Bb | F | Gm | Dm | Bb | F | Gm | A', m: 'D6 3 C6 1 Bb5 2 F5 2 | A5 3 G5 1 F5 2 C5 2 | Bb5 3 A5 1 G5 2 D5 2 | F5 6 A5 2 | D6 3 C6 1 Bb5 2 D6 2 | C6 3 A5 1 F5 4 | G5 2 Bb5 2 D6 2 Bb5 2 | A5 4 E5 2 C#5 2', mi: 'choir, strings, horn-12:.8', on: ['guitar=x . x x . x x .', 'harp:.7=0 2 3 5 3 2 4 2', 'bass=R ~ 5 R 8 ~ 5 ~', 'kit=' + wd + ' K:x.......x.......'], crash: 0.5 },
    A3: { like: 'A2', mi: 'reeds, fiddle, whistle+12:.25', crash: 0.4 },
    C: { ch: 'Dm | C | Bb | F | Gm | Dm | Em7b5 | A7', m: 'F5 4 D5 2 A4 2 | E5 6 C5 2 | D5 3 C5 1 Bb4 2 F4 2 | A4 6 C5 2 | Bb4 2 D5 2 G5 3 F5 1 | F5 3 E5 1 D5 4 | E5 2 G5 2 Bb5 2 G5 2 | E5 4 C#5 4', mi: 'horn, cello-12:.7', on: ['harp=rise', 'pad', 'choir:.3', 'bass=R ~ ~ ~ 5 ~ ~ ~', 'kit:.6=d:x.......x..x....'] },
    B2: { like: 'B', mi: 'fiddle, choir, brass-12:.8', crash: 0.6 },
    A4: { like: 'A2', mi: 'fiddle, choir:.8, whistle:.5', crash: 0.4 } };

  // ---------- The Thunderhead: nothing under you, and the wind behind you ----------
  const sto = 'Bb4 1 Eb5 1 G5 2 Bb5 3 C6 1 | Bb5 3 Ab5 1 F5 4 | G5 1 F5 1 Eb5 2 G5 2 C6 2 | Bb5 3 Ab5 1 Eb5 4 | Bb4 1 Eb5 1 G5 2 Bb5 2 Eb6 2 | D6 3 C6 1 Bb5 2 F5 2 | Ab5 2 C6 2 Eb6 3 D6 1', sg = 'd:x..x..x.x..x..x. z:x.xxx.xxx.xxx.xx e:....x.......x..o';
  S.storm = { bpm: 134, vol: 1, room: 1.3, air: 'wind', airs: 0.05, form: 'I A A2 B A3 C B2 A4', from: 1,
    I: { ch: 'Ebadd9 | Bb/D | Cm7 | Absus2', on: ['harp=0 1 2 3 4 5 6 7', 'pad'], m: '- 8 | - 8 | - 4 G5 2 Bb5 2 | Eb6 8', mi: 'flute:.7' },
    A: { ch: 'Eb | Bb/D | Cm | Ab | Eb | Bb/D | Ab | Bb', m: j(sto, 'D6 4 Bb5 2 F5 2'), mi: 'flute, whistle:.5', on: ['harp=0 2 3 5 3 2 4 2', 'strings:.4', 'bass=R ~ 5 ~ 8 ~ 5 ~', 'kit:.8=' + sg] },
    A2: { like: 'A', ch: 'Eb | Bb/D | Cm | Ab | Eb | Bb/D | Ab Bb | Eb', m: j(sto.split(' | ').slice(0, 6).join(' | '), 'Ab5 2 C6 2 D6 2 F6 2 | Eb6 6 - 2'), mi: 'strings, flute:.6', c: 'G4 4 Bb4 4 | F4 4 Bb4 4 | Eb4 4 G4 4 | Ab4 4 C5 4 | G4 4 Bb4 4 | F4 4 D5 4 | C5 4 D5 4 | Eb5 6 - 2', ci: 'horn:.9', on: ['chop:.45=0 2 3 2 0 2 3 2', 'harp:.8=0 2 3 5 3 2 4 2', 'bass=R ~ 5 R 8 ~ 5 ~', 'kit=' + sg + ' k:x.......x.......'], fill: 'd:x..x..x.x.x.xxxx t:..........x.x... u:............x.xx', crash: 0.4 },
    B: { ch: 'Ab | Bb | Gm | Cm | Fm | Cm | Db | Bb', m: 'C6 3 Bb5 1 Ab5 2 Eb5 2 | D6 3 C6 1 Bb5 2 F5 2 | Bb5 2 D6 2 G5 4 | G5 2 C6 2 Eb6 4 | C6 3 Bb5 1 Ab5 2 F5 2 | G5 3 F5 1 Eb5 2 G5 2 | F5 2 Ab5 2 Db6 3 C6 1 | Bb5 4 D6 2 F5 2', mi: 'brass, strings+0:.8, horn-12', on: ['chop:.5=0 2 3 2 0 2 3 2 1 2 3 2 1 2 3 2', 'timpani:.6=R . . . R . . 5', 'drive:.7=R . R 8 . R 5 8', 'kit=' + sg + ' k:x.....x.x....... s:....x.......x...'], crash: 0.6 },
    A3: { like: 'A2', mi: 'fiddle, flute+12:.25, horn-12:.6', crash: 0.4 },
    C: { ch: 'Cm | Ab | Eb | Bb | Cm | Ab | Fm7 | Bb7sus4 Bb7', m: 'Eb5 4 G5 2 C5 2 | Eb5 6 C5 2 | Bb4 2 Eb5 2 G5 3 F5 1 | F5 6 D5 2 | G5 3 F5 1 Eb5 2 C5 2 | Ab5 3 G5 1 Eb5 4 | C5 2 F5 2 Ab5 2 C6 2 | Bb5 4 Ab5 2 F5 2', mi: 'horn, choir:.7', on: ['harp=0 1 2 3 4 5 6 7', 'choir:.35', 'bass=R ~ ~ ~ ~ ~ 5 ~', 'kit:.6=z:x.xxx.xxx.xxx.xx K:x...............'] },
    B2: { like: 'B', mi: 'strings, brass:.9, choir:.7, horn-12', crash: 0.7 },
    A4: { like: 'A2', mi: 'whistle, strings, celesta+12:.35', crash: 0.4 } };

  // ---------- Skyhook: harbour songs, only a mile further up. Squeezebox, ukulele, a bell on every rope ----------
  const hoo = 'F#5 2 A5 1 F#5 1 D5 2 F#5 2 | E5 2 G5 1 E5 1 C#5 2 E5 2 | D5 2 F#5 1 D5 1 B4 2 D5 2 | B4 1 D5 1 G5 2 F#5 1 E5 1 D5 2 | F#5 2 A5 1 F#5 1 D6 3 C#6 1 | B5 2 A5 1 G5 1 F#5 2 D5 2', hs = 'w:x...o...x...o.o. v:..o...o...o...o. z:x.x.x.x.x.x.x.x. k:x.......x.......';
  S.hook = { bpm: 120, vol: 1, room: 0.9, swing: 0.14, air: 'wind', airs: 0.03, form: 'I A A2 B A3 C B2 A4', from: 1,
    I: { ch: 'D | A7/C# | D | A7', on: ['uke=x . x x . x x .', 'bass=R . . . 5 . . .', 'kit:.8=' + hs], m: '- 8 | - 8 | - 4 F#5 2 A5 2 | G5 4 E5 4', mi: 'bell:.5' },
    A: { ch: 'D | A7/C# | Bm | G | D | G D | Em7 | A7', m: j(hoo, 'E5 1 F#5 1 G5 2 E5 2 B4 2 | C#5 3 D5 1 E5 2 A4 2'), mi: 'reeds', on: ['uke=x . x x . x x .', 'bass=R . . . 5 . a .', 'kit=' + hs] },
    A2: { like: 'A', ch: 'D | A7/C# | Bm | G | D | G D | Em7 A7 | D', m: j(hoo, 'E5 1 F#5 1 G5 2 E5 2 C#5 2 | D5 6 - 2'), mi: 'whistle, reeds/3:.6', c: 'A4 4 F#4 4 | G4 4 E4 4 | F#4 4 D4 4 | G4 4 B4 4 | A4 4 F#4 4 | G4 4 A4 4 | G4 4 E4 4 | F#4 6 - 2', ci: 'clarinet:.7', on: ['uke=x . x x . x x .', 'pizz:.7=0 . 2 . 1 . 3 .', 'bass=R . 5 . 8 . 5 .', 'kit=' + hs + ' b:....x.......x...'], fill: 'w:x...o...x.x.xoxo b:....x.......xxxx' },
    B: { ch: 'G | D/F# | Em | Bm | G | D/F# | E7 | A7', m: 'B5 3 A5 1 G5 2 D5 2 | A5 3 G5 1 F#5 2 D5 2 | G5 3 F#5 1 E5 2 B4 2 | D5 2 F#5 2 B5 4 | D6 3 B5 1 G5 2 B5 2 | A5 2 D6 2 F#5 4 | G#5 2 B5 2 E5 2 G#5 2 | A5 2 G5 2 E5 2 C#5 2', mi: 'fiddle, strings:.6', on: ['strings:.35', 'uke:.8=x . x x . x x .', 'harp:.6=0 2 3 5 3 2 4 2', 'bass=R ~ 5 . 8 ~ 5 .', 'kit=' + hs + ' b:....x.......x..o'], crash: 0.35 },
    A3: { like: 'A2', mi: 'clarinet, bell+12:.12, whistle:.4', crash: 0.25 },
    C: { ch: 'Bm | F#m | G | D | Bm | F#m | G | A7sus4 A7', m: 'D5 3 C#5 1 B4 2 F#4 2 | A4 6 C#5 2 | B4 2 D5 2 G5 3 F#5 1 | F#5 6 - 2 | F#5 3 E5 1 D5 2 B4 2 | C#5 3 B4 1 A4 4 | B4 2 D5 2 G5 2 B5 2 | A5 4 G5 2 E5 2', mi: 'ocarina, box+12:.4', on: ['harp=rise', 'pad', 'bass=R ~ ~ ~ 5 ~ ~ ~', 'kit:.6=z:x.x.x.x.x.x.x.x. w:........o.......'] },
    B2: { like: 'B', mi: 'reeds, fiddle:.8, horn-12:.7', crash: 0.5 },
    A4: { like: 'A2', mi: 'reeds, whistle+12:.25, pizz+12:.4' } };

  // ---------- The Last Dark: the rhyme again, very slowly, on a music box somebody left running ----------
  const las = 'F#5 2 D5 2 F#5 2 D5 2 | E5 2 C#5 2 B4 4 | D5 2 F#5 2 B5 3 A5 1 | A5 6 F#5 2 | G5 3 F#5 1 E5 2 B4 2 | F#5 3 E5 1 D5 4';
  S.last = { bpm: 72, vol: 1.05, room: 2, echo: 4, form: 'I A A2 B A3 C B2', from: 1,
    I: { ch: 'Bm | GM7 | Bm | F#sus4', on: ['glass:.6=0 . . 3 . . 2 .', 'pad'], m: '- 8 | - 8 | - 4 F#5 2 D5 2 | C#5 8', mi: 'box+12:.6' },
    A: { ch: 'Bm | F#m | G | D | Em | Bm | GM7 | F#7sus4 F#7', m: j(las, 'B4 2 D5 2 G5 2 F#5 2 | E5 4 A#4 4'), mi: 'box, box+12:.4', on: ['piano:.7=0 . 2 . 3 . 2 .', 'pad', 'bass=R ~ ~ ~ ~ ~ ~ ~'] },
    A2: { like: 'A', ch: 'Bm | F#m | G | D | Em | Bm | G F#7 | Bm', m: j(las, 'B4 2 D5 2 C#5 2 A#4 2 | B4 8'), mi: 'piano, box+12:.45', c: 'D4 8 | C#4 8 | D4 8 | F#4 8 | G4 8 | F#4 8 | D4 4 C#4 4 | D4 8', ci: 'cello', on: ['harp=0 2 3 5 3 2 4 2', 'strings:.4', 'bass=R ~ ~ ~ 5 ~ ~ ~', 'kit:.6=i:x.......o.......'] },
    B: { ch: 'G | A | F#m | Bm | G | A | D/F# | F#7', m: 'B5 3 A5 1 G5 2 D5 2 | C#6 3 B5 1 A5 2 E5 2 | A5 3 F#5 1 C#5 4 | D5 2 F#5 2 B5 4 | D6 3 C#6 1 B5 2 G5 2 | C#6 3 A5 1 E5 2 A5 2 | A5 3 F#5 1 D5 2 F#5 2 | E5 4 C#5 4', mi: 'strings, choir:.7', on: ['harp=0 2 3 5 4 5 3 2', 'choir:.35', 'bass=R ~ ~ ~ 5 ~ 8 ~', 'kit:.8=K:x..............o i:x.......o.......'], crash: 0.3 },
    A3: { like: 'A2', mi: 'ocarina, glass+12:.45' },
    C: { ch: 'Em | Bm | C | G | Em | Bm/D | C#m7b5 | F#7', m: 'E5 3 F#5 1 G5 4 | F#5 3 D5 1 B4 4 | C5 2 E5 2 G5 3 E5 1 | D5 8 | G4 2 B4 2 E5 3 D5 1 | D5 3 C#5 1 B4 4 | E5 2 G5 2 B5 2 G5 2 | F#5 4 E5 2 C#5 2', mi: 'cello, horn:.4', on: ['glass:.6=. . 4 . . 6 . 5', 'choir:.5', 'pad', 'bass=R ~ ~ ~ ~ ~ ~ ~'] },
    B2: { like: 'B', mi: 'choir, strings, box+12:.6, horn-12:.7', crash: 0.45 } };

  // ---------- The Night Porter: four thousand years of doing it properly. The rhyme, with everything behind it ----------
  const roll = 'k:x.....x.x..x.... s:....X.......xxXX t:........xx...... u:..........xx.... h:x.x.x.x.........', race = 'k:x...x...x...x... s:....X.......X..o h:xoxoxoxoxoxoxoxo', rock = 'k:x.....x.x..x.... s:....X.......X..o h:x.x.x.x.x.x.x.x.', drums = 'K:x..x..x.x..x..x. t:....o.......o.xx', gal = 'R R 8 R R R 5 8', run16 = '0 2 3 2 0 2 3 2 1 2 3 2 1 2 3 2';
  const ngt = 'F#5 1 D5 1 F#5 1 D5 1 E5 1 C#5 1 B4 2 | F#5 1 D5 1 F#5 1 A5 1 G5 1 F#5 1 E5 2 | D5 2 G5 2 B5 3 A5 1 | A5 3 F#5 1 C#5 4 | F#5 1 D5 1 F#5 1 B5 1 A5 1 F#5 1 D5 2 | E5 1 G5 1 B5 2 A5 1 G5 1 E5 2';
  S.porter = { bpm: 148, vol: 1, big: 1, top: -1, room: 1.3, form: 'I A A2 B C D A3 B2', from: 1,
    I: { ch: 'Bm | Bm | G | F#', m: 'F#5 1 D5 1 F#5 1 D5 1 E5 1 C#5 1 B4 2 | F#5 1 D5 1 F#5 1 D5 1 E5 1 C#5 1 B4 2 | G5> 4 B5> 4 | A#5> 4 C#6 2 F#5 2', mi: 'box+12, celesta', on: ['bell:.6=0 . . . 0 . . .', 'choir:.6', 'drive=R ~ ~ ~ R ~ ~ ~', 'kit=K:x.......x....... u:............xxxx r:x...x...x...x...'], crash: 0.5 },
    A: { ch: 'Bm | Bm Em | G | F#m | Bm | Em | G | F#7', m: j(ngt, 'B5 2 D6 2 B5 2 G5 2 | A#5 4 F#5 2 C#5 2'), mi: 'brass, box+12:.7', on: ['chop:.6=' + run16, 'organ:.4', 'drive=' + gal, 'kit=' + race], fill: roll, crash: 0.7 },
    A2: { like: 'A', ch: 'Bm | Bm Em | G | F#m | Bm | Em | G F#7 | Bm', m: j(ngt, 'B5 2 G5 2 A#5 2 C#6 2 | B5 6 - 2'), mi: 'strings, choir:.8, horn-12:.8', c: "B4' 1 B4' 1 - 1 B4' 1 - 2 D5 2 | B4' 1 B4' 1 - 1 B4' 1 - 2 G4 2 | B4' 1 B4' 1 - 1 B4' 1 - 2 D5 2 | A4' 1 A4' 1 - 1 A4' 1 - 2 C#5 2 | B4' 1 B4' 1 - 1 B4' 1 - 2 F#4 2 | G4' 1 G4' 1 - 1 G4' 1 - 2 B4 2 | D5 4 C#5 4 | D5 6 - 2", ci: 'brass, horn' },
    B: { ch: 'G | A | F#m | Bm | Em | Bm | C#7 | F#7', m: 'D6 3 B5 1 G5 2 B5 2 | C#6 3 A5 1 E5 2 A5 2 | A5 2 C#6 2 F#5 3 A5 1 | B5 6 F#5 2 | G5 2 B5 2 E6 3 D6 1 | D6 3 B5 1 F#5 4 | F5 2 G#5 2 C#6 2 B5 2 | A#5 4 C#6 2 E6 2', mi: 'strings, horn-12, brass-12:.7', on: ['harp=0 2 3 5 4 5 3 2', 'choir:.4', 'drive=' + gal, 'timpani:.7=R . . . R . . .', 'kit=' + rock], fill: roll, crash: 0.9 },
    C: { ch: 'D | A/C# | Bm | G | Em | Bm/D | C#m7b5 | F#7sus4 F#7', m: 'F#5 2 D5 2 F#5 2 D5 2 | E5 2 C#5 2 A4 4 | D5 2 F#5 2 B5 3 A5 1 | G5 6 D5 2 | E5 2 G5 2 B5 3 G5 1 | F#5 6 D5 2 | E5 2 G5 2 B5 2 G5 2 | F#5 4 A#4 4', mi: 'piano, box+12:.6, cello-12:.7', on: ['choir:.6', 'harp=rise', 'bass=R ~ ~ ~ 5 ~ ~ ~', 'kit:.7=K:x..............o i:x.......o....... r:x...x...x...x...'], fill: 'K:x..x..x.x.x.x.x. s:........o.o.xxxx' },
    D: { ch: 'Bm | C | Bm | C | Em | Bm | C | F#', m: "B4> 1 B4' 1 F#5> 2 B4' 1 B4' 1 D5> 2 | C5> 1 C5' 1 G5> 2 C5' 1 C5' 1 E5> 2 | D5> 1 D5' 1 B5> 2 F#5' 1 F#5' 1 D5> 2 | E5> 1 E5' 1 C6> 2 G5 4 | G5 3 F#5 1 E5 2 B4 2 | F#5 3 E5 1 D5 2 B4 2 | E5 2 G5 2 C6 2 G5 2 | A#5 4 C#6 2 F#5 2", mi: 'brass, organ', on: ['chop:.6=0 0 2 0 3 0 2 0', 'choir:.5', 'timpani=R . R . . R R .', 'drive=R R . R R . R R', 'kit=' + drums + ' s:....X.......X... r:x...x...x...x...'], fill: roll, crash: 0.8 },
    A3: { like: 'A2', mi: 'choir, brass, box+12:.7, horn-12', crash: 0.8 },
    B2: { like: 'B', mi: 'strings, choir, brass-12, strings+12:.35', crash: 1 } };
  // ---------- Growing up. One bar of held breath, then the same five notes climbing a step at a time over a bass that will not move. It is cut off by the fanfare ----------
  S.evolve = { bpm: 126, vol: 1, room: 1.3, form: 'I A', from: 1,
    I: { ch: 'D/A', m: 'D5 1 E5 1 F#5 1 A5 1 F#5 4', mi: 'celesta, box+12:.4', on: ['harp:.7=0 1 2 3 4 5 6 7 4 5 6 7 6 5 4 3', 'pad', 'choir:.35', 'glass:.5=. . 6 . . . 7 .'] },
    A: { ch: 'E/A | F#m/A | G/A', m: 'E5 1 F#5 1 G#5 1 B5 1 G#5 4 | F#5 1 G#5 1 A5 1 C#6 1 A5 4 | G5 1 A5 1 B5 1 D6 1 E6 2 F#6 2', mi: 'celesta, strings:.7, flute:.5', on: ['harp=0 1 2 3 4 5 6 7 4 5 6 7 6 5 4 3', 'strings:.55', 'choir:.7', 'cello:.7=R ~ ~ ~ ~ ~ ~ ~', 'timpani:.6=R . R . R R R R', 'kit=z:x.x.x.x.xxxxxxxx K:x.......x.......'], fill: 'z:xxxxxxxxxxxxxxxx K:x...x...x.x.xxxx s:----oooooooxxxxX q:x.......x.......' } };
  // and out the other side: a flourish, then something warm for as long as you want to look
  S.grown = { bpm: 126, vol: 1, room: 1.1, form: 'I A A2', from: 1,
    I: { ch: 'D G/D | A/C# D', m: "A4' .5 A4' .5 A4' 1 D5 2 F#5 1 A5 1 B5 2 | C#6 1 B5 1 C#6 1 E6 1 D6 4", mi: 'brass, strings:.8, bell+12:.35', on: ['timpani=R . R . R . R R', 'harp=0 1 2 3 4 5 6 7 4 5 6 7 8 7 6 5', 'choir:.6', 'kit=K:x.......x....... s:x.xxx...x.xxx.x. j:x.x.x.x.x.x.x.x.'], crash: 1 },
    A: { ch: 'D | A/C# | Bm7 | G | D/F# | G | Em7 A7 | D', m: 'F#5 3 A5 1 D6 4 | C#6 3 B5 1 A5 4 | B5 3 A5 1 F#5 2 D5 2 | G5 3 A5 1 B5 4 | A5 3 F#5 1 D5 2 F#5 2 | G5 2 B5 2 A5 2 G5 2 | E5 2 G5 2 A5 2 C#5 2 | D5 6 - 2', mi: 'strings, flute:.6', on: ['harp=0 1 2 3 4 3 2 1', 'pad', 'choir:.3', 'bass=R ~ ~ ~ 5 ~ ~ ~', 'kit:.6=j:x...x...x...x... k:x.......x.......'] },
    A2: { like: 'A', mi: 'ocarina, box+12:.4, strings/3:.45', on: ['harp=0 1 2 3 4 3 2 1', 'pad', 'cello:.5', 'bass=R ~ ~ ~ 5 ~ ~ ~', 'kit:.6=j:x...x...x...x... k:x.......x.......'] } };
})(globalThis.GK = globalThis.GK || {});

// Reads every score as a musician would before playing it: bars that do not add up, tune notes that grind against the chord, leaps that go nowhere, parts too low or too high. Run: node tests/scores.cjs [song]
const vm = require('vm'), fs = require('fs'), c = { console, Math, performance }; c.globalThis = c; vm.createContext(c); for (const f of ['mix', 'band', 'scores', 'scores2', 'scores3', 'scores4']) if (fs.existsSync(`js/${f}.js`)) vm.runInContext(fs.readFileSync(`js/${f}.js`, 'utf8'), c, { filename: f });
const { band: B, SCORES } = c.GK, N = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'], name = (m) => N[m % 12] + (Math.floor(m / 12) - 1); let bad = 0, only = process.argv[2]; const tunes = {};
for (const [id, S] of Object.entries(SCORES)) {
  if (only && id !== only) continue; S.id = id; let C; try { C = B.compile(S); } catch (e) { console.log(id, '!!', e.message); bad++; continue; }
  const say = (i, t) => { bad++; console.log(`${id} bar ${i + 1} (${C.bars[i].name}.${i - C.starts.filter((s) => s <= i).at(-1) + 1}): ${t}`); }, seen = new Set(); let steps = 0, all = 0, prev = null, home = 0, held = 0, lo = 200, hi = 0, notes = 0, first = [];
  C.bars.forEach((b, i) => {
    const lead = [...new Map(b.ev.filter((e) => e.lead).map((e) => [e.at + ':' + e.n, e])).values()], who = lead[0]?.n, L = lead.filter((e) => e.n === who).sort((x, y) => x.at - y.at); if (i < C.starts[1] + 4 && i >= (S.from ? C.starts[1] : 0)) first.push(...L.map((e) => e.m % 12));
    notes += b.ev.length;
    for (const e of L) {
      const c = b.chords.findLast((x) => x.at <= e.at + 0.05), rel = ((e.m - c.r) % 12 + 12) % 12, inC = c.pcs.includes(e.m % 12), rub = c.pcs.filter((p) => (e.m - p + 24) % 12 === 1 && p !== c.pcs.at(-1) || (e.m - p + 24) % 12 === 11 && c.r !== p), tag = b.name + i + e.at; lo = Math.min(lo, e.m); hi = Math.max(hi, e.m);
      if (e.len >= 2) { held++; home += inC; } const sectionKey = `${C.bars[i].name[0]}${i - C.starts.filter((s) => s <= i).at(-1)}${e.at}${e.m}`; if (seen.has(sectionKey)) { prev = e.m; continue; } seen.add(sectionKey);
      if (e.len >= 2 && !inC && ((e.m - c.r + 24) % 12 === 1 || c.pcs.some((p) => (e.m - p + 24) % 12 === 1) && e.len > 2)) say(i, `${name(e.m)} for ${e.len} grinds on ${c.n}`);
      else if (e.len >= 3 && !inC && ![2, 9, 5].includes(rel)) say(i, `${name(e.m)} for ${e.len} is outside ${c.n}`);
      if (prev !== null) { all++; steps += Math.abs(e.m - prev) <= 4; if (Math.abs(e.m - prev) > 12 && !C.starts.includes(i)) say(i, `leap ${name(prev)} to ${name(e.m)}`); } prev = e.m;
    }
    // two held lines a semitone apart, near each other
    const H = b.ev.filter((e) => e.n !== 'kit' && e.len >= 2 && B.instruments[e.n].held); for (const x of H) for (const y of H) { const d = Math.abs(x.m - y.m); if (x.m < y.m && (d === 1 || d === 13 && y.lead) && Math.min(x.at + x.len, y.at + y.len) - Math.max(x.at, y.at) >= 2) { const k = `${b.name[0]}${name(x.m)}${name(y.m)}${b.chords[0].n}${i - C.starts.filter((s) => s <= i).at(-1)}`; if (!seen.has(k)) { seen.add(k); say(i, `${x.n} ${name(x.m)} rubs ${y.n} ${name(y.m)} over ${b.chords.map((c) => c.n).join(' ')}`); } } }
    for (const e of b.ev) if (e.n !== 'kit' && (e.m < 26 || e.m > 101)) { const k = e.n + e.m; if (!seen.has(k)) { seen.add(k); say(i, `${e.n} asked for ${name(e.m)}`); } }
  });
  tunes[id] = first.slice(0, 14).map((m, i, a) => (i ? (m - a[i - 1] + 18) % 12 - 6 : 0)).slice(1).join(',');
  console.log(`${id.padEnd(9)} ${C.bars.length} bars, ${Math.round(C.bars.length * C.len)} s, then round again from bar ${C.from + 1}. ${notes} notes, ${C.need.length} sounds. Tune ${name(lo)} to ${name(hi)}, ${Math.round(100 * steps / all)}% small steps, ${Math.round(100 * home / held)}% of long notes in the chord`);
}
const T = Object.entries(tunes); for (const [a, x] of T) for (const [b, y] of T) if (a < b && x && x.slice(0, 14) === y.slice(0, 14)) { bad++; console.log('same opening', a, b); }
console.log(bad, 'to look at'); process.exitCode = bad ? 1 : 0;

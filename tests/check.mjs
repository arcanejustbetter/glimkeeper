// Map integrity plus a battle simulation for balance. Run: node tests/check.mjs
import '../js/data.js'; import '../js/data2.js'; import '../js/battle.js'; import '../js/maps.js'; import '../js/world.js'; import '../js/data3.js'; import '../js/signature.js'; import '../js/fx.js'; import '../js/story.js'; import '../js/story2.js'; import '../js/roost.js';
const G = globalThis.GK; let bad = 0; const fail = (m) => { bad++; console.log('FAIL', m); };
for (const [id, m] of Object.entries(G.MAPS)) {
  m.t.forEach((r, i) => r.length === m.t[0].length || fail(`${id} row ${i} is ${r.length}, want ${m.t[0].length}`));
  const who = G.PEOPLE.filter((p) => p.m === id), pos = new Set(who.filter((p) => !p.moved && !p.mon).map((p) => p.x + ',' + p.y));
  const at = (x, y) => { const c = m.t[y]?.[x]; return pos.has(x + ',' + y) ? '#' : c === '1' || c === '2' ? 's' : c; }, ok = (x, y) => at(x, y) && (at(x, y) === 'G' || !G.SOLID.has(at(x, y)));
  const ex = Object.entries(m.exits), [sx, sy] = ex[0][0].split(',').map(Number), seen = new Set([sx + ',' + sy]), q = [[sx, sy]];
  while (q.length) { const [x, y] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + a) + ',' + (y + b); if (!seen.has(k) && ok(x + a, y + b)) { seen.add(k); q.push([x + a, y + b]); } } }
  for (const [k, e] of ex) { seen.has(k) || fail(`${id} exit ${k} unreachable`); const d = G.MAPS[e[0]]; const t = d.t[e[2]]?.[e[1]]; (t && !G.SOLID.has(t)) || fail(`${id} exit ${k} lands on ${t}`); }
  const near = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => seen.has((x + a) + ',' + (y + b)) || (at(x + a, y + b) === 'T' && seen.has((x + a * 2) + ',' + (y + b * 2))));
  for (const p of who) { const c = m.t[p.y]?.[p.x]; if (!c || G.SOLID.has(c)) fail(`${id} ${p.id} stands on ${c}`); else if (!p.moved && !near(p.x, p.y)) fail(`${id} ${p.id} cannot be reached`); if (m.t[p.y + 1]?.[p.x] === 'R') fail(`${id} ${p.id} is hidden behind a roof`); for (const k in m.exits) if (k === p.x + ',' + p.y) fail(`${p.id} blocks an exit`); }
  for (const i of G.PICKUPS) if (i[0] === id && m.t[i[2] + 1]?.[i[1]] === 'R') fail(`pickup ${i} is hidden behind a roof`);
  for (const i of G.PICKUPS) if (i[0] === id && !seen.has(i[1] + ',' + i[2])) fail(`pickup ${i} on ${m.t[i[2]]?.[i[1]]}`);
  m.t.forEach((r, y) => [...r].forEach((c, x) => { if ('LJUZPS'.includes(c) && !near(x, y)) fail(`${id} ${c} at ${x},${y} cannot be used`); }));
  for (const w of m.wild || []) if (!G.SPECIES[w[0]]) fail(`${id} wild ${w[0]}`);
  for (const k in G.SIGNS) { const [a, x, y] = k.split(','); if (a === id && m.t[y]?.[x] !== 'S') fail(`sign ${k}`); }
  m.t.forEach((r, y) => [...r].forEach((c, x) => { if (G.GRASS.has(c) && !seen.has(x + ',' + y)) fail(`${id} grass ${x},${y} unreachable`); }));
}
for (const [k, s] of Object.entries(G.SPECIES)) {
  s.m.forEach(([, mv]) => G.MOVES[mv] || fail(`${k} move ${mv}`)); if (!s.sig) { fail(`${k} has no move of its own`); continue; }
  const same = s.m.filter((x) => x[0] === s.sig[0] && x[1] !== s.sig[1] && x[0] > 1); if (same.length) fail(`${k} learns two moves at level ${s.sig[0]}`);
  if (s.grow && s.sig[0] >= s.grow[1]) fail(`${k} grows before learning its own move`); if (!G.STANCE[k]) fail(`${k} has no stance`);
}
for (const k in G.MOVES) { if (!G.FX[k]) fail(`${k} has no effect`); try { const c = G.script(k); if (c.hit > c.end) fail(`${k} lands after it ends`); } catch (e) { fail(e.message); } }
{ const n = Object.values(G.MOVES).filter((m) => m.sig).map((m) => m.n); if (new Set(n).size !== n.length) fail('two signature moves share a name'); console.log(n.length, 'signature moves,', Object.keys(G.MOVES).length, 'moves in all'); }

for (const [id, c] of G.covered) if ('JLSPUZGDMKAT:b12'.includes(c) && !(c === ':')) fail(`the ${id} Roost is built over ${c}`);
for (const i of G.PICKUPS) if (G.MAPS[i[0]].t[i[2]][i[1]].match(/[RHD]/)) fail(`pickup ${i} is under a house`);
// A reasonable player: guards big hits, uses the best affordable move, heals when low.
const play = (party, foes, kind, smart = 1, salves = 2) => {
  const b = new G.Battle({ party, foes, kind, smart: kind === 'warden' ? 1 : 0 });
  for (let n = 0; n < 200 && !b.over; n++) {
    if (b.mustSwap) { b.turn({ swap: party.findIndex((m) => m.hp > 0) }); continue; }
    const mv = G.known(b.ally).filter((k) => G.MOVES[k].cost <= b.a.glow), I = b.intent, max = G.stats(b.ally).hp;
    if (smart && I.k === 'move' && G.MOVES[I.move].cost >= 3 && !b.f.daze) { b.turn({ guard: 1 }); continue; }
    if (salves && b.ally.hp < max * 0.3) { salves--; b.turn({ item: 'salve', target: b.ai }); continue; }
    const sc = (k) => { const m = G.MOVES[k]; return m.heal ? (b.ally.hp < max * 0.4 ? 200 : 0) : (m.pow || 0) * (m.hits || 1) * G.eff(m.el, G.SPECIES[b.foe.sp].el) / (1 + m.cost * 0.1); };
    b.turn({ move: mv.sort((x, y) => sc(y) - sc(x))[0] });
  }
  return b;
};
const rate = (label, mine, foes, kind, smart = 1) => {
  let w = 0, t = 0; const N = 600;
  for (let i = 0; i < N; i++) { const b = play(mine.map((x) => G.make(...x)), foes.map((x) => G.make(...x)), kind, smart); if (b.over === 'win') w++; t += b.turnNo; if (!b.over) fail(label + ' never ended'); }
  console.log(label.padEnd(34), 'win', String(Math.round(w / N * 100)).padStart(3) + '%', 'turns', (t / N).toFixed(1));
};
const F = (id) => { let t; const g = { has: () => 0, say: () => {}, fight: (x) => { t = x; return 'lose'; } }; const p = G.PEOPLE.find((q) => q.id === id); p.talk({ ...g, has: (f) => f === 'k_c4' }); return new Promise((r) => setTimeout(() => r(t), 0)); };
const line = { kilnub: ['kilnub', 'kilnarch', 'kilnossus'], belbrine: ['belbrine', 'knellcrab', 'carillobster'], thatchet: ['thatchet', 'ricklord', 'barnemoth'] };
for (const s in line) {
  const f = (l) => line[s][l >= 30 ? 2 : l >= 12 ? 1 : 0];
  for (const [id, l, ...mates] of [['tamsin', 8, 'pennip'], ['ignace', 12, 'pennip', 'cobblet'], ['wren', 15, 'geodger', 'pennip'], ['odalys', 22, 'ocarowl', 'geodger', 'surfleece'], ['thorne', 26, 'pennyfox', 'kettledrone', 'geodger'], ['isaura', 30, 'quillbat', 'guineafox', 'geodger'], ['brannoch', 34, 'scrivampire', 'fungrove', 'eiderdrake'], ['safiya', 38, 'scrivampire', 'saltamander', 'eiderdrake'], ['ashby', 42, 'glassowary', 'halitor', 'kelpaladin']]) rate(`${s} ${id} L${l}`, [[f(l), l], ...mates.map((m) => [m, l - 1])], await F(id), 'warden');
  rate(s + ' Gloamaw', [[f(17), 17], ['geodger', 16], ['ocarowl', 16]], [['gloamaw', 20]], 'boss'); rate(s + ' Gloamaw, never guards', [[f(17), 17], ['geodger', 16], ['ocarowl', 16]], [['gloamaw', 20]], 'boss', 0);
}
console.log(bad ? bad + ' problems' : 'maps and data clean'); process.exit(bad ? 1 : 0);

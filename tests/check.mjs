// Is every map whole, is everybody reachable, does every move work. Run: node tests/check.mjs
import '../js/data.js'; import '../js/data2.js'; import '../js/battle.js'; import '../js/maps.js'; import '../js/world.js'; import '../js/far.js'; import '../js/lands.js'; import '../js/roads.js'; import '../js/data4.js'; import '../js/data3.js'; import '../js/data5.js'; import '../js/grow.js'; import '../js/types.js'; import '../js/signature.js'; import '../js/fx.js'; import '../js/story.js'; import '../js/keepers.js'; import '../js/story3.js'; import '../js/story2.js'; import '../js/roost.js';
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
  m.t.forEach((r, y) => [...r].forEach((c, x) => { if (G.GRASS.has(c) && !seen.has(x + ',' + y) && !pos.has(x + ',' + y)) fail(`${id} grass ${x},${y} unreachable`); }));
}
for (const [k, s] of Object.entries(G.SPECIES)) {
  s.m.forEach(([, mv]) => G.MOVES[mv] || fail(`${k} move ${mv}`)); if (!s.sig) { fail(`${k} has no move of its own`); continue; }
  const same = s.m.filter((x) => x[0] === s.sig[0] && x[1] !== s.sig[1] && x[0] > 1); if (same.length) fail(`${k} learns two moves at level ${s.sig[0]}`); if (new Set(s.m.filter((x) => x[0] > 1).map((x) => x[0])).size !== s.m.filter((x) => x[0] > 1).length) fail(`${k} learns two moves at once`); if (s.el2 === s.el || !G.EL[s.el]) fail(`${k} has odd types`);
  if (s.grow && s.sig[0] >= s.grow[1]) fail(`${k} grows before learning its own move`); if (!G.STANCE[k]) fail(`${k} has no stance`);
}
for (const k in G.MOVES) { if (!G.FX[k]) fail(`${k} has no effect`); try { const c = G.script(k); if (c.hit > c.end) fail(`${k} lands after it ends`); } catch (e) { fail(e.message); } }
{ const n = Object.values(G.MOVES).filter((m) => m.sig).map((m) => m.n); if (new Set(n).size !== n.length) fail('two signature moves share a name'); console.log(n.length, 'signature moves,', Object.keys(G.MOVES).length, 'moves in all'); }

for (const [id, c] of G.covered) if ('JLSPUZGDMKAT:b12'.includes(c) && !(c === ':')) fail(`the ${id} Roost is built over ${c}`);
for (const i of G.PICKUPS) if (G.MAPS[i[0]].t[i[2]][i[1]].match(/[RHD]/)) fail(`pickup ${i} is under a house`);
// How hard it all is lives in tests/road.cjs
console.log(bad ? bad + ' problems' : 'maps and data clean'); process.exit(bad ? 1 : 0);

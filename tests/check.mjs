// Map integrity plus a battle simulation for balance. Run: node tests/check.mjs
import '../js/data.js'; import '../js/battle.js'; import '../js/maps.js';
const G = globalThis.GK; let bad = 0; const fail = (m) => { bad++; console.log('FAIL', m); };
for (const [id, m] of Object.entries(G.MAPS)) {
  m.t.forEach((r, i) => r.length === m.t[0].length || fail(`${id} row ${i} is ${r.length}, want ${m.t[0].length}`));
  const at = (x, y) => m.t[y]?.[x], ok = (x, y) => at(x, y) && (at(x, y) === 'G' || !G.SOLID.has(at(x, y)));
  const ex = Object.entries(m.exits), [sx, sy] = ex[0][0].split(',').map(Number), seen = new Set([sx + ',' + sy]), q = [[sx, sy]];
  while (q.length) { const [x, y] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + a) + ',' + (y + b); if (!seen.has(k) && ok(x + a, y + b)) { seen.add(k); q.push([x + a, y + b]); } } }
  for (const [k, e] of ex) { seen.has(k) || fail(`${id} exit ${k} unreachable`); const d = G.MAPS[e[0]]; const t = d.t[e[2]]?.[e[1]]; (t && !G.SOLID.has(t)) || fail(`${id} exit ${k} lands on ${t}`); }
  m.t.forEach((r, y) => [...r].forEach((c, x) => { if (G.GRASS.has(c) && !seen.has(x + ',' + y)) fail(`${id} grass ${x},${y} unreachable`); }));
}
for (const [k, s] of Object.entries(G.SPECIES)) s.m.forEach(([, mv]) => G.MOVES[mv] || fail(`${k} move ${mv}`));

// A reasonable player: guards big hits, uses the best affordable move, heals when low.
const play = (party, foes, kind, smart = 1, salves = 2) => {
  const b = new G.Battle({ party, foes, kind });
  for (let n = 0; n < 200 && !b.over; n++) {
    if (b.mustSwap) { b.turn({ swap: party.findIndex((m) => m.hp > 0) }); continue; }
    const mv = G.movesAt(b.ally.sp, b.ally.lvl).filter((k) => G.MOVES[k].cost <= b.a.glow), I = b.intent, max = G.stats(b.ally).hp;
    if (smart && I.k === 'move' && G.MOVES[I.move].cost >= 3 && !b.f.daze) { b.turn({ guard: 1 }); continue; }
    if (salves && b.ally.hp < max * 0.3) { salves--; b.turn({ item: 'salve', target: b.ai }); continue; }
    const sc = (k) => { const m = G.MOVES[k]; return m.heal ? (b.ally.hp < max * 0.4 ? 200 : 0) : (m.pow || 0) * G.eff(m.el, G.SPECIES[b.foe.sp].el) / (1 + m.cost * 0.1); };
    b.turn({ move: mv.sort((x, y) => sc(y) - sc(x))[0] });
  }
  return b;
};
const rate = (label, mine, foes, kind, smart = 1) => {
  let w = 0, t = 0; const N = 600;
  for (let i = 0; i < N; i++) { const b = play(mine.map((x) => G.make(...x)), foes.map((x) => G.make(...x)), kind, smart); if (b.over === 'win') w++; t += b.turnNo; if (!b.over) fail(label + ' never ended'); }
  console.log(label.padEnd(34), 'win', String(Math.round(w / N * 100)).padStart(3) + '%', 'turns', (t / N).toFixed(1));
};
for (const s of ['kilnub', 'belbrine', 'thatchet']) {
  rate(s + ' L5 v wild L5', [[s, 5]], [['rushlin', 5]], 'wild');
  rate(s + ' v Tamsin', [[s, 8], ['puddlark', 7]], [['puddlark', 7], ['rushlin', 8]], 'keeper');
  const g = G.SPECIES[s].grow[0];
  rate(g + ' v Ignace', [[g, 12], ['puddlark', 10], ['cobblet', 10]], [['cobblet', 11], ['geodger', 12], ['sootmoth', 13]], 'keeper');
  rate(g + ' v Wren', [[g, 15], ['geodger', 14], ['puddlark', 13]], [['surfleece', 15], ['pennip', 15], ['ocarowl', 16]], 'keeper');
  rate(g + ' v Gloamaw', [[g, 17], ['geodger', 16], ['ocarowl', 16]], [['gloamaw', 20]], 'boss');
  rate(g + ' v Gloamaw, never guards', [[g, 17], ['geodger', 16], ['ocarowl', 16]], [['gloamaw', 20]], 'boss', 0);
}
console.log(bad ? bad + ' problems' : 'maps and data clean'); process.exit(bad ? 1 : 0);

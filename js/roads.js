// Lays the grown-up places from js/lands.js over the old small ones: ground, doors, ways out, what is wild there and how strong.
// Loaded after js/world.js and before js/data3.js. People are moved to match by js/keepers.js.
(function (G) {
  const M = G.MAPS, L = G.LANDS, at = (k) => k.split(',').map(Number);
  // levels in the grass, from the way in to the far end
  G.WILDS = { marsh: [3, 8], hollow: [10, 14], gale: [15, 20], toll: [26, 31], wood: [31, 36], pass: [36, 41], under: [40, 45], salt: [42, 46], glass: [45, 49], mile: [49, 53], briar: [57, 61], court: [62, 65], cinder: [66, 70], storm: [71, 74], last: [75, 78] };
  // how far a Glim can grow before the next light is lit. Nothing on the road can be out-levelled, only out-played
  G.CAPS = [['marsh', 11, 'the Reedmarsh beacon burns'], ['hollow', 17, 'the Kiln Hollow beacon burns'], ['gale', 23, 'the Galehead beacon burns'], ['end', 25, 'the great lamp burns'], ['brass', 29, 'the Brasswick lamp burns'], ['wex', 34, 'the Wexmoor lamp burns'], ['fold', 39, 'the Lanternfold lamp burns'], ['cairn', 44, 'the Highcairn lamp burns'], ['k_c4', 49, 'the Glassworks is shut'], ['dun', 51, 'the Dunmarrow lamp burns'], ['vesper', 56, 'Vesper is free'], ['moth', 62, 'the Mothlight lamp burns'], ['court', 66, 'the drowned beacon burns'], ['wyrm', 71, 'the Wyrmrest lamp burns'], ['hook', 75, 'the Skyhook lamp burns']];
  G.GLOAMAW = 21;
  G.limit = (has) => G.CAPS.find(([f]) => !has(f)) || ['', G.TOP, ''];
  // wardens hear who you are bringing: a party of rare ones is met a level higher, and the thing in the lamp room feeds on it
  G.wary = (party, boss) => { const n = party.filter((m) => G.SPECIES[m.sp].rare || G.SPECIES[m.sp].rank).length; return n > 1 ? (boss ? n : 1) : 0; };
  const H = [['WwwTTwwwwwW', 'WwwwwwwwBwW', 'WwwwwwwwBwW'], ['WwwwwwwTTwW', 'WBwwwwwwwwW', 'WBwwwwwwwwW'], ['WBwBwwwTwwW', 'WwwwwwwTwwW', 'WwwwwwwwwwW'], ['WTTwwwwwBwW', 'WwwwwwwwBwW', 'WwwTTwwwwwW']];
  let n = 0;
  for (const [id, l] of Object.entries(L)) {
    const m = M[id], [dx, dy] = l.off || [0, 0], old = m.exits; m.t = l.t; m.exits = {};
    if (l.off) { // a town keeps its old middle, so its doors only shift
      for (const [k, e] of Object.entries(old)) if (M[e[0]]?.inside) { const [x, y] = at(k); m.exits[`${x + dx},${y + dy}`] = e; }
      for (const r in M) for (const k in M[r].exits) { const e = M[r].exits[k]; if (M[r].inside && e[0] === id) { e[1] += dx; e[2] += dy; } }
      m.doors = (m.doors || []).map(([r, x, y]) => [r, x + dx, y + dy]); m.arrive = l.home; m.gates = l.gates; delete m.gate;
      for (const [r, x, y] of l.rooms) { const room = `${id}_${r}`; m.exits[`${x},${y - 1}`] = [room, 5, 6]; m.doors.push([r, x, y]); const kit = G.INDOORS[r]; M[room] = { n: r === 'hall' ? `${m.n} hall` : kit ? kit[0] : 'A house', mood: m.mood === 'vesper' ? 'city' : 'town', inside: 1, t: ['WWWWWWWWWWW', 'WVVWWOWWVVW', 'WwwwwwwwwwW', ...(kit ? kit[1] : H[n++ % 4]), 'WwwwwwwwwwW', 'WWWWWDWWWWW'], exits: { '5,7': [id, x, y] } }; }
    } else {
      m.gates = l.gates || Object.fromEntries(l.t.flatMap((r, y) => [...r].map((c, x) => (c === 'G' ? [`${x},${y}`, id] : 0)).filter(Boolean)));
      const [lo, hi] = G.WILDS[id]; m.wild = m.wild.map((w) => [w[0], w[1], lo, hi]); const grass = l.t.join('').replace(/[^,ghy]/g, '').length; m.motes = Math.round(Math.min(64, 12 + grass / 26));
    }
    for (const [k, e] of Object.entries(l.exits)) { const [to, mine, ...rest] = e; if (typeof mine === 'number') { m.exits[k] = e; const back = M[to]?.exits; for (const q in back) if (back[q][0] === id) { back[q][1] = l.arrive[to][0]; back[q][2] = l.arrive[to][1]; } } else m.exits[k] = [to, ...L[to].arrive[mine], ...rest]; }
  }
  // how deep into a place somewhere is, 0 at the way in and 1 at the far end
  const DEEP = {}, IN = { marsh: 'saltmere', hollow: 'marsh', gale: 'saltmere', toll: 'brass', wood: 'wex', pass: 'fold', under: 'cairn', salt: 'brass', glass: 'dun', mile: 'brass', briar: 'ferry', court: 'moth', cinder: 'court', storm: 'wyrm', last: 'hook' };
  G.depth = (id, x, y) => {
    let D = DEEP[id]; if (!D) { const t = M[id].t, q = [L[id].arrive[IN[id]]]; D = DEEP[id] = { max: 1, [q[0]]: 0 }; for (let i = 0; i < q.length; i++) { const [a, b] = q[i], d = D[a + ',' + b]; D.max = Math.max(D.max, d); for (const [i2, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = a + i2, Y = b + j, k = X + ',' + Y, c = t[Y]?.[X]; if (!c || k in D || c === 'G' || (G.SOLID.has(c) && c !== '~') || c === '~') continue; D[k] = d + 1; q.push([X, Y]); } } }
    return Math.min(1, (D[x + ',' + y] ?? D.max / 2) / D.max);
  };
  G.wildLevel = (id, x, y, lo, hi) => (L[id] ? Math.max(1, Math.round(lo + (hi - lo) * G.depth(id, x, y) + Math.random() * 2 - 1)) : lo + Math.floor(Math.random() * (hi - lo + 1)));
})(globalThis.GK = globalThis.GK || {});

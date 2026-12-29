// Turns the lines in js/data5.js and js/data6.js into species: who grows into whom, at what level, how strong, and with which moves. Loaded after js/data3.js.
(function (G) {
  const S = G.SPECIES, KIT = { ember: 'kilnblast flare cinder', tide: 'undertow sluice spring', moss: 'haymaker coil overrun', gale: 'squall slip gyre', stone: 'landfall rockslip scree', lumen: 'beam noon', gloam: 'nightfall hush' }, after = {};
  for (const [, low, high, a, b, list] of G.EVOLVE) for (const row of list.trim().split('\n')) {
    const [l, r] = row.split('||'), [from, id, n, own, look, d] = l.split('|'), [mv, cost, say, fx] = r.split('|'), p = S[from]; if (!p) throw Error('nothing called ' + from); if (S[id]) throw Error('two called ' + id); const rare = !!p.rare, at = rare ? high : low, P = rare ? b : a, sum = p.s.reduce((x, y) => x + y);
    const x = {}, [glow, pow, ...bits] = cost.split(' '); for (const t of bits) { const g = t.match(/^([+-])([ads])(\d)$/); if (g) (x[g[1] === '+' ? 'up' : 'down'] ??= {})[{ a: 'atk', d: 'def', s: 'spd' }[g[2]]] = +g[3]; else if (t[0] === 'b') x.burn = +t.slice(1); else if (t === 'z') x.daze = 1; else if (t[0] === 'h') x.heal = +t.slice(1); else if (t[0] === 'r') x.drain = +t.slice(1); else if (t[0] === 'x') x.hits = +t.slice(1); else if (t === 'p') x.pierce = 1; else if (t === 'f') x.first = 1; else if (t === 's') x.steal = 1; else throw Error(`${id}: ${t}`); }
    // keeps everything the smaller one knew, and is good for one or two bigger things
    const m = p.m.map((q) => [...q]), knows = new Set(m.map((q) => q[1])); let lv = at + 6; for (const k of KIT[p.el].split(' ')) if (!knows.has(k) && m.length < 8) { while (m.some((q) => q[0] === lv)) lv++; m.push([Math.min(79, lv), k]); lv += 7; } let sig = Math.min(80, at + (at > 70 ? 0 : 2)); while (m.some((q) => q[0] === sig)) sig++;
    S[id] = { n, el: p.el, s: p.s.map((v, i) => Math.round(P * v / sum) + (i ? 0 : 1)), wide: rare ? 0.06 : 0.1, where: '', from, d, m: m.sort((q, w) => q[0] - w[0]), ...(rare ? { rare: 1 } : {}), big: 1 }; p.grow = [id, at];
    G.NEW[id] = { map: G.NEW[from]?.map, rare, act: G.NEW[from]?.act || 'lunge 1', own, look: look.split(' '), sig: [sig, mv, +glow, +pow, x, say, fx], grown: 1 }; after[from] = id;
  }
  const line = (k) => (after[k] ? [k, ...line(after[k])] : [k]); G.ORDER = G.ORDER.flatMap(line);
})(globalThis.GK = globalThis.GK || {});

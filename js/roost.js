// The Roost: a place to rest, swap and stock up, the same wherever you find one. Also everything that can be bought, and when it starts being sold.
(function (G) {
  // `from` is the story step that puts it on the shelf. `lamp` is how much luck a lamp brings.
  G.ITEMS = {
    lamp: { n: 'Glimlamp', d: 'A small lamp for a wild Glim to live in. Throw one in battle to catch it.', price: 10, lamp: 1 },
    brasslamp: { n: 'Brass Glimlamp', d: 'Polished and warm. One and a half times the luck.', price: 35, lamp: 1.5, from: 'sailed' },
    silverlamp: { n: 'Silver Glimlamp', d: 'Wild Glims can see it from miles off. Twice the luck.', price: 80, lamp: 2, from: 'fold' },
    starlamp: { n: 'Star Glimlamp', d: 'There is a real one in there. Three times the luck.', price: 160, lamp: 3, from: 'dun' },
    salve: { ...G.ITEMS.salve }, deep: { ...G.ITEMS.deep, from: 'sailed' }, sun: { n: 'Sun salve', d: 'Restores one Glim to full health.', price: 140, heal: 999, from: 'cairn' },
    rekindle: { ...G.ITEMS.rekindle }, dawn: { ...G.ITEMS.dawn, from: 'sailed' },
    balm: { n: 'Cool balm', d: 'Puts out a burn, and keeps your Glim from burning again this battle.', price: 15, cure: 'burn' },
    salts: { n: 'Sharp salts', d: 'Clears a daze, and keeps your Glim steady for the rest of the battle.', price: 15, cure: 'daze' },
    tonic: { n: 'Clear tonic', d: 'Does both, and undoes anything that has been lowered.', price: 45, cure: 'all', from: 'sailed' },
    oil: { ...G.ITEMS.oil }, chime: { n: 'Quiet chime', d: 'Every lamp you throw is a third luckier for this whole battle.', price: 30, chime: 1 }, match: G.ITEMS.match,
  };
  G.SHELVES = [['Glimlamps', (I) => I.lamp], ['Health', (I) => I.heal || I.revive], ['Cures', (I) => I.cure], ['For battle', (I) => I.glow || I.chime]];
  G.sold = (has) => Object.keys(G.ITEMS).filter((k) => !G.ITEMS[k].key && (!G.ITEMS[k].from || has(G.ITEMS[k].from)));

  const M = G.MAPS, P = G.PEOPLE;
  // wild country gets Roosts too: the corner of the house. Its door opens onto the road
  const OUT = { marsh: [9, 11, 'Hob', 'Sedge', 'Mind the wet floor. It is always wet.'], gale: [12, 14, 'Nerys', 'Gull', 'Hold the door, or the wind has it.'], toll: [26, 5, 'Tolly', 'Penn', 'Half way to anywhere. Sit down.'], wood: [18, 27, 'Alder', 'Moth', 'You came through the trees? In the dark? Sit.'], pass: [14, 19, 'Brida', 'Flint', 'Boots off, frost out, fire is there.'], salt: [20, 10, 'Zafi', 'Dune', 'Shade, water, and a chair. In that order.'], mile: [42, 5, 'Wrack', 'Kittiwake', 'You have about an hour before the road goes under.'], briar: [50, 46, 'Bramwell', 'Rosehip', 'We are the only house in this wood that is just a house. Come in, come in.'], cinder: [52, 48, 'Aska', 'Ember', 'That is not thunder, it is the floor. Sit, sit.'], storm: [67, 42, 'Fleece', 'Mizzle', 'It is a cloud, but it is a very well made cloud.'] };
  const LOOKS = [['#d8604a', '#5a3324', '#f0c8a0'], ['#d8604a', '#e6e0dc', '#a8714c'], ['#d8604a', '#2c2430', '#8a5a3c'], ['#d8604a', '#c98a2e', '#e8b088']], SELL = [['#3f8a8a', '#7a4a2a', '#e8b088'], ['#3f8a8a', '#2c2430', '#c98d68'], ['#3f8a8a', '#e8c46a', '#f0c8a0'], ['#3f8a8a', '#a8444a', '#a8714c']];
  const INSIDE = ['WWWWWWWWWWW', 'WVVWWOWWVVW', 'WwwwwwwwwwW', 'WBwwTTTwwwW', 'WwwwwwwwTTW', 'WBwwwwwwwwW', 'WwwwwwwwwwW', 'WWWWWDWWWWW'];
  const talk = (n, line) => async (g) => { const k = await g.ask(n, line, ['Rest my Glims', 'Swap Glims', 'Nothing, thank you']); if (k === 0) await g.rest(n); else if (k === 1) await g.roost(); };
  let n = 0;
  const open = (id, room, healer, seller, line) => {
    M[room].t = [...INSIDE]; for (let i = P.length; i--;) if (P[i].m === room) P.splice(i, 1); const i = n++ % 4;
    P.push({ id: room + '_h', m: room, x: 5, y: 2, dir: 'd', look: LOOKS[i], n: healer, talk: talk(healer, line) }, { id: room + '_s', m: room, x: 8, y: 3, dir: 'd', look: SELL[i], n: seller, talk: async (g) => { await g.say(seller, g.has('dun') ? 'Star lamps are in. Do not ask how.' : g.has('fold') ? 'We have silver lamps now. They go quickly.' : g.has('sailed') ? 'Brass lamps, fresh off the boat. Luckier than the plain ones.' : 'Glimlamps, salves, something for burns. Never go out without lamps.'); await g.shop('roost'); } });
  };
  for (const [id, [x0, y0, a, b, line]] of Object.entries(OUT)) {
    const [x, y] = G.LANDS?.[id].inn || [x0, y0];
    const g = M[id].t.map((r) => [...r]), room = id + '_roost'; G.covered = (G.covered || []).concat(g.slice(y, y + 4).flatMap((r, j) => r.slice(x + (j > 2 ? 2 : 0), x + (j > 2 ? 3 : 5)).map((c) => [id, c]))); for (let i = 0; i < 5; i++) { g[y][x + i] = g[y + 1][x + i] = 'R'; g[y + 2][x + i] = i === 2 ? 'D' : 'H'; } const c = g[y + 3][x + 2]; if (G.SOLID.has(c) || G.GRASS.has(c)) g[y + 3][x + 2] = '.'; M[id].t = g.map((r) => r.join(''));
    M[id].exits[`${x + 2},${y + 2}`] = [room, 5, 6]; M[room] = { n: `${M[id].n} Roost`, mood: 'town', inside: 1, t: INSIDE, exits: { '5,7': [id, x + 2, y + 3] } }; open(id, room, a, b, line);
  }
  open('saltmere', 'roost', 'Bede', 'Tansy', 'Tired Glims by the hearth, resting ones on the beds. What will it be?');
  const T2 = { brass: ['Corrin', 'Pell'], wex: ['Maud', 'Barley'], fold: ['Lio', 'Wick'], cairn: ['Astrid', 'Rime'], dun: ['Yusra', 'Sable'], vesper: ['Aurelio', 'Vane'], moth: ['Eiderdown', 'Gossamer'], wyrm: ['Solveig', 'Knut'], hook: ['Alto', 'Zephyrine'] };
  for (const id in T2) { open(id, id + '_roost', ...T2[id], 'Warm beds, quiet Glims. What will it be?'); M[id + '_roost'].n = `${M[id].n} Roost`; } M.roost.n = 'Saltmere Roost';
})(globalThis.GK = globalThis.GK || {});

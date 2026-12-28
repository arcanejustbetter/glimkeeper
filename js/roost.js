// The Roost: a place to rest, swap and stock up, the same wherever you find one. Also everything that can be bought, and when it starts being sold.
(function (G) {
  // `from` is the story step that puts it on the shelf. `lamp` is how many times likelier a lamp is to hold.
  // The three better lamps are won: the `by` warden hands over the first few, and from then on every Roost sells them.
  G.ITEMS = {
    lamp: { n: 'Glimlamp', d: 'A small lamp for a wild Glim to live in. Throw one in battle to catch it.', price: 10, lamp: 1 },
    brasslamp: { n: 'Brass Glimlamp', d: 'Polished and warm. 1.25 times the catch rate.', price: 20, lamp: 1.25, from: 'k_tamsin', by: 'Warden Tamsin', at: 'Reedmarsh', gift: 5 },
    silverlamp: { n: 'Silver Glimlamp', d: 'Wild Glims see it from miles off. 1.75 times the catch rate.', price: 50, lamp: 1.75, from: 'k_odalys', by: 'Warden Odalys', at: 'Brasswick', gift: 5 },
    starlamp: { n: 'Star Glimlamp', d: 'There is a real one in there. 2.5 times the catch rate.', price: 120, lamp: 2.5, from: 'k_safiya', by: 'Warden Safiya', at: 'Dunmarrow', gift: 5 },
    salve: { ...G.ITEMS.salve }, deep: { ...G.ITEMS.deep, from: 'sailed' }, sun: { n: 'Sun salve', d: 'Restores one Glim to full health.', price: 140, heal: 999, from: 'cairn' },
    rekindle: { ...G.ITEMS.rekindle }, dawn: { ...G.ITEMS.dawn, from: 'sailed' },
    balm: { n: 'Cool balm', d: 'Puts out a burn, and keeps your Glim from burning again this battle.', price: 15, cure: 'burn' },
    salts: { n: 'Sharp salts', d: 'Clears a daze, and keeps your Glim steady for the rest of the battle.', price: 15, cure: 'daze' },
    tonic: { n: 'Clear tonic', d: 'Does both, and undoes anything that has been lowered.', price: 45, cure: 'all', from: 'sailed' },
    oil: { ...G.ITEMS.oil }, chime: { n: 'Quiet chime', d: 'Every lamp you throw is a third luckier for this whole battle.', price: 30, chime: 1 }, match: G.ITEMS.match, oldcharm: { n: 'Legendary charm', d: 'Something very old is breathing in there. Legendary Glims turn up near you twice as often.', price: 1000, key: 1 }, shinycharm: { n: 'Shiny charm', d: 'It catches the light before there is any. Shiny Glims turn up near you twice as often.', price: 1000, key: 1 },
  };
  G.SHELVES = [['Glimlamps', (I) => I.lamp], ['Health', (I) => I.heal || I.revive], ['Cures', (I) => I.cure], ['For battle', (I) => I.glow || I.chime]];
  G.sold = (has) => Object.keys(G.ITEMS).filter((k) => !G.ITEMS[k].key && (!G.ITEMS[k].from || has(G.ITEMS[k].from)));

  G.CHARMS = ['oldcharm', 'shinycharm'];
  // he is not on the map, nobody mentions him twice, and he would rather you did not either
  G.PEOPLE.push({ id: 'hush', m: 'moth', x: 1, y: 51, dir: 'r', look: ['#2c2748', '#c8b8ff', '#d8c8b8', '#ffd86a'], n: 'Mister Hush', talk: async (g) => {
    const n = 'Mister Hush'; if (!g.has('hush')) { await g.say(n, 'You were not followed? Good. I was. It was only a moth. We have agreed to say nothing.', 'I do not have a shop. A shop has a door. I have a coat.', 'Two charms. A thousand shells each, and I have never seen you before in my life.'); g.set('hush'); }
    else if (G.CHARMS.every((k) => g.count(k))) return g.say(n, 'You have both. There is no third one. If somebody tells you there is a third one, run.'); else await g.say(n, 'Back again. Look casual. More casual than that.');
    await g.charms(); if (G.CHARMS.every((k) => g.count(k))) await g.say(n, 'Lovely. Now I was never here, and neither were these trees.');
  } });
  // Radiant stones: one for every Glim with a form, and it only works on that one. Garnet sells them all; some are lying about, and five wardens hand over their own
  G.STONES = Object.keys(G.RADIANT).map((k) => 'stone_' + k); const LOST = { otterworld: ['marsh', 99, 24], phoeternal: ['hollow', 83, 6], griffierce: ['gale', 81, 37], glimmalicorn: ['toll', 55, 53], tarantulace: ['wood', 38, 14], auroracle: ['pass', 10, 106], knightfall: ['under', 76, 77], enigmane: ['salt', 67, 35] }, WON = { panthorn: ['fennimore', 'Warden Fennimore'], poseidog: ['marisol', 'Warden Marisol'], cerberupt: ['hrothmund', 'Warden Hrothmund'], stormpede: ['ione', 'Warden Ione'], leonova: ['porter', 'the Night Porter'] };
  for (const k in G.RADIANT) { const s = G.SPECIES[k], id = 'stone_' + k; G.ITEMS[id] = { n: `${s.n} stone`, d: `Once in every fight it can make ${s.n} Radiant, from level ${G.RADIANT_AT} on. It does nothing for anybody else.`, price: s.rank ? 5000 : s.rare || k === 'gloamaw' ? 3000 : 2000, key: 1, stone: k }; if (LOST[k]) G.PICKUPS.push([...LOST[k], id, 1]); if (WON[k]) G.ITEMS[id].won = 'k_' + WON[k][0]; }
  G.stoneAt = (k) => `Garnet sells it in Mothlight for ${G.ITEMS['stone_' + k].price} shells.${LOST[k] ? ` There is also one lost somewhere in ${G.MAPS[LOST[k][0]].n.replace(/^The /, 'the ')}.` : WON[k] ? ` ${WON[k][1][0].toUpperCase() + WON[k][1].slice(1)} gives you one if you win.` : ''}`;
  G.PEOPLE.push({ id: 'garnet', m: 'moth', x: 34, y: 20, dir: 'l', look: ['#a8324a', '#f0e8f4', '#a8714c', '#ffd86a'], n: 'Garnet', talk: async (g) => {
    const n = 'Garnet'; if (!g.has('garnet')) { await g.say(n, 'Every light has a shape it would rather be. Most of them never find out.', 'These are Radiant stones. I cut them to fit one kind of Glim each, and no other. Bring it into a fight, and once, just the once, it gets to be all of it.', 'I have dropped eight of them, up and down the coast. If you find one, it is yours. I am not going back up that mountain.'); g.set('garnet'); } else if (!g.has('garnet2') && G.ORDER.some((k) => G.SPECIES[k].rank && g.met(k))) { await g.say(n, 'You have got one of the old ones with you. Or one out of the stories. I can hear it from here.', 'I cut stones for those too, when I was young and had a great deal of time. All sixteen. They cost more. You would not believe what I went through for some of them.'); g.set('garnet2'); } else await g.say(n, G.STONES.every((k) => g.count(k)) ? 'You have the whole set. I may have to go and look at some rocks.' : 'Which of them is it for? It does matter.');
    if (!G.STONES.every((k) => g.count(k))) await g.stones();
  } });
  G.PRIZES = Object.keys(G.ITEMS).filter((k) => G.ITEMS[k].by);
  const HAND = { // what each of them says as they hand theirs over
    k_tamsin: ['Wait. These were in the beacon store, behind the ladder.', 'Brass. It holds a warmth that tin does not, and Glims can tell.'],
    k_odalys: ['Hold out your hands. No, both of them.', 'Silver, from the bell foundry. A wild Glim will cross a whole field to look at one.'],
    k_safiya: ['One more thing. The first good glass we have blown since the jars stopped.', 'We put a piece of a star in each. Nobody has asked which star, so do not ask which star.'],
  };
  G.prized = async (g, id, n) => { const st = G.STONES.find((q) => G.ITEMS[q].won === 'k_' + id); if (st) { await g.say(n, id === 'porter' ? 'I kept this in my pocket. I thought it was a night light. I think it would rather be with you.' : 'You saw what mine can do. Have this. Now yours can as well, if you have the right one.'); await g.stone(st); }
    const k = G.PRIZES.find((q) => G.ITEMS[q].from === 'k_' + id); if (!k || g.has('z_' + k)) return; await g.say(n, ...HAND['k_' + id]); await g.prize(k); };

  const M = G.MAPS, P = G.PEOPLE;
  // wild country gets Roosts too: the corner of the house. Its door opens onto the road
  const OUT = { marsh: [9, 11, 'Hob', 'Sedge', 'Mind the wet floor. It is always wet.'], gale: [12, 14, 'Nerys', 'Gull', 'Hold the door, or the wind has it.'], toll: [26, 5, 'Tolly', 'Penn', 'Half way to anywhere. Sit down.'], wood: [18, 27, 'Alder', 'Moth', 'You came through the trees? In the dark? Sit.'], pass: [14, 19, 'Brida', 'Flint', 'Boots off, frost out, fire is there.'], salt: [20, 10, 'Zafi', 'Dune', 'Shade, water, and a chair. In that order.'], mile: [42, 5, 'Wrack', 'Kittiwake', 'You have about an hour before the road goes under.'], briar: [50, 46, 'Bramwell', 'Rosehip', 'We are the only house in this wood that is just a house. Come in, come in.'], cinder: [52, 48, 'Aska', 'Ember', 'That is not thunder, it is the floor. Sit, sit.'], storm: [67, 42, 'Fleece', 'Mizzle', 'It is a cloud, but it is a very well made cloud.'] };
  const LOOKS = [['#d8604a', '#5a3324', '#f0c8a0'], ['#d8604a', '#e6e0dc', '#a8714c'], ['#d8604a', '#2c2430', '#8a5a3c'], ['#d8604a', '#c98a2e', '#e8b088']], SELL = [['#3f8a8a', '#7a4a2a', '#e8b088'], ['#3f8a8a', '#2c2430', '#c98d68'], ['#3f8a8a', '#e8c46a', '#f0c8a0'], ['#3f8a8a', '#a8444a', '#a8714c']];
  const INSIDE = ['WWWWWWWWWWW', 'WVVWWOWWVVW', 'WwwwwwwwwwW', 'WBwwTTTwwwW', 'WwwwwwwwTTW', 'WBwwwwwwwwW', 'WwwwwwwwwwW', 'WWWWWDWWWWW'];
  const talk = (n, line) => async (g) => { const k = await g.ask(n, line, ['Rest my Glims', 'Swap Glims', 'Nothing, thank you']); if (k === 0) await g.rest(n); else if (k === 1) await g.roost(); };
  let n = 0;
  const open = (id, room, healer, seller, line) => {
    M[room].t = [...INSIDE]; for (let i = P.length; i--;) if (P[i].m === room) P.splice(i, 1); const i = n++ % 4;
    P.push({ id: room + '_h', m: room, x: 5, y: 2, dir: 'd', look: LOOKS[i], n: healer, talk: talk(healer, line) }, { id: room + '_s', m: room, x: 8, y: 3, dir: 'd', look: SELL[i], n: seller, talk: async (g) => { await g.say(seller, g.has('k_safiya') ? 'Star lamps are in. Do not ask how.' : g.has('k_odalys') ? 'We have silver lamps now, thanks to you. They go quickly.' : g.has('k_tamsin') ? 'Tamsin says you have earned brass lamps. They hold better than the plain ones.' : 'Glimlamps, salves, something for burns. Never go out without lamps.'); await g.shop('roost'); } });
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

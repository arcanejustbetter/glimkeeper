// Mainland creatures, moves and items. Same shapes as data.js, written shorter.
(function (G) {
  Object.assign(G.EL, { lumen: { name: 'Lumen', c: '#ffe27a' } });
  Object.assign(G.MOVES, {
    flare: { n: 'Flare', el: 'ember', cost: 2, pow: 74, d: 'A solid wall of heat.' }, cinder: { n: 'Cinderstorm', el: 'ember', cost: 4, pow: 138, d: 'Spends almost everything.' },
    sluice: { n: 'Sluice', el: 'tide', cost: 2, pow: 74, d: 'Opens the gates.' }, spring: { n: 'Spring tide', el: 'tide', cost: 4, pow: 138, d: 'Spends almost everything.' },
    coil: { n: 'Rootcoil', el: 'moss', cost: 2, pow: 74, d: 'Pulls from underneath.' }, overrun: { n: 'Overrun', el: 'moss', cost: 4, pow: 138, d: 'Spends almost everything.' },
    slip: { n: 'Slipstream', el: 'gale', cost: 2, pow: 74, d: 'Clean and quick.' }, gyre: { n: 'Gyre', el: 'gale', cost: 4, pow: 138, d: 'Spends almost everything.' },
    bulwark: { n: 'Bulwark', el: 'stone', cost: 2, heal: 0.25, up: { def: 1 }, d: 'Heals 25%, raises defence.' }, scree: { n: 'Mountainfall', el: 'stone', cost: 4, pow: 138, d: 'Spends almost everything.' },
    glint: { n: 'Glint', el: 'lumen', cost: 1, pow: 48, d: 'Right in the eyes.' }, beam: { n: 'Long beam', el: 'lumen', cost: 2, pow: 74, d: 'Reaches further than it looks.' }, halo: { n: 'Halo', el: 'lumen', cost: 2, heal: 0.4, d: 'Restores 40% health.' },
    dazzle: { n: 'Dazzle', el: 'lumen', cost: 3, pow: 35, daze: 1, d: 'Dazes: the foe loses its next action.' }, noon: { n: 'High noon', el: 'lumen', cost: 4, pow: 138, d: 'Spends almost everything.' },
    rattle: { n: 'Rattle', el: 'plain', cost: 1, pow: 48, d: 'Papery, but it means it.' }, unfold: { n: 'Unfold', el: 'plain', cost: 1, up: { atk: 1, def: 1 }, d: 'Raises attack and defence.' }, borrow: { n: 'Borrowed light', el: 'plain', cost: 2, pow: 74, d: 'Gives it back afterwards.' },
    hush: { n: 'Hush', el: 'gloam', cost: 2, pow: 74, d: 'The sound goes first.' }, nightfall: { n: 'Nightfall', el: 'gloam', cost: 3, pow: 105, d: 'All at once, as usual.' },
  });
  const old = G.eff; G.eff = (a, d) => ((a === 'lumen' && d === 'gloam') || (a === 'gloam' && d === 'lumen') ? 1.6 : a === d && (a === 'lumen' || a === 'gloam') ? 0.6 : old(a, d));

  // Moves are written "level+move", for example "1spark 20flare".
  const add = (id, n, el, s, wide, moves, where, d, x = {}) => { G.SPECIES[id] = { n, el, s, wide, where, d, m: ('1nudge ' + moves).split(' ').map((t) => { const k = t.match(/^(\d+)(.+)$/); return [+k[1], k[2]]; }), ...x }; };
  const sp = G.SPECIES;
  sp.kilnarch.grow = ['kilnossus', 30]; sp.knellcrab.grow = ['carillobster', 30]; sp.ricklord.grow = ['barnemoth', 30];
  sp.kilnarch.m.push([22, 'flare']); sp.knellcrab.m.push([22, 'sluice']); sp.ricklord.m.push([22, 'coil']);
  for (const [k, w] of Object.entries({ kilnub: 'Given by Orla', belbrine: 'Given by Orla', thatchet: 'Given by Orla', rushlin: 'Reedmarsh', puddlark: 'Reedmarsh', pennip: 'Reedmarsh', cobblet: 'Kiln Hollow', sootmoth: 'Kiln Hollow', geodger: 'Kiln Hollow', ocarowl: 'Galehead', surfleece: 'Galehead', heathhog: 'Galehead', gloamaw: 'The lamp room' })) sp[k].where = w;
  for (const [k, m] of Object.entries({ rushlin: '22coil 34overrun', puddlark: '22sluice 34spring', pennip: '22slip 34gyre', cairnox: '24bulwark 36scree', sootmoth: '22flare 34cinder', geodger: '24bulwark 36scree', ocarowl: '22slip 36gyre', surfleece: '22sluice 36spring', heathhog: '22coil 36overrun' })) sp[k].m.push(...m.split(' ').map((t) => [+t.slice(0, 2), t.slice(2)]));

  add('kilnossus', 'Kilnossus', 'ember', [31, 34, 29, 22], 0.1, '1spark 7stoke 9smoulder 13kilnblast 22flare 38cinder', '', 'Undefeated, and very polite about it. It has to warm down for a week before anyone can shake its hand.');
  add('carillobster', 'Floepard', 'tide', [35, 29, 34, 18], 0.1, '1splash 7mend 9toll 13undertow 22sluice 38spring', '', 'A leopard seal the length of a rowing boat. It hauls itself out by its tusks, and the ice goes quiet.');
  add('barnemoth', 'Reapride', 'moss', [34, 32, 28, 23], 0.1, '1whip 7regrow 9bramble 13haymaker 22coil 38overrun', '', 'Its mane ripens once a year. Nobody has been brave enough to harvest it.');

  add('milestoat', 'Milestoat', 'stone', [22, 23, 22, 23], 0.17, '1pebble 1brace 20rockslip 26landfall 34scree', 'The Tollroad', 'Stands up to see how far it is. It is always further than it hoped.');
  add('drumbee', 'Drumbee', 'gale', [20, 22, 18, 26], 0.2, '1gust 1updraft 20slip 24shriek', 'The Tollroad', 'You hear the hive rehearsing before you see it.', { grow: ['kettledrone', 27] });
  add('kettledrone', 'Kettledrone', 'gale', [26, 28, 24, 27], 0.12, '1gust 1updraft 20slip 24shriek 30squall 38gyre', '', 'One note, very low. Windows notice.');
  add('scuttlenut', 'Scuttlenut', 'moss', [21, 24, 21, 24], 0.2, '1whip 1bramble 20coil 27haymaker 35overrun', 'The Tollroad', 'Buries things and forgets where. Half of Wexmoor grew that way.');
  add('pennyfox', 'Pennyfox', 'ember', [20, 24, 17, 26], 0.16, '1spark 1stoke 20flare 25smoulder', 'The Tollroad', 'Has one spot, bright as a new penny. Its tail is hot enough to light a stove.', { grow: ['guineafox', 28] });
  add('guineafox', 'Guineafox', 'ember', [25, 31, 22, 29], 0.1, '1spark 1stoke 20flare 25smoulder 31kilnblast 39cinder', '', 'Nine tails would be showing off. It has one, and it is solid gold.');
  add('mushamble', 'Mushamble', 'moss', [25, 21, 22, 14], 0.2, '1whip 1regrow 22coil 26bramble', 'The Hollowwood', 'A truffle piglet that follows its own nose in circles. That is where the rings come from.', { grow: ['fungrove', 30] });
  add('fungrove', 'Fungrove', 'moss', [34, 27, 28, 13], 0.12, '1whip 1regrow 22coil 26bramble 33haymaker 40overrun', '', 'An old boar with half a wood growing on its neck. Mind who lives in it.');
  add('quillbat', 'Quillbat', 'gloam', [20, 24, 18, 26], 0.17, '1snuff 22hush 25dread', 'The Hollowwood', 'Writes by touch, in the dark, on whatever is there. Usually a wall.', { grow: ['scrivampire', 30] });
  add('scrivampire', 'Scrivampire', 'gloam', [25, 31, 23, 29], 0.1, '1snuff 22hush 25dread 33nightfall', '', 'Will read you the first page of anything. Charges for the rest.');
  add('barkhound', 'Barkhound', 'moss', [25, 25, 24, 20], 0.15, '1whip 1bramble 22coil 28haymaker 36overrun', 'The Hollowwood', 'Rough on the outside. You can tell its age if it lets you, and it will not.');
  add('bulbeetle', 'Bulbeetle', 'lumen', [21, 22, 23, 19], 0.18, '1glint 1brace 22beam 25halo', 'The Hollowwood', 'Its tail lights up when it has an idea. Mostly at night, mostly about food.', { grow: ['candelabeetle', 29] });
  add('candelabeetle', 'Candelabeetle', 'lumen', [27, 28, 29, 20], 0.1, '1glint 1brace 22beam 25halo 32dazzle 39noon', '', 'Lanternfold hangs one in the hall each winter. It enjoys the attention.');
  add('mittenkin', 'Mittenkin', 'gale', [24, 22, 24, 21], 0.18, '1gust 1updraft 26slip 30squall 37gyre', 'Snowmelt Pass', 'Its paws never match. It has stopped looking for the other pair.');
  add('eiderdrake', 'Eiderdrake', 'tide', [25, 25, 24, 24], 0.14, '1splash 1mend 26sluice 31undertow 38spring', 'Snowmelt Pass', 'Warm enough to melt a nest into a glacier. Polite about it.');
  add('skarnling', 'Skarnling', 'stone', [22, 25, 24, 22], 0.17, '1pebble 1brace 26rockslip', 'Snowmelt Pass', 'Stands on things. Tall things, narrow things, you.', { grow: ['skarnram', 32] });
  add('skarnram', 'Skarnram', 'stone', [30, 32, 31, 20], 0.1, '1pebble 1brace 26rockslip 33landfall 40scree', '', 'Its horns are a map of the pass, and they are more accurate than yours.');
  add('coffinch', 'Coffinch', 'gloam', [22, 25, 25, 24], 0.15, '1snuff 1dread 28hush 33nightfall', 'The Undercroft', 'Likes it dark, quiet and slightly damp. Resents the jokes.');
  add('stalagmole', 'Stalagmole', 'stone', [28, 26, 28, 13], 0.15, '1pebble 1rockslip 29bulwark 33landfall 40scree', 'The Undercroft', 'Sat still for four hundred years, once, to see what would happen.');
  add('saltamander', 'Saltamander', 'stone', [24, 25, 24, 22], 0.17, '1pebble 1rockslip 30bulwark', 'The Saltpans', 'Licks everything. Considers this science.', { grow: ['halitor', 36] });
  add('halitor', 'Halitor', 'stone', [33, 33, 31, 19], 0.09, '1pebble 1rockslip 30bulwark 36landfall 42scree', '', 'A salt gator the size of a cart. It licks its lips, and then everything else.');
  add('whirligust', 'Whirligust', 'gale', [20, 26, 18, 32], 0.17, '1gust 1updraft 30slip 33shriek 38gyre', 'The Saltpans', 'It runs in circles to stir up the dust, then jumps out of it at people.');
  add('cactoad', 'Cactoad', 'moss', [28, 25, 27, 14], 0.15, '1whip 1regrow 30coil 34haymaker 40overrun', 'The Saltpans', 'Drinks once a year, flowers the next day, and tells everyone about both.');
  add('dialtoise', 'Dialtoise', 'lumen', [30, 24, 32, 10], 0.13, '1glint 1halo 30beam 34dazzle 40noon', 'The Saltpans', 'Never late. Never early either, which takes longer.');
  add('glassowary', 'Glassowary', 'lumen', [24, 33, 20, 30], 0.11, '1glint 1updraft 33beam 36dazzle 40noon', 'The Glassworks', 'Beautiful, fragile, and will absolutely kick you.');
  add('slagsnail', 'Slagsnail', 'ember', [29, 27, 32, 9], 0.14, '1spark 1smoulder 33flare 37kilnblast 42cinder', 'The Glassworks', 'Its shell never cooled down. The trail it leaves sets into window panes.');
  add('jarling', 'Jarling', 'gloam', [25, 29, 24, 25], 0.12, '1snuff 1dread 33hush 37nightfall', 'The Glassworks', 'It blinks about once an hour. People say it can see tomorrow coming.');
  add('anchorite', 'Anchorite', 'stone', [31, 28, 33, 8], 0.12, '1pebble 1bulwark 35rockslip 38landfall 43scree', 'The Drowned Mile', 'Took a vow to stay put. Fights anyone who suggests otherwise.');
  add('barnaclown', 'Barnaclown', 'tide', [25, 27, 25, 28], 0.15, '1splash 1toll 35sluice 38undertow 43spring', 'The Drowned Mile', 'Does one trick, with great commitment, to every passing boat.');
  add('kelpony', 'Kelpony', 'moss', [25, 26, 22, 29], 0.14, '1whip 1regrow 35coil', 'The Drowned Mile', 'Do not accept a ride. It means well, but it lives underwater.', { grow: ['kelpaladin', 40] });
  add('kelpaladin', 'Kelpaladin', 'moss', [32, 33, 29, 30], 0.08, '1whip 1regrow 35coil 40haymaker 44overrun', '', 'Guards the causeway at high tide, when nobody is on it. Takes this seriously.');
  add('gullible', 'Gullible', 'gale', [24, 27, 21, 31], 0.18, '1gust 1updraft 35slip 38squall 43gyre', 'The Drowned Mile', 'Will believe anything you tell it, if there are chips.');

  // Blanktern: one plain chick, seven birds. Which town's lamp it warms itself at decides what it becomes.
  add('blanktern', 'Blanktern', 'plain', [23, 21, 21, 21], 0.15, '1rattle 1unfold 20borrow', 'The Tollroad', 'A tern chick with no colour yet. It has not decided what it is, and is in no hurry.');
  const form = (id, n, el, s, moves, lamp, d) => add(id, n, el, s, 0.08, moves, `Blanktern, lit at ${lamp}`, d, { from: 'blanktern' });
  form('brazern', 'Brazern', 'ember', [25, 33, 24, 30], '1spark 1stoke 22flare 28smoulder 33kilnblast 40cinder', 'Kiln Hollow', 'Crows at sunset instead of sunrise, on the grounds that somebody has to.');
  form('octern', 'Octern', 'tide', [35, 27, 32, 23], '1splash 1mend 22sluice 28toll 33undertow 40spring', 'Brasswick', 'Eight long tail feathers that curl and grip like arms. It fishes with all of them.');
  form('huskern', 'Huskern', 'moss', [36, 28, 27, 22], '1whip 1regrow 22coil 28bramble 33haymaker 40overrun', 'Wexmoor', 'Its tail opens like a husk of corn. It ripens in September and hides until October.');
  form('pagodern', 'Pagodern', 'stone', [32, 28, 40, 13], '1pebble 1brace 22rockslip 28bulwark 33landfall 40scree', 'Highcairn', 'Stands at the edge of gardens. Has been walked past by nine generations of one family.');
  form('skytern', 'Skytern', 'gale', [25, 34, 23, 38], '1gust 1updraft 22slip 28shriek 33squall 40gyre', 'Galehead', 'It has been round the world twice, and still comes back for the festival.');
  form('lustern', 'Lustern', 'lumen', [25, 34, 22, 28], '1glint 1halo 22beam 28dazzle 34noon', 'Dunmarrow', 'Splits any light into seven, then looks at you to see which one you liked.');
  form('nocturn', 'Nocturn', 'gloam', [26, 29, 24, 26], '1snuff 1dread 22hush 30nightfall 36swallow', 'Lanternfold', 'There is a light in there. It is just private.');
  G.FLAMES = { hollow: 'brazern', brass: 'octern', wex: 'huskern', cairn: 'pagodern', gale: 'skytern', dun: 'lustern', fold: 'nocturn' };
  G.KINDLE = 22;

  const L = { big: 1, rank: 'old' }, F = { big: 1, rank: 'fable' };
  add('mirelune', 'Mirelune', 'tide', [34, 32, 30, 32], 0.05, '1splash 1mend 1sluice 1beam 40spring', 'Reedmarsh', 'A heron that wears the moon. The marsh rises to look at it.', L);
  add('anvilisk', 'Anvilisk', 'ember', [38, 34, 38, 16], 0.05, '1spark 1stoke 1flare 1landfall 40cinder', 'Kiln Hollow', 'The first smith struck it nine hundred times before realising it was asleep.', L);
  add('vanehart', 'Vanehart', 'gale', [33, 33, 29, 36], 0.05, '1gust 1updraft 1slip 1squall 40gyre', 'Galehead', 'Weather turns to face it, not the other way about.', L);
  add('canopaw', 'Canopaw', 'moss', [42, 32, 34, 14], 0.05, '1whip 1regrow 1coil 1haymaker 40overrun', 'The Hollowwood', 'The forest has one hill in it. The hill has been moving, a little, every spring.', L);
  add('glacetus', 'Glacetus', 'tide', [44, 31, 34, 15], 0.05, '1splash 1mend 1sluice 1toll 40spring', 'Snowmelt Pass', 'A glacier that remembers being the sea, and swims.', L);
  add('mirazelle', 'Mirazelle', 'lumen', [30, 36, 26, 39], 0.05, '1glint 1halo 1beam 1dazzle 40noon', 'The Saltpans', 'Always about a mile away. If it is closer than that, it has chosen to be.', L);
  add('knellusa', 'Knellusa', 'gloam', [38, 34, 32, 22], 0.05, '1snuff 1toll 1hush 1nightfall 1mend', 'The Drowned Mile', 'It tolls like a drowned bell, and has a great many arms.', L);
  add('matchkin', 'Matchkin', 'ember', [26, 40, 22, 38], 0.08, '1spark 1stoke 1flare 1kilnblast 40cinder', 'Quest: The first match', 'The first spark anyone on this coast ever struck. It has been waiting to be useful again.', F);
  add('epistrel', 'Epistrel', 'gale', [30, 33, 28, 38], 0.08, '1gust 1halo 1slip 1shriek 40gyre', 'Quest: Undelivered', 'Its wings are as crisp as folded letters. It carries the ones that arrived too late.', F);
  add('hourhare', 'Hourhare', 'lumen', [31, 34, 27, 40], 0.08, '1glint 1updraft 1beam 1dazzle 40noon', 'Quest: The four bells', 'It is not late. You are all early.', F);
  add('parasable', 'Parasable', 'gloam', [33, 35, 33, 26], 0.08, '1snuff 1dread 1hush 1nightfall 1mend', 'Quest: The unlit road', 'Walks beside people who have to go home in the dark. Most never notice.', F);

  G.ORDER = ['kilnub', 'kilnarch', 'kilnossus', 'belbrine', 'knellcrab', 'carillobster', 'thatchet', 'ricklord', 'barnemoth', ...Object.keys(sp).filter((k) => !sp[k].rank && !/^(kiln|belb|knellc|caril|that|rick|barnem|gloamaw)/.test(k)), 'gloamaw', ...Object.keys(sp).filter((k) => sp[k].rank)];
  Object.assign(G.ITEMS, { deep: { n: 'Deep salve', d: 'Restores 90 health to one Glim.', price: 65, heal: 90, late: 1 }, dawn: { n: 'Daybreaker', d: 'Wakes a dimmed Glim at full health.', price: 130, revive: 1, late: 1 } });

  // Which moves a Glim brings to a fight: the free shove plus four, chosen by you or the newest four.
  G.known = (m) => { const all = [...new Set(G.movesAt(m.sp, m.lvl))].filter((k) => k !== 'nudge'), set = (m.set || []).filter((k) => all.includes(k)); return ['nudge', ...(set.length ? set : all.slice(-4))]; };
})(globalThis.GK = globalThis.GK || {});

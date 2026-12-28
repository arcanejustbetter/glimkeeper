// People, signs, pickups and the plot. Everything a writer would want to edit lives here.
// Each talk function gets the game API `g` (say, ask, fight, give, flag...) and runs top to bottom.
(function (G) {
  const T = (...x) => x.map(([s, l]) => [s, l]);
  // A keeper you can battle once. `see` is how many tiles ahead they spot you.
  const keeper = (id, m, x, y, dir, look, n, team, pay, before, after, extra = {}) => ({
    id, m, x, y, dir, look, n, see: extra.see ?? 3, foe: true, ...extra,
    team, pay, async talk(g) {
      const { team, pay } = G.PEOPLE.find((p) => p.id === id); if (g.has('k_' + id)) return g.say(n, ...(extra.later || after));
      await g.say(n, ...before);
      if ((await g.fight(team, 'keeper', n, !!extra.warden)) !== 'win') return;
      g.set('k_' + id); g.shells(pay); await g.say(n, ...after, `${pay} shells change hands.`);
      if (extra.warden) await G.prized?.(g, id, n);
      if (extra.won) await extra.won(g);
    },
  });

  G.keeper = keeper; G.team = T;

  G.PEOPLE = [
    { id: 'orla', m: 'keeper', x: 4, y: 2, dir: 'd', look: ['#3f6f8f', '#e6e0dc'], n: 'Orla',
      talk: async (g) => {
        if (!g.has('starter')) {
          await g.say('Orla', 'Up at last. Three nights the great lamp has been dead, and every night the dark comes further up the beach.', 'I kept that lamp for forty years. My knees will not do the stairs any more. Yours will.', 'You cannot walk the dark alone. These three are Glims: old lamplight that got up and wandered off. Take one.');
          const sp = await g.pickStarter();
          g.join(sp, 5); g.set('starter'); g.give('salve', 3); g.give('lamp', 5);
          return g.say('Orla', `${G.SPECIES[sp].n}. Good. It chose you a while ago, I think.`, 'Three beacons feed the lamp: Reedmarsh, Kiln Hollow, Galehead. Light them in that order. Each has a warden who will not trust you until you earn it, and each will bring a full team.', 'A Glim can only grow as bright as the coast around it. Light a beacon, and yours will have room to grow. Until then you will have to be clever instead.', 'In a fight, watch what the other one is about to do. It will always show you. Guard when it winds up something big.', 'And take these: five Glimlamps. Wear a wild one down, throw a lamp, and hope. The weaker it is, the better your chances. Knock it out and it is gone.', 'If you are hurt or short of lamps, look for a Roost. Blue roof, big lantern. There is one just south of here, and one out in the marsh. They heal for nothing.', 'Reedmarsh is out past the west road. Be stubborn.');
        }
        if (g.has('end')) return g.say('Orla', 'Ninety years of keepers, and none of us ever thought to look at what the lamp was casting behind it.', 'You did. That is the whole job, really.');
        if (g.has('gale')) return g.say('Orla', 'All three lit. Then the lighthouse door will open for you.', 'I should have told you. On the last night I saw something up there, in the shape the lamp throws. I ran. I left it alone in the dark.', 'If you can manage not to hate it, that may matter.');
        if (g.has('hollow')) return g.say('Orla', 'The north gate is clear. Galehead is steep, and Wren Halloran is steeper.');
        if (g.has('marsh')) return g.say('Orla', 'I saw Reedmarsh light up from the window. Kiln Hollow next: north through the marsh.');
        return g.say('Orla', 'West road, through the marsh and over the long bridges. Find Tamsin. It is further than it looks.');
      } },
    { id: 'dilys', m: 'shop', x: 4, y: 2, dir: 'd', look: ['#c98a2e', '#5a3324', '#c98d68'], n: 'Dilys', talk: async (g) => { await g.say('Dilys', 'Wicks, oil, small mercies. What do you need?'); await g.shop(); } },
    { id: 'bede', m: 'roost', x: 7, y: 2, dir: 'd', look: ['#6f8f4a', '#2c2430', '#8a5a3c'], n: 'Bede',
      talk: async (g) => { const k = await g.ask('Bede', 'Tired Glims by the hearth, resting ones on the beds. What will it be?', ['Rest', 'Swap Glims']); if (k === 0) await g.rest(); else await g.roost(); } },
    { id: 'pim', m: 'cottage', x: 4, y: 4, dir: 'd', look: ['#e4583f', '#e8c46a'], n: 'Pim',
      talk: async (g) => {
        if (g.has('pim')) return g.say('Pim', 'Hoo. Hoo hoo. That means hello.');
        if (g.owns('ocarowl')) { await g.say('Pim', 'You HAVE one! An Ocarowl! It looks exactly like a teapot that is cross!', 'Here. I have been saving these for somebody brave.'); g.set('pim'); g.shells(80); g.give('rekindle', 2); return; }
        return g.say('Pim', 'There is an owl on Galehead made of clay. The wind plays it like a whistle. Nobody believes me.', 'If you ever befriend one, will you bring it here?');
      } },
    { id: 'nan', m: 'saltmere', x: 13, y: 7, dir: 'd', look: ['#8a6bb0', '#d8d0d4'], n: 'Marget', talk: (g) => g.say('Marget', ...(g.has('end') ? ['Look at it. You forget how far that light goes.'] : ['See a light drifting in the reeds? That is a wild Glim. The colour tells you its element.', 'Walk into it to meet it. Or walk around it. They are not rude, they will not chase you.'])) },
    { id: 'fisher', m: 'saltmere', x: 20, y: 9, dir: 'l', look: ['#e8c46a', '#4a3a38', '#a8714c', '#e8c46a'], n: 'Cass', talk: (g) => g.say('Cass', 'Ember takes moss, moss drinks tide, tide drowns ember. Round it goes. That is where everybody starts.', 'There are nineteen sorts all told, and plenty of Glims are two of them at once. It is all in your field notes, under Types. I would read it before you meet a warden.') },
    keeper('jory', 'saltmere', 8, 10, 'r', ['#5cb8d6', '#8a4a2c'], 'Jory', T(['pennip', 4]), 30, ['You got one! Orla actually gave you one! Quick, battle me before she changes her mind.'], ['Wow. All right. Yours is better than mine.'], { see: 0, later: ['I am going to be a keeper too. Once I stop losing.'] }),
    keeper('dot', 'marsh', 18, 11, 'u', ['#d98ab0', '#3a2a2a', '#9a6444'], 'Dot', T(['rushlin', 5], ['pennip', 5]), 45, ['Hold it. Anyone walking the marsh at night is either a keeper or lost. Which?'], ['Keeper, then.'], { see: 1, later: ['When something winds up a heavy move, daze it. Whole turn, gone.'] }),
    keeper('abel', 'marsh', 12, 8, 'u', ['#5e6f8f', '#c98a4a'], 'Abel', T(['puddlark', 6], ['rushlin', 6]), 50, ['Tamsin has not slept in three days. Get past me before you bother her.'], ['Fine. Be kind to her. She will not thank you.'], { see: 1, later: ['A tired Glim is easier to befriend. So is a dazed one.'] }),
    keeper('tamsin', 'marsh', 4, 7, 'r', ['#3f8f7a', '#c4502e', '#f0c4a0', '#3f6f4a'], 'Warden Tamsin', T(['puddlark', 7], ['rushlin', 8]), 90,
      ['Orla sent you? Not Orla herself. No, of course.', 'A beacon eats weak light. If I let you near it and you are not ready, it goes out for good. So show me.'],
      ['...That is a steady flame. All right.', 'Light it. I would like very much to go to bed.'], { see: 0, warden: 1, moved: [3, 8], later: ['Do you hear that? Nothing. It is wonderful.'] }),
    keeper('hesper', 'hollow', 12, 6, 'd', ['#7a4a8f', '#e6d0a0', '#7a4c34'], 'Hesper', T(['sootmoth', 9], ['cobblet', 9]), 70, ['Watch your step. The floor over there is not floor.'], ['You did watch your step. Good.'], { see: 2, later: ['The moths like it when you hum.'] }),
    keeper('tull', 'hollow', 6, 10, 'u', ['#b07a4a', '#2a2228'], 'Tull', T(['geodger', 10]), 65, ['Shh. I have been following this Geodger for a... oh, it is mine now. Want to see?'], ['He is still the prettiest.'], { see: 1, later: ['He wants you to look at his crystals again.'] }),
    keeper('ignace', 'hollow', 12, 3, 'd', ['#b8503f', '#3a3038', '#6e442e', '#4a4458'], 'Warden Ignace', T(['cobblet', 11], ['geodger', 12], ['sootmoth', 13]), 140,
      ['Tamsin sent word. She used the phrase "not hopeless", which from her is a parade.', 'My kilns went cold the same night as the lamp. I do not think that is weather. Let us see if you are the answer or the next problem.'],
      ['Ha! The answer, then.', 'Go on. Light it, and mind your eyebrows.'], { see: 0, warden: 1, moved: [10, 2], later: ['Something moved up in the lighthouse last night. Something with a lot of mouth.'] }),
    keeper('isolde', 'gale', 11, 14, 'l', ['#d9c49a', '#7a3a2a'], 'Isolde', T(['heathhog', 13], ['pennip', 13]), 90, ['Nice lantern! It would be a shame if somebody tested it!'], ['Tested. It works.'], { see: 3, later: ['I am not usually like that. It is the wind.'] }),
    keeper('corbin', 'gale', 9, 12, 'r', ['#4a5a7a', '#a8a0a8', '#b87a54'], 'Corbin', T(['surfleece', 14], ['geodger', 13]), 95, ['Forty sheep I have, and one of them is made of sea. Guess which one fights.'], ['It was that one.'], { see: 1, later: ['She goes flat if you ignore her. Say something nice.'] }),
    keeper('wren', 'gale', 11, 8, 'd', ['#e9dcc3', '#2a2430', '#8f5c40', '#c4432f'], 'Warden Wren', T(['surfleece', 15], ['pennip', 15], ['ocarowl', 16]), 200,
      ['That is close enough.', 'I watched that lamp go out. It did not fail. It was swallowed. Whatever is up there has been listening to us panic for days.', 'I will not send it a snack. Convince me you are not one.'],
      ['Hm.', 'Light the last one. Then go up, and do not blink first.'], { see: 0, warden: 1, moved: [8, 6], later: ['I will hold the door. That is not kindness, it is just a heavy door.'] }),
    { id: 'gloamaw', m: 'lamp', x: 6, y: 4, dir: 'd', mon: 'gloamaw', n: '', see: 3, foe: true, hide: (h) => h('end'),
      talk: async (g) => {
        await g.say('', 'The dark at the top of the stairs has a shape, and the shape is wearing the lamp as a crown.', 'It has been the shadow of this light for ninety years. Then one night, nobody was there.', 'It opens its mouth. A long way down, something is still burning.');
        const r = await g.fight(T(['gloamaw', G.GLOAMAW]), 'boss', 'Gloamaw');
        if (r === 'win' || r === 'friend') await g.ending(r);
      } },
  ];

  G.SIGNS = {
    'saltmere,10,11': 'Saltmere. West: Reedmarsh. North: Galehead. The great lamp burns for all who are late home.',
    'marsh,16,9': 'Reedmarsh. North: Kiln Hollow. West, over the bridge: the beacon. Please do not feed the bulrushes, some of them are Glims.',
    'hollow,14,14': 'Kiln Hollow. Hot floor. We mean it.',
    'gale,13,17': 'Galehead. Hold on to your hat. Previous hats: 41.',
  };
  G.PICKUPS = [
    ['saltmere', 22, 9, 'salve', 1], ['marsh', 23, 7, 'chime', 1], ['marsh', 1, 9, 'salve', 2], ['marsh', 11, 16, 'oil', 1],
    ['hollow', 3, 8, 'rekindle', 1], ['hollow', 21, 11, 'salve', 2], ['hollow', 14, 2, 'chime', 1],
    ['gale', 16, 6, 'salve', 3], ['gale', 2, 12, 'rekindle', 1], ['gale', 15, 18, 'oil', 2],
  ];
  G.goal = (h) => !h('starter') ? 'Talk to Orla.' : h('end') ? 'The lamp is lit. Wander, and fill in your field notes.' : h('gale') ? 'Climb the lighthouse on Galehead.' : h('hollow') ? 'Go north from Saltmere to Galehead and light the last beacon.' : h('marsh') ? 'Go north from Reedmarsh into Kiln Hollow and light its beacon.' : 'Take the west road to Reedmarsh and light the beacon over the bridge.';
})(globalThis.GK = globalThis.GK || {});

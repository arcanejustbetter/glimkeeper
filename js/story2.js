// Act two: the mainland, its wardens and residents, the Collectors, and four fable quests.
(function (G) {
  const T = G.team, P = G.PEOPLE, keeper = G.keeper, M = G.MAPS;
  const COATS = ['#5e7fa8', '#b8624a', '#6f8f4a', '#8a6bb0', '#c9973a', '#4a8f86', '#a8586f', '#7a6a5a'], HAIR = ['#2c2430', '#7a4a2c', '#c9a05a', '#d8d0d4', '#4a3a38', '#a8502e'], SKIN = ['#f0c4a0', '#d89a70', '#a8714c', '#7a4c34', '#e8b58c'];
  let n = 0; const look = (hat) => { n++; return [COATS[n % 8], HAIR[(n * 5) % 6], SKIN[(n * 3) % 5], ...(hat ? [hat] : [])]; };
  // person who just talks. `later` replaces the lines once `flag` is set.
  const who = (id, m, x, y, dir, name, lines, flag, later) => P.push({ id, m, x, y, dir, look: look(), n: name, talk: (g) => g.say(name, ...(flag && g.has(flag) ? later : lines)) });
  const foe = (id, m, x, y, dir, see, name, team, pay, before, after, later, x2 = {}) => P.push(keeper(id, m, x, y, dir, x2.look || look(), name, T(...team), pay, before, after, { see, later, ...x2 }));
  const collector = { look: ['#3a3450', '#1b1226', '#e8b58c', '#d9a441'] };

  // ---------- getting there ----------
  const cass = P.find((p) => p.id === 'fisher'), oldCass = cass.talk;
  cass.talk = async (g) => {
    if (!g.has('end')) return oldCass(g);
    if (!g.has('sailed')) await g.say('Cass', 'Saw it last night, just after you lit ours. A light, right across the water. Blinking.', 'Then six more, further in, one after another. Then all of them went out.', 'Somebody over there is in trouble, and you are the only keeper with a working lamp.');
    if ((await g.ask('Cass', 'I can have you in Brasswick by morning.', ['Set sail', 'Not yet'])) === 0) { g.set('sailed'); await g.travel('brass', 3, 33); }
  };
  P.push({ id: 'cassb', m: 'brass', x: 2, y: 22, dir: 'r', look: cass.look, n: 'Cass', talk: async (g) => { if ((await g.ask('Cass', 'Home, or are you staying?', ['Stay here', 'Sail to Saltmere'])) === 1) await g.travel('saltmere', 41, 23); } });

  // ---------- shops and roosts ----------
  const KEEP = { brass: ['Hobb', 'Marigold'], wex: ['Perpetua', 'Old Fenn'], fold: ['Lisk', 'Juniper'], cairn: ['Gudrun', 'Magnus'], dun: ['Yusra', 'Tomas'], vesper: ['Mr Ansel', 'Coralie'] };
  for (const [t, [a, b]] of Object.entries(KEEP)) {
    P.push({ id: t + 'shop', m: t + '_shop', x: 4, y: 2, dir: 'd', look: look(), n: a, talk: async (g) => { await g.say(a, t === 'vesper' ? 'Everything is dearer in Vesper, except from me.' : 'Take your time. The good salve is on the left.'); await g.shop(); } });
    P.push({ id: t + 'roost', m: t + '_roost', x: 7, y: 2, dir: 'd', look: look(), n: b, talk: async (g) => { const k = await g.ask(b, 'Warm beds, quiet Glims. What will it be?', ['Rest', 'Swap Glims']); if (k === 0) await g.rest(); else await g.roost(); } });
  }

  // ---------- wardens ----------
  const warden = (id, t, name, lk, team, pay, before, after, later, x = {}) => foe(id, t + '_hall', 5, 2, 'd', 0, 'Warden ' + name, team, pay, before, after, later, { look: lk, warden: 1, ...x });
  warden('odalys', 'brass', 'Odalys', ['#4a8fa0', '#e6e0dc', '#a8714c', '#d9a441'], [['milestoat', 20], ['kettledrone', 21], ['knellcrab', 22]], 300,
    ['You came over on Cass\'s boat? On purpose?', 'Our lamp has been dimming for a month. Men in good coats came down from Vesper and paid for every Glim anyone would sell. No Glims, no glow. No glow, no lamp.', 'I need a flame that will not flinch. Prove yours.'],
    ['Listen to that. Every bell in the hall is humming.', 'Go and light the lamp in the square. Then take the east gate, and warn Wexmoor.'], ['If you meet a Collector, do not be polite.']);
  warden('thorne', 'wex', 'Thorne', ['#7a8f3a', '#a8502e', '#f0c4a0', '#5e4630'], [['scuttlenut', 27], ['heathhog', 27], ['ricklord', 28]], 360,
    ['Mind the baskets.', 'They came here too. Took forty Glims out of my orchard in one night, in jars. JARS. You do not put a thing like that in a jar.', 'I am in a filthy mood, I warn you. Come on.'],
    ['Better. That did me good.', 'Lamp is on the green. North road goes through the Hollowwood, and it has got dark in there. Relight the old posts as you go.'], ['The trees are coming back into fruit. They know.']);
  warden('isaura', 'fold', 'Isaura', ['#5a44a0', '#1b1226', '#d89a70', '#efe3cb'], [['quillbat', 31], ['candelabeetle', 32], ['scrivampire', 33]], 420,
    ['Speak softly, please. Half the town is asleep, and the other half is nocturnal.', 'Light and dark are not enemies. Each is what the other one looks like from outside. The Collectors only understand half of that.', 'Show me you understand both.'],
    ['Yes. You let the dark be, and stood in it anyway.', 'The lamp is by the crossroads. Highcairn is above us, up the pass. Dress warmly.'], ['Lumen and gloam each hurt the other. Neither ever wins for long.']);
  warden('brannoch', 'cairn', 'Brannoch', ['#7d7788', '#d8d0d4', '#e8b58c', '#8f2c26'], [['eiderdrake', 35], ['cairnox', 36], ['stalagmole', 36], ['skarnram', 37]], 500,
    ['HA! Somebody climbed it! In those shoes!', 'I have a rule. Nobody lights my lamp until they have pushed me off my spot. Nobody has pushed me off my spot in eleven years.', 'I would love it if you did. I am so bored.'],
    ['Off my spot! Eleven years! Marvellous!', 'Light her up. Then get back down to Brasswick, the south gate will clear. Dunmarrow is where the jars are made.'], ['I have found a new spot. It is a better spot.']);
  warden('safiya', 'dun', 'Safiya', ['#e0b46a', '#2c2430', '#7a4c34', '#c4643f'], [['dialtoise', 36], ['halitor', 37], ['guineafox', 37], ['glassowary', 38]], 600,
    ['So you shut Hale down. I saw the chimneys stop.', 'My grandmother built the Glassworks to make lamps. Lenses. Windows. They turned it to jars, and I let it happen, because they were polite and they paid.', 'I would like to lose to somebody better than that. Do not hold back.'],
    ['Thank you. I mean that.', 'When my lamp burns, the causeway west of Brasswick will rise. At the end of it is Vesper, and a man called Ashby.'], ['We made a lens this morning. First in six years.'], {});
  const saf = P[P.length - 1], safTalk = saf.talk;
  saf.talk = async (g) => g.has('k_c4') ? safTalk(g) : g.say('Warden Safiya', 'You want my lamp lit. So do I. But west of here the Glassworks is blowing jars day and night, and I will not put a new light where they can reach it.', 'Deal with Foreman Hale. Then come back, and we will do this properly.');

  // ---------- Collectors and Ashby ----------
  foe('c1', 'toll', 25, 10, 'l', 1, 'Collector', [['quillbat', 20], ['pennyfox', 21]], 150, ['Evening. That is a fine set of Glims. Mr Ashby pays forty shells a head, no questions.', 'No? Then I will take them the untidy way.'], ['Forty-five. Final offer.', 'Fine. FINE.'], ['Vesper has not had a dark night in six years. Do you know what that is worth to people?'], collector);
  foe('c2', 'wood', 19, 6, 'l', 1, 'Collector', [['pennyfox', 26], ['quillbat', 26], ['jarling', 27]], 200, ['Stop there. This wood is harvested land now. Anything that glows in it is Mr Ashby\'s.'], ['They do not even feel it. That is what we were told.', 'That is what we were told.'], ['I put out the posts so they would come to my lantern. They came right up to it. They trusted it.'], collector);
  foe('c3', 'under', 10, 14, 'l', 3, 'Collector', [['coffinch', 31], ['jarling', 31], ['guineafox', 32]], 260, ['Down here too? You are everywhere. Like damp.'], ['I am going to go and be a baker.'], ['Bread. Nobody ever chased anyone down a cave over bread.'], collector);
  foe('c4', 'glass', 5, 14, 'r', 3, 'Foreman Hale', [['slagsnail', 36], ['jarling', 36], ['glassowary', 37], ['jarling', 37]], 420, ['You have any idea how many street lamps there are in Vesper? Nine thousand. Do you know what is in each one?', 'I do. I made the jars.', 'So do not tell me it is wrong. I KNOW it is wrong. Just try and stop me.'], ['...Good. All right. Furnaces off.', 'Ashby is in the Lampworks, top of the city. He is not a monster, that is the worst part. He is afraid of the dark.'], ['I am melting them down. Every one.'], { look: ['#6b4636', '#a8502e', '#e8b58c', '#4a4250'] });
  P.push(keeper('ashby', 'vesper_works', 5, 2, 'd', ['#efe3cb', '#d8d0cc', '#f0c4a0'], 'Lamplord Ashby', T(['jarling', 43], ['guineafox', 44], ['anchorite', 44], ['scrivampire', 45], ['candelabeetle', 46]), 1500,
    ['Please keep your voice down. They get agitated.', 'When I was nine the lamp at home went out for one night. My brother went to see why. That is all. That is the whole story, he just did not come back.', 'So I built a city where it is never dark. You are standing in it. And you have come to ask me to turn it off.', 'No.'],
    ['It is only the dark. It is only the dark. It is only...'], { see: 0, warden: 1, later: ['I sat on the roof last night. I counted four thousand stars, and then I lost my place.', 'I think I will go up again tonight.'],
      won: async (g) => {
        await g.say('', 'You open the first jar. Then the next one. Then there is no stopping it.');
        g.set('vesper'); await g.glory();
        await g.say('', 'Nine thousand lights go up over the roofs of Vesper like a held breath let go. And then, for the first time in six years, it is dark.', 'Someone in the street says "Oh." Then someone else. They are all looking up. There are stars.', 'After a while, down by the fountain, one small light comes back. Nobody called it. It settles in an open lamp, and stays.', 'Then another. Then another.');
        await g.say('Lamplord Ashby', 'They came back. Nobody made them.');
        await g.credits('Vesper, by choice', 'Every lamp on the mainland is lit by something that wanted to be there. The coast is open, the old lights are awake, and there are fables still to find.');
        await g.say('', 'You stay up to watch them, that first night. All four thousand.', 'Just before dawn, one of them goes out. It does not fall, and there is no cloud. It is simply put out.', 'The night after that, it happens again.');
      } }));

  // ---------- keepers on the road ----------
  foe('mabry', 'toll', 10, 9, 'd', 1, 'Mabry', [['milestoat', 20], ['scuttlenut', 20]], 120, ['Eleven miles to Wexmoor! Twelve if I beat you, because you will be walking slower.'], ['Eleven it is.'], ['My Milestoat says you have come four hundred and six miles. Is that right?']);
  foe('linnet', 'toll', 34, 9, 'u', 1, 'Linnet', [['drumbee', 21], ['drumbee', 21], ['pennyfox', 22]], 130, ['We are a trio! Usually people clap!'], ['Tough crowd.'], ['The bees think you have good rhythm. They are being kind.']);
  foe('alder', 'wood', 17, 33, 'l', 1, 'Alder', [['mushamble', 24], ['barkhound', 25]], 150, ['The posts are out. I will not go further in. But I will absolutely fight you about it.'], ['All right, braver than me.'], ['Five posts. Two in the west, one in the far corner past the split oak, two out east. Light all five and the north path clears.']);
  foe('hazel', 'wood', 12, 20, 'u', 2, 'Hazel', [['bulbeetle', 25], ['bulbeetle', 26]], 160, ['Shh! You will scare the... no, wait, they like you. That is annoying. Fight me.'], ['They still like you. Hmph.'], ['There is a hill in this wood that was not here last spring.']);
  foe('runa', 'pass', 18, 33, 'r', 1, 'Runa', [['mittenkin', 28], ['eiderdrake', 29]], 180, ['You look cold! Exercise!'], ['See? Warm!'], ['Left mitten is called Left. Right mitten has not been found.']);
  foe('tor', 'pass', 15, 23, 'u', 1, 'Tor', [['skarnling', 29], ['skarnling', 29], ['kettledrone', 30]], 190, ['They were standing on my roof this morning. Now they can stand on you.'], ['They respect you now. Watch your head.'], ['I am building a taller roof.']);
  foe('sefa', 'pass', 15, 9, 'u', 1, 'Sefa', [['mittenkin', 31], ['eiderdrake', 31]], 200, ['I heard something singing inside the glacier. Did you hear it? No? Then you will have to do.'], ['There! Did you hear THAT?'], ['It only surfaces when nobody is expecting it.']);
  foe('orrin', 'under', 25, 23, 'u', 1, 'Orrin', [['stalagmole', 32], ['coffinch', 33]], 220, ['Do you know how few people come down here? Two. You, and the one I lost.'], ['He is fine, by the way. He went to be a baker.'], ['There is a door in the east with no handle. I leave it alone, and it leaves me alone.']);
  foe('idris', 'salt', 27, 9, 'r', 1, 'Idris', [['saltamander', 32], ['whirligust', 33]], 230, ['Halt! Is that real? Are you real? Prove it!'], ['Extremely real. Ow.'], ['I once walked toward a gazelle for nine hours. It was always a mile away.']);
  foe('noor', 'salt', 15, 16, 'r', 1, 'Noor', [['cactoad', 34], ['dialtoise', 34]], 240, ['You are exactly on time.'], ['And finished early. Impressive.'], ['It is a quarter past. It is always a quarter past, if you stand here.']);
  foe('bexley', 'salt', 25, 28, 'l', 1, 'Bexley', [['whirligust', 35], ['guineafox', 35], ['saltamander', 35]], 250, ['Dunmarrow is right there. You can see it. You cannot have it.'], ['You can have it.'], ['Try the dates. Not from Tomas.']);
  foe('petra', 'glass', 22, 6, 'l', 2, 'Petra', [['slagsnail', 35], ['glassowary', 36]], 280, ['Hale pays me to keep people out. He looks sadder every week, but he pays.'], ['Honestly? Go on through. Somebody should.'], ['I am going to ask Safiya for a job. A proper one.']);
  foe('mara', 'mile', 42, 10, 'u', 2, 'Mara', [['barnaclown', 37], ['gullible', 38]], 300, ['Ring a bell, the tide turns. Ring it twice, it turns back. That is all the help you get before I win.'], ['That is all the help you get.'], ['Every island has a bell. The builders were not cruel, just theatrical.']);
  foe('perrin', 'mile', 18, 11, 'd', 1, 'Perrin', [['anchorite', 38], ['kelpony', 38]], 310, ['I have been standing here since low tide. Which low tide? Good question.'], ['Tuesday. It was Tuesday.'], ['Something down there rings back when you ring the bell. Have you noticed that?']);
  foe('wells', 'mile', 7, 11, 'd', 1, 'Wells', [['barnaclown', 39], ['gullible', 39], ['kelpaladin', 41]], 340, ['Vesper is behind me, and it is very bright, and I do not think you will like it.'], ['Somebody has to not like it out loud. Go on.'], ['I used to be able to see the stars from here.']);

  // ---------- residents ----------
  who('b1', 'brass_h1', 5, 4, 'd', 'Ingrid', ['I sold them ours. She used to sleep in the coal scuttle.', 'It was forty shells. I keep counting them. It is always forty.'], 'vesper', ['She came back! She was in the coal scuttle this morning, as though nothing had happened!']);
  who('b2', 'brass_h2', 5, 4, 'd', 'Fitch', ['Tough Glims hit back with whatever hurts most. Look at what a warden is about to do, then decide who should be standing there.'], 0, []);
  who('b3', 'brass', 13, 15, 'd', 'Bellwright Ames', ['Four great bells in this city: north, east, south, west. All tuned to each other. Nobody remembers what for.', 'There is a clockmaker in Lanternfold who claims she does.'], 0, []);
  who('b4', 'brass', 27, 15, 'd', 'Tansy', ['Vesper is lovely at night. I mean, there is no night. That is what is lovely about it.', 'I do not know why I feel sad when I say that.'], 'vesper', ['I had never seen stars. I thought people were making them up.']);
  who('b5', 'brass', 21, 23, 'l', 'Dockhand Roe', ['South gate, east gate, west gate. All choked with dark. Each one listens to a different lamp.'], 'cairn', ['South gate is clear! Take water. Take more water than that.']);
  who('w1', 'wex_h1', 5, 4, 'd', 'Nettle', ['My sister went to Highcairn. She said she would write. It has been two years.'], 'l_w1', ['She wrote every week. Every single week.']);
  who('w2', 'wex_h2', 5, 4, 'd', 'Bramwell', ['Tap a Glim in your menu and you can choose which four moves it brings. I forget that myself, and I wrote it on the wall.'], 0, []);
  who('w3', 'wex', 13, 13, 'r', 'Poppy', ['Did you see the fox with the coin on its tail? I threw it a shell and it threw me CHANGE.'], 0, []);
  who('f1', 'fold_h2', 5, 4, 'd', 'Rowan', ['There are lights older than the lamps. One for each sort of country: marsh, forge, headland, forest, ice, salt, sea.', 'They say you might walk a thousand nights before you see one. My aunt saw one on a Tuesday, buying onions.', 'The ones who know a place completely, every creature in it, seem to have better luck.'], 0, []);
P.push({ id: 'f2', m: 'fold', x: 19, y: 15, dir: 'l', look: look(), n: 'Lantern-child Io', talk: async (g) => {
    if (g.has('io')) return g.say('Io', 'Seven lamps, seven sorts of flame! The forge, the harbour, the orchard, the mountain, the headland, the glass town, and ours.', 'It has to be a bit grown up first, or it just gets hot and cross. And you cannot un-light them, so be SURE.');
    await g.say('Io', 'Terns roost on our lamps when they are late coming home. This one is only a chick, and it has taken to you.', 'It does not know what it is yet. Whichever town lamp it warms itself at, it turns into THAT.'); g.join('blanktern', 34); g.set('io'); await g.say('', 'A Blanktern hops into step beside you.', 'If your party is full, it will be waiting at the Roost.');
  } });
  who('c5', 'cairn_h2', 5, 4, 'd', 'Astrid', ['I write to my sister in Wexmoor. She does not answer. I expect she is busy.'], 'l_c5', ['She thought I had forgotten her. Two years! I am going down as soon as the pass is dry.']);
  who('c6', 'cairn', 19, 13, 'l', 'Snorri', ['It is not that high. You get used to it. Do not look over there.'], 0, []);
  who('d1', 'dun_h1', 5, 4, 'd', 'Farid', ['I applied to the Lens Guild nine years ago. One does not like to chase.'], 'l_d1', ['ACCEPTED! Nine years ago! I am nine years late for work!']);
  who('d2', 'dun_h2', 5, 4, 'd', 'Leocadia', ['A dazed Glim cannot be dazed again for a couple of turns. Save it for the big one.'], 0, []);
  who('d3', 'dun_h3', 5, 4, 'd', 'Old Basil', ['Salt keeps everything. Footprints. Grudges.'], 0, []);
  who('d4', 'dun', 16, 14, 'd', 'Zaynab', ['The Glassworks is down the west road. It used to sing. Now it just roars.'], 'k_c4', ['Listen! It is singing again!']);
  who('v1', 'vesper_h1', 5, 4, 'd', 'Madame Orlova', ['Curtains? At night? What an odd idea.'], 'vesper', ['I have bought curtains. And then I left them open.']);
  who('v2', 'vesper_h2', 5, 4, 'd', 'Dash', ['The lamp outside my window looks at me.'], 'vesper', ['The lamp outside my window waved. I waved back.']);
  who('v3', 'vesper_h3', 5, 4, 'd', 'Professor Lunt', ['I teach astronomy. Theoretical astronomy, these days.'], 'vesper', ['Forgive me, I cannot stop. Every one of my students was on the roof. EVERY one.']);
  who('v4', 'vesper_h4', 5, 4, 'd', 'Bettina', ['My brother was a Collector. He says he is a baker now. He is dreadful at it.'], 0, []);
  who('v5', 'vesper', 24, 17, 'd', 'Lamplighter Joss', ['No lighting to do, any more. They never go out. I just walk round and say good evening to them.', 'Do not tell anyone, but some of them say it back.'], 'vesper', ['Open doors on every lamp now. They come in when they feel like it. I still say good evening.']);
  who('v6', 'vesper', 14, 19, 'd', 'Mr Peverell', ['The Lampworks? Straight up the avenue. Mr Ashby sees anybody. He is very courteous.'], 0, []);
  who('v7', 'vesper_circuit', 4, 2, 'd', 'Registrar Pym', ['The Keepers\' Circuit. Eight wardens, one ring, one lamp at the end of it.', 'We have not held one since the lamps went bad. I would need all eight wardens to agree.'], 'vesper', ['All eight of them wrote to me. ALL eight. Brannoch\'s letter was mostly capitals.', 'The ring is being rebuilt. When it is ready, you will be the first name on my list.']);
  Object.assign(G.SIGNS, { 'brass,16,13': 'Brasswick. East: Wexmoor by the Tollroad. South: Dunmarrow. West: Vesper, tide permitting.', 'wex,14,10': 'Wexmoor. Please do not feed the apples to the foxes. They sell them.', 'fold,12,14': 'Lanternfold. Quiet after dusk. It is always after dusk.', 'cairn,14,9': 'Highcairn. Elevation: yes.', 'dun,17,9': 'Dunmarrow. Glass, salt, dates. West: the Glassworks.', 'vesper,20,14': 'Vesper, the city without a night.', 'toll,4,9': 'The Tollroad. The toll was abolished. The stoats were not informed.', 'wood,18,36': 'The Hollowwood. If the posts are out, turn back. If you are here to light the posts, thank you.', 'pass,13,37': 'Snowmelt Pass. Goats have right of way.', 'salt,21,3': 'The Saltpans. What you are looking at is probably not there.', 'mile,44,9': 'The Drowned Mile. Ring for the tide.' });

  // ---------- pickups. A sixth entry means it only shows once that flag is set ----------
  G.ITEMS.match = { n: 'Burnt match', d: 'Older than it looks. Still a little warm.', key: 1 };
  G.PICKUPS.push(['brass', 33, 25, 'deep', 1], ['brass', 7, 28, 'chime', 2], ['toll', 41, 5, 'deep', 1], ['toll', 3, 16, 'salve', 3], ['wex', 29, 20, 'rekindle', 1], ['wood', 8, 8, 'deep', 2], ['wood', 26, 27, 'oil', 2], ['wood', 7, 31, 'chime', 1], ['fold', 4, 21, 'deep', 1], ['pass', 25, 4, 'dawn', 1], ['pass', 4, 30, 'deep', 1], ['cairn', 27, 21, 'oil', 2], ['under', 32, 6, 'dawn', 1], ['under', 14, 24, 'deep', 2], ['salt', 41, 11, 'chime', 2], ['salt', 4, 29, 'dawn', 1], ['dun', 31, 11, 'deep', 1], ['glass', 28, 23, 'deep', 3], ['glass', 7, 16, 'dawn', 1], ['mile', 31, 14, 'dawn', 2], ['mile', 5, 9, 'deep', 2], ['vesper', 40, 28, 'dawn', 1],
    ['saltmere', 2, 17, 'match', 1, 'q_match'], ['marsh', 27, 12, 'match', 1, 'q_match'], ['hollow', 21, 13, 'match', 1, 'q_match'], ['gale', 13, 5, 'match', 1, 'q_match'], ['brass', 10, 27, 'match', 1, 'q_match']);

  // ---------- the four fables ----------
  // 1. The first match: Marget starts it, five matches, one cold fire ring on Saltmere beach
  const nan = P.find((p) => p.id === 'nan'), oldNan = nan.talk;
  nan.talk = async (g) => {
    if (!g.has('end') || g.has('q_match')) return g.has('q_match') && !g.has('m_match') ? g.say('Marget', 'Five of them, struck and dropped. Four along this coast, one across the water where she got off the boat. Then the old fire ring on the beach.') : oldNan(g);
    await g.say('Marget', 'My gran used to say the first flame on this coast was not found, it was struck. By a girl, on the beach, in the rain. It took her five matches.', 'The fire never went out, gran said. It just got up and left. If somebody brought it those five matches, it might remember where it started.'); g.set('q_match');
  };
  // 2. Undelivered: the dead letter office in Brasswick
  G.LETTERS = {
    wren: ['Warden Wren', 'A letter? Nobody writes to me. That is by design.', '...It is from my first apprentice. She made warden, in the south. She says I was a nightmare, and that she was never once afraid, because of it.', 'Go away now, please. There is wind in my eyes.'],
    w1: ['Nettle', 'For me? This is Astrid\'s hand. This is dated two years ago. "I have written every week, do write back when you can."', 'She did not forget. She did not forget!'],
    c5: ['Astrid', 'From Nettle! But this is so old... "I expect you have lots of friends up there by now."', 'Oh, you great goose. You great, silly goose.'],
    d1: ['Farid', 'The Lens Guild seal. Nine years. Well. It will say no.', 'It does not say no.'],
  };
  P.push({ id: 'post', m: 'brass_post', x: 4, y: 2, dir: 'd', look: look('#3f6f8f'), n: 'Postmistress Quill', talk: async (g) => {
    const left = Object.keys(G.LETTERS).filter((k) => !g.has('l_' + k)), N = 'Postmistress Quill';
    if (g.has('m_epistrel')) return g.say(N, 'Not one letter left on the shelves. I have started writing my own.');
    if (!g.has('q_post')) { await g.say(N, 'Dead letter office. Everything that could not be delivered, right back to the beginning. Some nights the shelves rustle.', 'Four of these people are still alive, you know. Wren on Galehead. Nettle in Wexmoor. Astrid in Highcairn. Farid in Dunmarrow.', 'I cannot leave the desk. Would you?'); g.set('q_post'); return g.say('', 'You take four very late letters.'); }
    if (left.length) return g.say(N, `Still to go: ${left.map((k) => G.LETTERS[k][0]).join(', ')}.`);
    await g.say(N, 'All four? You found all four?', 'Then why are the shelves... oh. Oh, look at that.'); await g.say('', 'Every letter in the room lifts at once. They fold, and fold again, and open their wings.');
    await g.fable('epistrel', 46);
  } });
  // 3. The four bells: a clockmaker's riddle, solved on the bells of Brasswick
  P.push({ id: 'clock', m: 'fold_h1', x: 5, y: 4, dir: 'd', look: look(), n: 'Ottilie Penn', talk: async (g) => {
    if (g.has('m_hourhare')) return g.say('Ottilie Penn', 'It looked at my best clock and laughed. I have never been so proud.');
    await g.say('Ottilie Penn', 'Brasswick\'s four bells are a clock. The largest ever made. It only strikes once, and only if you ring it in the right order.', 'My teacher left me this. "First, the one that sees the sun come up. Next, the one that has it at noon. Third, the one that watches it drown. Last, the one it never visits."', 'I am too old to go climbing about with bells. You do it.'); g.set('q_bells');
  } });
  const ORDER = { '32,23': 1, '16,37': 2, '7,23': 3, '17,13': 4 }, SIDE = { '32,23': 'east', '16,37': 'south', '7,23': 'west', '17,13': 'north' };
  G.bell = async (g, m, k) => {
    if (m === 'mile') { g.tide(); return g.say('', 'The bell rolls out over the flats. Somewhere underneath, something answers, and the water changes its mind.'); }
    const at = g.val('b_seq') || 0;
    if (!g.has('q_bells') || g.has('m_hourhare')) return g.say('', `The ${SIDE[k]} bell. It has a lovely voice.`);
    if (ORDER[k] !== at + 1) { g.val('b_seq', ORDER[k] === 1 ? 1 : 0); return g.say('', `The ${SIDE[k]} bell rings.`, ORDER[k] === 1 ? 'The note hangs in the air, waiting.' : 'The sound falls flat. Whatever was listening has stopped.'); }
    g.val('b_seq', at + 1); await g.say('', `The ${SIDE[k]} bell rings.`, ['The note hangs in the air, waiting.', 'The first note is still going. They fit together.', 'Three notes now. Every clock in Brasswick has stopped.', 'All four. It is, very briefly, exactly now.'][at]);
    if (at === 3) { g.val('b_seq', 0); await g.fable('hourhare', 46); }
  };
  // 4. The unlit road: befriend three kinds of gloam, then knock on a door with no handle
  const dark = (g) => G.ORDER.filter((k) => G.types(k).includes('gloam')).filter((k) => g.met(k)).length;
  P.push({ id: 'ysolde', m: 'cairn_h1', x: 5, y: 4, dir: 'd', look: ['#4a3a60', '#e6e0dc', '#e8b58c'], n: 'Ysolde', talk: async (g) => {
    if (g.has('m_parasable')) return g.say('Ysolde', 'So it was you it walked home with. I am glad. I was worried it was lonely.');
    await g.say('Ysolde', 'When I was small I was lost on the pass, at night, in the snow. Something walked beside me the whole way down. It held something over my head.', 'I turned round at the door to say thank you. There was only the one set of footprints.', 'It lives under the mountain, behind a door with no handle. They say it only opens for someone the dark already trusts. Three kinds of gloam, at the least.'); g.set('q_dark');
  } });
  G.door = async (g) => {
    if (g.has('m_parasable')) return g.say('', 'Just a wall. A dry one, oddly.');
    if (!g.has('q_dark')) return g.say('', 'A door with no handle, set into the rock. It feels like being looked at.');
    if (dark(g) < 3) return g.say('', `The door considers you. You have earned the trust of ${dark(g)} kinds of gloam. It wants three.`);
    await g.say('', 'You put your lantern down, and close the shutter.', 'It is completely dark. After a moment it stops being cold. Something has opened above your head, and it is not raining any more. It was never raining.'); await g.fable('parasable', 48);
  };
  G.fire = async (g) => {
    if (g.has('m_matchkin')) return g.say('', 'A ring of stones, warm to the touch.');
    if (!g.has('q_match')) return g.say('', 'A ring of blackened stones. Nobody has lit it in a very long time.');
    if (g.count('match') < 5) return g.say('', `A cold fire ring. You have ${g.count('match')} of the 5 matches.`);
    await g.say('', 'You lay the five burnt matches in the ring, the way someone did once, in the rain.', 'There is no reason for them to catch.', 'They catch.'); await g.fable('matchkin', 40);
  };
  const N = (h, k) => Object.keys(k).filter((x) => h('l_' + x)).length;
  G.QUESTS = [
    { n: 'The first match', on: 'q_match', done: 'm_matchkin', who: 'Marget in Saltmere', t: (h, g) => g.count('match') < 5 ? `Find the burnt matches: ${g.count('match')} of 5. Four on the old coast, one near the south of Brasswick.` : 'Bring the matches to the fire ring on Saltmere beach.' },
    { n: 'Undelivered', on: 'q_post', done: 'm_epistrel', who: 'the dead letter office in Brasswick', t: (h) => N(h, G.LETTERS) < 4 ? `Letters delivered: ${N(h, G.LETTERS)} of 4. Wren, Nettle, Astrid, Farid.` : 'Go back to the dead letter office.' },
    { n: 'The four bells', on: 'q_bells', done: 'm_hourhare', who: 'a clockmaker in Lanternfold', t: () => 'Ring Brasswick\'s bells in order: sees the sun come up, has it at noon, watches it drown, never visited.' },
    { n: 'The unlit road', on: 'q_dark', done: 'm_parasable', who: 'an old woman in Highcairn', t: (h, g) => dark(g) < 3 ? `Befriend three kinds of gloam Glim: ${dark(g)} of 3.` : 'Go to the door with no handle in the Undercroft.' },
  ];
  const oldGoal = G.goal;
  G.goal = (h) => !h('end') ? oldGoal(h) : !h('sailed') ? 'A light answered from across the water. Ask Cass at the Saltmere dock.' : h('vesper') ? G.goal3(h) : h('dun') ? 'Take the west causeway out of Brasswick, cross the Drowned Mile, and find Ashby in Vesper.' : h('k_c4') ? 'Hale is beaten. Go back to Warden Safiya in Dunmarrow.' : h('cairn') ? 'Go south from Brasswick to Dunmarrow, then shut down the Glassworks to its west.' : h('fold') ? 'Climb Snowmelt Pass to Highcairn and beat Warden Brannoch.' : h('wex') ? 'Go north through the Hollowwood, relighting its five posts, to Lanternfold.' : h('brass') ? 'Follow the Tollroad east to Wexmoor and find Warden Thorne.' : 'Find Warden Odalys in the big hall in Brasswick, then light the city lamp.';
  P.find((p) => p.id === 'orla').talk = ((old) => async (g) => g.has('vesper') ? g.say('Orla', 'I read about it. Nine thousand lamps, and every one of them open. I always said you were stubborn.') : g.has('end') && !g.has('sailed') ? (await old(g), g.say('Orla', 'And something blinked back at us from over the water. Cass has a boat. I have a feeling.')) : old(g))(P.find((p) => p.id === 'orla').talk);
  G.settle?.(); // everyone takes their place on the bigger maps (js/keepers.js)
  // Nobody should be standing half-hidden behind a tree
  for (const p of P) { const t = M[p.m].t, r = t[p.y + 1]; if (r && r[p.x] === '#' && p.y + 1 < t.length - 1) t[p.y + 1] = r.slice(0, p.x) + '.' + r.slice(p.x + 1); }
  // Roofs lean out over the row behind a building, so nobody waits there
  for (const p of P) { const t = M[p.m].t, free = (x, y) => t[y]?.[x] && !G.SOLID.has(t[y][x]) && t[y + 1]?.[x] !== 'R' && !P.some((q) => q !== p && q.m === p.m && q.x === x && q.y === y); if (t[p.y + 1]?.[p.x] !== 'R') continue; for (let d = 1; d < 9; d++) { const s = [[d, 0], [-d, 0], [0, -d], [d, -1], [-d, -1]].find(([a, b]) => free(p.x + a, p.y + b)); if (s) { p.x += s[0]; p.y += s[1]; break; } } }
})(globalThis.GK = globalThis.GK || {});

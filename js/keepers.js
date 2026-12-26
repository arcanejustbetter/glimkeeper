// Everybody who came with the bigger roads: seventy more keepers, new teams for the old ones, and thirty-four more front doors.
// One line each:  id | name | team | before | after | later      A line starting with = only gives somebody from story.js or story2.js a new team.
// Levels are worked out from how far along the road they stand; !20,21,22 sets them outright.
(function (G) {
  const COATS = ['#5e7fa8', '#b8624a', '#6f8f4a', '#8a6bb0', '#c9973a', '#4a8f86', '#a8586f', '#7a6a5a', '#3f7f6a', '#c46a8a'], HAIR = ['#2c2430', '#7a4a2c', '#c9a05a', '#d8d0d4', '#4a3a38', '#a8502e', '#e8d8b0'], SKIN = ['#f0c4a0', '#d89a70', '#a8714c', '#7a4c34', '#e8b58c'], HATS = ['#c4432f', '#3f6f4a', '#d9a441', '#4a4458', '#5cb8d6'];
  let n = 3; const look = () => { n++; return [COATS[(n * 7) % 10], HAIR[(n * 3) % 7], SKIN[(n * 2) % 5], ...(n % 4 === 0 ? [HATS[(n >> 2) % 5]] : [])]; };
  // keepers' levels along each road, first to last
  const ROAD = { marsh: [5, 9], hollow: [12, 16], gale: [18, 22], toll: [30, 34], wood: [35, 39], pass: [40, 44], under: [44, 48], salt: [45, 49], glass: [47, 49], mile: [51, 55] };
  const LINES = `
marsh1|Wendeline|tussvole muddlin|You are standing on my onions. There are no onions yet. There were going to be.|There are definitely no onions now.|I have decided to grow reeds. They seem keen.
marsh2|Ferris|eelumen ribbubble|I dropped my lantern in the water, and something down there switched it back on.|It says well played. I think. It is mostly flickering.|Do not put your hand in after it.
marsh3|Old Tamzin|fendeer otterly dewdart|Forty years I have guarded this end of the marsh. Nobody has ever wanted to come to this end of the marsh.|Well. Worth the wait.|There is something shiny behind me. I have never been able to bend down for it.
marsh4|Quillon|bitterush puddlark|Stand very still. I am counting herons. You are now a heron.|One heron. Aggressive.|Two hundred and six, and you.
marsh5|Bettany|ribbubble tussvole|The path north is shut, so I have been practising on everybody who turns up to look at it.|You can look at it now.|It is a very good dark. Thick. You could spread it on toast.
marsh6|Rufus|muddlin rushlin|My boots are still in there. If you win, you can have them.|You would have to go and get them, though.|I can see the left one from here.
marsh7|Ada|dewdart fendeer pennip|Kiln Hollow is up there. It is hot, and it is horrid, and you are not going until I say so.|I say so.|Take balm for the burns. Take two.
hollow1|Gethin|robrick clinket cobblet|Mind the kettle. Mind the other kettle. Everything in here is a kettle.|That is you off the boil, then. No, me. I am off the boil.|One lump or two? Of coal.
hollow2|Sorrel|coalt terradillo sootmoth|I race the Coalts down this tunnel. The tunnel usually wins.|Beaten by a pedestrian.|Left at the lava. If you are in the lava, you have missed it.
hollow3|Dov|pugnace porcelynx smoulverine|You have the look of a person who has not yet been bitten by a teapot.|Give it time.|The teapot is called Susan. Everything down here is called Susan.
hollow4|Marl|giraflue cobblet pugnace|I dig, she looks. She has the neck for it.|She saw that coming, and did not say a word.|She says there is something up the side tunnel. She will not say what.
hollow5|Una|clinket sootmoth robrick|Ignace sent me to find out if you were any good, and to tell him if you were not.|I shall say you were fine. I shall say it quickly.|He is just round the corner. He has been polishing the hammer.
hollow6|Brock|terradillo smoulverine pugnace|Last one before the warden. I am the one people do not mention.|You are going to mention me, are you not?|Rest first. I mean it. Nobody ever does.
gale1|Merrin|gorsehopper huffin glidget scrabbit|The wind took my tent, my supper and my brother. The brother walked back.|The wind can have this one as well.|If you see a tent, it is mine.
gale2|Aldous|scrabbit thistledonk heathhog beaconda|Everything on this hill has a spine or a grudge. Mine have both.|I felt that in the grudge.|Thistles are only a flower with boundaries.
gale3|Sister Peg|beaconda foghornbill albastorm|SPEAK UP. I LIVE WITH A FOGHORN.|WHAT? OH. WELL DONE.|WHAT?
gale4|Tobit|surfleece albastorm thistledonk huffin|I have been to the edge and looked over. There is another edge.|You go on, then. Mind the edge.|There is a third edge. I am making a list.
gale5|Hild|huffin scrabbit beaconda surfleece|One more bend, everyone says. It is just one more bend. They have been saying it for six bends.|It is just one more bend.|I lied. It is two.
gale6|Captain Roake|albastorm foghornbill gorsehopper glidget|I lost my ship on these rocks because that lamp was out. You take it seriously, or you go back down.|Aye. That will do.|I will be watching for it. I will be watching all night.
brass1|Nib|pennip surfleece milestoat|!25,25,26 In Brasswick, everybody hears you coming. Let me hear you leave.|Oh, that was a lovely sound. Not for me, though.|I can tell who is coming by their boots. Yours squeak.
brass2|Dockhand Vera|barnaclown knellcrab otterly|!25,26,26 Nothing goes past the crates without a stamp. Have you got a stamp? Then you had better have a Glim.|Stamped.|The barnacles are paperwork, in a way.
brass3|Lorcan|foghornbill albastorm drumbee|!26,26,27 Odalys taught me. She said I was loud. I think she meant it kindly.|She did not mean it kindly, did she?|She rings low, then she rings lower. Watch the second one.
brass4|Clemency|glidget thistledonk beaconda geodger|!26,27,27,27 Everyone who fights Odalys stops here first, and most of them go home from here.|Not you, apparently.|She keeps two salves up her sleeve. It is a big sleeve.
toll1|Hodge|trundlebug hamstack scaredycrow tollgander|That is my hay you are walking on. It is also my Glim. It is a complicated field.|You had better go round. You will be in good company, everyone goes round.|He sleeps in the barn. He is the barn.
toll2|Bella Pike|tollgander magpence gobblestone llamplight|One shell for the bridge. There is no bridge. It is the principle.|Free passage. Do not tell the goose.|The goose has been told.
toll3|Rook|raccoin pennyfox magpence hamstack|I never steal from travellers. I let the birds do it.|Take it back. Take all of it back. How did you do that?|They only take what sparkles. You are fairly safe.
toll4|Verity|llamplight scuttlenut kettledrone gobblestone|Good evening! I sell directions. That way is free. All of the others cost a battle.|That way. It was always that way.|People will pay for anything, if you point confidently.
toll5|Osric|gobblestone tolltroll trundlebug scaredycrow|Under my road? OVER my road? Nobody ever says "along". I should have thought of along.|Along you go.|I have written to the troll. The troll has written back. Lovely hand.
toll6|Peony|hoardling scaredycrow tollgander llamplight|Wexmoor is one hill away, and I have been told to make it feel like two.|All right. One.|Thorne is in a mood. Thorne is always in a mood. This is a different one.
wood1|Mossie|spindoily possember bulbeetle knockwood|I came in for mushrooms on a Thursday. Is it still Thursday?|I am going to go on saying Thursday.|I have stopped asking. The mushrooms are very good.
wood2|Garrick|knockwood barkhound antler nightinglow|Knock knock. No, that was the tree. It does that. It does that all night.|Who is there? You are. Fair enough.|I knocked back once. We do not talk about that.
wood3|Willa|nightinglow panthicket wherewolf timbeaver|Whatever you do, do not ask the wolf where it is.|You asked it, did you not? Now we will be here for hours.|It is behind you. No. It is behind me.
wood4|Bram Hollis|timbeaver mushamble antler knockwood|The path moves. I have proof. I tied a ribbon to it.|You can keep the ribbon.|The ribbon is in a different tree now.
wood5|Nan Teasel|pageist spindoily guineafox antler|There is a post back there that has been dark for a month, and I am too old and too frightened to go and light it.|Then you had better do it, dear.|Is it lit? It is warmer. I thought it was warmer.
wood6|Corvin|rustlewyrm wherewolf knockwood possember|You have come a very long way to get to a dead end.|The end is not as dead as it was.|I live here for the quiet. It has been a busy day.
wood7|Ember-Jane|glimfae entwig nightinglow possember|I lost my shadow near here. It had better manners than me.|If you find it, say I am sorry about the shouting.|It waved. From over there. I think we are going to be all right.
pass1|Halvard|snowslump flurrimp yetiny lemmidrop|There are three rules on this mountain. I have forgotten two. The third is fight me.|I have remembered the second one. It was wear a hat.|The first one was turn back. Too late now.
pass2|Bodil|lemmidrop eiderdrake skarnling flurrimp|They are not jumping off it. They are jumping ONTO it. Nobody ever looks at it from their side.|Onto. You see? Onto.|One of them has been round four times.
pass3|Frode|yetiny snowslump mittenkin quillbat|I have carried this rope for nine days, and I have not yet found anything to tie it to.|You go first. I will hold the rope.|It is a good rope.
pass4|Signe|flurrimp skarnram auroryx snowslump|You have reached the middle. People cry in the middle. It is completely normal.|You are not crying. That is less normal.|I cry every time. It freezes. It is quite pretty.
pass5|Ulf|wintergeist lemmidrop yetiny flurrimp|My grandfather is frozen in this glacier. He says hello. He says you will not get past.|He says he was wrong about you. He never said that to me.|He says shut the door. There is no door, Grandad.
pass6|Torvi|avalumph skarnling flurrimp snowslump|Shout, and the whole top of the mountain comes down. So we will do this in whispers.|well done|sorry about the whispering
pass7|Eskil|rimewyrm skarnram eiderdrake antler|Brannoch has not been beaten in eleven years. Do you know who has been beaten, over and over, right here, by people warming up for Brannoch?|Yes. Well. There you are. That is who.|Go on. Tell him Eskil sent you. He will not know who that is.
under1|Dagny|ossikit urnest torchimp stalagmole|Torches out, please. They wake up the ones without any eyes.|How did you win in the dark? How did you win in the DARK?|They have settled down again. Walk on the flat parts.
under2|Mungo|crypfin coffinch ossikit skarnram|I am not lost. I have been down here for as long as I meant to be.|What year is it, out of interest?|That long? Goodness. I should probably write to someone.
under3|Hester|gargrowl urnest quillbat crypfin|The statues were here before the tunnel. Somebody dug the tunnel to them. Think about that. I have to.|You did not think about it. That was clever.|One of them has turned round since you were last here.
under4|Lamp-eyed Jo|torchimp knightshade stalagmole scrivampire|He was a knight once. He guarded a door. No, not that one. A nicer one.|He says you may pass. He says it to everyone, but he meant it this time.|He would have liked a horse.
under5|Pike|mimichest ossidrake urnest crypfin|There is a chest just round the corner. Go on. Open it. Everybody opens it.|You did not even look at it!|It is sulking.
under6|Sexton Gray|ossidrake gargrowl coffinch scrivampire crypfin|Nobody has ever come down as far as this and gone back the same.|You look much the same. Good for you.|Something with no handle is over there. I leave it flowers.
salt1|Yara|scorchion saltling whirligust cactoad|You have been walking in a circle since dawn. I know, because I have been standing in the middle of it.|Straight on, then. Try it. It is different.|Straight on. No. Straighter.
salt2|Rafi|scarabask dustdevling saltling dialtoise|I am digging for the old city. I have found a spoon.|I have found another spoon.|Nine spoons. I believe I have found the kitchen.
salt3|Leila|mummirage whirligust scorchion saltling|Who told you there was water this way? It was a very tall person in bandages, was it not?|Every time. EVERY time.|There is something, though. Not water. Look behind the rocks.
salt4|Musa|cactoad halitor scarabask dustdevling|I was going to rob you, but it is so hot. Could you rob yourself?|I will just lie here. This is a good place to lie.|You are in my sun.
salt5|Dunya|riddlynx saltling scorchion dialtoise|Answer me this. What walks on two legs in the morning, and loses to me in the afternoon?|That was meant to be you. I need a new riddle.|What has two thumbs and a broken riddle?
salt6|Karim|dunewyrm dustdevling cactoad halitor|Do not run on the flats. It hears you run. I am going to need you to stand quite still while I beat you.|You RAN.|It is under us now. It is only curious.
salt7|Captain Sefu|djinnger scarabask halitor whirligust saltling|I sail this. All of it. Yes, I know. It is a very patient sort of sailing.|Permission to come ashore.|Two hundred feet since spring. She is flying.
glass1|Sill|cullet geckiln marblob slagsnail|Badge? No badge? Then I am supposed to say something frightening. Boo.|I never liked that part of the job.|I handed in my badge. It was glass. It broke.
glass2|Fenwick|bottlimp jarling cullet|I sweep up. You have no idea how much of this job is sweeping up.|You are going to make a mess, are you not? A good one, I hope.|I have put the broom down. First time in six years.
glass3|Greta|marblob reflectre geckiln cullet|I polish the jars. I never look inside. I NEVER look inside.|I looked inside.|I let out the ones on my shelf. Do not tell... actually, tell him.
glass4|Overseer Finch|slagsnail bottlimp prismadrake|Four hundred jars by midnight. You are standing in the way of four hundred jars.|Then there will be three hundred and ninety-nine. Oh, this is going to ruin me.|You know, midnight came, and nothing happened to me at all.
glass5|Tamar|pegaglass marblob glassowary cullet|I made that one. By myself. Nobody asked me to. I was meant to be making jars.|She flew. Did you see? She has never had the room.|I am going to make her a friend.
glass6|Old Bellows|slagolem geckiln slagsnail jarling|I have blown glass since before Hale could spell it. I will not be told by a child with a lantern.|Hm. That is a good lantern, though. Who made that?|It was never supposed to be jars.
glass7|Ruskin|reflectre bottlimp marblob slagsnail|Hale is one floor on. He has not slept. I have not let anyone wake him, and I am not starting with you.|Be quick, then. Be kind, if you can.|He is melting them down. I am holding the tongs.
mile1|Coral|merpup krillowatt coralimp barnaclown|The tide comes in twice a day, and I have not once been ready for it.|I was not ready for that either.|Is it in or out? Do not tell me. Is it?
mile2|Finnegan|cuddlefish gullible anchorite krillowatt|There were nine of us on this island at breakfast. It is a smaller island now.|Eight of them swam. They are fine. They are very smug.|I am going to stay until it is an ocean.
mile3|Isolde's aunt|ghostern merpup kelpony coralimp|She told me about you. She said "tested it, it works". I taught her that.|It works.|Tell her to write to me.
mile4|Barnaby|leviathimble barnaclown cuddlefish krillowatt|I fished up something from the deep and put it in a teacup. Tell me I should not have done that.|I should not have done that.|It likes the saucer.
mile5|Sadie|sirenade gullible coralimp kelpaladin|Shh. Listen. Out there. Someone is singing, and she knows my name.|Oh. She knows everybody's name. Now I feel silly.|It is a nice song, though. When you are not on the rocks.
mile6|Bosun Clegg|krakelp anchorite merpup cuddlefish|That is no island you are standing on. That is Gerald.|Gerald is impressed.|Gerald wants to know if you are finished. He would like to roll over.
mile7|The Ferrywoman|ghostern kelpaladin krakelp krillowatt gullible|I used to row people to Vesper. They stopped wanting to be rowed back. I do not take people any more.|You, I would have rowed back.|You will want to go home again, after. That is how I know you are all right.
=jory|pennip|!5
=dot|rushlin pennip
=abel|puddlark muddlin
=tamsin|puddlark eelumen fendeer reedrake|!8,9,10,10
=hesper|sootmoth cobblet clinket
=tull|geodger porcelynx coalt
=ignace|geodger giraflue robrick golemug kilndrake|!16,17,17,17,18
=isolde|heathhog huffin pennip
=corbin|surfleece scrabbit gorsehopper glidget
=wren|ocarowl surfleece beaconda albastorm nimbuwyrm|!20,20,21,21,22
=odalys|kettledrone tollgander foghornbill gobblestone knellcrab|!26,27,27,27,28
=mabry|milestoat scuttlenut hamstack magpence
=linnet|drumbee kettledrone pennyfox magpence
=c1|quillbat raccoin pennyfox gobblestone
=thorne|scuttlenut hollowjack guineafox glimmicorn ricklord|!32,33,34,34,35
=alder|mushamble barkhound timbeaver possember
=hazel|bulbeetle candelabeetle panthicket spindoily
=c2|guineafox quillbat wherewolf jarling
=isaura|quillbat candelabeetle glimfae pageist nocturn|!37,37,38,38,39
=runa|mittenkin eiderdrake yetiny lemmidrop
=tor|skarnling skarnram kettledrone snowslump
=sefa|mittenkin lemmidrop eiderdrake flurrimp
=brannoch|eiderdrake skarnram auroryx torchimp avalumph pagodern|!42,43,43,43,44,45
=c3|coffinch jarling guineafox torchimp
=orrin|stalagmole coffinch urnest knightshade
=idris|saltamander whirligust saltling cactoad
=noor|dialtoise cactoad scarabask halitor
=bexley|whirligust guineafox halitor scorchion
=petra|slagsnail glassowary geckiln cullet
=c4|slagolem jarling glassowary jarling reflectre|!46,47,48,48,49
=safiya|dialtoise guineafox djinnger halitor lustern|!48,48,49,49,50
=mara|barnaclown gullible coralimp anchorite
=perrin|anchorite kelpaladin cuddlefish krillowatt
=wells|barnaclown ghostern gullible sirenade kelpaladin
=ashby|jarling guineafox prismadrake reflectre candelabeetle scrivampire|!56,56,57,57,58,59`;
  // who lives where:  room | name | what they say | what they press on you, once
  const HOMES = `
saltmere_h1|Tilda|I keep the lamp in the window lit for whoever is late. It does not matter who. Somebody always is.|salve 2
saltmere_h2|Grandpa Rusk|When I was a lad this village was four houses and an argument. Look at it now. Nine houses.
saltmere_h3|Hepsie|Your Glim gives one moment of its best in every fight. Do not spend it on something small.|lamp 3
saltmere_h4|Edwin|A Glim can only burn as bright as the coast around it. When it stops growing, that is not its fault. Go and light something.
saltmere_h5|Rosamund|I knit scarves for the Pennips. They hate them. They look wonderful.
brass_h3|Tinker Moll|You can only get three things out of a bag before the other fellow objects. City rules. I did not write them, I just lost to them.|deep 1
brass_h4|The Quayle twins|We both saw the lights go out over the water. / We both said it was the fog. / It was not the fog.
brass_h5|Alderman Bright|Wardens carry salves, and they know when to use them. Knock the thing out in one, or do not start.
brass_h6|Cook|Soup? It is mostly soup.|deep 2
brass_h7|Jemima|The tide road is under water until somebody lights Dunmarrow. My husband is on the other side of it. He says it is lovely and quiet.
brass_h8|Ernest|I have a map of the whole country. It is out of date. Everything got further apart.
brass_h9|Little Kit|When I am big I am going to beat Odalys. I have a plan. The plan is to be big.
wex_h3|Farmer Bly|The best thing for a mood like Thorne's is somebody else's bad day. Good luck!
wex_h4|Hattie|A warden will not leave a Glim standing in front of the one that beats it. They swap. It tells you so. Hit whatever is coming in. / And if you turn up with a bag of rare ones, they hear about it, and they train.|tonic 1
wex_h5|Clover|I count the apples every night. There is one more every morning. I have not told anyone.
wex_h6|Seth|Five posts in that wood, and I have only ever found three. I have only ever found my way out twice.|oil 2
fold_h3|Paper Wen|Every lantern here is folded by hand. Somebody has to unfold them first, to let the light out. That is me.
fold_h4|Marius|I sleep in the day. This is my day. Good morning.|dawn 1
fold_h5|Aunt Sable|If you guard on the turn before a heavy move, you can hit it back twice as hard. Patience is only a slow sort of violence.
fold_h6|Birdie|My Mushamble ate my homework. Then it did my homework. It got a B.
cairn_h3|Ragna|People ask how we get the piano up here. We do not. We grew up around it.
cairn_h4|Osk|That is a long road you have come up. Sit. Eat. Take the rest with you.|deep 3
cairn_h5|Liv|Brannoch has beaten everybody in this town. He sends flowers after. The flowers are the worst part.
cairn_h6|Old Hedda|There are things in the Undercroft you will not see anywhere else. There is a good reason that you will not see them anywhere else.|silverlamp 2
dun_h4|Samir|The Saltpans took me three days, and I was born here.
dun_h5|Nadia|Hale used to come for dinner. He used to bring a glass bird for the baby. I do not know what I would say to him now.|dawn 1
dun_h6|Ibrahim|Safiya brings six. SIX. Do not go in with one good Glim and three friends.
dun_h7|Zeinab|I heard singing out of the Glassworks last night. Not the furnaces. The jars.
vesper_h5|Mrs Lovelace|We have not used the word "dark" in this house for years. My husband says "the other thing".
vesper_h6|Percival|I came here for a week. The light is so good. You stop noticing that you are tired.|sun 1
vesper_h7|Odette|Ashby came to my shop once. He bought every candle that I had, and asked me if I was all right.
vesper_h8|The Night Clerk|I am the night clerk. There is no night. I have been here for six years, and I have done nothing, and I am exhausted.
vesper_h9|Lucian|Mr Ashby's Glims are the brightest ones there are. He never lets them rest. Look at them when you fight them. They are tired.|starlamp 1
vesper_h10|Baby Ines's father|She will not sleep. None of the babies here will sleep.`;
  // things hidden down the side roads, best ones deepest
  const FINDS = { marsh: 'salve 2,lamp 3,balm 2,salve 2,oil 1,chime 1,rekindle 1,lamp 4,salts 2,salve 3', hollow: 'salve 3,rekindle 1,balm 3,lamp 4,oil 1,salve 3,chime 1,rekindle 1,salts 2,lamp 4', gale: 'salve 4,rekindle 2,lamp 5,salts 2,oil 2,salve 4,rekindle 1,chime 2,balm 3,salve 4', toll: 'deep 1,brasslamp 3,rekindle 2,deep 1,chime 2,oil 2,tonic 1,deep 2,brasslamp 3,dawn 1', wood: 'deep 2,oil 2,dawn 1,brasslamp 4,tonic 1,deep 2,rekindle 2,chime 2,dawn 1,deep 2', pass: 'deep 2,dawn 1,silverlamp 2,deep 2,tonic 2,oil 3,dawn 1,silverlamp 2,deep 3,chime 2', under: 'silverlamp 3,dawn 2,deep 3,sun 1,tonic 2,oil 3,deep 3,silverlamp 3,dawn 1,sun 1', salt: 'sun 1,deep 3,silverlamp 3,dawn 2,tonic 2,deep 3,sun 1,oil 3,chime 3,dawn 2,deep 3', glass: 'deep 4,sun 1,dawn 2,silverlamp 4,tonic 2,sun 1,deep 4,dawn 2,oil 3,sun 2', mile: 'sun 2,starlamp 2,dawn 2,deep 4,tonic 3,starlamp 2,sun 2,dawn 2,oil 4,sun 2', saltmere: 'lamp 3,salve 2,balm 1', brass: 'deep 1,brasslamp 2,oil 2', wex: 'rekindle 2,deep 1,brasslamp 2', fold: 'dawn 1,silverlamp 1,deep 2', cairn: 'deep 2,silverlamp 2,dawn 1', dun: 'sun 1,dawn 1,deep 3', vesper: 'sun 1,starlamp 1,dawn 2' };
  const SIGNS = { marsh: 'Reedmarsh. West, a long way, over a great deal of water: the beacon. North: Kiln Hollow. Please do not feed the bulrushes, some of them are Glims.', wood: 'The Hollowwood. Five posts. If they are out, turn back. If you are here to light them, thank you.', toll: 'The Tollroad. Wexmoor, eleven miles. The toll was abolished. The stoats were not informed.' };
  // brass street keepers: where they stand
  const STREET = { brass1: [23, 25, 'd', 3], brass2: [8, 37, 'r', 3], brass3: [36, 18, 'd', 4], brass4: [47, 25, 'l', 4] };

  G.settle = () => {
    const F = G.FAR || { road: {}, lines: '', homes: '', finds: {}, signs: {} }; Object.assign(ROAD, F.road); Object.assign(FINDS, F.finds); Object.assign(SIGNS, F.signs);
    const P = G.PEOPLE, M = G.MAPS, L = G.LANDS, find = (id) => P.find((p) => p.id === id), clean = (s) => s.split(' / ');
    const key = (k, f) => { const [m, x, y] = k.split(','); return f(m, +x, +y); };
    // 1. everybody in a town moves with it
    for (const p of P) { const o = L[p.m]?.off; if (o) { p.x += o[0]; p.y += o[1]; } }
    G.SIGNS = Object.fromEntries(Object.entries(G.SIGNS).map(([k, v]) => key(k, (m, x, y) => { const l = L[m]; if (l?.off) return [`${m},${x + l.off[0]},${y + l.off[1]}`, v]; if (!l) return [k, v]; const r = l.t.findIndex((q) => q.includes('S')); return r < 0 ? null : [`${m},${l.t[r].indexOf('S')},${r}`, SIGNS[m] || v]; })).filter(Boolean));
    G.PICKUPS = G.PICKUPS.flatMap(([m, x, y, ...r]) => { const l = L[m]; if (!l) return [[m, x, y, ...r]]; if (l.off) return [[m, x + l.off[0], y + l.off[1], ...r]]; return r[0] === 'match' ? [[m, ...l.spots.match, ...r]] : []; });
    for (const [m, l] of Object.entries(L)) { const it = FINDS[m].split(','), far = l.off ? l.loot : [...l.loot].sort((a, b) => G.depth(m, ...a) - G.depth(m, ...b)); far.forEach(([x, y], i) => { const [k, q] = it[i % it.length].split(' '); G.PICKUPS.push([m, x, y, k, +q]); }); }
    // 2. keepers take up their new places, with new teams
    const place = {}; for (const [m, l] of Object.entries(L)) for (const [id, s] of Object.entries(l.stand)) place[id] = [m, ...s]; for (const [id, s] of Object.entries(STREET)) place[id] = ['brass', ...s];
    const team = (id, spec, lv) => { const m = place[id]?.[0], ks = spec.split(' '), [lo, hi] = ROAD[m] || [5, 5], t = m && L[m].stand[id] ? G.depth(m, place[id][1], place[id][2]) : 0; const at = lv || ks.map((_, i) => Math.round(lo + (hi - lo) * t) + (i === ks.length - 1 && ks.length > 1 ? 1 : 0)); return ks.map((k, i) => { let s = k; for (let q = 0; q < 2; q++) { const g = G.SPECIES[s]?.grow; if (g && at[i] >= g[1]) s = g[0]; } if (!G.SPECIES[s]) throw Error('no Glim called ' + k); return [s, at[i]]; }); };
    for (const row of (LINES + F.lines).trim().split('\n')) {
      const f = row.replace(/^=/, '').split('|'), lv = (s) => (s?.[0] === '!' ? s.slice(1).split(' ')[0].split(',').map(Number) : 0);
      if (row[0] === '=') { const p = find(f[0]); p.team = team(f[0], f[1], lv(f[2])); const top = Math.max(...p.team.map((x) => x[1])); p.pay = Math.max(p.pay, top * (p.warden ? 16 : 6)); }
      else { const [id, name, sp, a, b, c] = f, l = lv(a), text = l ? a.slice(a.indexOf(' ') + 1) : a, [m, x, y, d, see] = place[id], t = team(id, sp, l); P.push(G.keeper(id, m, x, y, d, look(), name, t, Math.max(...t.map((q) => q[1])) * 6, clean(text), clean(b), { see, later: clean(c) })); }
    }
    for (const p of P) { const s = place[p.id]; if (!s || STREET[p.id]) continue; Object.assign(p, { x: s[1], y: s[2], dir: s[3], see: s[4] }); if (s[5]) p.moved = s[5]; }
    // 3. the new front doors
    for (const row of (HOMES + F.homes).trim().split('\n')) { const [room, name, text, gift] = row.split('|'), f = 'g_' + room; P.push({ id: room, m: room, x: 5, y: 4, dir: 'd', look: look(), n: name, talk: async (g) => { await g.say(name, ...clean(text)); if (!gift || g.has(f)) return; const [k, q] = gift.split(' '); g.set(f); g.give(k, +q); await g.say('', `${name} presses ${q > 1 ? q + ' × ' : 'a '}${G.ITEMS[k].n} into your hand.`); } }); }
  };
})(globalThis.GK = globalThis.GK || {});

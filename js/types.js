// Nineteen types: what beats what, who is what (many are two things at once), seventy-odd moves for the new ones, and who can learn what.
// Loaded after js/grow.js, when every Glim exists, and before js/signature.js, which gives each its own move.
(function (G) {
  const S = G.SPECIES;
  Object.assign(G.EL, {
    lumen: { name: 'Lumen', c: '#ffe9a8' }, frost: { name: 'Frost', c: '#a8dcff' }, bolt: { name: 'Bolt', c: '#ffc814' }, iron: { name: 'Iron', c: '#a4b4c8' }, venom: { name: 'Venom', c: '#bc62e4' }, spirit: { name: 'Spirit', c: '#8a90ee' },
    fey: { name: 'Fey', c: '#ffb4dc' }, drake: { name: 'Drake', c: '#3ccaa0' }, dream: { name: 'Dream', c: '#f070b8' }, brawl: { name: 'Brawl', c: '#de6048' }, swarm: { name: 'Swarm', c: '#b4b03c' }, earth: { name: 'Earth', c: '#c47a3e' },
  });
  G.TYPES = 'plain ember tide moss bolt frost gale earth stone iron brawl venom swarm dream spirit gloam lumen fey drake'.split(' ');

  // attacker: strong against / weak against / does nothing to. Seventeen of the types have the same matchups as their counterparts in the games everybody
  // knows (plain is normal, tide water, moss grass, bolt electric, gale flying, earth ground, stone rock, swarm bug, dream psychic, spirit ghost, gloam dark...).
  // Lumen is our own: light drives off the dark and what walks in it. Plants drink it, metal throws it back, more light adds nothing. It is put out by the dark, and by being buried.
  const CHART = {
    plain: '/stone iron/spirit', ember: 'moss frost swarm iron/ember tide stone drake', tide: 'ember earth stone/tide moss drake', moss: 'tide earth stone/ember moss venom gale swarm drake iron', bolt: 'tide gale/moss bolt drake/earth', frost: 'moss earth gale drake/ember tide frost iron',
    brawl: 'plain frost stone gloam iron/venom gale dream swarm fey/spirit', venom: 'moss fey/venom earth stone spirit/iron', earth: 'ember bolt venom stone iron lumen/moss swarm/gale', gale: 'moss brawl swarm/bolt stone iron', dream: 'brawl venom/dream iron/gloam', swarm: 'moss dream gloam/ember brawl venom gale spirit iron fey',
    stone: 'ember frost gale swarm/brawl earth iron', spirit: 'dream spirit/gloam lumen/plain', drake: 'drake/iron/fey', gloam: 'dream spirit lumen/brawl gloam fey', iron: 'frost stone fey/ember tide bolt iron', fey: 'brawl drake gloam/ember venom iron',
    lumen: 'gloam spirit/lumen moss iron',
  };
  const T = {}; for (const a in CHART) { T[a] = {}; CHART[a].split('/').forEach((l, i) => l.split(' ').filter(Boolean).forEach((k) => (T[a][k] = [1.6, 0.6, 0][i]))); for (const k in T[a]) if (!G.EL[k]) throw Error('no type ' + k); }
  G.types = (sp) => (S[sp].el2 ? [S[sp].el, S[sp].el2] : [S[sp].el]);
  G.eff = (a, d) => (Array.isArray(d) ? d.reduce((v, k) => v * (T[a][k] ?? 1), 1) : T[a][d] ?? 1);
  // a move of the user's own type, and its own move, hits a quarter harder than one it picked up elsewhere
  const OWN = 1.25; G.owns = (sp, k) => !!G.MOVES[k].sig || G.types(sp).includes(G.MOVES[k].el);
  G.punch = (sp, k, foe) => G.eff(G.MOVES[k].el, G.types(foe)) * (G.owns(sp, k) ? 1 : 1 / OWN);

  // ---------- moves. id|name|cost and power, then extras|what it says|effects.   b burn, z daze, h heal, r drain, x hits, p pierce, f first, +a1 up, -d1 down
  const KIT = (G.KIT = { // quick, boost or mend, trick, heavy, steady, everything
    ember: 'spark stoke smoulder kilnblast flare cinder', tide: 'splash mend toll undertow sluice spring', moss: 'whip regrow bramble haymaker coil overrun', gale: 'gust updraft shriek squall slip gyre', stone: 'pebble brace bulwark landfall rockslip scree', lumen: 'glint halo dazzle daybreak beam noon', gloam: 'snuff dread snare nightfall hush longnight',
  });
  const NEWS = `
plain clatter|Clatter|3 35 z|Drops everything at once. Dazes.|rain .1 .5 bun n8; ring .3 .4 plain n3 @v; shake .2 .5 w2
plain bodycheck|Body check|3 104|All of it, at a run.|lines 0 .4 plain n8; burst .5 .4 plain n18 @v; shake .5 .4 w4
plain wholething|The whole thing|4 138|Spends almost everything.|tint 0 1.2 paper; lines 0 .6 plain n14; burst .6 .5 plain n26 @v; ring .65 .5 paper n4 @v; shake .6 .6 w5; hit .7
lumen daybreak|Daybreak|3 104|It was going to happen anyway.|big 0 .7 sun gold @sky; beam .25 .6 lumen w12; burst .6 .4 lumen n18 @v; shake .55 .3 w2
gloam snare|Snare|2 58 -s1|Something has hold of your ankle. Lowers speed.|tentacles .1 .7 gloam n4; ring .4 .4 gloam n2 @v
gloam longnight|Long night|4 138|Spends almost everything.|tint 0 1.6 gloam; big .1 .9 moon lumen @sky; rain .2 .9 dark n18; vortex .5 .6 gloam n22; shake .7 .5 w4; hit .9
frost coldsnap|Cold snap|1 48|You look away, and it is winter.|shot .1 .4 shard n4 a6; burst .45 .3 ice n9 @v
frost rimecoat|Rime coat|1 0 +d1 +s1|Raises defence and speed.|orbit 0 .8 snow n6 @u; ring .2 .5 ice n2 @u
frost numb|Go numb|2 56 -s1|Also lowers speed.|cloud .1 .7 snow n8 @v; freeze .4 .4 ice
frost frostbeam|Frostbeam|3 102|A straight line to January.|cloud 0 .3 snow n4 @u; beam .2 .6 ice w15; freeze .55 .4 ice; burst .6 .4 ice n16 @v; shake .5 .3 w2
frost icicles|Icicles|2 26 x3|Off the edge of the roof. Hits three times.|rain .1 .6 spike n6; burst .4 .4 ice n12 @v; hit .35
frost whiteout|Whiteout|4 138|Spends almost everything.|tint 0 1.5 ice; rain .1 1 snow n26; wave .4 .8 snow w34; freeze .8 .4 ice; shake .6 .6 w4; hit .9
bolt carpetshock|Carpet shock|1 48|Shuffled over here specially.|zig .15 .3 bolt n2; burst .4 .25 bolt n9 @v
bolt overcharge|Overcharge|1 0 +a1 +s1|Raises attack and speed.|orbit 0 .7 bolt n6 @u; zig .2 .4 bolt n3 @u
bolt shortout|Short circuit|3 35 z|Dazes: the foe loses its next action.|zig .1 .5 bolt n5; ring .3 .5 bolt n3 @v; burst .5 .3 bolt n12 @v
bolt thunderclap|Thunderclap|3 104|You heard it. That is not the part to worry about.|tint 0 .5 bolt; zig .2 .4 bolt n5 @sky; pillar .4 .35 bolt; burst .5 .4 bolt n20 @v; shake .45 .4 w4
bolt forkline|Forked line|2 74|Takes both roads.|zig .1 .5 bolt n4; zig .3 .3 bolt n3; burst .5 .3 bolt n12 @v
bolt mainswitch|Main switch|4 138|Spends almost everything.|tint 0 1.4 bolt; zig 0 .5 bolt n6 @sky; pillar .4 .5 bolt; zig .6 .4 bolt n7; burst .75 .5 bolt n28 @v; shake .5 .7 w5; hit .85
earth clod|Clod|1 48|A bit of the garden, thrown.|shot .1 .4 clod n4 a14; burst .45 .3 earth n9 @v
earth digin|Dig in|1 0 +a1 +d1|It has decided where it lives. Raises attack and defence.|rise 0 .7 clod n6 @u; ring .2 .4 earth n2 @u; shake .1 .4 w2
earth quicksand|Quicksand|2 58 -s1|Do not struggle. Lowers speed.|vortex .1 .7 earth n18; wave .2 .6 sand w16; ring .5 .4 earth n2 @v
earth subsidence|Subsidence|3 105|The floor was only ever a loan.|shake .1 .9 w6; lines .1 .4 earth n8; rise .3 .55 crag n5; burst .55 .45 earth n20 @v; burst .6 .4 sand n10 @v; hit .55
earth upheaval|Upheaval|2 74|Up it comes.|shake .1 .4 w3; rise .2 .5 crag n4; burst .45 .35 earth n14 @v
earth faultline|Fault line|4 138|Spends almost everything.|tint 0 1.3 earth; shake .1 1 w8; pillar .4 .45 earth; rise .45 .6 crag n8; burst .7 .5 earth n28 @v; ring .75 .5 sand n4 @v; hit .8
iron rivet|Rivet|1 48|Small, round, and coming this way.|shot .1 .35 chip n3 a3; burst .4 .3 iron n9 @v
iron plateup|Plate up|1 0 +d2|Sharply raises defence.|rise 0 .7 slab n4 @u; ring .3 .4 iron n2 @u
iron grindstone|Grindstone|2 58 -d1|Takes the edge off. Lowers defence.|big 0 .6 cog iron @v; burst .3 .5 spark n14 @v; shake .2 .5 w2
iron anvildrop|Anvil drop|3 105|Look up.|drop .05 .7 anvil; burst .5 .4 iron n18 @v; ring .5 .4 iron n3 @v; shake .5 .4 w5
iron ironwheel|Iron wheel|2 74|It does not steer. It does not need to.|lines 0 .4 iron n8; slash .3 .3 iron n3; burst .45 .3 spark n12 @v
iron tonweight|One ton|4 138|Spends almost everything.|tint 0 1.3 iron; rain .1 .7 slab n6; drop .3 .8 weight; burst .8 .5 iron n26 @v; shake .75 .7 w7; hit .85
venom nip|Nip|1 48|It will be fine. Probably put something on it.|bite .15 .35 venom; burst .4 .3 venom n7 @v
venom shedskin|Shed skin|2 0 h.4|Leaves the hurt part behind. Restores 40% health.|lift 0 .8 paper n7 @u; ring .2 .6 venom n2 @u
venom slowpoison|Slow poison|2 45 b4|Poisons for four turns.|shot .1 .5 acid n6 a14; cloud .4 .6 venom n8 @v
venom dregs|The dregs|3 102|Nobody was meant to drink that far down.|wave .1 .7 venom w24; cloud .4 .6 venom n8 @v; burst .6 .3 venom n14 @v; shake .5 .3 w2
venom aciddrop|Acid drop|2 74|A sweet. It is not a sweet.|rain .1 .6 acid n14; burst .5 .35 venom n12 @v
venom badbatch|Bad batch|4 138|Spends almost everything.|tint 0 1.5 venom; big 0 .6 jar venom @u; wave .3 .9 venom w34; vortex .6 .5 venom n20; burst .8 .5 venom n26 @v; shake .6 .6 w4; hit .9
spirit coldhand|Cold hand|1 48|On the back of your neck.|shot .1 .4 dark n2 a6; burst .4 .35 spirit n9 @v
spirit halfhere|Half here|1 0 +s1 +d1|Raises speed and defence.|mirage 0 .8 spirit n3; lift .2 .6 star n5 @u
spirit haunting|Haunt|3 35 z|Dazes: the foe loses its next action.|tint 0 .8 spirit; eyes .1 .8 spirit n5; ring .4 .5 spirit n3 @v
spirit throughwall|Through the wall|3 92 p|It did not use the door. Goes through a guard.|lines 0 .4 spirit n9; slash .35 .3 spirit n3; ring .4 .4 spirit n2 @v; burst .55 .4 spirit n16 @v; hit .58
spirit dragchain|Drag the chain|2 74|You can hear it on the stairs.|tentacles .1 .6 spirit n4; slash .4 .3 spirit n3; burst .5 .3 spirit n10 @v
spirit lastrites|Last rites|4 138|Spends almost everything.|tint 0 1.6 spirit; pillar .2 .6 spirit; eyes .1 1 spirit n7; vortex .5 .6 spirit n26; burst .85 .5 spirit n24 @v; shake .75 .5 w4; hit .92
fey fairydust|Pinch of dust|1 48|Gets in everything.|shot .1 .5 star n6 a12; burst .45 .35 petal n9 @v
fey kindword|Kind word|2 0 h.4|Restores 40% health.|ring 0 .8 petal n3 @u; lift .1 .8 bloom n6 @u
fey badbargain|Bad bargain|2 56 -a1|You did shake on it. Lowers attack.|letters 0 .5; ring .3 .5 petal n3 @v; burst .5 .3 petal n10 @v
fey midsummer|Midsummer|3 104|One night only.|tint 0 1 petal; vortex .1 .7 petal n22; beam .35 .5 petal w10; burst .6 .4 petal n18 @v
fey glassslipper|Glass slipper|2 74|Thrown, not lost.|shot .1 .4 shard n1 a22; burst .45 .4 petal n12 @v; burst .5 .3 ice n8 @v
fey everafter|Ever after|4 138|Spends almost everything.|tint 0 1.5 petal; orbit 0 .5 star n9 @u; prism .3 .6 rainbow n6; vortex .5 .5 petal n26; burst .8 .5 petal n28 @v; shake .7 .5 w4; hit .9
drake snarl|Snarl|1 48|A small one. It is still a dragon.|ring .1 .3 drake n2 @u; shot .15 .4 fireball n1 a4; burst .45 .3 drake n9 @v
drake oldblood|Old blood|1 0 +a1 +d1|Remembers what it is. Raises attack and defence.|tint 0 .6 drake; rise .1 .7 fireball n5 @u; ring .3 .4 drake n2 @u
drake tailsweep|Tail sweep|2 58 -d1|Clears the table. Lowers defence.|wave .2 .5 drake w16; slash .35 .3 drake n3; shake .4 .3 w3
drake hoardfire|Hoardfire|3 105|Kept warm for four hundred years.|beam .2 .6 drake w13; rise .4 .5 flame n8; burst .55 .45 drake n20 @v; shake .5 .4 w3
drake rake|Rake|2 74|Four lines, evenly spaced.|slash .15 .3 drake n4; slash .4 .25 drake n4; burst .45 .3 drake n10 @v
drake wyrmfall|Wyrmfall|4 140|Spends almost everything.|tint 0 1.5 drake; lines .1 .5 drake n14; rain .2 .7 fireball n8; pillar .55 .4 drake; burst .75 .5 drake n28 @v; shake .65 .7 w7; hit .85
dream nodoff|Nod off|1 48|Just for a second.|ring .1 .4 dream n2 @v; burst .4 .35 dream n9 @v
dream clearhead|Clear head|1 0 +a1 +d1|Raises attack and defence.|orbit 0 .8 star n6 @u; ring .2 .5 dream n2 @u
dream lullaby|Lullaby|3 35 z|Dazes: the foe loses its next action.|shot .1 .7 note n6 a16; ring .4 .5 dream n3 @v
dream fallingfeeling|Falling feeling|3 104|The one that wakes you up.|tint 0 1 dream; vortex .1 .7 dream n20; drop .3 .4 moon; burst .6 .4 dream n18 @v; shake .6 .3 w3
dream secondthoughts|Second thoughts|2 74|And third ones.|eyes 0 .5 dream n3; ring .2 .5 dream n4 @v; burst .5 .3 dream n12 @v
dream rudeawakening|Rude awakening|4 138|Spends almost everything.|tint 0 1.6 dream; big .1 .7 clock dream @sky; vortex .3 .7 dream n28; ring .7 .5 dream n6 @v; burst .8 .5 dream n26 @v; shake .75 .6 w5; hit .88
brawl shove|Shove|1 48|Excuse me.|lines .1 .3 brawl n4; burst .4 .3 brawl n9 @v
brawl sleeves|Roll up sleeves|1 0 +a1 +s1|Whether or not it has any. Raises attack and speed.|ring 0 .4 brawl n2 @u; lift .1 .7 spark n6 @u
brawl lowblow|Low blow|2 58 -d1|Not in the rules. Nobody brought the rules. Lowers defence.|slash .2 .3 brawl n2; burst .4 .35 brawl n12 @v; shake .4 .3 w3
brawl knuckledown|Knuckle down|3 105|Down being where you are going.|lines 0 .4 brawl n9; burst .5 .45 brawl n20 @v; shake .5 .4 w5
brawl onetwo|One, two|2 38 x2|Hits twice. There is no three.|burst .2 .25 brawl n10 @v; burst .45 .25 brawl n10 @v; shake .2 .5 w3; hit .22
brawl knockout|Knockout|4 138|Spends almost everything.|tint 0 1.1 brawl; lines 0 .6 brawl n14; ring .5 .4 gold n4 @v; burst .6 .5 brawl n28 @v; big .7 .5 bell gold @sky; shake .55 .7 w7; hit .7
swarm nibble|Nibble|1 48|One bite. There are more where that came from.|bite .15 .3 swarm; shot .05 .45 bug n4 a8; burst .4 .3 swarm n7 @v
swarm moult|Moult|1 0 +s1 +d1|Good as new. Raises speed and defence.|lift 0 .8 paper n6 @u; ring .2 .5 swarm n2 @u
swarm sap|Sap|2 58 r.5|Heals half the damage.|bite .15 .35 swarm; shot .4 .5 bubble n6 r a10
swarm infestation|Infestation|3 26 x4|They have told their friends. Hits four times.|shot 0 .6 bug n16 a16; orbit .3 .6 bug n6 @v; vortex .2 .7 swarm n16; hit .3
swarm mandible|Mandible|2 74|Opens tins.|bite .2 .4 swarm; slash .4 .25 swarm n2; burst .5 .3 swarm n10 @v
swarm plague|A plague of them|4 138|Spends almost everything.|tint 0 1.5 swarm; rain .1 1 bug n28; vortex .3 .9 swarm n30; bite .7 .4 swarm; shake .4 .8 w4; hit .9`;
  const MORE = { f: 'first', s: 'steal', u: 'spend', o: 'out', l: 'later', w: 'cornered', e: 'exploit', c: 'shatter' }; G.TYPEFX = {}; const KIT2 = {}; const addMoves = (text, extra) => { for (const l of text.trim().split('\n')) {
    const at = l.indexOf(' '), el = l.slice(0, at), [id, n, cost, d, fx] = l.slice(at + 1).split('|'), [c, pow, ...bits] = cost.split(' '), x = {}; if (G.MOVES[id]) throw Error('two moves called ' + id);
    for (const t of bits) { const g = t.match(/^([+-])([ads])(\d)$/); if (g) (x[g[1] === '+' ? 'up' : 'down'] ??= {})[{ a: 'atk', d: 'def', s: 'spd' }[g[2]]] = +g[3]; else if (t[0] === 'k') x.recoil = +t.slice(1); else if (MORE[t]) x[MORE[t]] = 1; else if (t[0] === 'b') x.burn = +t.slice(1); else if (t === 'z') x.daze = 1; else if (t[0] === 'h') x.heal = +t.slice(1); else if (t[0] === 'r') x.drain = +t.slice(1); else if (t[0] === 'x') x.hits = +t.slice(1); else if (t === 'p') x.pierce = 1; else throw Error(id + ': ' + t); }
    G.MOVES[id] = { n, el, cost: +c, ...(+pow ? { pow: +pow } : {}), ...x, d }; G.TYPEFX[id] = fx; if (!extra) (KIT2[el] ??= []).push(id);
  } }; addMoves(NEWS); addMoves(G.SUITED.MOVES, 1); addMoves(G.LATE, 1); const LATE = {}; for (const l of G.LATE.trim().split('\n')) { const [el, id] = l.split('|')[0].split(' '); (LATE[el] ??= []).push(id); }
  for (const k in KIT2) if (!KIT[k] && k !== 'plain') KIT[k] = KIT2[k].join(' '); KIT.plain = 'rattle unfold clatter bodycheck borrow wholething'; for (const k in KIT) { KIT[k] = KIT[k].split(' '); if (KIT[k].length !== 6 || KIT[k].some((m) => G.MOVES[m]?.el !== k)) throw Error('kit ' + k); }

  // ---------- who is what. One line of a family each: "name: types / types once grown". Whoever is not here keeps the one type they had
  const A = { p: 'plain', e: 'ember', t: 'tide', m: 'moss', b: 'bolt', f: 'frost', g: 'gale', s: 'stone', i: 'iron', w: 'brawl', v: 'venom', c: 'swarm', r: 'dream', h: 'spirit', d: 'gloam', l: 'lumen', y: 'fey', k: 'drake', o: 'earth' };
  const WHO = `
kilnub e/ew/ew belbrine t/t/tf thatchet m/m/ml rushlin m/m puddlark t/tg pennip g/g cobblet s/s sootmoth e/ec geodger s/s ocarowl g/gr surfleece t/t heathhog m/mv milestoat p/p drumbee c/cg scuttlenut m/m pennyfox e/ei mushamble m/mv quillbat d/dg barkhound m/mw bulbeetle l/lc mittenkin w/wf eiderdrake t/tk skarnling s/sw coffinch h/hg stalagmole o/od saltamander s/s whirligust g/go cactoad m/mv dialtoise l/ls glassowary w/wl
slagsnail e/es jarling r/rd anchorite i/it barnaclown t/t kelpony mt/mt gullible g/gt ribbubble t/tw tussvole m/mo dewdart c/ck muddlin o/ok otterly t/t bitterush m/mw fendeer d/dh eelumen b/bt clinket c/cs terradillo o/oh pugnace e/ed robrick e/es coalt e/e smoulverine e/e porcelynx s/sy giraflue v/vi huffin g/g glidget g/gi gorsehopper m/mc scrabbit p/po beaconda l/lv albastorm g/gb thistledonk m/mi foghornbill d/d
magpence g/gd hamstack p/pm trundlebug c/ci tollgander p/pw gobblestone s/s scaredycrow m/md raccoin p/pd llamplight l/le spindoily c/cv knockwood g/gm possember e/eh antler c/cm wherewolf d/dw nightinglow l/lg panthicket m/md timbeaver t/tm snowslump f/fd flurrimp f/fg lemmidrop m/mf yetiny s/sf ossikit h/h urnest o/oh crypfin t/th torchimp e/ed scorchion v/ve dustdevling g/go saltling s/s scarabask l/lc geckiln e/ek bottlimp t/th cullet s/sl marblob v/vl merpup t/ty krillowatt b/br cuddlefish d/dw coralimp s/st
snapdragoon m/mk ribbeth t/td hobthimble i/iy duskerie d/dc gingerbeast e/ey talewing r/ry jellabra l/lt hippolance t/ti gargill s/st puffoon v/vt squidire d/di axolord et/et eggnite e/ek cerbasalt s/se candlewight h/he geyserpent te/te pitayrex m/mk opalatrice l/ls nimbull t/tb kitewyrm g/gk hailfellow f/fs boltergeist b/bh beanstalker m/m cawmulus d/db cometot f/fl moonster l/ld meteorc e/es slumbermare r/rd orryx s/sl nebulotus m/ml
reedrake mk/mk willowick hl/hl nixlily tm/tm bogre o/om kilndrake ke/ke golemug o/ot flueghast hv/hv phoenash eg/eg griffluff g/gw nimbuwyrm kg/kg banshriek hy/hy menhurl s/sr tolltroll w/ws hollowjack hm/hm glimmicorn yl/yl hoardling ki/ki rustlewyrm ek/ek pageist hr/hr entwig m/mo glimfae yc/yc rimewyrm kf/kf wintergeist fh/fh avalumph f/fs auroryx lf/lr ossidrake kh/kh knightshade im/im mimichest id/is gargrowl s/sg dunewyrm ko/ko mummirage ho/ho djinnger g/gr riddlynx rl/rl prismadrake kl/kl reflectre d/dh slagolem ei/ei pegaglass gl/gl leviathimble tk/tb ghostern ht/ht sirenade y/yt krakelp mt/mt
briardrake ky/ky spindelle dy/dy grandmawl yd/yd nautilord t/ts wraithelmina hd/hd tritonne si/si calderagon e/ek wyrmraith hk/hk forgetaur ie/ie fulgurwyrm bk/bk valkyrine li/li cumulossus tg/tg andromedrake dk/dk constellion l/le astronaught ri/ri
mirelune tl anvilisk ei vanehart gi canopaw mo glacetus tf mirazelle lr knellusa dt hydrangia tm mantarchy lt fenrisk ed quetzalux gk lullabyss dr matchkin ey epistrel gh hourhare lr parasable dy`;
  const BLANK = new Set(Object.values(G.FLAMES)), up = {}; for (const k in S) if (S[k].grow) up[S[k].grow[0]] = k; for (const k of BLANK) delete up[k];
  const was = {}; for (const k in S) was[k] = S[k].el;
  const w = WHO.trim().split(/\s+/); for (let i = 0; i < w.length; i += 2) { let id = w[i]; let last = ''; for (const t of [...w[i + 1].split('/'), ...['', '', '']]) { if (!S[id]) { if (t) throw Error('nobody called ' + id); break; } last = G.TURNS?.[id] || t || last; S[id].el = A[last[0]]; if (last[1]) S[id].el2 = A[last[1]]; id = S[id].grow?.[0]; } } // whoever it grows into stays the same, unless told otherwise

  // ---------- who can learn what. Beyond its own types, a Glim learns what its body can do: js/suits.js says who has fists, wings, horns or a dragon's breath
  const ROLE = {}; for (const k in KIT) KIT[k].forEach((m, i) => (ROLE[m] = i)); ROLE.swallow = 5;
  const turned = (list, from, to) => (from === to ? list : list.map(([l, m]) => [l, ROLE[m] !== undefined && G.MOVES[m].el === from ? KIT[to][ROLE[m]] : m]));
  const done = new Set(), teach = (id) => {
    if (done.has(id)) return; done.add(id); const s = S[id], p = up[id]; if (p) teach(p);
    const list = p ? S[p].m.map((q) => [...q]) : [], knows = new Set(list.map((q) => q[1])), add = (l, m) => { if (knows.has(m)) return; knows.add(m); l = Math.max(1, Math.min(79, Math.round(l))); while (l > 1 && l < 80 && list.some((q) => q[0] === l)) l++; list.push([l, m]); };
    for (const [l, m] of turned(s.m, was[id], s.el)) { if (knows.has(m)) continue; if (l === 1) { knows.add(m); list.push([1, m]); } else add(l, m); }
    const mine = G.types(id), old = p ? G.types(p) : [], at = p ? S[p].grow[1] : 0, own = list.filter((q) => ROLE[q[1]] === 4 && mine.includes(G.MOVES[q[1]].el)).map((q) => q[0]), mid = own.length ? Math.min(...own) : 22, late = mid > 24 || s.rank;
    for (const t of mine) if (!old.includes(t) || !p) { const K = KIT[t], second = t !== s.el, L = p ? at + 1 : late ? mid + 1 : 9; if (second) { add(p || late ? L : L, K[p || late ? 4 : 0]); if (!p && !late) add(18, K[4]); add(p ? at + 5 : late ? mid + 5 : 27, K[3]); if (p || s.rank) add((p ? at : mid) + 12, K[5]); } else if (p) { add(at + 1, K[4]); add(at + 4, K[3]); add(at + 13, K[5]); } }
    { // four it grows into, one more each time it changes shape
      const mine2 = mine, all = p ? S[p].suit : G.SUITED.pick(id, mine2, S); s.suit = all; const stage = p ? S[p].stage + 1 : 0; s.stage = stage;
      if (!p) { const L = late ? [mid + 3, mid + 7, mid + 11, mid + 15] : [12, 19, 27, 36]; all.slice(0, 4).sort((a, b) => G.MOVES[a].cost - G.MOVES[b].cost).forEach((m, i) => add(L[i], m)); const mineToo = G.SUITED.kin(id, mine); if (mineToo) add(late ? mid + 5 : 23, mineToo); } else for (const m of all.slice(3 + stage, 4 + stage)) add(at + 8, m); }
    if (s.el === 'tide' && !mine.includes('ember') && (!p || S[p].el !== 'tide')) add(p ? at + 6 : late ? mid + 9 : 30, KIT.frost[3]); // anything that lives in water can freeze it
    if (!p && s.m.length > 3 && list.every((q) => ROLE[q[1]] !== 5)) add(late ? mid + 13 : 34, KIT[s.el][5]);
    { // and there is always something left to learn: js/late.js
      const at2 = (t, L) => LATE[t].forEach((m, i) => add(p ? Math.max(at + 2 + i * 3, L[i]) : L[i], m)); mine.forEach((t, i) => { if (!old.includes(t)) at2(t, i ? [49, 61, 74] : [43, 55, 68]); }); if (!p && mine.length < 2) { const more = mine[0] === 'plain' ? [] : LATE.plain; if (more.length) { add(49, more[0]); add(62, more[2]); } const rest = s.suit.filter((m) => !knows.has(m)); [47, 58, 72].forEach((l, i) => rest[i] && add(l, rest[i])); } }
    if (!G.SUITED.heals(id, S)) for (const q of list) if (G.SUITED.INSTEAD[q[1]]) q[1] = G.SUITED.INSTEAD[q[1]]; { const once = new Set(); for (let i = 0; i < list.length; i++) if (once.has(list[i][1])) list.splice(i--, 1); else once.add(list[i][1]); }
    s.m = list.sort((a, b) => a[0] - b[0]);
  };
  Object.keys(S).forEach((k) => k !== 'gloamaw' && teach(k)); { const G2 = S.gloamaw.m, has = new Set(G2.map((q) => q[1])); [[30, 'nightclaw'], [37, 'darkbite'], [43, LATE.gloam[0]], [49, 'secondglance'], [55, LATE.gloam[1]], [62, 'lastounce'], [68, LATE.gloam[2]]].forEach((q) => has.has(q[1]) || G2.push(q)); }

  // a Glim caught before all this may have chosen moves its kind no longer learns: it gets the same sort of move in its new type
  G.retype = (m) => { if (!m.set) return; const all = new Set(G.movesAt(m.sp, m.lvl)), K = KIT[S[m.sp].el], out = []; for (const k of m.set) { const q = all.has(k) ? k : ROLE[k] !== undefined && all.has(K[ROLE[k]]) ? K[ROLE[k]] : null; if (q && !out.includes(q)) out.push(q); } for (const q of [...all].reverse()) if (out.length < Math.min(4, m.set.length) && !out.includes(q)) out.push(q); m.set = out; delete m.learn; };
})(globalThis.GK = globalThis.GK || {});

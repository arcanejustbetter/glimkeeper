// What a Glim's body can do. Moves that go with fists, fangs, wings, horns and so on, who has which, who can heal, and who can carry you through the air.
// Loaded before js/types.js, which hands the moves out.
(function (G) {
  // type id|name|cost and power, then extras|what it says|effects. Written like the ones in js/types.js
  const MOVES = `
ember firebreath|Fire breath|3 96 b2|Everybody stands well behind it for this. Burns for two turns.|cloud 0 .3 smoke n4 @u; beam .2 .6 fire w13; rise .5 .4 flame n6; burst .6 .4 fire n18 @v; shake .5 .3 w2
frost icebreath|Cold breath|2 66 -s1|You can see it coming. That does not help. Lowers speed.|cloud 0 .3 snow n5 @u; beam .2 .5 snow w11; freeze .5 .4 ice; burst .55 .3 ice n12 @v
bolt stormbreath|Storm breath|3 98|It has swallowed some weather.|cloud 0 .3 smoke n4 @u; beam .2 .5 bolt w10; zig .3 .4 bolt n4; burst .55 .4 bolt n18 @v; shake .5 .3 w3
venom foulbreath|Bad breath|2 60 b3|It has been eating something. Poisons for three turns.|cloud 0 .3 venom n5 @u; beam .2 .5 venom w10; cloud .5 .5 venom n8 @v
ember firefist|Hot fist|2 70 b1|Careful, the handle is hot. Burns for a turn.|rise 0 .3 flame n4 @u; shot .15 .3 fireball n1 a4; burst .42 .35 fire n14 @v; shake .4 .25 w3
frost icefist|Cold fist|2 68 -s1|No gloves. Lowers speed.|shot .1 .35 shard n3 a4; burst .42 .35 ice n14 @v; freeze .45 .35 ice; shake .4 .25 w3
bolt boltfist|Live fist|2 74|There was a sign saying not to touch it.|zig .05 .3 bolt n3 @u; burst .4 .35 bolt n14 @v; zig .42 .3 bolt n3; shake .4 .25 w3
ember firefang|Hot bite|2 66 b2|It has just had something from the oven. Burns for two turns.|bite .15 .35 fire; burst .42 .35 fire n12 @v; rise .45 .4 flame n4
frost icefang|Cold bite|2 66 -s1|The sort of cold that has teeth in it. Lowers speed.|bite .15 .35 ice; burst .42 .35 ice n12 @v; freeze .45 .35 ice
bolt boltfang|Live bite|2 72|It has been chewing the wires again.|bite .15 .35 bolt; zig .4 .3 bolt n4; burst .42 .3 bolt n12 @v
venom venomfang|Bad bite|2 60 b3|Do not suck it out. That is a myth. Poisons for three turns.|bite .15 .35 venom; burst .42 .35 venom n10 @v; cloud .5 .4 venom n5 @v
gloam darkbite|Bite in the dark|2 72|Something did. Nobody owned up.|tint 0 .5 gloam; eyes 0 .3 gloam n2; bite .2 .35 gloam; burst .45 .35 gloam n12 @v
gloam nightclaw|Night claw|2 72|Four lines on the inside of the door.|slash .15 .25 gloam n4; slash .35 .25 gloam n3; burst .42 .3 gloam n10 @v
iron ironclaw|Iron claws|2 66 +a1|It sharpens them on you. Raises attack.|slash .12 .25 iron n4; burst .4 .3 spark n14 @v; ring .5 .3 iron n2 @u
gale wingbeat|Wingbeat|2 72|Most of the force of a bird is in the front.|lines .05 .4 gale n10; slash .25 .3 gale n3; burst .45 .3 feather n10 @v
iron steelwing|Iron wing|2 66 +d1|It got them made specially. Raises defence.|slash .15 .3 iron n3; burst .42 .35 spark n12 @v; ring .5 .3 iron n2 @u
iron irontail|Iron tail|3 96 -d1|It arrives after the rest of it, and much harder. Lowers defence.|lines 0 .3 iron n6; slash .3 .3 iron n4; burst .5 .4 spark n18 @v; shake .5 .3 w4
tide wettail|Wet tail|2 74|It has been saving up a splash.|wave .1 .5 tide w18; slash .35 .25 tide n2; burst .5 .35 drop n14 @v
plain hornrush|Horns first|3 102|The rest of it follows shortly.|lines 0 .4 plain n10; lance .25 .3 plain; burst .5 .4 plain n18 @v; shake .5 .4 w5
stone headstone|Headstone|3 98|It does all its thinking with that end.|lines 0 .35 dust n8; drop .15 .4 boulder; burst .5 .4 stone n18 @v; shake .5 .4 w5
earth stampede|Stampede|3 100|There is only one of it. It is doing its best.|hooves 0 .5 dust n6; shake .1 .5 w3; cloud .4 .4 dust n8 @v; burst .5 .4 earth n18 @v
brawl mulekick|Kick|2 74|Never stand behind one.|hooves 0 .3 dust n2; burst .35 .35 brawl n14 @v; lines .3 .3 brawl n6; shake .35 .3 w4
stone rollover|Roll over|2 70|It is not a trick. Do not reward it.|orbit 0 .4 stone n5 @u; lines .1 .3 dust n8; burst .45 .35 stone n14 @v; shake .45 .3 w4
plain fullvoice|Full voice|3 94|The front row was warned.|ring 0 .5 plain n4 @u; ring .2 .5 plain n5; lines .3 .4 plain n10; burst .55 .4 plain n14 @v; shake .3 .5 w3
plain squeeze|Squeeze|2 58 -s1|It is not a hug. It is also not not a hug. Lowers speed.|orbit 0 .6 plain n4 @v; ring .2 .4 plain n3 @v; burst .5 .3 plain n8 @v
earth undermine|From underneath|2 72|It was behind you. It is not behind you now.|quake 0 .5 earth; rise .3 .4 crag n4; burst .45 .35 earth n14 @v; cloud .5 .3 dust n5 @v
iron coldsteel|Cold steel|2 74|Pointed end first.|lines 0 .25 iron n6; slash .2 .2 iron n1; slash .35 .2 iron n1; burst .42 .3 spark n14 @v
tide swell|Swell|1 0 +a1 +d1|It is coming in. Raises attack and defence.|wave 0 .7 tide w14 @u; ring .2 .5 tide n3 @u
moss growspurt|Growth spurt|1 0 +a1 +s1|Up like a weed. Raises attack and speed.|rise 0 .7 sprout n7 @u; lift .1 .7 leaf n7 @u
lumen turnitup|Turn it up|1 0 +a1 +s1|It goes one brighter. Raises attack and speed.|ring 0 .6 lumen n3 @u; lift .1 .7 star n7 @u
stone grit|Grit|1 0 +d1 +a1|It has some. Raises defence and attack.|orbit 0 .7 stone n6 @u; ring .2 .4 stone n2 @u
venom brew|Brew|1 0 +a1 +d1|Best not to ask. Raises attack and defence.|cloud 0 .7 venom n7 @u; lift .1 .7 bubble n6 @u
fey glamour|Glamour|1 0 +d1 +s1|You could have sworn it was standing over there. Raises defence and speed.|orbit 0 .7 star n6 @u; ring .2 .5 petal n3 @u`;

  // what each part of a body can do. The first that suits its types, and that answers what beats it, is the one it learns
  const PART = {
    b: 'firebreath icebreath stormbreath foulbreath', f: 'firefang icefang boltfang venomfang darkbite', c: 'nightclaw ironclaw rake', w: 'wingbeat steelwing', t: 'irontail wettail', h: 'hornrush headstone', o: 'stampede mulekick', p: 'firefist icefist boltfist onetwo rockslip', r: 'rollover undermine',
    v: 'fullvoice', n: 'lullaby fullvoice', m: 'secondthoughts badbargain', g: 'dragchain coldhand', y: 'midsummer glassslipper', s: 'squeeze coil', d: 'undermine subsidence', k: 'coldsteel ironwheel', x: 'subsidence bodycheck', a: 'plateup ironwheel', e: 'beam daybreak', l: 'coil haymaker', z: 'sluice undertow', u: 'squall forkline', q: 'forkline thunderclap',
  };
  const WHO = `kilnub pcf belbrine tfzv thatchet cfx rushlin tszf puddlark wzn pennip wtv cobblet ohax sootmoth wmu geodger cdf ocarowl wcmn surfleece oxhz heathhog rfd milestoat fcdp drumbee wvpq scuttlenut trfd pennyfox ftcm mushamble dxfh quillbat wfkm barkhound fcdx bulbeetle hqaw mittenkin cpft eiderdrake wbzx skarnling hoxd coffinch wgmc stalagmole dcrp saltamander tfsd whirligust rfdc cactoad rpxd dialtoise ramq glassowary cokw slagsnail xsbd jarling cmgf anchorite akxs barnaclown trmy kelpony ozsh gullible wzvt
ribbubble zsnp tussvole dfct dewdart wbfq muddlin xwbd otterly tkrp bitterush wkvz fendeer ohfg eelumen tszf clinket nvmk terradillo radx pugnace fbxd robrick wxpv coalt ohxg smoulverine cfpx porcelynx cfkm giraflue bhxo huffin wvuz glidget rwfd gorsehopper wokz scrabbit dopf beaconda fsqt albastorm wuvc thistledonk ohvk foghornbill wvmz magpence wkqc hamstack rfdx trundlebug rdhp tollgander wvpk gobblestone wvxh scaredycrow wcgm raccoin ckpm llamplight ozym spindoily sfmg knockwood whkd possember ftcg antler hfdo wherewolf fcvm nightinglow wvny panthicket cfsk timbeaver tfkx snowslump xprs flurrimp wcmy lemmidrop dfrz yetiny pxhf ossikit cfgt urnest sgmx crypfin fgtc torchimp tckm scorchion tckd dustdevling rugm saltling prxk scarabask rhaw geckiln tfcb bottlimp zksm cullet kaxe marblob rsxz merpup tfvy krillowatt zmca cuddlefish szmg coralimp phaz snapdragoon bfsk ribbeth mzsg hobthimble kpad duskerie wmyg gingerbeast pxfr talewing wnyg jellabra sqmz hippolance okhm gargill wfcz puffoon rvfm squidire skzm axolord tbzm eggnite bftx cerbasalt fbdv candlewight gmek geyserpent bfsq pitayrex fbtx opalatrice wmfb nimbull hoxu kitewyrm btqm hailfellow pxkr boltergeist gmpk beanstalker cfsk cawmulus wcvg cometot tkmr moonster mxgp meteorc pkxr slumbermare omgy orryx hoar nebulotus lmyb
reedrake bcwf willowick gmyb nixlily zmyn bogre pxrd kilndrake bcfx golemug zpxr flueghast gbmu phoenash wbcv griffluff wcfv nimbuwyrm bufq banshriek vgmn menhurl xpdm tolltroll pxkr hollowjack gkmc glimmicorn homy hoardling bckf rustlewyrm bcwt pageist mgky entwig spxd glimfae wmye rimewyrm btcf wintergeist gbmv avalumph hxov auroryx hoyq ossidrake bfcg knightshade khsm mimichest fskx gargrowl wcfx dunewyrm bfdx mummirage gsmk djinnger mpgq riddlynx cmfw prismadrake bcwm reflectre gmkc slagolem pxbr pegaglass woyk leviathimble bftc ghostern gkax sirenade nvmz krakelp sxpg briardrake bcsw spindelle kmsg grandmawl fcmk nautilord asxh wraithelmina gmnv tritonne kpzx calderagon bcwx wyrmraith bfmc forgetaur hpxo fulgurwyrm bwcu valkyrine wkvy cumulossus pxqb andromedrake bcwm constellion cfvw astronaught kmpq
mirelune wemk anvilisk fbxt vanehart hoqw canopaw cfxd glacetus xvtb mirazelle ohmy knellusa sgmv hydrangia bfmy mantarchy wtmq fenrisk fbcg quetzalux wbqf lullabyss ngsb matchkin bktm epistrel wmgk hourhare owmk parasable mgyz
blanktern wvm brazern wcvb octern szwm huskern wcvd pagodern wxam skytern wuqv lustern wmqy nocturn wgmc gloamaw fcg`;
  const parts = {}; { const l = WHO.trim().split(/\s+/); for (let i = 0; i < l.length; i += 2) parts[l[i]] = l[i + 1]; }

  // Not everything goes with everything: nothing made of fire breathes frost, and nothing made of ice breathes fire. A dragon breathes fire unless it is a cold or a wet one.
  const NEVER = { ember: 'tide frost', tide: 'ember', frost: 'ember', moss: 'ember', gloam: 'lumen', spirit: 'lumen', lumen: 'gloam', earth: 'bolt', fey: 'venom' };
  const suits = (el, mine) => !mine.some((t) => (NEVER[t] || '').split(' ').includes(el) && !(mine.includes('drake') && el === 'ember' && !mine.includes('tide') && !mine.includes('frost')));
  const pick = (id, mine, S) => {
    const p = parts[id]; if (!p) throw Error('js/suits.js does not say what ' + id + ' can do'); const out = [], foes = G.TYPES.filter((t) => G.eff(t, mine) > 1), els = new Set(mine), seed = [...id].reduce((n, c) => n * 31 + c.charCodeAt(0) >>> 0, 7);
    const worth = (m, i) => { const el = G.MOVES[m].el, hits = G.TYPES.filter((f) => G.eff(el, f) > 1).length; return foes.filter((f) => G.eff(el, f) > 1).length * 1.4 + hits * 0.25 - (els.has(el) ? 4 : 0) + ((seed >> i) % 7) * 0.2 + (m === 'firebreath' && mine.includes('drake') ? 9 : 0); };
    for (let round = 0; round < 3 && out.length < 6; round++) for (const c of p) { const l = PART[c].split(' ').filter((m) => !out.includes(m) && suits(G.MOVES[m].el, mine) && (m !== 'rake' || mine.includes('drake'))); if (!l.length || out.length > 5) continue; const m = l.sort((a, b) => worth(b, l.indexOf(b)) - worth(a, l.indexOf(a)))[0]; if (round < 2 && els.has(G.MOVES[m].el) && round === 0) continue; out.push(m); els.add(G.MOVES[m].el); }
    return out;
  };

  // Mending is for the ones it makes sense for: whatever regrows, sheds, oozes, nurses or prays. Everybody else learns to build itself up instead
  const NURSES = new Set('thatchet puddlark eiderdrake saltamander kelpony mushamble cactoad anchorite stalagmole nixlily merpup llamplight nightinglow lemmidrop entwig marblob axolord krakelp glimmicorn sirenade grandmawl golemug nebulotus mirelune canopaw hydrangia glacetus mantarchy huskern lustern cuddlefish'.split(' '));
  const INSTEAD = { mend: 'swell', regrow: 'growspurt', halo: 'turnitup', bulwark: 'grit', shedskin: 'brew', kindword: 'glamour' };
  const root = (id, S) => { let k = id; for (let n = 0; n < 4; n++) { const p = Object.keys(S).find((q) => S[q].grow?.[0] === k); if (!p) return k; k = p; } return k; };
  // and one that is of its own type: fire in its fists, if fire is what it is
  const kin = (id, mine) => { const l = (parts[id] || '').split('').flatMap((c) => (/[bfcpwt]/.test(c) ? PART[c].split(' ') : [])).filter((m) => mine.includes(G.MOVES[m].el) && !/rake|one|rock/.test(m)); return l[0]; };
  G.SUITED = { kin, MOVES, INSTEAD, NURSES, parts, pick, heals: (id, S) => NURSES.has(root(id, S)) };
  // own moves that used to mend a little as well, for no reason anybody could give. They hit a little harder instead
  G.SUITED.PLAINER = 'rushlin gorsehopper hamstack possember snowslump ossikit talewing beanstalker slumbermare astronaught octern pagodern fountaria grovole panthorn funeraven toaguaro briareign festiwyrm nightmareign blanktern scuttlenut surfleece'.split(' ');

  // who can carry you. By family: whoever is in the family now
  G.WINGED = new Set('puddlark fountaria pennip gonfalcon sootmoth infermoth ocarowl orchestrowl drumbee kettledrone quillbat scrivampire eiderdrake quiltdrake coffinch funeraven gullible seagulliver skytern nocturn lustern brazern epistrel mirelune mantarchy quetzalux dewdart drakonfly rushogun bitterush huffin huffadmiral aeronutt albastorm catastross bellowbill foghornbill magpence magpound nightinglow nightingloria knockwood totemplar flurrimp flurrifiend scaredycrow scarecrown duskerie duskeraphim talewing epeacock gargill leviagoyle cawmulus cawtastrophe opalatrice basilopal kitewyrm festiwyrm glimfae titanifae griffluff griffierce nimbuwyrm cumulong phoenash phoeternal quagwyrm reedrake furnagon rustlewyrm octobrake gargrowl gargantower prismadrake spectragon pegaglass pegasolarium briardrake briareign calderagon krakatoan fulgurwyrm fulgurion valkyrine valkyregal andromedrake andromedragon hoardragon glaciathan mudrake wyrmraith wyrmageddon scaradiant falconquest odonatyrant swamperor smeltyrant helioptera symphowny tempestross typhoolong beehemoth midrake nosferatome novembane kelvintyr nevermourn pyrelord ossuarex ozymandrake prismajesty kelpegasus omnishrimp briarchangel vesuviath fulgurex eternightmare'.split(' '));
})(globalThis.GK = globalThis.GK || {});

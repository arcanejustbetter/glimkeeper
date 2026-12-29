// A passive for every family of Glims: one line each, and no two the same. The smaller forms share it with what they grow into.
//   family | name | what it says | rules
// What it does is written out from the rules (`tell`, below), so the words can never disagree with the fight. js/battle.js reads the rules.
// Always on:   +<when>:<n>  hits n% harder when: a type (moves of that type), all, weak (moves of one glow or none), big (three or more), multi, other (not its own type),
//              full (at full health), low (under a third), fresh (foe at full health), hurt (foe under half), ill (foe in trouble), sup, not (strong / weak matchups), slow, fast,
//              bigger (foe has more health), first (first move since it came out), guarded (after guarding), third, odd (turns);  each: turn (up to 5), chain (up to 4), fallen, team, glow
//              -<when>:<n>  takes n% less: all, a type, full, low, weak, big, multi, sup, first (the first hit since it came out), turn (each, up to 5)
//              eat:<type>:<h|a|s|g>  that type does nothing to it but heal it, or raise attack, or speed, or its glow
//              dodge crit again cull leech thorn rest coins (n%), lives (n% to stay up, three times at most), relight (n% health, once), sturdy, nostat, noburn, nodaze, unaware, noheal, noqueue, guard, pierce, mirror, copy, free
// When:        in (it comes out), face (it comes out, or somebody new comes out against it), hit (it is hit), deal (it does harm), turn (every turn ends), ko (it puts one out), low (first time under a third), out (it is put out), guard
//              =[%chance:][<50:]effect,effect    a d s g: its own attack, defence, speed, glow; A D S G: the foe's;  h H: per cent of health; burn rot daze: on the foe;  cure
// Loaded after js/passives.js.
(function (G) {
  const S = G.SPECIES;
  const LIST = `
kilnub|Undefeated|It has never once gone down.|sturdy
belbrine|The ice goes quiet|So does everything standing on it.|in=G-1
thatchet|Ripening|The mane comes in as the fight goes on.|+turn:6
rushlin|Grow another|Somebody cut one off, to see.|turn=h5
puddlark|Any puddle will do|It has found another one.|turn=%40:h6
pennip|Which way the weather goes|It is already going there.|+fast:16
cobblet|One more stone|Everybody leaves one, in passing.|hit=%45:d+1
sootmoth|The flame flies round it|They are old friends.|eat:ember:g +ember:12
geodger|Promoted|It has invented another rank.|ko=a+1,s+1
ocarowl|Perfect pitch|The small notes are the hard ones.|+weak:30
surfleece|The seventh wave|One to six were nothing.|+big:22
heathhog|Do not hug|You were told.|thorn:12
milestoat|Nearly there|It is always further than it hoped.|+low:40
drumbee|Rehearsed|Forty years of it.|+multi:25
scuttlenut|Buried one earlier|It has just remembered where.|low=h35
pennyfox|Worth more than you|It had you valued.|coins:60 +sup:12
mushamble|You are standing on it|It did not like to say.|face=%50:rot2
quillbat|A long read|You are in it now.|leech:10
barkhound|Good bark|It is an excellent bark.|in=A-1
bulbeetle|Has had an idea|The light comes on.|turn=%28:g+1
mittenkin|Gloves on|They do not match. They do not need to.|+brawl:22
eiderdrake|Eiderdown|Warm enough for eight.|-frost:50 -full:20
skarnling|King of the heap|It likes being on top.|+full:18
coffinch|On the list|Very sorry, and very punctual.|+hurt:32
stalagmole|Four hundred years|Sitting still is a skill.|guard=d+1
saltamander|Licks everything|It considers this science.|deal=%42:D-1
whirligust|Round in circles|They have started running by themselves.|turn=s+1
cactoad|Once a year|It has been saving up for this.|eat:tide:a
dialtoise|Exactly on time|You are the one who is early.|nodaze +slow:20
glassowary|Handle with care|Beautiful, breakable, kicking.|+all:18 -all:-10
slagsnail|Never cooled down|It is still quite a lot like lava.|hit=%38:burn2
jarling|Saw that coming|It saw it yesterday.|-first:40
anchorite|A vow to stay put|It has kept it so far.|nostat -big:14
barnaclown|One trick|With great commitment.|free
kelpony|Do not accept a ride|It means well. It is very deep.|deal=%35:S-1
gullible|Told it was a giant|It believed them.|+bigger:20
blanktern|Has not decided|It could be anything, really.|+other:26
ribbubble|One good bubble|It has been looking after it.|-full:40
tussvole|The tuft is attached|So is the rest of the hill.|guard
dewdart|Up before the birds|Chiefly out of self-preservation.|+first:38
muddlin|Mostly mud|Now you are as well.|hit=%35:S-1
otterly|Favourite stone|It holds on tighter when it is frightened.|low=d+2,h10
bitterush|Being a reed|Do not point out that it is not.|dodge:10
fendeer|The mist gets in|At the ankles, mostly.|turn=H4
eelumen|All one circuit|It was wondering where that went.|eat:bolt:g
clinket|Second violin|Now and then it finds the note.|crit:22
terradillo|Do not look in the pot|You were asked not to.|out=H25
pugnace|Insufferable, and warm|It ate a coal once.|+ember:20
robrick|English bond|Laid properly, by somebody who cared.|-weak:42
coalt|Pressure|Nobody ever asked if it was all right.|low=a+2
smoulverine|Old arguments|It has not let any of them go.|+fallen:14
porcelynx|Mended with gold|It rather likes the gold.|ko=h20
giraflue|Two working chimneys|Smoke is what it has instead of problems.|noburn +venom:16
huffin|Waiting for an apology|It can hold its breath a long time.|guard=g+1
glidget|Very good publicity|First impressions are everything.|+fresh:28
gorsehopper|Bites like gorse|Smells of coconut.|deal=%35:rot3
scrabbit|Blames the hill|Whatever happened, it was not him.|mirror
beaconda|The light is on|It would look at you, but you would mind.|nodaze +lumen:20
albastorm|Seven years of it|Everybody knows you do not shoot one.|out=daze,A-1
thistledonk|Grows its own lunch|And then stands in the wind on purpose.|eat:moss:h
foghornbill|Three long, two short|The short ones are worse.|in=S-1,g+1
magpence|If it is shiny|That is just the law.|deal=%28:G-1,g+1
hamstack|The whole harvest|It has some put by, in both cheeks.|rest:25
trundlebug|Overtakes|It will not say how it steers.|in=s+1
tollgander|The fee is what you have|It does not give change.|face=G-1
gobblestone|Sulks if walked on|And it remembers who.|-sup:28
scaredycrow|Terrified|It has not noticed that it is winning.|low=s+2,g+2
raccoin|Three sets of books|They are all in order.|coins:60 deal=%20:g+1
llamplight|Travellers steer by it|It knows, and holds very still.|-gloam:50 +lumen:16
spindoily|Made that herself|Everybody walks into it.|face=S-1
knockwood|Touch wood|It is lucky. It touches back.|dodge:7 crit:9
possember|Not out, either|That is what it wanted you to think.|lives:26 low=burn2
antler|Digs the pit|You have just found it.|in=D-1
wherewolf|There. No, there|It is behind you.|dodge:7 in=s+1
nightinglow|Until the morning gives in|Every verse is a bit louder.|turn=%30:a+1
panthicket|Watching from all of it|It waits. It is very good at waiting.|+guarded:50
timbeaver|In talks with the river|The river has agreed not to.|-tide:45 +moss:14
snowslump|Refroze|It came back different.|eat:frost:h
flurrimp|Down the back of the collar|There is no dignified way to react.|deal=%14:daze
lemmidrop|Everyone follows|It has checked, and there is no cliff.|ko=s+1,h10
yetiny|Because it is there|It would like people to stop saying that.|+slow:24
ossikit|Nine sets of remains|It says the arithmetic works out.|lives:33
urnest|Nobody's grandmother|Now look what you have let out.|hit=%35:A-1
crypfin|Declared extinct twice|It attended both.|low=s+1,h15
torchimp|Has unionised|It knows exactly where it hurts.|+ill:26
scorchion|Left the pilot light on|It is at the end of the tail.|deal=%25:burn2
dustdevling|Has a cow|Occasionally you have the cow.|deal=%30:H12
saltling|Takes it literally|You said you were stronger. It did not listen.|unaware
scarabask|Takes full credit|It rolled that up all by itself.|ko=a+2
geckiln|Behind the furnace door|It is thinnest at the spots.|-ember:50 +ember:14
bottlimp|The rent to think of|The glass takes most of it.|-first:35 rest:15
cullet|Reassembled by the glass|Nobody has found the instructions.|low=d+1,h20
marblob|Plays for keeps|It has not lost any.|deal=%32:G-1
merpup|Fetches, eventually|It is so pleased with itself.|deal=%30:g+1
krillowatt|Sees everything|Most of it is sea. Some of it is your weak spot.|nodaze +sup:18
cuddlefish|Lasts about a week|Eight arms, no intentions.|leech:7 deal=%20:S-1
coralimp|Still growing|There is a lighthouse here for a reason.|thorn:8 turn=h2
snapdragoon|Second half of the name|Every new face is a flower bed to it.|face=%55:a+1
ribbeth|Has read ahead|It knows how the big scenes go.|-big:25
hobthimble|No fear at all|Two inches of helmet will do that.|nostat +bigger:16
duskerie|Waits to be asked in|You left a light on.|eat:lumen:h
gingerbeast|Checks the oven|It is the oven.|-ember:50 turn=h3
talewing|Once upon a time|Some openings are better than others.|in=%80:g+2
jellabra|Still dancing|The ballroom comes with it.|in=g+1
hippolance|Never late, never stopped|The shield is in the way of the lance.|pierce
gargill|Carved to look alarming|It works on nearly everybody.|face=%40:A-1
puffoon|The fool|Do not squeeze the fool.|hit=%30:rot2
squidire|The spare shield|And the spare lunch.|guard guard=a+1
axolord|Grows back|It has done this before.|turn=<50:h10
eggnite|Can already see out|It is nearly time.|low=a+1,s+2
cerbasalt|Three good boys|One of the others wants a turn.|again:20
candlewight|Keeps the stubs|Eleven times now.|lives:20 +spirit:14
geyserpent|Every forty minutes|You could set a watch by it.|+third:48
pitayrex|Delicious on the inside|It would like that not to get about.|hit=%35:h12
opalatrice|Do not meet it|Looks could. It checked.|in=%40:daze
nimbull|Only two years old|It is still finding out what its head is for.|in=%70:a+1
kitewyrm|Let go of the string|Best year of its life.|eat:gale:s
hailfellow|Extremely well met|It is quite a handshake.|face=%60:D-1
boltergeist|Something hit it|The lights went funny, and then it was over there.|dodge:5 +bolt:16
beanstalker|Fee, fi, fo|It found the last one.|+bigger:27
cawmulus|One for sorrow|Two for joy, but there is only one.|crit:12 +ill:14
cometot|Back in seventy-six years|Or a bit sooner, if you ask nicely.|rest:33
moonster|Under the bed is taken|So it is standing in front of you.|in=%35:A-2
meteorc|Who is in charge here|It asks everybody. Once.|+fresh:16 ko=g+2
slumbermare|Where the bad ones are kept|You wake up. It is still there.|turn=H3 deal=%9:daze
orryx|Things go round it|Small ones, mainly.|-weak:26 -multi:26
nebulotus|It is open now|You are lucky.|+glow:4
reedrake|Breathes damp|It has flooded two picnics.|-ember:45 deal=%22:A-1
willowick|Do not go the way it points|You went the way it pointed.|hit=%16:daze
nixlily|Has the paperwork out|This was all sea, legally speaking.|noheal turn=h3
bogre|Called Susan|Susan has just come into flower.|turn=%50:h10
kilndrake|Bakes a decent loaf|Mind the crust.|+iron:16 hit=%28:burn2
golemug|Been in there a while|It has gone very strong.|-ember:35 +turn:4
flueghast|The opinion is no|It has had ninety winters to think about it.|noheal +venom:18
phoenash|You get used to it|It does not take long. It is mostly paperwork.|relight:16
griffluff|They take turns|One half fights while the other has a nap.|+odd:28
nimbuwyrm|Has people for that|They live in the tail.|eat:bolt:a
banshriek|You can hear her now|In the next county, they can hear her now.|in=%60:D-1,S-1
menhurl|Please queue|Somebody pushed in, once.|noqueue +slow:16
tolltroll|Wearing some of the bridge|It is load-bearing.|-sup:16 -big:14
hollowjack|Always the next town|It never stops for long.|ko=s+2,a+1
glimmicorn|Be normal about it|It is trying to be.|turn=cure +fey:14
hoardling|That is how they all start|One coin, and then another one.|coins:120 -all:6
rustlewyrm|An autumn that got up|Everything near it starts to go over.|turn=%28:A-1
pageist|Will tell you the ending|You lose.|cull:13
entwig|Already slow|There is no hurry. There never was.|+slow:14 turn=h3
glimfae|Not the usual bite|It gets through anyway.|+not:55
rimewyrm|The mountain is its bedding|It does like to be tucked in.|-full:28 +frost:14
wintergeist|It will clear up|It did not clear up.|face=H6
avalumph|Still teething|It does not know how big it is.|+big:26 -all:-5
auroryx|Saw it in the lights|Tomorrow is mostly more lights.|nodaze -sup:20
ossidrake|Enough left over|There are always a few bones spare.|low=h15,a+1
knightshade|Nobody inside|And something growing.|-first:30 +guarded:26
mimichest|Go on|It is only a treasure chest.|hit=%35:H8
gargrowl|Misses the view|It is happiest not moving.|guard=h12
dunewyrm|Look on its works|There used to be more of them.|+fallen:10 +earth:13
mummirage|May not be there|The bandages are, which is worse.|dodge:15 -all:-8
djinnger|Two of them used|It has been saving the third.|low=h12,g+2,a+1
riddlynx|Who is there|You are. It has just done you.|copy +dream:18
prismadrake|All the colours there are|One of them is always the right one.|+sup:24
reflectre|It is on this side now|Whatever you did, it did it too.|mirror thorn:9
slagolem|The last shift|Somebody has put more coal on.|eat:ember:a
pegaglass|South light|It was built for this.|eat:lumen:a
leviathimble|The terror of the rock pool|It is a very small sea, and it is all storm.|+tide:13 +bolt:13
ghostern|All hands|They came back up together.|+team:6
sirenade|Rocks, for atmosphere|You were not really listening to the words.|deal=%18:A-1,D-1
krakelp|Five a day|Ships, that is.|ko=h30
briardrake|Enjoying the hundred years|It rolls over. The hedge rolls with it.|thorn:9 turn=%30:h7
spindelle|Measures it, cuts it|She finishes the hem.|crit:10 cull:8
grandmawl|All the better to|Everything you with, dear.|+hurt:18 leech:6
nautilord|Would like to sit|It takes a while to get comfortable.|-turn:5
wraithelmina|Nobody has told her|She is not going to ask.|unaware +gloam:13
tritonne|Use the other door|There is only one door, and it is him.|noqueue -sup:20
calderagon|One eye open|It was waiting to see what you would do.|+low:32 hit=%18:burn2
wyrmraith|Remembers being enormous|It is being very brave about it.|in=a+1,d+1,s-1
forgetaur|It was in his other hand|He is always so pleased.|free +iron:10
fulgurwyrm|In the whole storm at once|The part you can see is only the face.|turn=%25:H8
valkyrine|She has been watching you|She only takes the ones still standing.|+full:12 ko=h12,g+1
cumulossus|The castle is a hat|Weather and landslides are about knee height.|-gale:50 -earth:50 -sup:10
andromedrake|A very long way behind|Some of that hit has only just arrived.|again:13 +drake:13
constellion|Joins up the dots|One, and another, and then it is a lion.|+chain:8
astronaught|Airtight|It waves.|noburn -all:7
gloamaw|Ninety years of dark|It is not frightened of the light. It is hungry.|+gloam:10
mirelune|The marsh rises to look|So does everything in it.|turn=h4 +tide:12
anvilisk|Nine hundred times|It is only just waking up.|hit=%50:a+1
vanehart|Weather turns to face it|Not the other way about.|turn=s+1 +fast:14
canopaw|The hill has been moving|A little, every spring.|-all:8 turn=h4
glacetus|Remembers being the sea|It is always glad of the company.|eat:tide:g -frost:50
mirazelle|Always about a mile away|If it is closer than that, it chose to be.|dodge:16
knellusa|It tolls|You know who for.|face=S-1,%50:A-1
hydrangia|When they do agree|Stand somewhere else.|again:26
mantarchy|A light in every window|There is room for a good deal more.|-full:38 turn=h3
fenrisk|Ate the sun|It was sorry straight away. It still did it.|eat:lumen:h +ember:15
quetzalux|Where the rainbow goes|It has every colour, and it is keeping them.|+other:24 nostat
lullabyss|Holding it very carefully|Hush, now.|in=%65:daze +dream:12
brazern|Lit at Kiln Hollow|It still smells of the bakery.|+ember:16 noburn
octern|Lit at Brasswick|The harbour came with it.|+tide:16 turn=h2
huskern|Lit at Wexmoor|It has picked up some thorns.|+moss:16 thorn:6
pagodern|Lit at Highcairn|It takes after the wall.|+stone:16 -sup:16
skytern|Lit at Galehead|It never quite landed again.|+gale:16 in=s+1
lustern|Lit at Dunmarrow|Glass all the way through.|+lumen:16 nodaze
nocturn|Lit at Lanternfold|You only see it when it wants you to.|+gloam:16 dodge:6`;
  const EL = (e) => G.EL[e]?.name || e, TRIG = ['in', 'face', 'hit', 'deal', 'turn', 'ko', 'low', 'out', 'guard'], NUM = ['dodge', 'crit', 'again', 'cull', 'leech', 'thorn', 'rest', 'coins', 'lives', 'relight'], FLAG = ['sturdy', 'nostat', 'noburn', 'nodaze', 'unaware', 'noheal', 'noqueue', 'guard', 'pierce', 'mirror', 'copy', 'free'];
  const WHEN = ['all', 'weak', 'big', 'multi', 'other', 'full', 'low', 'fresh', 'hurt', 'ill', 'sup', 'not', 'slow', 'fast', 'bigger', 'first', 'guarded', 'third', 'odd', 'turn', 'chain', 'fallen', 'team', 'glow'];
  const read = (id, txt) => {
    const P = { plus: [], minus: [], eat: null, on: {} };
    for (const t of txt.split(' ')) {
      let m; const bad = () => { throw Error(`${id}: ${t}`); };
      if ((m = t.match(/^([+-])(\w+):(-?\d+)$/))) { if (!WHEN.includes(m[2]) && !G.EL[m[2]]) bad(); P[m[1] === '+' ? 'plus' : 'minus'].push([m[2], +m[3]]); }
      else if ((m = t.match(/^eat:(\w+):([hasg])$/))) { if (!G.EL[m[1]]) bad(); P.eat = [m[1], m[2]]; }
      else if ((m = t.match(/^(\w+):(\d+)$/))) { if (!NUM.includes(m[1])) bad(); P[m[1]] = +m[2]; }
      else if ((m = t.match(/^(\w+)=(.+)$/))) {
        if (!TRIG.includes(m[1])) bad(); P.on[m[1]] = m[2].split(/,(?=%)/).map((g) => { const o = { p: 1, does: [] }; for (const q of g.split(',')) { let e = q, r; if ((r = e.match(/^%(\d+):(.+)$/))) { o.p = +r[1] / 100; e = r[2]; } if ((r = e.match(/^<50:(.+)$/))) { o.half = 1; e = r[1]; } if ((r = e.match(/^([adsgADSG])([+-]\d)$/))) o.does.push([r[1], +r[2]]); else if ((r = e.match(/^([hH])(\d+)$/))) o.does.push([r[1], +r[2]]); else if ((r = e.match(/^(burn|rot|daze|cure)(\d?)$/))) o.does.push([r[1], +r[2] || 1]); else bad(); } return o; });
      } else if (FLAG.includes(t)) P[t === 'guard' ? 'wall' : t] = 1; else bad();
    } return P;
  };
  // ---------- the same rules, in words
  const ST = { a: 'attack', d: 'defence', s: 'speed' }, and = (l) => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]), cap = (s) => s[0].toUpperCase() + s.slice(1);
  const does = (l) => { const out = [], own = { up: [], up2: [], dn: [] }, foe = { dn: [], dn2: [] }; for (const [k, n] of l) if (ST[k]) (n > 1 ? own.up2 : n > 0 ? own.up : own.dn).push(ST[k]); else if (ST[k.toLowerCase()]) (n < -1 ? foe.dn2 : foe.dn).push(ST[k.toLowerCase()]);
    if (own.up.length) out.push(`its ${and(own.up)} ${own.up.length > 1 ? 'go' : 'goes'} up`); if (own.up2.length) out.push(`its ${and(own.up2)} ${own.up2.length > 1 ? 'go' : 'goes'} up sharply`); if (own.dn.length) out.push(`its ${and(own.dn)} ${own.dn.length > 1 ? 'go' : 'goes'} down`); if (foe.dn.length) out.push(`the foe's ${and(foe.dn)} ${foe.dn.length > 1 ? 'go' : 'goes'} down`); if (foe.dn2.length) out.push(`the foe's ${and(foe.dn2)} goes down sharply`);
    for (const [k, n] of l) if (k === 'g') out.push(`it gains ${n > 1 ? n + ' ' : ''}glow`); else if (k === 'G') out.push('the foe loses a glow'); else if (k === 'h') out.push(`it mends ${n}% of its health`); else if (k === 'H') out.push(`the foe loses ${n}% of its health`); else if (k === 'burn') out.push('the foe catches light'); else if (k === 'rot') out.push('the foe is poisoned'); else if (k === 'daze') out.push('the foe is dazed'); else if (k === 'cure') out.push('it shakes off burns, poison and anything lowered');
    return and(out); };
  const PLUS = { all: 'Its moves hit #% harder.', weak: 'Its moves that cost one glow or none hit #% harder.', big: 'Its moves that cost three glow or more hit #% harder.', multi: 'Its moves that hit several times hit #% harder.', other: 'Moves that are not its own type hit #% harder.', full: 'At full health it hits #% harder.', low: 'Under a third of its health it hits #% harder.', fresh: 'It hits #% harder while the foe is at full health.', hurt: 'It hits #% harder once the foe is under half health.', ill: 'It hits #% harder when the foe is burning, poisoned, dazed or weakened.', sup: 'Its strong matchups hit #% harder.', not: 'Its weak matchups hit #% harder.', slow: 'It hits #% harder when the foe is faster.', fast: 'It hits #% harder when it is the faster one.', bigger: 'It hits #% harder when the foe has more health than it can have.', first: 'Its first move after coming out hits #% harder.', guarded: 'The turn after it guards, it hits #% harder.', third: 'Every third turn it hits #% harder.', odd: 'Every other turn it hits #% harder.', turn: 'It hits #% harder for every turn it has been out, five at most.', chain: 'Each hit in a row is #% harder than the last, four at most.', fallen: 'It hits #% harder for every teammate that has dimmed.', team: 'It hits #% harder for every teammate still waiting.', glow: 'It hits #% harder for every glow it is holding.' };
  const MINUS = { all: 'It takes #% less from everything.', full: 'At full health it takes #% less.', low: 'Under a third of its health it takes #% less.', weak: 'It takes #% less from moves that cost one glow or none.', big: 'It takes #% less from moves that cost three glow or more.', multi: 'It takes #% less from moves that hit several times.', sup: 'It takes #% less from whatever it is weak to.', first: 'The first hit after it comes out does #% less.', turn: 'It takes #% less for every turn it has been out, five at most.' };
  const EVERY = { in: 'When it comes out', face: 'Whenever somebody comes out to face it', hit: 'When it is hit', deal: 'When it does harm', turn: 'At the end of every turn', ko: 'When it puts a foe out', low: 'The first time it drops under a third of its health', out: 'When it is put out', guard: 'When it guards' };
  const FL = { sturdy: 'The first time it would be put out, it stays up with one health left.', nostat: 'Nothing can lower its attack, defence or speed.', noburn: 'It cannot be burned or poisoned.', nodaze: 'It cannot be dazed.', unaware: 'It takes no notice of anything the foe has raised.', noheal: 'Nothing facing it can heal itself with a move.', noqueue: 'Moves that always go first do not go first against it.', wall: 'Guarding blocks 80% instead of 60%.', pierce: 'Guards hardly slow it down.', mirror: 'Burns, poison, dazes and lowered strength happen to whoever did it as well.', copy: 'When it comes out, it copies whatever the foe has raised.', free: 'Its first move after coming out costs no glow.' };
  const NM = { dodge: 'There is a #% chance that a move misses it completely.', crit: 'There is a #% chance of hitting half as hard again.', again: 'There is a #% chance that it strikes a second time, at less than half strength.', cull: 'A foe left under #% of its health goes out.', leech: 'It takes back #% of the harm it does.', thorn: 'Whoever hits it takes #% of it back.', rest: 'It mends #% of its health when it swaps out.', coins: 'It finds extra shells when you win.', lives: 'There is a #% chance that it does not go out when it should, three times at most.', relight: 'The first time it is put out, it gets back up with #% of its health.' };
  const tell = (P) => { const o = []; const pm = (l, T, less) => { for (const [k, n] of l) o.push(n < 0 ? `It takes ${-n}% more from everything.` : T[k] ? T[k].replace('#', n) : less ? `It takes ${n}% less from ${EL(k)} moves.` : `Its ${EL(k)} moves hit ${n}% harder.`); };
    pm(P.plus, PLUS); if (P.eat) o.push(`${EL(P.eat[0])} moves do nothing to it. ${{ h: 'They heal it', a: 'They raise its attack', s: 'They raise its speed', g: 'They give it glow' }[P.eat[1]]}.`); pm(P.minus, MINUS, 1); for (const k in FL) if (P[k]) o.push(FL[k]); for (const k in NM) if (P[k]) o.push(NM[k].replace('#', P[k]));
    for (const k in EVERY) for (const g of P.on[k] || []) { const w = EVERY[k], d = does(g.does); o.push(g.half ? `At the end of every turn, if it is under half health, ${d}.` : g.p < 1 ? `${w}, there is a ${Math.round(g.p * 100)}% chance that ${d}.` : `${w}, ${d}.`); } return o.join(' ').replace(/\ba (8|11|18)(?=%)/g, 'an $1'); };

  G.PAS = {}; const NONE = { plus: [], minus: [], on: {} }, seen = new Map();
  for (const row of LIST.trim().split('\n')) { const [k, n, say, txt] = row.split('|'); if (!S[k]) throw Error('no such family: ' + k); const P = read(k, txt); Object.assign(P, { n, say, txt, d: tell(P) }); for (let a = k, i = 0; a && i < 5; a = S[a].grow?.[0], i++) { if (G.PAS[a]) throw Error('two passives: ' + a); if (!S[a].gift) G.PAS[a] = P; } if (seen.has(txt)) throw Error(`${k} and ${seen.get(txt)} do the same thing`); seen.set(txt, k); }
  G.rules = (sp) => G.PAS[G.bare ? G.bare(sp) : sp] || NONE;
  // name, what it says and what it does, for any Glim at all: the fables and the Radiant have their own, in js/passives.js and js/radiant.js
  G.passive = (sp) => { const g = S[sp].gift && G.GIFTS[S[sp].gift]; if (g) return { n: g[0], say: '', d: g[1] }; const P = G.PAS[sp]; return P ? { n: P.n, say: P.say, d: P.d } : null; };
})(globalThis.GK = globalThis.GK || {});

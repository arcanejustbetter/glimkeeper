// What there is still to learn after level 40: three more moves for every type, and they do things no early move does.
// Loaded before js/types.js, which hands them out: the first about level 43, the second about 55, the last about 68, and for a second type six levels after each.
// type id|name|cost power extras|what it says|effects. On top of the extras in js/types.js:
//   kN hurts the user for N of what it does   u uses up every glow it has, this much for each   o hits, then changes places with somebody who is waiting
//   l lands two turns from now   w much harder when the user is nearly out   e much harder on a foe that is already in trouble   c wipes away what the foe had raised
(function (G) {
  G.LATE = `
plain secondglance|Second glance|2 64 c|It looks again, and sees through it. Wipes away everything the foe had raised.|eyes 0 .5 plain n2 @u; ring .2 .4 plain n4 @v; burst .45 .35 plain n14 @v
plain handover|Hand over|2 66 o|Hits, then changes places with somebody who is waiting.|lines 0 .3 plain n8; slash .2 .25 plain n2; burst .4 .3 plain n12 @v
plain lastounce|Every last ounce|1 37 u|Uses up all of its glow, and hits harder for every bit of it.|vortex 0 .6 gold n24 @u; tint .3 .8 paper; burst .6 .5 plain n28 @v; ring .6 .5 gold n5 @v; shake .6 .5 w6; hit .64
ember backdraught|Back draught|2 62 e|Somebody opened a door. Half as hard again on a foe that is already in trouble.|cloud 0 .3 smoke n6 @v; pillar .3 .35 fire; burst .45 .4 fire n20 @v; shake .45 .3 w4
ember wildfire|Wildfire|3 98 b4|It was only a small one. Burns for four turns.|wave .1 .8 fire w30; rise .3 .7 flame n14; burst .6 .45 fire n24 @v; cloud .6 .5 smoke n6 @v; shake .5 .4 w4
ember burntheboats|Burn the boats|5 192 k.2|Nobody is going home that way. It hurts to do.|tint 0 1.8 fire; pillar .2 .5 fire; wave .3 .8 fire w44; pillar .6 .5 fire; burst .8 .6 fire n40 @v; rain .8 .6 molten n20; ring .8 .5 gold n6 @v; shake .5 .9 w9; hit .84
tide ripcurrent|Rip current|2 66 o|Pulls you out, and lets somebody else in. Changes places after it hits.|wave 0 .6 tide w20; vortex .3 .4 tide n16; burst .5 .35 drop n16 @v
tide highwater|High water|3 98 w|It has been worse. That was the trouble. Much harder when it is nearly out.|wave .1 .8 tide w36; rise .3 .6 bubble n12; burst .6 .45 tide n24 @v; shake .5 .4 w5
tide wholesea|The whole sea|5 178 p|Not some of it. Goes through a guard.|tint 0 1.9 tide; wave 0 .7 tide w30; wave .4 .9 tide w58; vortex .5 .6 tide n30; burst .85 .6 foam n40 @v; shake .5 1 w9; hit .88
moss strangleroot|Strangleroot|2 60 r.4|It has all year. Takes back two fifths of what it does.|rise .1 .8 root n10; tentacles .2 .6 moss n5; burst .5 .35 moss n14 @v
moss deadfall|Deadfall|3 100 c|Forty years coming down in one go. Flattens everything the foe had raised.|lines 0 .3 leaf n8; drop .15 .6 boulder; burst .5 .5 leaf n24 @v; quake .5 .4 earth; shake .5 .5 w6
moss firstforest|First forest|5 172 r.3|What was here before the road was. Takes back a third of what it does.|tint 0 1.9 moss; rise 0 1 root n18; rise .3 .9 sprout n16; vortex .5 .5 moss n26; burst .85 .6 leaf n40 @v; ring .85 .5 gold n5 @v; shake .85 .6 w8; hit .88
bolt loosewire|Loose wire|2 66 o|It got you, and then it got away. Changes places after it hits.|zig 0 .3 bolt n5; burst .35 .35 bolt n16 @v; lines .4 .3 bolt n8
bolt overload|Overload|1 40 u|Everything in the box, all at once. Uses up all of its glow, and hits harder for every bit.|zig 0 .5 bolt n9 @u; tint .4 .6 lumen; pillar .5 .4 bolt; burst .6 .5 bolt n30 @v; shake .6 .5 w7; hit .62
bolt skytoground|Sky to ground|5 176 f|By the time you hear it, it has already gone home. Goes first.|tint 0 .4 gloam; pillar .2 .3 bolt; tint .35 .8 lumen; pillar .45 .4 gold; pillar .65 .4 bolt; burst .75 .6 bolt n40 @v; ring .75 .5 gold n7 @v; shake .4 .9 w9; hit .78
frost blackice|Black ice|2 64 -s2|You will not see it. You will see the sky. Lowers speed sharply.|freeze .1 .4 ice; slash .3 .25 ice n3; burst .45 .35 ice n16 @v; ring .45 .4 ice n3 @v
frost shatter|Shatter|3 94 e|It only needed one tap. Half as hard again on a foe that is already in trouble.|freeze .1 .5 ice; slash .4 .2 ice n5; burst .55 .5 shard n28 @v; shake .55 .3 w5
frost absolutewinter|Absolute winter|5 172 z|There is not going to be a spring. Dazes.|tint 0 2 ice; rain 0 1.1 snow n34; vortex .3 .7 ice n30; freeze .7 .6 ice; pillar .8 .4 ice; burst .95 .6 ice n40 @v; ring .95 .5 ice n7 @v; shake .95 .5 w8; hit .98
gale slipstream|Slipstreamed|2 66 o|Somebody else is right behind it. Changes places after it hits.|lines 0 .5 gale n14; slash .25 .3 gale n4; burst .45 .35 feather n14 @v
gale downburst|Downburst|3 100 c|All of the air, straight down. Flattens everything the foe had raised.|lines 0 .4 gale n14; pillar .3 .4 gale; quake .5 .4 stone; burst .55 .45 gale n24 @v; shake .5 .5 w6
gale eyeofit|The eye of it|5 176 f|It is lovely and calm in here. You are not in here. Goes first.|tint 0 1.8 gale; vortex 0 1.2 gale n50 s1.5; lines .2 1 gale n20; zig .6 .3 bolt n6; burst .8 .6 feather n36 @v; ring .8 .5 gale n6 @v; shake .4 1 w8; hit .84
earth sinkhole|Sinkhole|2 64 -s2|The road was there this morning. Lowers speed sharply.|quake 0 .6 earth; vortex .2 .5 earth n18; burst .45 .4 earth n16 @v; shake .3 .5 w4
earth aftershock|Aftershock|3 118 l|You thought that was it. Everybody always does. Lands two turns from now.|quake 0 .7 earth; rise .2 .5 crag n8; burst .4 .5 earth n28 @v; shake .2 .8 w7; hit .42
earth swallowroad|Swallow the road|5 188 k.15|The road, the bridge and the next town along. It hurts to do.|tint 0 1.8 earth; quake 0 1.1 earth; rise .2 .9 crag n16; drop .4 .6 boulder; burst .8 .6 earth n40 @v; cloud .8 .6 dust n12 @v; shake .3 1.1 w10; hit .84
stone keystone|Keystone|2 66 +d1|Take that one out, and see what happens. Raises defence.|drop .1 .5 boulder; burst .42 .4 stone n18 @v; ring .4 .5 stone n2 @u; shake .42 .3 w4
stone oldgrudge|Old grudge|3 98 w|Eleven thousand years, and it still remembers your face. Much harder when it is nearly out.|rise .1 .6 slab n5; rain .2 .6 stone n14; burst .6 .45 stone n24 @v; shake .5 .5 w6
stone movedmountain|The mountain comes to you|5 190 -s1|You did not go to it. Lowers speed.|tint 0 1.9 stone; quake 0 1 stone; rain .1 .9 stone n26; drop .4 .6 boulder; burst .85 .7 stone n42 @v; cloud .85 .6 dust n12 @v; shake .4 1.1 w11; hit .9
iron deadbolt|Deadbolt|2 64 c|Whatever you were building, that is now shut. Wipes away everything the foe had raised.|lines 0 .3 iron n8; lance .15 .3 iron; burst .42 .35 spark n16 @v; ring .42 .4 iron n3 @v
iron dropforge|Drop forge|3 100 -d2|One down, one up. You are the one that is down. Lowers defence sharply.|rise 0 .4 spark n8 @u; drop .15 .6 weight; burst .5 .5 spark n26 @v; shake .5 .5 w7
iron siege|Siege|5 180 p|It has brought sandwiches. Goes through a guard.|tint 0 1.8 iron; rain .1 .9 slab n14; lance .4 .4 iron; drop .5 .5 weight; burst .8 .6 spark n40 @v; ring .8 .5 iron n6 @v; shake .4 1 w10; hit .84
brawl counterweight|Counterweight|2 64 w|It learned this one on the floor. Much harder when it is nearly out.|lines 0 .3 brawl n8; burst .35 .4 brawl n18 @v; ring .35 .3 gold n3 @v; shake .35 .3 w5
brawl ninerounds|Nine rounds|3 13 x9|The bell went a while ago. Hits nine times.|lines 0 .6 brawl n10; burst .15 .25 brawl n8 @v; burst .35 .25 brawl n8 @v; burst .55 .25 brawl n8 @v; burst .75 .4 gold n16 @v; shake .15 .7 w4; hit .2
brawl laststanding|Last one standing|5 194 k.25|There can be some discussion about who that is afterwards. It hurts to do.|tint 0 1.5 brawl; lines 0 .8 brawl n18; ring .3 .4 gold n5 @v; burst .45 .3 brawl n18 @v; burst .7 .6 brawl n40 @v; big .8 .5 bell gold @sky; shake .4 .9 w10; hit .74
venom openwound|Open wound|2 60 e|It knows exactly where. Half as hard again on a foe that is already in trouble.|slash .15 .25 venom n4; bite .3 .3 venom; burst .45 .35 venom n14 @v
venom longpoison|The long way round|3 72 b5|There is no hurry at all. Poisons for five turns.|cloud 0 .5 venom n8 @u; shot .2 .5 acid n10 a16; cloud .5 .6 venom n14 @v; burst .6 .35 venom n14 @v
venom noantidote|No antidote|5 156 b5|They looked. Poisons for five turns.|tint 0 1.9 venom; cloud 0 .7 venom n14 @u; wave .3 .8 venom w40; rain .4 .7 acid n24; vortex .6 .5 venom n26; burst .85 .6 venom n38 @v; ring .85 .5 venom n6 @v; shake .6 .8 w7; hit .88
swarm swarmandgone|Here and gone|2 64 o|You were bitten by several, and none of them are here now. Changes places after it hits.|shot 0 .5 bug n12 a12; bite .25 .3 swarm; burst .42 .35 swarm n14 @v
swarm hollowout|Hollow out|3 86 r.5|From the outside you look fine. Takes back half of what it does.|shot .1 .5 bug n14 a10; bite .35 .4 swarm; vortex .4 .5 swarm n18; burst .6 .35 swarm n18 @v
swarm everylastone|Every last one of them|5 22 x8|They all came. Even the shy one. Hits eight times.|tint 0 1.8 swarm; rain 0 1.2 bug n36; vortex .1 1.1 swarm n44; bite .5 .4 swarm; bite .8 .4 swarm; burst .95 .5 swarm n30 @v; shake .2 1.1 w6; hit .24
dream sleepwalk|Sleepwalk|2 64 o|It will not remember this. Changes places after it hits.|mirage 0 .5 dream n3; ring .2 .4 dream n3 @v; burst .42 .35 dream n14 @v
dream whatyoudreaded|What you were dreading|3 120 l|It is not here yet. That is the worst part. Lands two turns from now.|tint 0 1 dream; eyes 0 .6 dream n7; vortex .1 .5 dream n22; burst .42 .5 dream n26 @v; shake .4 .4 w5; hit .44
dream neverwoke|Never woke up|5 170 z|You are still in it. Dazes.|tint 0 1.9 dream; big 0 .9 moon dream @sky; vortex .1 1 dream n44; eyes .3 .7 dream n9; ring .8 .6 dream n8 @v; burst .85 .6 dream n38 @v; shake .85 .5 w7; hit .88
spirit unfinished|Unfinished business|2 64 w|It stayed for this. Much harder when it is nearly out.|mirage 0 .5 spirit n3; eyes .1 .4 spirit n4; slash .3 .3 spirit n4; burst .45 .35 spirit n16 @v
spirit appointment|Appointment|3 122 l|You are down for the day after tomorrow. Lands two turns from now.|big 0 .6 clock spirit @sky; pillar .3 .4 spirit; burst .45 .5 spirit n26 @v; ring .45 .5 spirit n5 @v; shake .45 .4 w5; hit .46
spirit everyoneleft|Everybody who left|5 168 s p|They have come back for a minute. Goes through a guard, and takes some glow.|tint 0 2 spirit; rise 0 1 lantern n14; eyes .2 1 spirit n12; vortex .4 .7 spirit n34; pillar .8 .4 spirit; burst .95 .6 spirit n40 @v; ring .95 .5 spirit n7 @v; shake .8 .6 w8; hit .98
gloam blindside|Blindside|2 62 e|The other side. Half as hard again on a foe that is already in trouble.|shutter 0 .3 gloam; slash .2 .3 gloam n5; burst .42 .35 gloam n16 @v
gloam lampsout|All the lamps out|3 92 s|One by one, along the whole street. Takes some glow.|tint 0 1.1 gloam; vortex .1 .6 gloam n24; eyes .2 .5 gloam n5; burst .6 .4 gloam n22 @v; hit .62
gloam nomorning|No morning|5 172 z|It asked the sun not to. Dazes.|tint 0 2.1 gloam; big 0 .7 sun gold @sky; big .5 .9 moon gloam @sky; tentacles .3 .9 gloam n9; vortex .5 .6 gloam n36; burst .9 .6 gloam n40 @v; shake .8 .6 w8; hit .94
lumen glare|Glare|2 62 -a2|Like looking at the sea in July. Lowers attack sharply.|ring 0 .3 lumen n3 @u; beam .15 .4 lumen w9; burst .45 .35 lumen n18 @v
lumen focus|Bring it to a point|1 39 u|Through a glass, on a sunny day. Uses up all of its glow, and hits harder for every bit.|vortex 0 .5 gold n20 @u; tint .3 .7 lumen; beam .4 .5 lumen w8; burst .6 .5 lumen n28 @v; ring .6 .4 gold n5 @v; shake .6 .3 w4; hit .64
lumen secondsun|A second sun|5 182 b2|For about a minute and a half, there were two. Burns for two turns.|big 0 1.2 sun gold @sky; big .2 1 sun lumen @v; tint .3 1.4 lumen; beam .5 .6 gold w26 @sky; burst .85 .7 lumen n44 @v; ring .85 .6 gold n8 @v; shake .8 .6 w9; hit .9
fey swapcards|Swap the cards|2 62 c|That was never your card. Wipes away everything the foe had raised.|letters 0 .5; orbit .1 .5 star n8 @v; burst .45 .4 petal n16 @v
fey smallfavour|A small favour|3 94 -a2|You owe it one now. You will not like the one. Lowers attack sharply.|ring 0 .5 petal n4 @u; vortex .2 .5 petal n22; burst .55 .45 petal n22 @v; ring .55 .4 bloom n4 @v
fey onceupon|Once upon a time|5 174 r.25|And they did not live happily. Some of them did not. Takes back a quarter of what it does.|tint 0 1.9 petal; letters 0 .7; prism .3 .7 rainbow n9; orbit .3 .7 star n14 @v; burst .85 .6 petal n40 @v; ring .85 .5 bloom n7 @v; shake .85 .5 w7; hit .88
drake wingandtooth|Wing and tooth|2 38 x2|In that order. Hits twice.|slash .15 .25 drake n4; burst .25 .25 drake n10 @v; bite .4 .3 drake; burst .5 .3 drake n14 @v; shake .2 .5 w4; hit .24
drake oldhunger|Old hunger|3 98 w|It has not eaten since the castle was new. Much harder when it is nearly out.|tint 0 .9 drake; bite .25 .4 drake; rise .3 .5 fireball n8; burst .55 .45 drake n24 @v; shake .5 .4 w6
drake ageofdragons|The age of dragons|5 190 k.2|It was not that long ago. It hurts to do.|tint 0 2 drake; rain 0 .9 fireball n14; pillar .3 .4 drake; pillar .5 .4 fire; pillar .7 .4 drake; burst .9 .7 drake n44 @v; ring .9 .6 gold n8 @v; shake .3 1.2 w11; hit .94`;

  // At level 60 a Glim has got its own move by heart, and it hits a fifth harder from then on
  G.HEART = 60; G.byHeart = (m, k) => m.lvl >= G.HEART && G.MOVES[k].sig === m.sp && !!G.MOVES[k].pow;
})(globalThis.GK = globalThis.GK || {});

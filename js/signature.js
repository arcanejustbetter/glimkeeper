// One move per creature that nothing else can learn: level, name, cost, power, extras, description, and its effect script.
// Effect scripts are explained in js/fx.js.
(function (G) {
  const S = (sp, lvl, n, cost, pow, x, d, fx) => {
    const id = 'sig_' + sp; G.MOVES[id] = { n, el: G.SPECIES[sp].el, cost, d, sig: sp, ...(pow ? { pow } : {}), ...x }; G.FX[id] = fx; G.SPECIES[sp].sig = [lvl, id];
  };
  const up = (atk, def, spd) => ({ up: { ...(atk ? { atk } : {}), ...(def ? { def } : {}), ...(spd ? { spd } : {}) } }), down = (atk, def, spd) => ({ down: { ...(atk ? { atk } : {}), ...(def ? { def } : {}), ...(spd ? { spd } : {}) } });
  G.FX = {
    // ---- shared moves ----
    nudge: 'burst .3 .3 plain n8 @v; shake .3 .15 w1', rattle: 'ring .1 .4 plain n2 @u; shot .15 .4 paper n4', borrow: 'orbit 0 .5 star n4 @u; beam .4 .45 plain w4; burst .6 .3 plain n10 @v', unfold: 'orbit 0 .8 paper n6 @u; lift .3 .6 star n5 @u',
    spark: 'shot .1 .45 flame n2 a6; burst .5 .3 fire n10 @v', smoulder: 'cloud .1 .7 smoke n7 @v; rise .35 .6 flame n5', stoke: 'lift 0 .8 flame n9 @u; ring .2 .5 fire n2 @u', flare: 'wave .1 .7 fire w22; burst .6 .3 fire n12 @v', kilnblast: 'cloud 0 .3 smoke n4 @u; beam .25 .6 fire w12; burst .6 .45 fire n22 @v; shake .55 .3 w3', cinder: 'tint 0 1.4 fire; rain .15 1 coal n16; rise .7 .6 flame n8; shake .6 .5 w3; hit .85',
    splash: 'shot .1 .4 drop n4 a10; burst .5 .3 tide n10 @v', sluice: 'beam .15 .6 tide w8; cloud .5 .4 foam n5 @v', undertow: 'wave .1 .8 tide w26; vortex .5 .6 tide n18; shake .5 .3 w2', spring: 'tint 0 1.4 tide; wave .1 .8 tide w38; wave .45 .8 tide w30; shake .55 .5 w3; hit .85', mend: 'ring 0 .8 tide n3 @u; lift .1 .8 bubble n9 @u', toll: 'big 0 .9 bell tide @u; ring .3 .7 tide n4 @u; ring .5 .5 gold n3 @v',
    whip: 'slash .2 .4 straw n2; burst .4 .3 moss n6 @v', bramble: 'rise .15 .7 thorn n7; slash .4 .3 moss n1', regrow: 'lift 0 .9 leaf n10 @u; rise .1 .7 sprout n4 @u', coil: 'rise .1 .8 root n5; vortex .4 .4 moss n10', haymaker: 'drop .1 .8 bale; burst .5 .5 straw n18 @v', overrun: 'tint 0 1.4 moss; wave .1 1 moss w24; rise .5 .8 root n8; shot .2 .9 leaf n12; shake .6 .5 w3; hit .85',
    gust: 'lines .1 .5 gale n7; burst .45 .25 gale n6 @v', updraft: 'vortex 0 .8 gale n14 @u; lift .1 .7 feather n5 @u', slip: 'lines 0 .6 gale n12; slash .35 .35 gale n3', shriek: 'ring .1 .7 gale n6 @u; zig .3 .4 gale n3; shake .3 .4 w2', squall: 'lines 0 .9 gale n16; vortex .3 .7 gale n22; rain .2 .7 drop n12; shake .5 .3 w2', gyre: 'tint 0 1.4 gale; vortex .1 1.2 gale n40 s1.5; lines .1 1.1 gale n14; shake .5 .6 w3; hit .85',
    pebble: 'shot .1 .4 stone n2 a14; burst .45 .3 stone n8 @v', brace: 'orbit 0 .8 stone n5 @u; ring .3 .4 stone n1 @u', rockslip: 'rain .1 .7 stone n9; shake .4 .4 w2; cloud .5 .4 dust n4 @v', bulwark: 'rise 0 .9 slab n4 @u; lift .3 .5 star n4 @u', landfall: 'drop .05 .8 boulder; cloud .5 .5 dust n7 @v; shake .5 .4 w4', scree: 'tint 0 1.4 stone; rain .1 1 stone n20; drop .3 .9 boulder; cloud .8 .5 dust n8 @v; shake .5 .8 w4; hit .9',
    glint: 'zig .1 .3 lumen n1; burst .35 .35 lumen n10 @v', beam: 'big 0 .4 star lumen @u; beam .2 .6 lumen w7; burst .55 .35 lumen n12 @v', halo: 'ring 0 .9 lumen n3 @u; lift .1 .8 star n9 @u', dazzle: 'tint .2 .4 lumen; burst .2 .6 lumen n30 @v; ring .3 .5 lumen n3 @v', noon: 'big 0 1.2 sun lumen @sky; tint 0 1.4 lumen; beam .4 .8 lumen w14 @sky; burst .8 .5 lumen n24 @v; hit .85',
    snuff: 'shot .15 .5 star n3 r; cloud .2 .6 gloam n4 @v', dread: 'tint 0 .9 gloam; eyes .1 .8 gloam n5; ring .4 .4 gloam n2 @v', hush: 'cloud .1 .8 gloam n8 @v; ring .3 .5 gloam n2 @v', nightfall: 'tint 0 1.1 gloam; rain .1 .8 dark n14; slash .5 .4 gloam n3', swallow: 'tint 0 1.5 gloam; vortex .1 1 lumen n34 @u; bite .7 .5 gloam; shake .75 .4 w4; hit .95',
  };

  S('kilnub', 10, 'Hot breath', 2, 66, { burn: 2 }, 'Breathes on you. You did not know a cub could do that.', 'cloud 0 .3 smoke n3 @u; beam .2 .5 fire w9; shot .3 .5 flame n3 a8; burst .55 .4 fire n14 @v');
  S('kilnarch', 20, 'One, two, three', 3, 38, { hits: 3 }, 'Left, right, left. Hits three times.', 'shot 0 .5 fireball n1 a26; shot .18 .5 fireball n1 a32; shot .36 .5 fireball n1 a38; rise .5 .5 flame n6; shake .45 .5 w3; hit .48');
  S('kilnossus', 36, 'Main event', 4, 138, { burn: 3 }, 'One punch, saved up all night. Burns for three turns.', 'tint 0 1.7 fire; rise 0 .7 flame @u n7; shot .5 .45 fireball n1 a10; ring .95 .5 fire n3 @v; burst 1 .6 fire n16; rain 1 .7 molten n12; shake .95 .6 w5; hit 1');
  S('belbrine', 10, 'Nervous bark', 2, 60, down(1), 'Panics at you, loudly. Lowers attack.', 'ring 0 .3 gold n2 @u; ring .15 .4 gold n3 @u; ring .35 .5 tide n4 @u; shot .3 .4 note n4 a8');
  S('knellcrab', 20, 'Straight through', 3, 100, { pierce: 1 }, 'One clean line through the water, and through a guard.', 'lines 0 .5 tide n12; ring .2 .3 tide n1 @v; beam .5 .5 tide w7; slash .75 .3 tide n2; hit .75');
  S('carillobster', 36, 'Seven bites', 4, 22, { hits: 7 }, 'It is not being greedy. It has a lot of teeth.', 'tint 0 1.9 tide; bite .1 .3 ice; bite .4 .3 ice; bite .7 .3 ice; bite 1 .4 ice; cloud .3 1 foam n10 @v; ring 1.1 .5 tide n3 @v; shake .3 1.2 w3; hit .4');
  S('thatchet', 10, 'Shed season', 2, 62, { heal: 0.15 }, 'Moults all over you, and feels much better.', 'cloud 0 .4 straw n3 @u; shot .1 .7 straw n14 a18; burst .5 .4 straw n12 @v');
  S('ricklord', 20, 'Out of the hedge', 3, 88, { drain: 0.5 }, 'You thought it was a hedge. Heals half the damage.', 'shot 0 .6 leaf n8 a16; slash .5 .3 moss n3; shot .75 .5 star n5 r a14; hit .55');
  S('barnemoth', 36, 'Harvest home', 4, 135, up(0, 1), 'A year of sun, brought in all at once.', 'tint 0 1.6 moss; ring .1 .5 gold n4 @u; wave .4 .8 straw w34; burst .85 .5 straw n24 @v; cloud .85 .6 dust n8 @v; shake .85 .5 w5; hit .95');
  S('rushlin', 11, 'Still as reeds', 1, 0, { heal: 0.15, ...up(0, 1, 1) }, 'Vanishes among bulrushes that were not there a moment ago.', 'rise 0 1 reed n9 @u; lift .3 .6 leaf n5 @u');
  S('puddlark', 11, 'Puddle jump', 2, 62, { first: 1 }, 'Out of its puddle, into yours. Always goes first.', 'cloud 0 .3 foam n4 @u; drop .1 .6 puddle; burst .4 .4 tide n18 @v; ring .45 .4 tide n3 @v; hit .42');
  S('pennip', 13, 'Wind change', 2, 60, down(1), 'Swings round, and the weather follows. Lowers attack.', 'lines 0 .4 gale n8 r; lines .35 .5 gale n12; vortex .4 .5 rose n14; hit .6');
  S('cobblet', 12, 'Stubborn stop', 2, 60, up(0, 1), 'Stands on a loose bit of road until it comes down on you.', 'drop 0 .45 boulder; drop .16 .45 boulder; drop .32 .45 boulder; cloud .5 .4 dust n5 @v; orbit .5 .4 stone n3 @u; hit .45');
  S('cairnox', 22, 'Every traveller', 3, 29, { hits: 4 }, 'Returns the stones, one traveller at a time.', 'steps 0 .5 stone n6; shot .2 .5 stone n1 a30; shot .35 .5 stone n1 a24; shot .5 .5 stone n1 a18; shot .65 .5 boulder n1 a12; shake .6 .6 w3; hit .6');
  S('sootmoth', 14, 'Chimney dust', 2, 58, { burn: 3 }, 'Shakes out ninety winters of soot, still warm.', 'cloud 0 .7 smoke n12 @v; rain .2 .7 ember n16; burst .6 .3 fire n8 @v');
  S('geodger', 14, 'Show off', 2, 62, up(1), 'Look at them. LOOK at them. Raises attack.', 'orbit 0 .5 gem n6 @u; tint .1 .5 lumen; shot .35 .4 gem n6; burst .65 .3 rainbow n14 @v; hit .65');
  S('ocarowl', 18, 'Low note', 3, 92, down(0, 1), 'The one you feel in your teeth. Lowers defence.', 'ring .1 .9 gale n7 @u; shot .2 .7 note n7 a10; shake .4 .6 w2; hit .65');
  S('surfleece', 18, 'Foam bed', 2, 0, { heal: 0.35, ...up(0, 1) }, 'Fluffs itself up into an entire mattress.', 'cloud 0 .9 foam n12 @u; lift .3 .6 bubble n8 @u');
  S('heathhog', 18, 'Fortnight bloom', 3, 113, {}, 'Two weeks of flowers, all this second.', 'burst 0 .5 petal n20 @u; shot .2 .6 thorn n9 a6; rise .5 .6 bloom n8; hit .6');
  S('milestoat', 24, 'Last mile', 3, 95, { first: 1 }, 'Already there. Always goes first.', 'steps 0 .3 dust n8; lines 0 .4 straw n10; drop .2 .5 boulder; cloud .45 .4 dust n6 @v; shake .45 .3 w3; hit .48');
  S('drumbee', 23, 'Drumroll', 2, 15, { hits: 5 }, 'Five beats, no rests.', 'ring 0 .25 gold n1 @v; ring .15 .25 gold n1 @v; ring .3 .25 gold n1 @v; ring .45 .25 gold n1 @v; ring .6 .4 rose n2 @v; shot 0 .7 note n6 a12; shake .1 .7 w1; hit .25');
  S('kettledrone', 31, 'Downbeat', 3, 88, down(1, 0, 1), 'Lowers attack, speed, and most windows.', 'big 0 .5 drum gold @u; ring .35 .7 gold n6 @u; rise .45 .5 slab n5; shake .4 .5 w5; hit .5');
  S('scuttlenut', 24, 'Forgotten stash', 2, 0, { heal: 0.25, ...up(1) }, 'Finds one! Heals, and raises attack out of sheer joy.', 'cloud 0 .4 dust n5 @u; lift .2 .7 nut n8 @u; big .3 .6 nut straw @u');
  S('pennyfox', 24, 'Flip a coin', 2, 40, { hits: 2 }, 'Heads, it hits you. Tails, it hits you again.', 'coinflip 0 .6 gold; shot .45 .35 coin n1; shot .65 .35 coin n1; burst .85 .3 fire n8 @v; hit .72');
  S('guineafox', 32, 'Solid gold', 3, 105, up(1), 'One coin, the size of a cartwheel.', 'orbit 0 .5 coin n6 @u; drop .25 .8 coin; burst .65 .5 gold n22 @v; shake .65 .3 w4; hit .72');
  S('mushamble', 25, 'Walk in circles', 3, 84, { drain: 0.5 }, 'By the third lap you feel dreadful, and it feels wonderful.', 'orbit 0 1 shroom n8 @v; cloud .4 .6 spore n8 @v; shot .8 .4 star n4 r; hit .75');
  S('fungrove', 34, 'Whole copse', 3, 38, { hits: 3 }, 'Everyone who lives on it leans out and hits you.', 'rise 0 .5 shroom n5; rise .25 .5 shroom n6; rise .5 .6 shroom n8; cloud .3 .8 spore n10 @v; shake .3 .7 w2; hit .4');
  S('quillbat', 26, 'Blot', 2, 62, down(0, 1), 'Ruins the page, and your defence.', 'scribble 0 .5 ink n3; cloud .4 .6 ink n7 @v; shot .2 .4 quill n2; hit .5');
  S('scrivampire', 34, 'Fine print', 3, 94, { drain: 0.5 }, 'You did sign it. Heals half the damage.', 'tint 0 1.3 ink; orbit 0 .6 paper n7 @v; scribble .3 .6 ink n5; bite .75 .4 rose; shot .9 .4 star n4 r; hit .9');
  S('barkhound', 27, 'Growth ring', 3, 92, up(1), 'One more year, all at once. Raises attack.', 'ring 0 .6 wood n5 @u; bite .4 .4 wood; rise .5 .5 root n5; burst .6 .4 leaf n10 @v; hit .6');
  S('bulbeetle', 26, 'Filament', 2, 62, up(1), 'Tink. Tink. ON.', 'zig 0 .12 lumen n1 @u; zig .2 .12 lumen n1 @u; big .4 .6 bulb lumen @u; tint .4 .3 lumen; zig .5 .4 lumen n4; hit .65');
  S('candelabeetle', 33, 'Full chandelier', 4, 36, { hits: 4 }, 'Lights every candle, then drops the lot.', 'tint 0 1.6 lumen; orbit 0 .6 candle n8 @u; rain .4 .8 candle n12; rise .8 .6 flame n8; shake .6 .7 w3; hit .75');
  S('mittenkin', 31, 'Left and right', 2, 42, { hits: 2 }, 'The other mitten turns up just for this.', 'mitts 0 .9 rose; burst .45 .3 snow n10 @v; burst .75 .3 snow n12 @v; hit .48');
  S('eiderdrake', 32, 'Feather bed', 3, 88, { heal: 0.2 }, 'Buries you in down, then sits on it.', 'rain 0 .9 feather n20; cloud .4 .5 snow n8 @v; lift .6 .5 feather n6 @u; hit .65');
  S('skarnling', 30, 'Stand on you', 2, 64, down(1), 'You are tall and narrow. That is all it takes.', 'hooves .1 .8 stone n5; cloud .5 .3 dust n4 @v; hit .4');
  S('skarnram', 35, 'Map of the pass', 3, 106, { pierce: 1 }, 'Knows the way through. Goes straight past a guard.', 'route 0 .6 gold n9; lines .4 .4 snow n10; burst .65 .4 stone n18 @v; shake .65 .4 w5; hit .7');
  S('coffinch', 34, 'Lights out', 3, 0, { heal: 0.3, ...up(0, 2) }, 'Puffs up, closes both eyes and is not available.', 'cloud 0 .9 gloam n9 @u; lift .5 .5 star n5 @u; tint 0 .9 gloam');
  S('stalagmole', 35, 'Four hundred years', 4, 150, {}, 'Drip. Drip. Drip.', 'tint 0 1.8 ice; rain 0 .3 drop n1; rain .3 .3 drop n1; rain .6 .3 drop n1; rise .85 .8 spike n9; shake .85 .6 w5; hit 1');
  S('saltamander', 32, 'Science lick', 2, 60, down(0, 1), 'Writes the result down. Lowers defence.', 'tongue 0 .7 rose; burst .4 .4 salt n10 @v; hit .45');
  S('halitor', 39, 'Pillar of salt', 4, 138, down(0, 1), 'Do not look back.', 'tint 0 1.6 salt; tongue 0 .5 rose; pillar .5 1 salt; burst 1.1 .4 salt n26 @v; shake .6 .7 w3; hit .95');
  S('whirligust', 34, 'Follow you home', 3, 21, { hits: 5 }, 'Goes round you, and round you, and round you.', 'vortex 0 1.3 sand n36 s1.4; orbit .1 1.1 stone n5 @v; lines .2 .9 sand n8; hit .4');
  S('cactoad', 35, 'Once a year', 4, 112, { heal: 0.3 }, 'It rains. It has been waiting ALL YEAR.', 'tint 0 1.5 tide; rain 0 1.2 drop n26; lift .4 .8 bloom n7 @u; shot .5 .6 thorn n9; hit .85');
  S('dialtoise', 35, 'On the dot', 3, 101, { pierce: 1 }, 'Precisely when it meant to. Goes through a guard.', 'big 0 .8 sundial gold @u; sweep .1 .7 lumen; beam .7 .3 lumen w5 @sky; burst .75 .4 gold n16 @v; hit .78');
  S('glassowary', 37, 'Stained glass kick', 3, 118, {}, 'Seven colours, one foot.', 'lines 0 .3 rainbow n12; slash .3 .3 rainbow n5; burst .45 .6 shard n24 @v; shake .4 .3 w4; hit .48');
  S('slagsnail', 38, 'Window pane', 3, 91, up(0, 1), 'Blows a pane, hides behind it, then does not.', 'pane 0 .7 fire; burst .6 .5 shard n18 @v; wave .5 .6 fire w14; hit .68');
  S('jarling', 38, 'Staring contest', 3, 90, { steal: 1, ...down(1) }, 'You blinked. Steals a glow, lowers attack.', 'eyes 0 1 lumen n9; vortex .5 .5 gloam n12; shot .8 .4 star n3 r; ring .5 .4 gloam n2 @v; hit .6');
  S('anchorite', 39, 'Vow of staying', 3, 0, { heal: 0.2, ...up(1, 2) }, 'No.', 'drop 0 .8 anchor @u; ring .45 .5 stone n3 @u; cloud .4 .4 dust n5 @u; shake .42 .2 w3');
  S('barnaclown', 39, 'The one trick', 3, 50, { daze: 1 }, 'It is a very good trick. Dazes.', 'juggle 0 .7 rainbow n5; shot .5 .4 pie n1 a16; burst .85 .4 foam n16 @v; ring .85 .4 rainbow n4 @v; hit .85');
  S('kelpony', 39, 'Offer a ride', 3, 92, { drain: 0.4 }, 'Do NOT get on. Heals 40% of the damage.', 'rise 0 .9 kelp n8; wave .4 .8 tide w28; shot .85 .4 bubble n6 r; hit .8');
  S('kelpaladin', 43, 'High tide oath', 4, 136, up(0, 1), 'The causeway holds. You do not.', 'tint 0 1.6 tide; big 0 .6 shield gold @u; lance .45 .4 gold; wave .6 .8 tide w36; shake .7 .5 w4; hit .8');
  S('gullible', 39, 'Chip theft', 2, 62, { steal: 1 }, 'Yours? No. Steals one glow.', 'lines 0 .3 gale n8; slash .3 .25 gale n2; shot .5 .5 chip n3 r a18; burst .3 .3 feather n8 @v; hit .4');
  S('gloamaw', 25, 'Ninety years', 4, 134, { drain: 0.4 }, 'Every night it was left alone, handed over at once.', 'tint 0 1.9 gloam; eyes .1 1.4 lumen n11; vortex .4 .8 gloam n26; bite 1 .5 gloam; shake 1 .5 w5; hit 1.15');

  S('blanktern', 24, 'Undecided', 2, 74, { heal: 0.1 }, 'Tries a bit of everything. One of them works.', 'shot 0 .4 flame n1 a10; shot .12 .4 drop n1 a16; shot .24 .4 leaf n1 a6; shot .36 .4 star n1 a12; burst .7 .4 rainbow n16 @v; hit .72');
  S('brazern', 36, 'Sunset crow', 4, 138, up(0, 0, 1), 'The day ends when it says so.', 'tint 0 1.6 fire; big 0 1.1 sun fire @sky; ring .4 .7 fire n6 @u; rain .6 .7 feather2 n14; rise .8 .6 flame n8; shake .8 .4 w3; hit .95');
  S('octern', 36, 'Net profit', 3, 95, { drain: 0.4 }, 'Hauls it in. Keeps 40% of the damage.', 'net 0 1 straw; wave .3 .7 tide w16; shot .7 .5 fish n4 r a14; hit .62');
  S('huskern', 36, 'Ripe at last', 3, 93, { heal: 0.2 }, 'Opens the husk, and all the summer comes out.', 'sweep 0 .6 bloom; beam .5 .5 lumen w8; burst .75 .4 leaf n12 @v; hit .72');
  S('pagodern', 36, 'Nine generations', 3, 82, { heal: 0.15, ...up(0, 1) }, 'They all walked past. It counted.', 'steps 0 .9 stone n9; rise .3 .7 lamp n5; ring .7 .4 gold n3 @v; hit .75');
  S('skytern', 36, 'Festival night', 3, 19, { hits: 6 }, 'Everyone lets go at the same time.', 'tint 0 1.5 gloam; lift 0 1 lantern n12 @v; lift .2 1 lantern n10 @u; burst .5 .4 fire n14 @v; burst .8 .4 rose n14 @v; burst 1.1 .4 gold n16 @v; hit .6');
  S('lustern', 37, 'Pick a colour', 3, 16, { hits: 7 }, 'Whichever one you liked, that was the wrong one.', 'prism 0 1.1 rainbow n7; burst .6 .5 rainbow n28 @v; orbit 0 .5 gem n7 @u; hit .42');
  S('nocturn', 37, 'Open the shutter', 4, 136, { el: 'lumen' }, 'Private no longer. This one is lumen.', 'tint 0 .8 gloam; eyes 0 .5 gloam n4; shutter .4 .5 lumen; beam .75 .6 lumen w18; burst .95 .5 lumen n26 @v; shake .9 .4 w4; hit .98');

  S('mirelune', 25, 'Carry the moon', 4, 136, { heal: 0.25 }, 'It puts the moon down for a moment. On you.', 'tint 0 2 tide; big 0 .8 moon lumen @sky; drop .7 .9 moon; wave 1 .8 tide w30; ring 1.1 .5 lumen n4 @v; shake 1.1 .6 w4; hit 1.2');
  S('anvilisk', 28, 'Nine hundredth blow', 4, 156, {}, 'The first eight hundred and ninety-nine were practice.', 'tint 0 1.9 fire; hammer 0 .4 fire; hammer .35 .4 fire; hammer .7 .8 fire; rain .9 .7 ember n18; rise 1 .6 flame n9; shake .95 .6 w6; hit 1.05');
  S('vanehart', 30, 'Weather turns', 4, 136, { ...up(0, 0, 1), ...down(1) }, 'North. No, south. No, YOU.', 'tint 0 1.8 gale; vane 0 1 gold; lines .2 .5 gale n12; lines .6 .5 gale n14 r; vortex .8 .8 gale n30 s1.4; zig .9 .4 lumen n3 @sky; shake .9 .5 w4; hit 1.05');
  S('canopaw', 36, 'The hill stands up', 4, 146, down(0, 1), 'It was never a hill.', 'tint 0 1.9 moss; quake 0 .8 moss; rise .3 1.1 tree n7; drop .7 .8 paw; cloud 1 .6 dust n9 @v; shake .3 1.3 w5; hit 1.12');
  S('glacetus', 41, 'Remember the sea', 4, 140, { heal: 0.2 }, 'For one moment it is not ice at all.', 'tint 0 1.9 ice; rise .1 .7 spike n9; burst .7 .4 ice n20 @v; wave .7 1 tide w42; lift .8 .7 bubble n9 @u; shake .7 .7 w4; hit 1.05');
  S('mirazelle', 44, 'A mile away', 3, 113, { first: 1 }, 'It was never where you were looking. Always goes first.', 'mirage 0 .7 lumen n4; lines .2 .3 rainbow n10; slash .45 .3 lumen n4; burst .55 .4 lumen n18 @v; hit .58');
  S('knellusa', 48, 'Drowned service', 4, 112, { daze: 1 }, 'The whole congregation joins in. Dazes.', 'tint 0 2 deep; lift 0 1.4 bubble n16 @v; big 0 1 bell gold @u; ring .4 .5 gold n4 @u; tentacles .5 1.2 gloam n6; ring 1 .6 gloam n5 @v; shake 1 .5 w3; hit 1.12');
  S('matchkin', 38, 'First spark', 4, 150, { burn: 2 }, 'In the rain, on the fifth try.', 'tint 0 2 gloam; rain 0 .9 drop n18; strike .15 .2 fire; strike .45 .2 fire; strike .8 .4 fire; tint .95 .5 fire; burst .95 .7 fire n34 @v; rise 1 .8 flame n11; shake 1 .5 w5; hit 1.05');
  S('epistrel', 41, 'All the letters', 3, 15, { hits: 8 }, 'Every one of them has your name on it.', 'letters 0 1.4 paper n26; vortex .5 .7 paper n16; burst 1.1 .4 rose n12 @v; hit .45');
  S('hourhare', 41, 'It is now', 3, 106, { first: 1 }, 'Always goes first. It checked.', 'big 0 .8 clock gold @sky; freeze 0 .5 lumen; slash .5 .25 gold n5; ring .55 .4 gold n4 @v; burst .6 .4 lumen n16 @v; hit .6');
  S('parasable', 42, 'Walk you home', 3, 0, { heal: 0.45, ...up(0, 1) }, 'It is raining. Then, under its tail, it is not.', 'tint 0 1.4 gloam; rain 0 1.2 drop n20; ring .2 .8 gloam n3 @u; lift .5 .8 star n8 @u');

  for (const [k, { sig: [lvl, n, cost, pow, x, d, fx] }] of Object.entries(G.NEW || {})) S(k, lvl, n, cost, pow, x, d, fx);

  Object.assign(G.FX, G.TYPEFX);

  // An evolved Glim keeps the signature of the form it grew from. Lists are kept in level order.
  const sp = G.SPECIES; for (const k in sp) if (sp[k].sig) sp[k].m.push([...sp[k].sig]);
  for (const k of G.SUITED.PLAINER) { const M = G.MOVES['sig_' + k]; if (!M?.heal) continue; delete M.heal; if (M.pow) M.pow += Math.round(9 / (M.hits || 1)); M.d = M.d.replace(/ ?(Restores|Heals)[^.]*\d+%[^.]*\./, '').replace('Heals, and raises', 'Raises') || M.d; }
  for (const k in sp) if (sp[k].grow) { const to = sp[k].grow[0]; for (const e of sp[k].m.filter((x) => x[1].startsWith('sig_'))) if (!sp[to].m.some((x) => x[1] === e[1])) sp[to].m.push([...e]); }
  // one new move a level: whatever shares a level with a signature moves to the nearest free one
  for (const k in sp) { const used = new Set(sp[k].m.filter((x) => x[1].startsWith('sig_')).map((x) => x[0])); for (const x of sp[k].m) if (x[0] > 1 && !x[1].startsWith('sig_')) { let l = x[0]; while (used.has(l) && l < 80) l++; while (used.has(l)) l--; x[0] = l; used.add(l); } sp[k].m.sort((a, b) => a[0] - b[0]); }

  // Four moves, never more. `m.set` is what was chosen; without one it is its own move, something it can afford every turn, its best of its own types (the second one, if its own move is of the first), and the newest thing it has learned
  const cheap = (k) => G.MOVES[k].pow && G.MOVES[k].cost < 2 && !G.MOVES[k].spend, kept = new Map();
  const auto = (id, lvl, all) => {
    const key = id + lvl; if (kept.has(key)) return kept.get(key); const own = sp[id].sig && lvl >= sp[id].sig[0] && sp[id].sig[1]; let out = []; const new1 = all.slice().reverse(), take = (f) => { const k = new1.find((q) => !out.includes(q) && f(q)); if (k && out.length < 4) out.push(k); }, hits = (k) => G.MOVES[k].pow && G.MOVES[k].cost > 1, two = G.types(id), sat = own && G.MOVES[own].el;
    if (own) out.push(own); take((k) => cheap(k) && G.MOVES[k].cost && two.includes(G.MOVES[k].el)); if (!out.some(cheap)) take(cheap); take((k) => hits(k) && two.includes(G.MOVES[k].el) && (two.length < 2 || G.MOVES[k].el !== sat)); take((k) => k !== own); while (out.length < Math.min(4, all.length)) take(() => true); kept.set(key, out); return out;
  };
  G.known = (m) => { const all = [...new Set(G.movesAt(m.sp, m.lvl))], set = (m.set || []).filter((k) => all.includes(k)).slice(0, 4); return set.length ? set : [...auto(m.sp, m.lvl, all)]; };
  // Learning. With room it simply learns it; with four already it goes on `m.learn`, and the game asks which one to put away
  const learn = (m, res) => { for (const r of res) if (r.t === 'move' && !m.set.includes(r.move)) { if (m.set.length < 4) m.set.push(r.move); else if (!m.learn?.includes(r.move)) (m.learn ??= []).push(r.move); } return res; };
  const due = G.due; G.due = (m) => { const set = G.known(m), res = due(m); if (!res.length) return res; const all = [...new Set(G.movesAt(m.sp, m.lvl))]; m.set = set.filter((k) => all.includes(k)); learn(m, res); for (const k of all.slice().reverse()) if (m.set.length < 4 && !m.set.includes(k)) m.set.push(k); return res; };
  const gain = G.gain; G.gain = (m, xp, hold) => { m.set = G.known(m); const was = m.lvl, res = learn(m, gain(m, xp, hold)); if (was < G.HEART && m.lvl >= G.HEART) { const own = 'sig_' + (m.lit?.sp || m.sp); if (G.byHeart({ ...m, sp: m.lit?.sp || m.sp }, own)) res.push({ t: 'heart', move: own }); } return res; };
})(globalThis.GK = globalThis.GK || {});

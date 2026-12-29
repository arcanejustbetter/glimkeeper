// The four fables. Each is always doing something nobody else can, asked or not (js/battle.js looks at `gift`), and each has two moves of its own.
// Loaded after js/signature.js.
(function (G) {
  const S = G.SPECIES, T = (G.GIFTS = {
    relight: ['Never quite out', 'The first time it would be put out, it catches light again with a third of its health, and so does whoever did it.'],
    return: ['Return to sender', 'The first hit it takes in a battle is halved, and the other half goes back to whoever sent it.'],
    early: ['Always early', 'It goes first, whatever anybody else is. Every third turn it finds the time to do it again.'],
    shelter: ['Room for one more', 'It takes a quarter less from everything, and whoever is waiting their turn mends a little every round.'],
  });
  const own = (sp, id, lvl, n, el, cost, pow, x, d, fx, main) => { G.MOVES[id] = { n, el, cost, d, sig: sp, ...(pow ? { pow } : {}), ...x }; G.FX[id] = fx; S[sp].m = S[sp].m.filter((q) => q[1] !== id); S[sp].m.push([lvl, id]); if (main) S[sp].sig = [lvl, id]; };
  for (const [k, gift, s] of [['matchkin', 'relight', [30, 44, 26, 42]], ['epistrel', 'return', [35, 38, 33, 40]], ['hourhare', 'early', [34, 40, 30, 42]], ['parasable', 'shelter', [40, 38, 40, 28]]]) Object.assign(S[k], { gift, s });

  own('matchkin', 'sig_matchkin', 1, 'The first fire', 'ember', 4, 152, { burn: 4 }, 'Before this one, there was only the dark. Burns for four turns.', 'tint 0 2 gloam; zig .2 .2 gold n3 @u; tint .45 1.4 fire; pillar .5 .7 fire @u; shot .6 .5 fireball n1 a30; pillar 1 .6 fire; burst 1.05 .7 fire n32 @v; rain 1.1 .6 molten n18; ring 1.05 .6 gold n5 @v; shake 1 .7 w7; hit 1.08', 1);
  own('matchkin', 'anywhere', 1, 'Strike anywhere', 'ember', 0, 44, { first: 1 }, 'On a boot, on a wall, on you. Costs nothing, and always goes first.', 'lines 0 .2 gold n8; slash .1 .2 gold n1; burst .25 .4 fire n16 @v; rise .3 .4 flame n4; hit .28');
  own('epistrel', 'sig_epistrel', 1, 'Every letter ever lost', 'spirit', 4, 25, { hits: 7, steal: 1 }, 'They all come at once, as they always do. Hits seven times and takes some glow for the postage.', 'tint 0 2 spirit; vortex 0 .9 paper n30 @u; letters .3 1.2; shot .3 1 paper n18 a20; ring .6 .8 spirit n5 @v; burst 1.1 .5 paper n26 @v; shake .4 1 w2; hit .5', 1);
  own('epistrel', 'airmail', 1, 'Airmail', 'gale', 2, 76, { first: 1, pierce: 1 }, 'Straight over the top of a guard, before anybody else has moved.', 'lines 0 .4 gale n14; shot .1 .3 paper n1 a30; slash .3 .25 gale n3; burst .4 .35 feather n14 @v; hit .38');
  own('hourhare', 'sig_hourhare', 1, 'A moment ago', 'lumen', 3, 104, { rewind: 1 }, 'And its own health goes back to what it was two turns earlier.', 'tint 0 1.8 lumen; big 0 1 clock gold @sky; vortex .1 .8 gold n26 @u; ring .3 .7 lumen n6 @u; lance .7 .3 fire; burst .9 .5 lumen n28 @v; shake .9 .3 w4; hit .92', 1);
  own('hourhare', 'stopclock', 1, 'Stop the clocks', 'dream', 3, 48, { daze: 1, down: { spd: 2 } }, 'All of them. Just for you. Dazes, and lowers speed a great deal.', 'tint 0 1.4 dream; big .1 .9 clock dream @v; ring .4 .5 dream n5 @v; freeze .6 .5 ice; burst .7 .3 dream n14 @v; hit .72');
  own('parasable', 'sig_parasable', 1, 'Nobody walks home alone', 'gloam', 4, 118, { team: 0.25 }, 'It opens, and everything it has ever kept the rain off comes out. The whole team gets a quarter of its health back.', 'tint 0 2.1 gloam; rain 0 .9 star n24; rise .2 .9 lantern n8 @u; vortex .5 .7 gloam n30; beam .7 .5 lumen w16 @sky; burst 1 .6 gloam n28 @v; ring 1 .6 gold n5 @v; shake 1 .5 w5; hit 1.02', 1);
  own('parasable', 'drystep', 1, 'Under here', 'fey', 1, 0, { clear: 1, up: { def: 2 } }, 'Shakes off anything unpleasant, and raises defence sharply.', 'cloud 0 .6 smoke n6 @sky; rain .05 .7 drop n16 @u; ring .2 .6 petal n4 @u; lift .3 .6 star n8 @u');
  for (const k of ['matchkin', 'epistrel', 'hourhare', 'parasable']) S[k].m.sort((a, b) => a[0] - b[0]);
  for (const [k, R] of Object.entries(G.RADIANT)) { T['r_' + k] = [R.gn, R.gd]; S[R.id].s = S[k].s.map((v, i) => v + (i ? R.plus[i] : 0)); S[R.id].m = [...S[k].m.map((q) => [...q]), [1, 'sig_' + R.id]].sort((a, b) => a[0] - b[0]); } // after the fables are settled. Everything it knew, and one thing it did not
})(globalThis.GK = globalThis.GK || {});

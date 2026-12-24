// Glimkeeper: elements, moves, species, items. Pure data, no DOM.
(function (G) {
  // Each element beats the next one in the wheel.
  G.WHEEL = ['ember', 'moss', 'stone', 'gale', 'tide'];
  G.EL = {
    ember: { name: 'Ember', c: '#ff8a4c' }, moss: { name: 'Moss', c: '#9ccc55' },
    stone: { name: 'Stone', c: '#c9a884' }, gale: { name: 'Gale', c: '#d5efe6' },
    tide: { name: 'Tide', c: '#5cc4e0' }, plain: { name: 'Plain', c: '#e9dcc3' },
    gloam: { name: 'Gloam', c: '#b193f0' },
  };
  G.eff = (a, d) => {
    const i = G.WHEEL.indexOf(a), j = G.WHEEL.indexOf(d);
    if (i < 0 || j < 0) return 1;
    if ((i + 1) % 5 === j) return 1.6;
    if ((j + 1) % 5 === i) return 0.6;
    return 1;
  };

  // fx: burn, daze, heal (share of max HP), and stat shifts on self (up) or foe (down)
  G.MOVES = {
    nudge: { n: 'Nudge', el: 'plain', cost: 0, pow: 30, d: 'A free shove.' },
    spark: { n: 'Spit spark', el: 'ember', cost: 1, pow: 48, d: 'A hot little shot.' },
    smoulder: { n: 'Smoulder', el: 'ember', cost: 2, pow: 45, burn: 3, d: 'Burns for three turns.' },
    stoke: { n: 'Stoke', el: 'ember', cost: 1, up: { atk: 1 }, d: 'Raises your attack.' },
    kilnblast: { n: 'Kiln blast', el: 'ember', cost: 3, pow: 105, d: 'Throws the door wide open.' },
    splash: { n: 'Brine jab', el: 'tide', cost: 1, pow: 48, d: 'Quick and cold.' },
    toll: { n: 'Bell toll', el: 'tide', cost: 3, pow: 35, daze: 1, d: 'Dazes: the foe loses its next action.' },
    mend: { n: 'Slack water', el: 'tide', cost: 2, heal: 0.4, d: 'Restores 40% health.' },
    undertow: { n: 'Undertow', el: 'tide', cost: 3, pow: 100, d: 'Drags the floor away.' },
    whip: { n: 'Straw lash', el: 'moss', cost: 1, pow: 48, d: 'A stinging swipe.' },
    bramble: { n: 'Bramble', el: 'moss', cost: 2, pow: 55, down: { def: 1 }, d: 'Also lowers defence.' },
    regrow: { n: 'Regrow', el: 'moss', cost: 2, heal: 0.4, d: 'Restores 40% health.' },
    haymaker: { n: 'Haymaker', el: 'moss', cost: 3, pow: 105, d: 'Exactly what it sounds like.' },
    gust: { n: 'Gust', el: 'gale', cost: 1, pow: 48, d: 'Hits before it arrives.' },
    updraft: { n: 'Updraft', el: 'gale', cost: 1, up: { spd: 1, atk: 1 }, d: 'Raises speed and attack.' },
    shriek: { n: 'Shriek', el: 'gale', cost: 3, pow: 35, daze: 1, d: 'Dazes: the foe loses its next action.' },
    squall: { n: 'Squall', el: 'gale', cost: 3, pow: 100, d: 'The whole sky at once.' },
    pebble: { n: 'Chip', el: 'stone', cost: 1, pow: 48, d: 'Small rock, good aim.' },
    brace: { n: 'Brace', el: 'stone', cost: 1, up: { def: 2 }, d: 'Sharply raises defence.' },
    rockslip: { n: 'Rockslip', el: 'stone', cost: 2, pow: 72, d: 'Steady, heavy damage.' },
    landfall: { n: 'Landfall', el: 'stone', cost: 3, pow: 105, d: 'The cliff arrives.' },
    snuff: { n: 'Snuff', el: 'gloam', cost: 1, pow: 46, steal: 1, d: 'Steals one glow.' },
    dread: { n: 'Long dark', el: 'gloam', cost: 2, pow: 40, down: { def: 1 }, d: 'Lowers defence.' },
    swallow: { n: 'Swallow light', el: 'gloam', cost: 4, pow: 150, d: 'Guard or daze. Do not just stand there.' },
  };

  // s: base hp, atk, def, spd.  m: [level, move]
  G.SPECIES = {
    kilnub: { n: 'Kilnub', el: 'ember', s: [21, 22, 19, 17], grow: ['kilnarch', 12], hue: 1, wide: 0.15,
      m: [[1, 'nudge'], [1, 'spark'], [7, 'stoke'], [9, 'smoulder'], [13, 'kilnblast']], d: 'A clay oven that learned to walk so it could stay near company. Purrs when fed twigs.' },
    kilnarch: { n: 'Kilnarch', el: 'ember', s: [25, 28, 24, 19], wide: 0.1,
      m: [[1, 'nudge'], [1, 'spark'], [7, 'stoke'], [9, 'smoulder'], [13, 'kilnblast']], d: 'Three chimneys, one temper. Whole villages used to bake in a single Kilnarch.' },
    belbrine: { n: 'Belbrine', el: 'tide', s: [24, 19, 22, 14], grow: ['knellcrab', 12], wide: 0.15,
      m: [[1, 'nudge'], [1, 'splash'], [7, 'mend'], [9, 'toll'], [13, 'undertow']], d: 'A hermit that moved into a lost harbour buoy. Rings itself when it is nervous.' },
    knellcrab: { n: 'Knellcrab', el: 'tide', s: [29, 25, 28, 15], wide: 0.1,
      m: [[1, 'nudge'], [1, 'splash'], [7, 'mend'], [9, 'toll'], [13, 'undertow']], d: 'Sailors steer by its bell. It has never once been wrong, and it knows.' },
    thatchet: { n: 'Thatchet', el: 'moss', s: [22, 20, 19, 19], grow: ['ricklord', 12], wide: 0.15,
      m: [[1, 'nudge'], [1, 'whip'], [7, 'regrow'], [9, 'bramble'], [13, 'haymaker']], d: 'A heap of roof straw with opinions. Sheds in autumn, sulks until spring.' },
    ricklord: { n: 'Ricklord', el: 'moss', s: [27, 26, 23, 22], wide: 0.1,
      m: [[1, 'nudge'], [1, 'whip'], [7, 'regrow'], [9, 'bramble'], [13, 'haymaker']], d: 'Its mane is thatched in the old style. Small birds pay it rent.' },
    rushlin: { n: 'Rushlin', el: 'moss', s: [20, 19, 17, 23], wide: 0.22,
      m: [[1, 'nudge'], [1, 'whip'], [6, 'bramble'], [10, 'regrow'], [15, 'haymaker']], d: 'A marsh newt whose tail ends in a bulrush. Hides by standing very still among real ones.' },
    puddlark: { n: 'Puddlark', el: 'tide', s: [19, 21, 16, 24], wide: 0.22,
      m: [[1, 'nudge'], [1, 'splash'], [6, 'mend'], [12, 'undertow']], d: 'Sings only while standing in its own puddle, which it brings along.' },
    pennip: { n: 'Pennip', el: 'gale', s: [18, 21, 16, 26], wide: 0.2,
      m: [[1, 'nudge'], [1, 'gust'], [7, 'updraft'], [11, 'shriek'], [15, 'squall']], d: 'A windsock that slipped its pole. Always points the way the weather is going.' },
    cobblet: { n: 'Cobblet', el: 'stone', s: [24, 20, 25, 10], grow: ['cairnox', 14], wide: 0.2,
      m: [[1, 'nudge'], [1, 'pebble'], [6, 'brace'], [9, 'rockslip'], [15, 'landfall']], d: 'Three stones that balance out of pure stubbornness.' },
    cairnox: { n: 'Cairnox', el: 'stone', s: [31, 27, 30, 12], wide: 0.1,
      m: [[1, 'nudge'], [1, 'pebble'], [6, 'brace'], [9, 'rockslip'], [15, 'landfall']], d: 'Every traveller who passes adds a stone. It remembers all of them.' },
    sootmoth: { n: 'Sootmoth', el: 'ember', s: [19, 24, 16, 24], wide: 0.17,
      m: [[1, 'nudge'], [1, 'spark'], [8, 'smoulder'], [11, 'stoke'], [15, 'kilnblast']], d: 'Its wings are the inside of a chimney. The glowing edge never quite goes out.' },
    geodger: { n: 'Geodger', el: 'stone', s: [23, 24, 23, 15], wide: 0.15,
      m: [[1, 'nudge'], [1, 'pebble'], [9, 'rockslip'], [12, 'brace'], [15, 'landfall']], d: 'Digs for crystals, then wears them. Vain about it.' },
    ocarowl: { n: 'Ocarowl', el: 'gale', s: [22, 23, 20, 25], wide: 0.14,
      m: [[1, 'nudge'], [1, 'gust'], [9, 'updraft'], [11, 'shriek'], [14, 'squall']], d: 'A hollow clay owl. The wind plays it, and it pretends that was the plan.' },
    surfleece: { n: 'Surfleece', el: 'tide', s: [27, 21, 23, 17], wide: 0.15,
      m: [[1, 'nudge'], [1, 'splash'], [9, 'mend'], [12, 'toll'], [15, 'undertow']], d: 'Sea foam that wandered up the cliff to graze. Goes flat if ignored.' },
    heathhog: { n: 'Heathhog', el: 'moss', s: [23, 23, 24, 16], wide: 0.15,
      m: [[1, 'nudge'], [1, 'whip'], [9, 'bramble'], [13, 'regrow'], [16, 'haymaker']], d: 'Blooms once a year for a fortnight. Do not hug it the other fifty weeks.' },
    gloamaw: { n: 'Gloamaw', el: 'gloam', s: [60, 25, 24, 18], wide: 0.02, big: 1,
      m: [[1, 'nudge'], [1, 'snuff'], [1, 'dread'], [1, 'swallow']], d: 'The shadow the great lamp cast for ninety years, left alone in the dark too long.' },
  };

  G.ITEMS = {
    salve: { n: 'Wick salve', d: 'Restores 30 health to one Glim.', price: 20, heal: 30 },
    oil: { n: 'Lamp oil', d: 'Gives your active Glim 3 glow in battle.', price: 25, glow: 3 },
    rekindle: { n: 'Rekindler', d: 'Wakes a dimmed Glim at half health.', price: 45, revive: 0.5 },
    chime: { n: 'Quiet chime', d: 'Widens the attune ring for this battle.', price: 30, chime: 1 },
  };

  let uid = 1;
  G.stats = (m) => {
    const b = G.SPECIES[m.sp].s, k = 0.5 + m.lvl * 0.07;
    return { hp: Math.floor(b[0] * (0.9 + m.lvl * 0.11)) + 8, atk: Math.floor(b[1] * k), def: Math.floor(b[2] * k), spd: Math.floor(b[3] * k) };
  };
  G.movesAt = (sp, lvl) => G.SPECIES[sp].m.filter((x) => x[0] <= lvl).map((x) => x[1]);
  G.make = (sp, lvl) => {
    const m = { id: Date.now().toString(36) + (uid++), sp, lvl, xp: 0, hp: 0 };
    m.hp = G.stats(m).hp;
    return m;
  };
  G.need = (l) => Math.round(14 + l * 9 + Math.max(0, l - 17) ** 2 * 1.1);
  G.reward = (foe, kind) => Math.round((10 + foe.lvl * 5) * (kind === 'wild' ? 1 : 1.4));
  // Adds xp, returns what happened: level ups, new moves, and a growth if due.
  G.gain = (m, xp) => {
    const out = [];
    m.xp += xp;
    while (m.xp >= G.need(m.lvl) && m.lvl < 60) {
      m.xp -= G.need(m.lvl);
      const before = G.stats(m).hp;
      m.lvl++;
      if (m.hp > 0) m.hp += G.stats(m).hp - before;
      out.push({ t: 'lvl', lvl: m.lvl });
      const mv = G.SPECIES[m.sp].m.find((x) => x[0] === m.lvl);
      if (mv) out.push({ t: 'move', move: mv[1] });
      const g = G.SPECIES[m.sp].grow;
      if (g && m.lvl >= g[1]) {
        const from = m.sp, frac = m.hp / G.stats(m).hp;
        m.sp = g[0];
        m.hp = Math.round(G.stats(m).hp * frac);
        out.push({ t: 'grow', from, to: g[0] });
      }
    }
    return out;
  };
})(globalThis.GK = globalThis.GK || {});

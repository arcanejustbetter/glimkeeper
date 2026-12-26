// The mainland. Maps here are built from a few drawing commands instead of typed grids,
// then sealed so nothing unreachable is left inside. See README.md for the tile legend.
(function (G) {
  const WILD = new Set([',', 'g', 'h', 'y']);
  const mk = (w, h, fill) => {
    const g = Array.from({ length: h }, () => Array(w).fill(fill)); let s = w * 7919 + h * 104729 + fill.charCodeAt(0);
    const R = () => ((s = (s * 48271) % 2147483647) / 2147483647), ok = (x, y) => x >= 0 && y >= 0 && x < w && y < h;
    const o = {
      g, w, h, set(x, y, c) { if (ok(x, y)) g[y][x] = c; return o; },
      rect(x, y, a, b, c) { for (let j = y; j < y + b; j++) for (let i = x; i < x + a; i++) o.set(i, j, c); return o; },
      edge(c, d = 2) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = Math.min(x, y, w - 1 - x, h - 1 - y); if (n < 1 || (n < d + 1 && R() < 1 - n / (d + 1.2))) g[y][x] = c; } return o; },
      blob(c, X, Y, a, b, over = '.') { for (let y = Math.floor(Y - b); y <= Y + b; y++) for (let x = Math.floor(X - a); x <= X + a; x++) if (ok(x, y) && over.includes(g[y][x]) && ((x - X) / a) ** 2 + ((y - Y) / b) ** 2 < 1 - R() * 0.35) g[y][x] = c; return o; },
      path(c, wide, ...pts) { // goes across first, then up or down
        const dab = (x, y) => { for (let j = 0; j < wide; j++) for (let i = 0; i < wide; i++) if (ok(x + i, y + j) && !'RHDL'.includes(g[y + j][x + i])) g[y + j][x + i] = g[y + j][x + i] === '~' && c === ':' ? 'b' : c; };
        for (let k = 0; k + 1 < pts.length; k++) { let [x, y] = pts[k]; const [a, b] = pts[k + 1]; dab(x, y); while (x !== a) { x += Math.sign(a - x); dab(x, y); } while (y !== b) { y += Math.sign(b - y); dab(x, y); } } return o; },
      house(x, y, a, tall = 3) { o.rect(x, y, a, tall - 1, 'R').rect(x, y + tall - 1, a, 1, 'H'); if (tall > 3) o.rect(x, y + tall - 2, a, 1, 'H'); return o.set(x + (a >> 1), y + tall - 1, 'D'); },
      dot(c, n, over = '.') { for (let i = 0; i < n * 30 && n > 0; i++) { const x = 1 + Math.floor(R() * (w - 2)), y = 1 + Math.floor(R() * (h - 2)); if (over.includes(g[y][x])) { g[y][x] = c; n--; } } return o; },
      put(c, ...pts) { pts.forEach(([x, y]) => o.set(x, y, c)); return o; },
      seal(x, y, c) { // anything you cannot walk to becomes solid
        const seen = new Set([x + ',' + y]), q = [[x, y]], pass = (t) => t && (!G.SOLID.has(t) || t === 'G');
        while (q.length) { const [a, b] = q.pop(); for (const [i, j] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) if (!seen.has(i + ',' + j) && ok(i, j) && pass(g[j][i])) { seen.add(i + ',' + j); q.push([i, j]); } }
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (pass(g[j][i]) && !seen.has(i + ',' + j)) g[j][i] = c; return o;
      },
      out: () => g.map((r) => r.join('')),
    };
    return o;
  };
  G.SOLID = new Set([...G.SOLID, ...'NPMKQJqAUZ']); WILD.forEach((c) => G.GRASS.add(c));
  const M = G.MAPS, add = (id, d) => { d.t = d.b.out(); delete d.b; M[id] = d; };

  // ---------- towns ----------
  // doors: [x, y] of the house corner, width, height, interior id
  const town = (id, d) => { d.houses.forEach(([x, y, a, tall, room]) => { d.b.house(x, y, a, tall); d.exits[`${x + (a >> 1)},${y + tall - 1}`] = [`${id}_${room}`, 5, 6]; }); d.town = 1; d.doors = d.houses.map(([x, y, a, tall, room]) => [room, x + (a >> 1), y + tall]); delete d.houses; add(id, d); };
  let b;

  b = mk(36, 30, 'o').edge('N', 0).rect(0, 0, 5, 30, '~').rect(5, 0, 1, 30, 'b').blob('.', 27, 14, 0, 0);
  b.path(':', 2, [6, 14], [34, 14]).path(':', 2, [18, 1], [18, 27]).rect(15, 11, 8, 7, ':').path('b', 1, [5, 22], [1, 22]).path('b', 1, [5, 8], [0, 8]).set(35, 14, ':').set(18, 28, ':').set(18, 29, ':').rect(33, 15, 3, 1, 'N').rect(19, 27, 1, 3, 'N').rect(18, 1, 2, 1, 'N');
  b.rect(24, 24, 10, 4, '.').put('#', [25, 25], [32, 25], [28, 26], [31, 27]).put('f', [26, 26], [27, 25], [30, 24], [29, 26], [33, 26]);
  town('brass', { n: 'Brasswick', mood: 'city', lit: 'brass', lamp: ['k_odalys', 'The Brasswick lamp catches, and every bell in the city hums with it. The east gate stands clear.'],
    b: b.put('P', [15, 11], [22, 11], [15, 17], [22, 17], [8, 13], [28, 13], [28, 16], [17, 24], [17, 5]).put('J', [17, 2], [32, 12], [16, 26], [7, 12]).put('M', [18, 14]).put('M', [19, 14]).set(20, 12, 'L').put('K', [12, 13], [13, 13], [24, 16], [25, 16]).put('Q', [6, 20], [6, 21], [7, 20], [6, 25]).put('S', [16, 13]).set(33, 14, 'G').set(18, 27, 'G').set(4, 8, 'G'),
    houses: [[8, 5, 5, 3, 'shop'], [9, 18, 5, 3, 'roost'], [23, 5, 7, 4, 'hall'], [24, 18, 5, 3, 'post'], [10, 23, 5, 3, 'h1'], [30, 18, 4, 3, 'h2']],
    exits: { '35,14': ['toll', 1, 10], '18,29': ['salt', 22, 1], '0,8': ['mile', 46, 8] }, gates: { '33,14': 'brass', '18,27': 'cairn', '4,8': 'dun' }, arrive: [18, 18], at: [150, 120] });

  b = mk(32, 26, '.').edge('#', 2).path(':', 1, [0, 12], [16, 12], [16, 0]).path(':', 1, [16, 12], [26, 12], [26, 18], [8, 18], [8, 12]).rect(14, 11, 5, 4, ':');
  for (let x = 20; x < 29; x += 2) for (const y of [3, 5, 7]) b.set(x, y, 'A');
  for (let x = 11; x < 23; x += 2) b.set(x, 21, 'A').set(x + 1, 23, 'A');
  town('wex', { n: 'Wexmoor', mood: 'meadow', lit: 'wex', lamp: ['k_thorne', 'The Wexmoor lamp catches. The dark lets go of the forest road to the north.'],
    b: b.put('#', [15, 1], [17, 1], [15, 2], [17, 2]).set(16, 1, 'G').set(17, 10, 'L').put('F', [5, 9], [6, 9], [7, 9], [27, 14], [28, 14]).put('S', [14, 10]).put('P', [12, 11], [20, 13]).dot('f', 14).put('Q', [21, 11]).seal(1, 12, '#'),
    houses: [[4, 4, 5, 3, 'shop'], [9, 14, 5, 3, 'roost'], [19, 14, 6, 3, 'hall'], [10, 5, 4, 3, 'h1'], [3, 14, 4, 3, 'h2']],
    exits: { '0,12': ['toll', 44, 9], '16,0': ['wood', 16, 38] }, gates: { '16,1': 'wex' }, arrive: [16, 14], at: [238, 118] });

  b = mk(32, 28, '.').edge('#', 3).path(':', 1, [15, 27], [15, 0]).path(':', 1, [5, 13], [27, 13]).path(':', 1, [7, 13], [7, 20], [24, 20], [24, 13]).rect(13, 11, 5, 5, ':').blob('~', 25, 24, 4, 2);
  town('fold', { n: 'Lanternfold', mood: 'wood', lit: 'fold', lamp: ['k_isaura', 'The Lanternfold lamp catches, and a hundred paper lanterns answer from the branches. The mountain road is clear.'],
    b: b.put('#', [14, 1], [16, 1], [14, 2], [16, 2]).set(15, 1, 'G').set(17, 11, 'L').put('P', [13, 8], [17, 17], [10, 12], [21, 14], [13, 22], [17, 5]).set(12, 14, 'S').put('#', [11, 8], [19, 9], [20, 17], [10, 17]).dot('m', 12).dot('f', 6).seal(15, 26, '#'),
    houses: [[4, 9, 5, 3, 'shop'], [22, 8, 5, 3, 'roost'], [7, 3, 6, 3, 'hall'], [19, 3, 4, 3, 'h1'], [9, 21, 4, 3, 'h2']],
    exits: { '15,27': ['wood', 18, 1], '15,0': ['pass', 14, 38] }, gates: { '15,1': 'fold' }, arrive: [15, 15], at: [252, 70] });

  b = mk(32, 26, '.').edge('k', 2).path(':', 1, [9, 25], [9, 12], [31, 12]).path(':', 1, [9, 12], [9, 7], [24, 7], [24, 12]).rect(14, 10, 5, 5, ':');
  town('cairn', { n: 'Highcairn', mood: 'snow', lit: 'cairn', lamp: ['k_brannoch', 'The Highcairn lamp catches. From up here you can watch the south gate of Brasswick clear, tiny and far below.'],
    b: b.set(17, 10, 'L').put('P', [12, 11], [22, 13], [10, 18]).put('S', [14, 9]).put('#', [5, 10], [6, 17], [13, 18], [20, 20], [26, 17], [27, 5], [12, 21], [23, 21]).put('Q', [20, 9], [21, 9]).put('q', [16, 20], [25, 20], [5, 14]).seal(9, 24, 'k'),
    houses: [[11, 3, 5, 3, 'shop'], [18, 3, 5, 3, 'roost'], [12, 15, 7, 3, 'hall'], [3, 5, 4, 3, 'h1'], [21, 15, 4, 3, 'h2']],
    exits: { '9,25': ['pass', 20, 1], '31,12': ['under', 1, 14] }, gates: {}, arrive: [15, 13], at: [232, 22] });

  b = mk(36, 28, '.').edge('q', 1).path(':', 2, [18, 0], [18, 22]).path(':', 2, [0, 14], [31, 14]).rect(14, 11, 9, 8, 'o').blob('~', 28, 21, 4, 3);
  town('dun', { n: 'Dunmarrow', mood: 'salt', lit: 'dun', lamp: ['k_safiya', 'The Dunmarrow lamp catches, and throws the shadow of every tower across the salt. Far off, the western causeway out of Brasswick surfaces.'],
    b: b.put('q', [19, 0], [0, 15]).put('P', [14, 11], [22, 11], [14, 18], [22, 18]).set(20, 12, 'L').put('M', [18, 16]).put('K', [16, 12], [15, 16], [21, 17], [11, 13]).put('S', [17, 9]).put('A', [24, 19], [32, 20], [25, 24], [31, 24]).put('Q', [12, 9], [13, 9], [26, 9]).seal(18, 1, 'q'),
    houses: [[6, 6, 5, 4, 'shop'], [25, 6, 5, 4, 'roost'], [5, 18, 7, 4, 'hall'], [12, 3, 4, 3, 'h1'], [22, 3, 4, 3, 'h2'], [14, 22, 4, 3, 'h3']],
    exits: { '18,0': ['salt', 24, 30], '0,14': ['glass', 32, 14] }, gates: {}, arrive: [18, 18], at: [170, 210] });

  b = mk(44, 34, 'o').edge('N', 0).path(':', 2, [43, 18], [3, 18]).path(':', 2, [21, 30], [21, 11]).path(':', 2, [8, 26], [35, 26], [35, 9]).path(':', 2, [8, 26], [8, 9]).rect(16, 13, 12, 10, ':').rect(2, 30, 40, 2, '~');
  town('vesper', { n: 'Vesper', mood: 'vesper', lit: 'vesper',
    b: b.set(43, 19, 'N').put('P', [16, 13], [27, 13], [16, 22], [27, 22], [6, 17], [11, 17], [32, 17], [38, 17], [6, 20], [11, 20], [32, 20], [38, 20], [20, 25], [24, 25], [30, 25], [13, 25], [18, 11], [25, 11]).put('M', [21, 16], [22, 16]).put('K', [17, 15], [18, 15], [25, 20], [26, 20], [12, 23], [13, 23]).put('S', [20, 14]).put('Q', [40, 16], [41, 16], [3, 22]).rect(3, 3, 5, 4, '.').put('#', [3, 3], [7, 3], [3, 6]).put('f', [5, 4], [6, 5], [4, 5]),
    houses: [[16, 4, 12, 5, 'works'], [5, 12, 5, 4, 'shop'], [33, 12, 5, 4, 'roost'], [31, 3, 9, 5, 'circuit'], [10, 4, 5, 4, 'h1'], [11, 12, 4, 3, 'h2'], [28, 21, 5, 3, 'h3'], [3, 23, 4, 3, 'h4']],
    exits: { '43,18': ['mile', 1, 12] }, gates: {}, arrive: [21, 20], at: [40, 104] });

  // ---------- wild places ----------
  b = mk(46, 20, '.').edge('#', 2).blob('y', 9, 5, 5, 3).blob('y', 20, 14, 6, 3).blob('y', 33, 5, 6, 3).blob('y', 40, 14, 4, 3).blob('~', 28, 13, 4, 3).blob('~', 15, 6, 3, 2);
  b.path(':', 1, [0, 10], [12, 10], [12, 11], [24, 11], [24, 8], [36, 8], [36, 9], [45, 9]);
  add('toll', { n: 'The Tollroad', mood: 'meadow', lit: 'wex', motes: 8, wild: [['milestoat', 3, 19, 21], ['drumbee', 4, 18, 21], ['scuttlenut', 4, 18, 21], ['pennyfox', 3, 19, 22], ['blanktern', 2, 20, 22]], rare: 'vanehart',
    b: b.put('F', [6, 12], [7, 12], [8, 12], [30, 10], [31, 10], [32, 10]).put('S', [4, 9]).put('q', [18, 9], [38, 12]).dot('f', 22).dot('#', 14).seal(1, 10, '#'), exits: { '0,10': ['brass', 34, 14], '45,9': ['wex', 1, 12] } });

  b = mk(34, 40, '#').path('.', 3, [15, 37], [15, 30], [24, 30], [24, 20]).path('.', 3, [15, 30], [6, 30], [6, 18], [15, 18], [15, 24]).path('.', 3, [15, 18], [24, 18], [26, 10]).path('.', 3, [15, 18], [15, 8], [6, 8]).path('.', 3, [26, 10], [17, 5]).path(':', 1, [16, 39], [16, 31]).path(':', 1, [18, 6], [18, 0]);
  b.blob('.', 7, 24, 4, 5, '#').blob('.', 25, 25, 5, 4, '#').blob('.', 7, 9, 4, 4, '#').blob('.', 26, 11, 4, 4, '#').blob('.', 16, 20, 4, 3, '#').blob('y', 7, 25, 3, 4).blob('y', 26, 25, 4, 3).blob('y', 7, 8, 3, 3).blob('y', 25, 13, 4, 3).blob('y', 16, 12, 2, 3);
  add('wood', { n: 'The Hollowwood', mood: 'wood', lit: 'posts', posts: 1, motes: 9, wild: [['mushamble', 4, 22, 25], ['quillbat', 3, 22, 26], ['barkhound', 3, 23, 26], ['bulbeetle', 3, 22, 25]], rare: 'canopaw',
    b: b.put('P', [5, 7], [28, 25], [4, 23]).set(18, 3, 'G').put('S', [18, 36]).dot('m', 26).dot('q', 5).seal(16, 38, '#'), exits: { '16,39': ['wex', 16, 2], '18,0': ['fold', 15, 26] }, gates: { '18,3': 'posts' } });

  b = mk(30, 40, '.').edge('k', 2); for (const [y, x, w] of [[31, 0, 18], [31, 21, 9], [24, 0, 7], [24, 10, 20], [17, 0, 21], [17, 24, 6], [10, 0, 9], [10, 12, 18]]) b.rect(x, y, w, 2, 'k');
  b.blob('y', 8, 35, 5, 3).blob('y', 22, 35, 4, 2).blob('y', 22, 28, 5, 2).blob('y', 14, 21, 7, 2).blob('y', 7, 14, 4, 2).blob('y', 22, 14, 5, 2).blob('y', 14, 6, 6, 2).blob('~', 10, 28, 4, 1.6);
  b.path(':', 1, [14, 39], [14, 36], [19, 36], [19, 29], [8, 29], [8, 22], [22, 22], [22, 15], [10, 15], [10, 8], [20, 8], [20, 0]);
  add('pass', { n: 'Snowmelt Pass', mood: 'snow', lit: 'cairn', motes: 9, wild: [['mittenkin', 4, 26, 29], ['eiderdrake', 3, 26, 30], ['skarnling', 4, 26, 29], ['ocarowl', 1, 27, 29]], rare: 'glacetus',
    b: b.put('S', [13, 37]).dot('#', 26).dot('q', 6).seal(14, 38, 'k'), exits: { '14,39': ['fold', 15, 2], '20,0': ['cairn', 9, 24] } });

  b = mk(38, 28, 'C').path('c', 3, [0, 13], [8, 13], [8, 5], [18, 5], [18, 13]).path('c', 2, [8, 13], [8, 22], [20, 22], [20, 13], [30, 13]).path('c', 2, [30, 13], [30, 6]).path('c', 2, [20, 22], [32, 22]).blob('c', 30, 6, 5, 3, 'C').blob('c', 33, 22, 3, 3, 'C').blob('c', 14, 6, 4, 3, 'C').blob('c', 14, 22, 4, 3, 'C');
  b.blob('g', 13, 5, 3, 2, 'c').blob('g', 30, 7, 3, 2, 'c').blob('g', 13, 22, 4, 2, 'c').blob('g', 25, 13, 3, 1.5, 'c').blob('~', 19, 9, 2, 1.5, 'C').rect(0, 13, 1, 1, 'C').rect(0, 15, 1, 1, 'C');
  add('under', { n: 'The Undercroft', mood: 'ice', cave: 1, motes: 7, wild: [['coffinch', 4, 29, 32], ['stalagmole', 4, 29, 32], ['quillbat', 2, 30, 32]], rare: 'anvilisk', b: b.set(33, 20, 'Z').seal(1, 14, 'C'), exits: { '0,14': ['cairn', 30, 12] } });

  b = mk(46, 34, '.').edge('q', 1).blob('y', 10, 7, 5, 3).blob('y', 34, 8, 6, 3).blob('y', 9, 22, 5, 4).blob('y', 34, 24, 7, 4).blob('y', 21, 17, 5, 2).blob('~', 12, 14, 5, 2.4).blob('~', 38, 16, 4, 2);
  b.path(':', 1, [22, 0], [22, 6], [28, 6], [28, 13], [16, 13], [16, 21], [24, 21], [24, 33]);
  add('salt', { n: 'The Saltpans', mood: 'salt', lit: 'dun', motes: 10, wild: [['saltamander', 4, 30, 33], ['whirligust', 4, 30, 33], ['cactoad', 3, 30, 33], ['dialtoise', 2, 31, 34]], rare: 'mirazelle',
    b: b.put('S', [21, 3]).dot('q', 26).dot('A', 12).seal(22, 1, 'q'), exits: { '22,0': ['brass', 18, 26], '24,33': ['dun', 18, 1] } });

  b = mk(36, 28, 'C').path('c', 3, [34, 13], [26, 13], [26, 5], [15, 5], [15, 13], [5, 13]).path('c', 2, [26, 13], [26, 22], [12, 22], [12, 14]).blob('c', 26, 21, 5, 4, 'C').blob('c', 14, 6, 5, 3, 'C').blob('c', 6, 14, 4, 4, 'C').blob('g', 27, 21, 3, 3, 'c').blob('g', 13, 5, 3, 2, 'c').blob('g', 18, 22, 4, 1.6, 'c').blob('g', 7, 13, 2, 2, 'c');
  add('glass', { n: 'The Glassworks', mood: 'glass', cave: 1, motes: 7, wild: [['glassowary', 3, 33, 36], ['slagsnail', 4, 33, 36], ['jarling', 3, 33, 36]], rare: 'anvilisk', b: b.blob('l', 20, 9, 3, 2.5, 'C').blob('l', 19, 17, 3, 2, 'C').put('Q', [24, 6], [16, 7], [25, 12]).set(35, 14, ':').seal(34, 14, 'C'), exits: { '35,14': ['dun', 1, 14] } });

  b = mk(48, 22, '~'); for (const [x, y, a, c] of [[42, 8, 5, 4], [31, 6, 4, 4], [19, 12, 5, 4], [30, 16, 4, 3], [5, 12, 5, 5]]) b.blob('s', x, y, a, c, '~');
  b.blob(',', 43, 6, 3, 2, 's').blob(',', 31, 5, 3, 2, 's').blob(',', 19, 14, 3, 2, 's').blob(',', 30, 17, 3, 2, 's').blob(',', 5, 15, 3, 2, 's');
  b.path('s', 1, [47, 8], [40, 8]).path('1', 1, [38, 8], [34, 8]).path('2', 1, [31, 9], [31, 12], [23, 12]).path('1', 1, [15, 12], [10, 12]).path('1', 1, [23, 15], [27, 15]).path('s', 1, [39, 8], [42, 8]).path('s', 1, [33, 8], [31, 8]).path('s', 1, [22, 12], [16, 12]).path('s', 1, [22, 12], [22, 15]).path('s', 1, [28, 15], [30, 15]).path('s', 1, [9, 12], [0, 12]);
  add('mile', { n: 'The Drowned Mile', mood: 'sea', lit: 'vesper', motes: 9, wild: [['anchorite', 3, 35, 38], ['barnaclown', 4, 35, 38], ['kelpony', 3, 35, 38], ['gullible', 4, 35, 38]], rare: 'knellusa',
    b: b.put('J', [41, 10], [32, 7], [19, 10], [29, 14], [6, 10]).put('S', [44, 9]).seal(46, 8, '~'), exits: { '47,8': ['brass', 1, 8], '0,12': ['vesper', 42, 18] } });

  // Old coast gets its legends too
  M.marsh.rare = 'mirelune'; M.hollow.rare = 'anvilisk'; M.gale.rare = 'vanehart'; M.toll.rare = null; M.under.rare = M.glass.rare = null;
  Object.assign(M.saltmere, { town: 1, arrive: [10, 9], at: [92, 186] }); Object.assign(M.marsh, { at: [56, 168] }); Object.assign(M.hollow, { at: [50, 144] }); Object.assign(M.gale, { at: [98, 158] });
  Object.assign(M.toll, { at: [194, 120] }); Object.assign(M.wood, { at: [246, 94] }); Object.assign(M.pass, { at: [244, 46] }); Object.assign(M.under, { at: [276, 22] }); Object.assign(M.salt, { at: [158, 164] }); Object.assign(M.glass, { at: [128, 200] }); Object.assign(M.mile, { at: [94, 112] });
  M.saltmere.t[16] = '#...::::::::::::...Us~~~';
  G.ROADS = [['saltmere', 'marsh'], ['marsh', 'hollow'], ['saltmere', 'gale'], ['saltmere', 'brass', 1], ['brass', 'toll'], ['toll', 'wex'], ['wex', 'wood'], ['wood', 'fold'], ['fold', 'pass'], ['pass', 'cairn'], ['cairn', 'under'], ['brass', 'salt'], ['salt', 'dun'], ['dun', 'glass'], ['brass', 'mile'], ['mile', 'vesper']];

  // ---------- indoors ----------
  const room = (mid) => ['WWWWWWWWWWW', 'WVVWWOWWVVW', 'WwwwwwwwwwW', ...mid, 'WwwwwwwwwwW', 'WWWWWDWWWWW'];
  const IN = { shop: ['Chandlery', ['WTTTTTTTwwW', 'WwwwwwwwwwW', 'WwwwwwwwTwW']], roost: ['The Roost', ['WwBwBwBwBwW', 'WwwwwwwwwwW', 'WwwwwwwwwwW']], hall: ["Warden's hall", ['WTwwwwwwwTW', 'WwwwwwwwwwW', 'WTwwwwwwwTW']], post: ['Dead letter office', ['WTTTTTTTwwW', 'WwwwwwwwwwW', 'WQQwwwwwQQW']], works: ['The Lampworks', ['WQwwwwwwwQW', 'WQwwwwwwwQW', 'WQwwwwwwwQW']], circuit: ['Circuit house', ['WTTTTTTTTwW', 'WwwwwwwwwwW', 'WwwwwwwwwwW']] };
  const H = [['WwwTTwwwwwW', 'WwwwwwwwBwW', 'WwwwwwwwBwW'], ['WwwwwwwTTwW', 'WBwwwwwwwwW', 'WBwwwwwwwwW'], ['WBwBwwwTwwW', 'WwwwwwwTwwW', 'WwwwwwwwwwW']];
  G.INDOORS = IN; let hi = 0;
  for (const id of ['brass', 'wex', 'fold', 'cairn', 'dun', 'vesper']) for (const [r, x, y] of M[id].doors) { const [n, mid] = IN[r] || ['A house', H[hi++ % 3]]; M[`${id}_${r}`] = { n: r === 'hall' ? `${M[id].n} hall` : n, mood: M[id].mood === 'vesper' ? 'city' : 'town', inside: 1, t: room(mid), exits: { '5,7': [id, x, y] } }; }
})(globalThis.GK = globalThis.GK || {});

// The plans. Distances are in tiles; a computer screen shows about 26 by 15 of them.
const { Land } = require('./lands.cjs');
const P = (module.exports = {});
const finish = (L, from) => L.pave().seal(...from);

// ---------- Reedmarsh: islands in a mere, joined by boardwalks. West to the beacon, then all the way round to the north gate ----------
P.marsh = () => {
  const L = new Land(108, 74, '~', 11, { grass: ',' }), IN = [106, 40], LIGHT = [7, 31], OUT = [46, 1];
  for (const [x, y, a, b] of [[98, 41, 9, 6], [82, 54, 9, 6], [64, 61, 9, 6], [49, 48, 9, 7], [33, 60, 8, 6], [15, 58, 9, 6], [10, 34, 8, 7], [57, 33, 8, 5], [74, 27, 9, 6], [92, 17, 9, 7], [70, 9, 9, 5], [47, 10, 8, 6], [97, 63, 7, 6], [30, 40, 7, 5], [28, 18, 8, 6], [84, 38, 5, 4], [46, 68, 6, 3]]) L.room(x, y, a, b);
  L.trail([IN, [98, 41], [90, 46]], { wide: 4 }).boards([[90, 46], [84, 50]]).trail([[84, 51], [82, 54], [76, 57]]).boards([[76, 57], [70, 60]], { wide: 2 }).trail([[70, 60], [64, 61], [58, 57]]).boards([[58, 57], [52, 52]]).trail([[52, 52], [49, 48], [44, 52]]).boards([[44, 52], [38, 57]]).trail([[38, 57], [33, 60], [27, 60]]).boards([[27, 60], [21, 59]], { wide: 2 }).trail([[21, 59], [15, 58], [11, 53]]).boards([[11, 53], [10, 40]]).trail([[10, 40], [9, 34], [8, 32]]);
  L.trail([[49, 48], [51, 43]]).boards([[51, 43], [55, 37]]).trail([[55, 37], [57, 33], [63, 31]]).boards([[63, 31], [67, 29]]).trail([[67, 29], [74, 27], [80, 24]]).boards([[80, 24], [86, 20]], { wide: 2 }).trail([[86, 20], [92, 17], [88, 12]]).boards([[86, 12], [77, 10]]).trail([[77, 10], [70, 9], [63, 9]]).boards([[63, 9], [54, 10]]).trail([[54, 10], [47, 10], [46, 1]]);
  L.boards([[94, 46], [96, 58]]).boards([[42, 46], [36, 42]]).boards([[14, 30], [22, 22]]).boards([[35, 17], [40, 12]]).boards([[76, 32], [81, 36]]).boards([[60, 66], [51, 68]]); // out of the way; and the beacon's own short way to the north
  L.rect(44, 0, 5, 5, '#').rect(46, 0, 1, 6, ':').set(46, 3, 'G').rect(106, 38, 2, 2, '#').rect(106, 41, 2, 2, '#').rect(107, 40, 1, 1, ':');
  L.roost(44, 43).put('L', LIGHT).clear(8, 32).put('L', LIGHT).put('G', [38, 14]); for (let y = 8; y < 20; y++) if (y !== 14 && L.at(38, y) === 'b') L.set(38, y, '~'); L.boards([[36, 16], [37, 14], [41, 13]]).set(38, 14, 'G');
  L.meadow(34, 4, 3).clumps('#', 8, 1.6).scatter('#', 34).scatter('f', 30).hide([97, 65], [30, 40], [29, 19], [46, 68], [86, 38], [95, 14], [62, 65], [13, 62], [76, 24], [72, 7]).put('S', [101, 39]); finish(L, IN);
  L.watch(['dot', 'marsh1', 'abel', 'marsh2', 'marsh3', 'marsh4'], IN, [8, 33]).watch(['marsh5', 'marsh6', 'marsh7'], [49, 47], OUT.map((v, i) => i ? 5 : v), Object.values(L.stand), [0.12, 0.95]);
  L.stand.tamsin = [9, 32, 'd', 0, [6, 34]]; L.spots = { match: [96, 62] }; L.exits = { '107,40': ['saltmere', 'marsh'], '46,0': ['hollow', 'marsh'] }; L.arrive = { saltmere: IN, hollow: [46, 2] }; L.legs = [[IN, [8, 33]], [[49, 47], [46, 5]]]; return L;
};

// ---------- Kiln Hollow: down one side of the hill and up the other, round lakes of fire ----------
P.hollow = () => {
  const L = new Land(96, 74, 'C', 23, { floor: 'c', grass: 'g', path: '' }), IN = [48, 72], LIGHT = [76, 5];
  for (const [x, y, a, b] of [[48, 66, 6, 5], [28, 62, 8, 5], [10, 54, 7, 7], [18, 38, 9, 6], [40, 44, 9, 6], [62, 54, 8, 6], [84, 60, 8, 7], [86, 40, 7, 7], [66, 34, 9, 6], [44, 26, 9, 5], [22, 18, 9, 7], [40, 8, 8, 4], [60, 14, 8, 5], [78, 9, 8, 6], [8, 26, 5, 5], [88, 22, 5, 6], [70, 67, 6, 4], [8, 8, 5, 4], [52, 38, 4, 3]]) L.room(x, y, a, b);
  L.trail([IN, [48, 66], [28, 62], [10, 54], [18, 38], [40, 44], [62, 54], [84, 60], [86, 40], [66, 34], [44, 26], [22, 18], [40, 8], [60, 14], [77, 7]], { wide: 3 });
  L.trail([[18, 38], [8, 26]], { wide: 2 }).trail([[86, 40], [88, 22]], { wide: 2 }).trail([[84, 60], [70, 67]], { wide: 2 }).trail([[22, 18], [8, 8]], { wide: 2 });
  L.trail([[80, 14], [92, 30], [93, 52], [93, 70], [60, 71], [52, 68]], { wide: 1, wob: 0 }).split().bar(0.6); // the kiln-men's stair, shut until the beacon is lit
  L.clumps('l', 11, 2.6, 'c').clumps('l', 4, 1.6, 'c').put('L', LIGHT).clear(76, 6).put('L', LIGHT).meadow(26, 4, 2.6).scatter('C', 26, 'c').rect(47, 72, 3, 2, 'C').rect(48, 71, 1, 3, 'c').put('S', [50, 69]);
  L.hide([8, 24], [89, 20], [70, 68], [7, 7], [12, 58], [88, 63], [20, 14], [42, 6], [46, 24], [52, 38]); finish(L, IN);
  L.watch(['hesper', 'hollow1', 'tull', 'hollow2', 'hollow3', 'hollow4', 'hollow5', 'hollow6'], IN, [76, 7]); L.stand.ignace = [77, 6, 'd', 0, [79, 7]];
  L.spots = { match: [66, 66] }; L.exits = { '48,73': ['marsh', 'hollow'] }; L.arrive = { marsh: [48, 71] }; L.legs = [[IN, [76, 7]]]; return L;
};

// ---------- Galehead: terraces up a headland, the sea on three sides, the lighthouse at the top ----------
P.gale = () => {
  const L = new Land(88, 100, '~', 37, { grass: 'h', also: 'k' }), IN = [44, 98], LIGHT = [15, 12]; L.patch(44, 52, 37, 46, 'k', '~', 0.06).rect(40, 86, 9, 14, 'k'); L.fill = 'k'; L.also = '~';
  for (const [x, y, a, b] of [[44, 90, 7, 4], [24, 84, 9, 4], [16, 70, 8, 5], [38, 70, 9, 4], [62, 76, 10, 5], [70, 60, 8, 6], [48, 57, 9, 4], [24, 54, 9, 5], [14, 40, 7, 6], [34, 38, 9, 4], [56, 42, 9, 4], [73, 36, 7, 6], [60, 24, 9, 4], [38, 22, 9, 4], [18, 16, 8, 6], [44, 9, 9, 5], [66, 88, 6, 3], [74, 20, 5, 5], [8, 56, 3, 4]]) L.room(x, y, a, b);
  L.trail([IN, [44, 90], [24, 84], [16, 70], [38, 70], [62, 76], [70, 60], [48, 57], [24, 54], [14, 40], [34, 38], [56, 42], [73, 36], [60, 24], [38, 22], [18, 16], [16, 13]], { wide: 3, wob: 2 });
  L.trail([[38, 22], [44, 14], [44, 8]], { wide: 3, wob: 1 }).trail([[62, 76], [66, 88]], { wide: 2 }).trail([[73, 36], [74, 20]], { wide: 2 }).trail([[24, 54], [8, 56]], { wide: 2 });
  L.trail([[10, 18], [5, 30], [6, 50], [10, 66], [14, 80], [20, 86]], { wide: 1, wob: 0 }).split().bar(0.45);
  L.rect(41, 2, 6, 4, 'x').put('X', [43, 3], [44, 3]).put('D', [43, 5]).clear(43, 7, 2, 1).put('L', LIGHT).clear(16, 13).put('L', LIGHT).roost(50, 53).rect(43, 98, 3, 2, 'k').rect(44, 97, 1, 3, ':');
  L.meadow(34, 4, 2.4).scatter('#', 26).scatter('f', 34).scatter('q', 10); L.hide([67, 88], [75, 18], [7, 56], [12, 66], [18, 86], [76, 62], [32, 36], [12, 38], [62, 22], [20, 18]).put('S', [46, 95]); finish(L, IN);
  L.watch(['isolde', 'gale1', 'corbin', 'gale2', 'gale3', 'gale4', 'gale5', 'gale6'], IN, [16, 14]); L.stand.wren = [17, 13, 'd', 0, [19, 14]];
  L.spots = { match: [52, 9] }; L.exits = { '44,99': ['saltmere', 'gale'], '43,5': ['lamp', 6, 8, 'gale', 'The door is swollen shut with dark. All three beacons must burn before it will open.'] }; L.arrive = { saltmere: [44, 97], lamp: [43, 6] }; L.legs = [[IN, [16, 14]], [[38, 22], [43, 6]]]; return L;
};

// ---------- The Tollroad: eleven miles of hedges, fields and other people's fences ----------
P.toll = () => {
  const L = new Land(156, 62, '#', 41, {}), IN = [1, 34], OUT = [154, 24];
  for (const [x, y, a, b] of [[8, 34, 7, 5], [24, 20, 9, 7], [30, 46, 10, 7], [50, 34, 10, 7], [54, 12, 9, 6], [72, 50, 10, 6], [76, 24, 10, 7], [96, 40, 10, 7], [102, 14, 10, 7], [120, 28, 10, 7], [124, 50, 9, 6], [144, 26, 9, 7], [140, 9, 8, 5], [10, 12, 6, 6], [48, 54, 6, 4], [100, 56, 6, 3], [146, 48, 6, 6]]) L.room(x, y, a, b);
  L.trail([IN, [8, 34], [24, 20], [30, 46], [50, 34], [54, 12], [76, 24], [72, 50], [96, 40], [102, 14], [120, 28], [124, 50], [144, 26], OUT], { wide: 4, wob: 3 });
  L.trail([[24, 20], [10, 12]], { wide: 2 }).trail([[30, 46], [48, 54]], { wide: 2 }).trail([[96, 40], [100, 56]], { wide: 2 }).trail([[144, 26], [140, 9]], { wide: 2 }).trail([[124, 50], [146, 48]], { wide: 2 }).split();
  L.roost(74, 18).meadow(44, 6, 3).clumps('~', 7, 2.4).clumps('#', 10, 1.8).scatter('q', 18).scatter('A', 14).scatter('f', 60);
  for (const [x, y, n] of [[18, 26, 5], [44, 40, 6], [60, 16, 5], [90, 46, 6], [108, 18, 5], [128, 33, 6]]) for (let i = 0; i < n; i++) if (L.at(x + i, y) === '.' && !L.keep.has(x + i + ',' + y)) L.set(x + i, y, 'F');
  L.rect(0, 33, 2, 3, '#').rect(0, 34, 3, 1, ':').rect(154, 23, 2, 3, '#').rect(153, 24, 3, 1, ':').put('S', [6, 32]).hide([8, 10], [49, 55], [100, 57], [139, 7], [148, 50], [34, 50], [58, 9], [106, 10], [70, 53], [126, 53]); finish(L, IN);
  L.watch(['mabry', 'toll1', 'toll2', 'c1', 'toll3', 'toll4', 'linnet', 'toll5', 'toll6'], IN, [152, 24]); L.exits = { '0,34': ['brass', 'toll'], '155,24': ['wex', 'toll'] }; L.arrive = { brass: [1, 34], wex: [154, 24] }; L.legs = [[IN, OUT]]; return L;
};

// ---------- The Hollowwood: a maze, and it means it. Five posts, each at the end of somewhere ----------
P.wood = () => {
  const L = new Land(104, 108, '#', 53, {}), IN = [52, 106], OUT = [56, 1];
  for (const [x, y, a, b] of [[52, 100, 5, 4], [36, 92, 7, 5], [16, 98, 7, 5], [14, 80, 6, 7], [34, 74, 8, 5], [58, 84, 7, 5], [82, 94, 9, 6], [88, 74, 8, 7], [66, 66, 8, 6], [46, 56, 9, 6], [20, 58, 8, 6], [12, 40, 6, 7], [32, 36, 8, 6], [58, 38, 8, 6], [82, 50, 8, 6], [92, 32, 7, 7], [72, 22, 8, 6], [46, 18, 8, 6], [20, 16, 9, 6], [56, 7, 6, 4], [96, 10, 5, 6]]) L.room(x, y, a, b);
  const T = (o, ...p) => L.trail(p, { wide: 3, wob: 3, path: o ? ':' : '', main: !!o });
  T(1, IN, [52, 100], [36, 92], [34, 74], [58, 84], [66, 66], [46, 56], [32, 36], [58, 38], [72, 22], [46, 18], [56, 8]); T(0, [36, 92], [16, 98]); T(0, [34, 74], [14, 80]); T(0, [58, 84], [82, 94], [88, 74]); T(0, [66, 66], [82, 50], [92, 32]); T(0, [46, 56], [20, 58], [12, 40]); T(0, [46, 18], [20, 16]); T(0, [72, 22], [96, 10]); T(0, [16, 98], [14, 80]); T(0, [88, 74], [82, 50]); T(0, [92, 32], [72, 22]); T(0, [12, 40], [32, 36]);
  L.roost(43, 51).meadow(36, 4, 3).scatter('m', 70).scatter('q', 14).scatter('f', 20).clumps('~', 4, 2); const posts = [[13, 100], [89, 97], [95, 30], [9, 39], [17, 14]]; for (const p of posts) { L.clear(...p); L.put('P', p); }
  L.rect(54, 0, 5, 4, '#').rect(56, 0, 1, 6, ':').put('G', [56, 3]).rect(51, 106, 3, 2, '#').rect(52, 104, 1, 4, ':').put('S', [54, 102]).hide([18, 95], [92, 72], [97, 8], [11, 80], [18, 60], [84, 52], [48, 15], [30, 38], [60, 41], [82, 96]); finish(L, IN);
  L.watch(['alder', 'wood1', 'hazel', 'wood2', 'c2', 'wood3', 'wood4'], IN, [56, 5]).watch(['wood5'], [36, 92], [14, 99], Object.values(L.stand), [0.35, 0.8]).watch(['wood6'], [75, 58], [97, 9], Object.values(L.stand), [0.1, 0.95]).watch(['wood7'], [46, 56], [10, 41], Object.values(L.stand), [0.35, 0.85]);
  L.gates = { '56,3': 'posts' }; L.exits = { '52,107': ['wex', 'wood'], '56,0': ['fold', 'wood'] }; L.arrive = { wex: [52, 105], fold: [56, 2] }; L.legs = [[IN, [56, 5]], ...posts.map(([x, y]) => [IN, [x + 1, y]])]; return L;
};

// ---------- Snowmelt Pass: up, across, up, across, for a very long time ----------
P.pass = () => {
  const L = new Land(86, 136, 'k', 61, {}), IN = [30, 134], OUT = [54, 1], S = [];
  for (const [x, y, a, b] of [[30, 128, 8, 5], [56, 124, 9, 5], [74, 112, 7, 6], [48, 108, 10, 5], [20, 106, 9, 5], [12, 92, 7, 6], [36, 88, 10, 5], [64, 92, 9, 5], [74, 76, 7, 7], [50, 72, 9, 5], [24, 70, 9, 5], [12, 54, 7, 7], [36, 52, 9, 5], [62, 56, 9, 5], [74, 40, 7, 7], [50, 36, 9, 5], [24, 34, 9, 6], [16, 18, 8, 6], [40, 14, 9, 5], [56, 9, 7, 4], [74, 16, 7, 6], [10, 122, 5, 5], [80, 94, 3, 4], [8, 74, 4, 4]]) L.room(x, y, a, b);
  L.trail([IN, [30, 128], [56, 124], [74, 112], [48, 108], [20, 106], [12, 92], [36, 88], [64, 92], [74, 76], [50, 72], [24, 70], [12, 54], [36, 52], [62, 56], [74, 40], [50, 36], [24, 34], [16, 18], [40, 14], [54, 9], OUT], { wide: 3, wob: 2 });
  L.trail([[30, 128], [10, 122]], { wide: 2 }).trail([[56, 9], [74, 16]], { wide: 2 }).trail([[64, 92], [80, 94]], { wide: 2 }).trail([[24, 70], [8, 74]], { wide: 2 }).split();
  L.roost(46, 67).meadow(46, 5, 2.6).clumps('~', 9, 2.4).scatter('#', 60).scatter('q', 24).rect(29, 134, 3, 2, 'k').rect(30, 132, 1, 4, ':').rect(53, 0, 3, 2, 'k').rect(54, 0, 1, 3, ':').put('S', [28, 131]);
  L.hide([8, 121], [77, 15], [81, 95], [6, 74], [78, 112], [10, 95], [78, 78], [10, 52], [76, 38], [14, 16]); finish(L, IN);
  L.watch(['runa', 'pass1', 'pass2', 'tor', 'pass3', 'pass4', 'pass5', 'sefa', 'pass6', 'pass7'], IN, [54, 3]); L.exits = { '30,135': ['fold', 'pass'], '54,0': ['cairn', 'pass'] }; L.arrive = { fold: [30, 134], cairn: [54, 1] }; L.legs = [[IN, OUT]]; return L;
};

// ---------- The Undercroft: ice all the way down ----------
P.under = () => {
  const L = new Land(108, 82, 'C', 71, { floor: 'c', grass: 'g', path: '' }), IN = [1, 40];
  for (const [x, y, a, b] of [[8, 40, 7, 5], [24, 26, 8, 6], [20, 58, 8, 6], [42, 14, 9, 5], [44, 40, 9, 7], [42, 66, 9, 6], [66, 26, 9, 6], [66, 54, 9, 6], [70, 74, 8, 4], [88, 40, 9, 7], [92, 66, 8, 6], [90, 14, 9, 6], [8, 12, 5, 5], [66, 8, 6, 4], [6, 74, 4, 4]]) L.room(x, y, a, b);
  L.trail([IN, [8, 40], [24, 26], [42, 14], [66, 26], [44, 40], [20, 58], [42, 66], [66, 54], [88, 40], [92, 66]], { wide: 3 }).trail([[88, 40], [90, 14]], { wide: 2 }).trail([[24, 26], [8, 12]], { wide: 2 }).trail([[42, 14], [66, 8]], { wide: 2 }).trail([[20, 58], [6, 74]], { wide: 2 }).trail([[92, 66], [70, 74]], { wide: 2 }).split();
  L.clumps('~', 12, 2.6, 'c').meadow(30, 4, 2.6).scatter('C', 28, 'c').rect(0, 39, 2, 3, 'C').rect(0, 40, 3, 1, 'c').clear(94, 64).put('Z', [94, 63]).clear(94, 65); L.set(94, 64, 'c');
  L.hide([7, 10], [67, 7], [5, 75], [68, 75], [92, 12], [87, 16], [22, 62], [44, 69], [46, 37], [91, 43]); finish(L, IN);
  L.watch(['under1', 'under2', 'under3', 'c3', 'under4', 'under5', 'orrin', 'under6'], IN, [94, 65]); L.exits = { '0,40': ['cairn', 'under'] }; L.arrive = { cairn: IN }; L.legs = [[IN, [94, 65]]]; return L;
};

// ---------- The Saltpans: big, bright, and further than it looks ----------
P.salt = () => {
  const L = new Land(128, 100, 'k', 83, {}), IN = [62, 1], OUT = [70, 98];
  for (const [x, y, a, b] of [[62, 8, 9, 6], [36, 12, 12, 7], [14, 24, 10, 9], [38, 34, 12, 7], [66, 28, 12, 8], [96, 18, 13, 9], [112, 40, 10, 10], [86, 46, 12, 7], [56, 52, 12, 8], [24, 54, 12, 8], [16, 78, 10, 9], [42, 76, 12, 8], [68, 74, 11, 7], [98, 68, 13, 9], [110, 88, 10, 7], [78, 90, 11, 6], [118, 10, 6, 6], [6, 42, 4, 5], [44, 92, 7, 5]]) L.room(x, y, a, b);
  L.trail([IN, [62, 8], [36, 12], [14, 24], [38, 34], [66, 28], [96, 18], [112, 40], [86, 46], [56, 52], [24, 54], [16, 78], [42, 76], [68, 74], [98, 68], [110, 88], [78, 90], OUT], { wide: 4, wob: 3 });
  L.trail([[96, 18], [118, 10]], { wide: 3 }).trail([[24, 54], [6, 42]], { wide: 2 }).trail([[42, 76], [44, 92]], { wide: 2 }).split();
  L.roost(53, 46).meadow(52, 6, 3).clumps('~', 8, 3).clumps('k', 10, 1.8).scatter('q', 60).scatter('A', 40).rect(61, 0, 3, 2, 'k').rect(62, 0, 1, 3, ':').rect(69, 98, 3, 2, 'k').rect(70, 96, 1, 4, ':').put('S', [60, 4]);
  L.hide([120, 8], [4, 42], [44, 94], [10, 22], [117, 44], [12, 82], [114, 90], [100, 14], [88, 50], [28, 50], [66, 78]); finish(L, IN);
  L.watch(['idris', 'salt1', 'salt2', 'salt3', 'noor', 'salt4', 'salt5', 'salt6', 'bexley', 'salt7'], IN, [70, 96]); L.exits = { '62,0': ['brass', 'salt'], '70,99': ['dun', 'salt'] }; L.arrive = { brass: IN, dun: OUT }; L.legs = [[IN, OUT]]; return L;
};

// ---------- The Glassworks: furnace halls, and Hale at the far end of them ----------
P.glass = () => {
  const L = new Land(108, 80, 'C', 97, { floor: 'c', grass: 'g', path: '' }), IN = [106, 40];
  for (const [x, y, a, b] of [[100, 40, 6, 5], [86, 24, 9, 6], [66, 14, 10, 6], [84, 58, 9, 7], [60, 64, 10, 7], [66, 40, 9, 6], [44, 26, 9, 6], [22, 14, 10, 7], [14, 36, 8, 7], [38, 48, 9, 6], [32, 70, 9, 5], [10, 62, 7, 7], [98, 10, 6, 5], [100, 72, 5, 4], [44, 8, 6, 4]]) L.room(x, y, a, b);
  L.trail([IN, [100, 40], [86, 24], [66, 14], [66, 40], [84, 58], [60, 64], [38, 48], [44, 26], [22, 14], [14, 36], [10, 62]], { wide: 3 }).trail([[86, 24], [98, 10]], { wide: 2 }).trail([[84, 58], [100, 72]], { wide: 2 }).trail([[22, 14], [44, 8]], { wide: 2 }).trail([[60, 64], [32, 70]], { wide: 2 }).split();
  L.clumps('l', 15, 2.8, 'c').clumps('Q', 10, 1, 'c').meadow(28, 4, 2.4).scatter('Q', 18, 'c').scatter('C', 16, 'c').rect(106, 39, 2, 3, 'C').rect(105, 40, 3, 1, ':').clear(9, 64);
  L.hide([99, 8], [101, 73], [42, 7], [29, 71], [88, 20], [62, 12], [87, 61], [64, 68], [20, 11], [36, 51]); finish(L, IN);
  L.watch(['petra', 'glass1', 'glass2', 'glass3', 'glass4', 'glass5', 'glass6', 'glass7'], IN, [11, 60]); L.stand.c4 = [9, 64, 'u', 3]; L.exits = { '107,40': ['dun', 'glass'] }; L.arrive = { dun: IN }; L.legs = [[IN, [9, 62]]]; return L;
};

// ---------- The Drowned Mile: fourteen islands. Half the causeways are only there at low tide and the other half only at high ----------
P.mile = () => {
  const L = new Land(156, 66, '~', 101, { floor: 's', grass: ',', path: '' }), IN = [154, 30], OUT = [1, 36];
  const I = [[146, 30, 8, 6], [128, 18, 8, 6], [126, 46, 8, 6], [106, 34, 8, 6], [104, 10, 8, 5], [84, 20, 8, 6], [86, 50, 9, 6], [64, 36, 8, 6], [62, 10, 8, 5], [44, 22, 8, 6], [42, 52, 8, 6], [22, 38, 8, 6], [22, 12, 7, 6], [9, 36, 7, 5], [146, 56, 6, 5], [64, 58, 6, 4]]; for (const r of I) L.room(...r);
  const cause = (c, ...pts) => { const cells = L.line(pts, 0); for (const [x, y] of cells) { if (L.at(x, y) === '~') { L.set(x, y, c); } L.keep.add(x + ',' + y); } };
  cause('s', IN, [146, 30]); cause('1', [146, 30], [126, 46]); cause('2', [126, 46], [106, 34]); cause('1', [106, 34], [128, 18]); cause('2', [128, 18], [104, 10]); cause('1', [104, 10], [84, 20]); cause('2', [84, 20], [86, 50]); cause('1', [86, 50], [64, 36]); cause('2', [64, 36], [62, 10]); cause('1', [62, 10], [44, 22]); cause('2', [44, 22], [42, 52]); cause('1', [42, 52], [22, 38]); cause('2', [22, 38], [9, 36]); cause('s', [9, 36], OUT); cause('2', [146, 30], [146, 56]); cause('1', [86, 50], [64, 58]); cause('1', [44, 22], [22, 12]);
  L.roost(82, 14); for (const [x, y] of [[146, 30], [128, 18], [126, 46], [106, 34], [104, 10], [84, 20], [86, 50], [64, 36], [62, 10], [44, 22], [42, 52], [22, 38], [22, 12], [146, 56], [64, 58], [9, 36]]) { let q = [x + 3, y - 2]; if (x === 84) q = [x + 4, y + 2]; L.clear(q[0], q[1] + 1, 1, 0); L.put('J', q); }
  L.meadow(34, 3.4, 2).scatter('q', 16, 's'); L.hide([144, 58], [62, 59], [20, 10], [130, 15], [108, 38], [102, 8], [89, 53], [60, 8], [40, 55], [24, 42]).put('S', [150, 28]); L.pave();
  L.rect(154, 29, 2, 1, '~').rect(154, 31, 2, 1, '~').rect(154, 30, 2, 1, 's').rect(0, 36, 3, 1, 's');
  L.exits = { '155,30': ['brass', 'mile'], '0,36': ['vesper', 'mile'] }; L.arrive = { brass: IN, vesper: OUT }; L.islands = I;
  L.watch(['mara', 'mile1', 'mile2', 'mile3', 'mile4', 'perrin', 'mile5', 'mile6', 'mile7', 'wells'], IN, OUT);
  L.legs = [[IN, OUT]]; return L;
};

// ================= towns: the old middle, kept as it was, with somewhere to live built round it =================
const vm = require('vm'), fs = require('fs'), path = require('path'), box = { console, Math, setTimeout }; box.globalThis = box; vm.createContext(box);
for (const f of ['data', 'data2', 'maps', 'world']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/' + f + '.js'), 'utf8'), box); const OLD = box.GK.MAPS;
// exits: which old way out goes where now, and what opens it
const grow = (id, w, h, [dx, dy], o) => {
  const t = OLD[id].t, L = new Land(w, h, o.fill, o.seed, { floor: o.floor || '.', path: ':', grass: 'y' }), W0 = t[0].length, H0 = t.length; L.rect(1, 1, w - 2, h - 2, L.floor); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = Math.min(x, y, w - 1 - x, h - 1 - y); if (n < 1 || (o.ragged !== 0 && n < 3 && L.R() < 1 - n / 3.4)) L.set(x, y, o.fill); }
  o.under?.(L); t.forEach((r, y) => [...r].forEach((c, x) => { const n = Math.min(x, y, W0 - 1 - x, H0 - 1 - y), edge = n < 3 && c === o.fill; if (c === 'G') c = ':'; if (edge && L.R() < (o.fill === 'N' ? 2 : 0.86)) return L.at(x + dx, y + dy) === o.fill && L.set(x + dx, y + dy, L.floor); L.set(x + dx, y + dy, c); if (!'.oy'.includes(c)) L.keep.add(x + dx + ',' + (y + dy)); }));
  for (const p of box.__folk?.[id] || []) L.keep.add(p[0] + dx + ',' + (p[1] + dy));
  L.off = [dx, dy]; L.exits = {}; L.gates = {}; L.arrive = {}; L.rooms = []; const ways = [];
  for (const [old, to, key, flag, wide = 1] of o.exits) { const [a, b] = old.split(',').map(Number), from = [a + dx, b + dy], cells = L.line([from, ...(to.length > 2 ? to[2] : []), to.slice(0, 2)], 0), ex = to.slice(0, 2), side = ex[0] === 0 ? [1, 0] : ex[1] === 0 ? [0, 1] : ex[0] === w - 1 ? [-1, 0] : [0, -1]; for (const [x, y] of cells) for (let k = 0; k < wide; k++) { const X = x + (side[0] ? 0 : k), Y = y + (side[0] ? k : 0); L.set(X, Y, L.at(X, Y) === '~' ? 'b' : ':'); L.keep.add(X + ',' + Y); } ways.push(...cells);
    for (let k = 0; k < 4; k++) for (let j = -3; j <= 3; j++) { const x = ex[0] + side[0] * k + (side[0] ? 0 : j), y = ex[1] + side[1] * k + (side[0] ? j : 0); if (L.at(x, y) !== '~') L.set(x, y, j ? o.fill : ':'); else if (!j) L.set(x, y, 'b'); L.keep.add(x + ',' + y); } if (o.sea?.includes(old)) for (let k = 0; k < 4; k++) L.set(ex[0] + k, ex[1], 'b');
    if (flag) { const x = ex[0] + side[0] * 2, y = ex[1] + side[1] * 2; L.set(x, y, 'G'); L.gates[x + ',' + y] = flag; } const [m, mine] = OLD[id].exits[old]; L.exits[ex.join()] = [m, id]; L.arrive[m] = [ex[0] + side[0], ex[1] + side[1]]; void mine; void key; }
  for (const [x, y, a, b, room, walls] of o.houses) { L.rect(x - 1, y - 1, a + 2, b + 2, L.floor); L.house(x, y, a, b, walls || (b > 3 ? 2 : 1)); for (let j = -1; j <= b; j++) for (let i = -1; i <= a; i++) L.keep.add(x + i + ',' + (y + j)); L.rooms.push([room, x + (a >> 1), y + b]); }
  const roads = ways.concat([...L.keep].map((k) => k.split(',').map(Number)).filter(([x, y]) => L.at(x, y) === ':')); for (const [, x, y] of L.rooms) { const F = L.flood(x, y, 0); let best = null, d = 1e9; for (const [a, b] of roads) if (F.has(a + ',' + b)) { const q = Math.abs(a - x) + Math.abs(b - y); if (q < d) { d = q; best = [a, b]; } } if (best) for (const [a, b] of L.way([x, y], best, 0)) { if ((L.floor + 'fy').includes(L.at(a, b))) L.set(a, b, ':'); L.keep.add(a + ',' + b); } }
  o.more?.(L); L.home = OLD[id].arrive.map((v, i) => v + [dx, dy][i]); L.seal(...L.home); L.legs = Object.values(L.arrive).map((a) => [L.home, a]); return L;
};
const sea = (L) => { for (let y = 0; y < L.h; y++) for (let x = 45; x < L.w; x++) if (L.at(x, y) === '#') L.set(x, y, '~'); return L; }; // nothing grows out there
P.saltmere = () => sea(grow('saltmere', 58, 48, [22, 14], { fill: '#', seed: 5, under: (L) => { for (let y = 0; y < 48; y++) { const e = 44 + Math.round(Math.sin(y * 0.31) * 2 + Math.sin(y * 0.13 + 1) * 2); for (let x = e; x < 58; x++) L.set(x, y, x < e + 3 ? 's' : '~'); } },
  exits: [['10,0', [32, 0], 'gale', 'hollow'], ['0,9', [0, 23], 'marsh']], houses: [[7, 14, 5, 3, 'h1'], [14, 30, 5, 3, 'h2'], [24, 39, 5, 3, 'h3'], [35, 6, 5, 3, 'h4'], [5, 34, 6, 3, 'h5']],
  more: (L) => { for (const [x, y] of [[6, 26], [6, 28], [14, 17], [14, 19]]) for (let i = 0; i < 7; i++) if (L.at(x + i, y) === '.') L.set(x + i, y, i % 2 ? 'f' : 'F'); L.clumps('~', 2, 2.4).clumps('#', 7, 2).scatter('#', 26).scatter('f', 40).hide([4, 44], [53, 0]).put('b', [47, 35], [48, 35], [49, 35], [50, 35]); L.hide([36, 44]); } }));
P.brass = () => grow('brass', 68, 54, [0, 11], { fill: 'N', floor: 'o', seed: 7, ragged: 0, sea: ['0,8'], under: (L) => { L.rect(0, 0, 5, 54, '~').rect(5, 0, 1, 54, 'b'); },
  exits: [['35,14', [67, 25], 'toll', 'brass', 2], ['18,29', [18, 53], 'salt', 'cairn'], ['0,8', [0, 19], 'mile', 'dun']], houses: [[9, 3, 5, 3, 'h3'], [24, 3, 6, 4, 'h4'], [41, 5, 5, 3, 'h5'], [53, 8, 6, 4, 'h6'], [42, 31, 5, 3, 'h7'], [54, 34, 5, 3, 'h8'], [24, 45, 5, 3, 'h9']],
  more: (L) => { L.rect(40, 14, 12, 7, '.').rect(48, 40, 14, 9, '.').rect(8, 44, 8, 6, '.').scatter('f', 40, '.').scatter('#', 14, '.').put('M', [46, 17]).put('K', [50, 28], [51, 28], [56, 28], [57, 28], [12, 8], [13, 8]).put('P', [40, 24], [48, 24], [56, 24], [62, 24], [40, 28], [62, 28], [20, 6], [17, 44], [20, 47], [36, 40]).put('Q', [8, 41], [8, 42], [9, 42], [60, 46], [30, 49], [31, 49]); L.hide([63, 3], [64, 50], [9, 51]).scatter('P', 12, 'o', 2).scatter('Q', 8, 'o', 2).scatter('K', 5, 'o', 2); } });
P.wex = () => grow('wex', 62, 52, [15, 13], { fill: '#', seed: 9, exits: [['0,12', [0, 25], 'toll'], ['16,0', [31, 0], 'wood', 'wex']], houses: [[6, 14, 5, 3, 'h3'], [48, 14, 6, 3, 'h4'], [50, 34, 5, 3, 'h5'], [8, 36, 5, 3, 'h6']],
  more: (L) => { for (const [X, Y] of [[36, 5], [8, 4], [22, 42]]) for (let y = 0; y < 3; y++) for (let x = 0; x < 7; x++) if (L.at(X + x * 2, Y + y * 2) === '.') L.set(X + x * 2, Y + y * 2, 'A'); for (const [x, y] of [[6, 30], [44, 40], [46, 22]]) for (let i = 0; i < 8; i++) if (L.at(x + i, y) === '.') L.set(x + i, y, 'F'); L.clumps('~', 2, 2.8).clumps('#', 6, 2).scatter('f', 50).scatter('#', 16); L.hide([57, 47], [4, 46], [57, 5]); } });
P.fold = () => grow('fold', 60, 54, [14, 13], { fill: '#', seed: 13, exits: [['15,27', [29, 53], 'wood'], ['15,0', [29, 0], 'pass', 'fold']], houses: [[6, 18, 5, 3, 'h3'], [47, 14, 5, 3, 'h4'], [46, 36, 5, 3, 'h5'], [8, 40, 6, 3, 'h6']],
  more: (L) => { L.clumps('~', 3, 2.8).clumps('#', 12, 2.2).scatter('m', 34).scatter('P', 12).scatter('#', 24).scatter('f', 16); L.hide([4, 5], [55, 48], [54, 6]); } });
P.cairn = () => grow('cairn', 60, 50, [13, 11], { fill: 'k', seed: 15, exits: [['9,25', [22, 49], 'pass'], ['31,12', [59, 23], 'under']], houses: [[5, 20, 5, 3, 'h3'], [48, 10, 5, 3, 'h4'], [40, 36, 5, 3, 'h5'], [28, 38, 5, 3, 'h6']],
  more: (L) => { L.clumps('~', 2, 2.8).clumps('k', 6, 1.8).scatter('#', 44).scatter('q', 14); L.hide([4, 42], [54, 44], [5, 5]); } });
P.dun = () => grow('dun', 68, 52, [16, 11], { fill: 'q', seed: 17, exits: [['18,0', [34, 0], 'salt', null, 2], ['0,14', [0, 25], 'glass', null, 2]], houses: [[6, 12, 5, 4, 'h4'], [54, 14, 5, 4, 'h5'], [8, 36, 5, 4, 'h6'], [56, 34, 5, 4, 'h7']],
  more: (L) => { L.clumps('~', 2, 3).scatter('A', 26).scatter('q', 26).put('K', [44, 25], [47, 25], [10, 22]).rect(46, 40, 6, 5, 'o').put('M', [49, 42]); L.hide([5, 46], [62, 6], [62, 46]); } });
P.vesper = () => grow('vesper', 76, 62, [14, 14], { fill: 'N', floor: 'o', seed: 19, ragged: 0, exits: [['43,18', [75, 32], 'mile', null, 2]], houses: [[4, 6, 5, 4, 'h5'], [22, 4, 6, 4, 'h6'], [40, 4, 5, 4, 'h7'], [62, 10, 6, 4, 'h8'], [62, 42, 5, 4, 'h9'], [5, 44, 5, 4, 'h10']],
  more: (L) => { L.rect(4, 22, 8, 8, '.').rect(50, 50, 16, 8, '.').rect(48, 5, 10, 6, '.').scatter('f', 40, '.').scatter('#', 14, '.'); for (let x = 6; x < 72; x += 8) L.put('P', [x, 12], [x, 48]); L.put('K', [30, 12], [31, 12], [60, 30], [61, 30]).put('M', [56, 53], [57, 53]).put('Q', [4, 56], [5, 56], [70, 4]); L.hide([72, 58], [4, 58], [72, 4]).scatter('P', 20, 'o', 2).scatter('K', 9, 'o', 2).scatter('Q', 6, 'o', 2); } });

// ================= the far side of the dark =================
// ---------- The Briarwold: a wood that has been told a great many stories. The night ferry comes in at the bottom ----------
P.briar = () => {
  const L = new Land(112, 104, '#', 71, {}), IN = [54, 100], OUT = [60, 1];
  L.rect(40, 100, 30, 4, '~');
  for (const [x, y, a, b] of [[54, 94, 7, 5], [34, 88, 8, 5], [14, 92, 7, 5], [16, 72, 8, 6], [38, 68, 8, 5], [62, 76, 9, 5], [86, 86, 9, 6], [98, 68, 7, 7], [78, 58, 9, 5], [54, 50, 9, 6], [30, 48, 8, 6], [10, 46, 6, 6], [18, 26, 9, 6], [42, 28, 9, 5], [66, 34, 9, 5], [92, 40, 9, 7], [98, 16, 8, 6], [76, 14, 9, 5], [58, 10, 7, 5], [34, 10, 8, 4], [10, 8, 6, 4]]) L.room(x, y, a, b);
  const T = (o, ...p) => L.trail(p, { wide: 3, wob: 3, path: o ? ':' : '', main: !!o });
  T(1, IN, [54, 94], [34, 88], [16, 72], [38, 68], [62, 76], [86, 86], [98, 68], [78, 58], [54, 50], [30, 48], [18, 26], [42, 28], [66, 34], [92, 40], [98, 16], [76, 14], [60, 8], OUT); T(0, [34, 88], [14, 92]); T(0, [30, 48], [10, 46]); T(0, [42, 28], [34, 10]); T(0, [34, 10], [10, 8]); L.split(30);
  L.mark('ginger', 10, 86, 4, 3, 0, 5).mark('ginger', 88, 90, 4, 3, 0, 5).mark('ginger', 24, 22, 4, 3, 0, 5).mark('ginger', 32, 6, 4, 3, 0, 5).mark('ginger', 94, 34, 4, 3, 0, 5);
  L.roost(50, 46).meadow(34, 4, 3).clumps('~', 5, 2.2).scatter('A', 26).scatter('f', 70).scatter('m', 24).scatter('q', 8);
  L.rect(57, 0, 7, 4, '#').rect(60, 0, 1, 5, ':').rect(40, 100, 30, 4, '~').rect(53, 98, 3, 6, 'b').put('P', [51, 97], [57, 97]).put('S', [57, 95]);
  L.hide([12, 94], [8, 44], [10, 7], [36, 8], [104, 70], [90, 90], [100, 12], [96, 44], [64, 80], [22, 22]); finish(L, IN);
  L.watch(['briar1', 'briar2', 'briar3', 'briar4', 'briar5', 'briar6', 'briar7', 'briar8', 'briar9', 'briar10'], IN, [60, 5]); L.exits = { '60,0': ['moth', 'briar'] }; L.arrive = { ferry: IN, moth: [60, 2] }; L.legs = [[IN, [60, 5]]]; return L;
};
// ---------- The Sunken Court: straight corridors, square halls, and the sea leaning on the windows ----------
P.court = () => {
  const L = new Land(116, 88, 'C', 73, { floor: 'c', grass: 'g', path: 'o' }), IN = [2, 44], OUT = [113, 20], LIGHT = [58, 6];
  const hall = (x, y, w, h) => { L.rect(x, y, w, h, 'c'); for (let j = 2; j < h - 1; j += 4) for (let i = 2; i < w - 1; i += 4) if (w > 8 && h > 6 && (i === 2 || i >= w - 4)) L.set(x + i, y + j, 'A'); return L; };
  const H = [[4, 38, 14, 11], [24, 40, 12, 9], [6, 62, 16, 12], [30, 66, 18, 12], [56, 62, 14, 14], [80, 66, 18, 12], [98, 44, 13, 14], [74, 44, 16, 11], [48, 40, 18, 13], [26, 20, 16, 12], [4, 10, 15, 14], [50, 4, 18, 12], [78, 14, 14, 12], [100, 14, 14, 13], [44, 24, 7, 7], [96, 72, 12, 10]]; for (const h of H) hall(...h);
  const C = (...p) => { for (let i = 0; i + 1 < p.length; i++) { const [a, b] = p[i], [c, d] = p[i + 1]; const cells = []; let [x, y] = [a, b]; cells.push([x, y]); while (x !== c) { x += Math.sign(c - x); cells.push([x, y]); } while (y !== d) { y += Math.sign(d - y); cells.push([x, y]); } for (const [u, v] of cells) for (let k = -1; k < 2; k++) for (let l = -1; l < 2; l++) if ('CA'.includes(L.at(u + k, v + l))) L.set(u + k, v + l, 'c'); L.lay(cells, 'o'); (L.lines ??= []).push(cells); } };
  C(IN, [11, 44], [30, 44]); C([30, 44], [30, 56], [14, 56], [14, 67]); C([14, 67], [38, 72]); C([38, 72], [62, 69]); C([62, 69], [88, 71]); C([88, 71], [104, 52]); C([104, 52], [82, 49]); C([82, 49], [57, 46]); C([57, 46], [47, 34], [47, 28]); C([47, 28], [34, 26]); C([34, 26], [12, 18]); C([12, 18], [12, 6], [58, 6]); C([58, 10], [84, 20], [106, 20], OUT); C([88, 71], [101, 78]);
  L.mark('clam', 9, 63, 3, 2, 0, 5).mark('clam', 40, 74, 3, 2, 0, 5).mark('clam', 92, 74, 3, 2, 0, 5).mark('clam', 102, 46, 3, 2, 0, 5).mark('clam', 77, 45, 3, 2, 0, 5).mark('clam', 60, 41, 3, 2, 0, 5).mark('clam', 34, 21, 3, 2, 0, 5).mark('clam', 8, 11, 3, 2, 0, 5).mark('clam', 62, 12, 3, 2, 0, 5).mark('clam', 86, 15, 3, 2, 0, 5);
  L.clumps('~', 7, 2, 'c').meadow(24, 3, 2.2).scatter('m', 10, 'c').put('L', LIGHT).clear(58, 8).put('L', LIGHT); L.rect(0, 43, 1, 3, 'C').set(0, 44, 'c').set(1, 44, 'c').rect(114, 18, 2, 5, 'C').set(114, 20, 'c').set(115, 20, 'c').rect(96, 18, 2, 5, 'C').put('G', [96, 20]).set(97, 20, 'c');
  L.hide([106, 80], [98, 80], [6, 72], [46, 76], [68, 74], [5, 12], [17, 22], [89, 45], [109, 56], [40, 22]); finish(L, IN);
  L.watch(['court1', 'court2', 'court3', 'court4', 'court5', 'court6', 'court7', 'court8', 'court9'], IN, [58, 9]); L.stand.marisol = [59, 8, 'd', 0, [62, 8]]; L.exits = { '0,44': ['moth', 'court'], '115,20': ['cinder', 'court'] }; L.arrive = { moth: [1, 44], cinder: [114, 20] }; L.legs = [[IN, [58, 8]], [[58, 8], [94, 20]]]; return L;
};
// ---------- The Cinderbarrow: the road goes along the backs of dragons, whether or not they have noticed ----------
P.cinder = () => {
  const L = new Land(128, 92, 'k', 79, {}), IN = [2, 74], OUT = [125, 14];
  for (const [x, y, a, b] of [[10, 74, 8, 6], [28, 82, 9, 5], [50, 76, 9, 6], [70, 84, 9, 5], [94, 80, 10, 6], [116, 70, 8, 7], [100, 56, 9, 6], [78, 60, 9, 5], [56, 54, 9, 6], [32, 58, 9, 6], [12, 48, 8, 7], [22, 28, 9, 7], [46, 32, 9, 6], [70, 36, 9, 5], [92, 34, 9, 6], [112, 40, 7, 6], [114, 16, 8, 6], [90, 12, 9, 5], [64, 14, 10, 5], [38, 10, 9, 5], [12, 10, 7, 5]]) L.room(x, y, a, b);
  const T = (o, ...p) => L.trail(p, { wide: 4, wob: 3, path: o ? ':' : '', main: !!o });
  T(1, IN, [10, 74], [28, 82], [50, 76], [70, 84], [94, 80], [116, 70], [100, 56], [78, 60], [56, 54], [32, 58], [12, 48], [22, 28], [46, 32], [70, 36], [92, 34], [112, 40], [114, 16], OUT); T(0, [114, 16], [90, 12]); T(0, [90, 12], [64, 14]); T(0, [64, 14], [38, 10]); T(0, [38, 10], [12, 10]); L.split(34);
  for (const [x, y, n] of [[24, 82, 5], [46, 76, 4], [66, 84, 5], [90, 80, 6], [96, 56, 5], [52, 54, 4], [28, 58, 5], [18, 28, 6], [66, 36, 5], [88, 34, 5], [60, 14, 6], [34, 10, 5]]) for (let i = 0; i < n; i++) for (const d of [-4, -3, 3, 4]) L.marks?.some((m) => m[1] === x - 6 + i * 4 && Math.abs(m[2] - y - d) < 3) || L.mark('rib', x - 6 + i * 4, y + d, 1, 1, d < 0 ? 0 : 1); // the ones you walk through the middle of
  L.mark('skull', 4, 78, 4, 2, 0, 5).mark('skull', 58, 78, 4, 2, 0, 5).mark('skull', 108, 74, 4, 2, 0, 5).mark('skull', 82, 63, 4, 2, 0, 5).mark('skull', 8, 52, 4, 2, 0, 5).mark('skull', 26, 32, 4, 2, 0, 5).mark('skull', 106, 43, 4, 2, 0, 5).mark('skull', 10, 11, 4, 2, 0, 5).mark('skull', 116, 19, 4, 2, 0, 5);
  L.roost(52, 48).clumps('l', 14, 2.6).clumps('l', 8, 1.6).meadow(34, 4, 2.6).scatter('A', 40).scatter('q', 30).scatter('#', 22);
  L.rect(0, 72, 2, 5, 'k').rect(0, 74, 3, 1, ':').rect(126, 12, 2, 5, 'k').rect(125, 14, 3, 1, ':').put('S', [6, 72]);
  L.hide([10, 8], [40, 7], [66, 11], [92, 9], [28, 86], [72, 88], [122, 72], [6, 46], [108, 46], [82, 56]); finish(L, IN);
  L.watch(['cinder1', 'cinder2', 'cinder3', 'cinder4', 'cinder5', 'cinder6', 'cinder7', 'cinder8', 'cinder9', 'cinder10'], IN, [122, 14]); L.exits = { '0,74': ['court', 'cinder'], '127,14': ['wyrm', 'cinder'] }; L.arrive = { court: [1, 74], wyrm: [126, 14] }; L.legs = [[IN, [122, 14]]]; return L;
};
// ---------- The Thunderhead: cloud banks, joined by whatever somebody had to hand ----------
P.storm = () => {
  const L = new Land(124, 108, '~', 83, { floor: '.', grass: 'y', path: ':' }), IN = [2, 92], OUT = [118, 1];
  const I = [[10, 92, 9, 7], [32, 96, 9, 6], [54, 90, 9, 6], [76, 98, 9, 5], [98, 90, 10, 7], [112, 72, 8, 7], [92, 66, 9, 6], [70, 70, 9, 6], [48, 66, 9, 6], [26, 72, 8, 6], [10, 56, 8, 7], [26, 44, 9, 6], [48, 42, 9, 6], [70, 46, 9, 5], [94, 42, 10, 6], [112, 28, 8, 7], [92, 18, 9, 6], [68, 22, 9, 6], [46, 18, 9, 5], [22, 20, 9, 6], [114, 8, 7, 5], [6, 30, 5, 5]]; for (const [x, y, a, b] of I) L.room(x, y, a, b);
  const hop = (i, j, wide = 1) => { const [a, b, r, s] = I[i], [c, d, u, v] = I[j], D = Math.hypot(c - a, d - b), e = (k, rr, ss) => k * Math.min(rr, ss) * 0.8; const p = [a + Math.round((c - a) / D * e(1, r, s)), b + Math.round((d - b) / D * e(1, r, s))], q = [c - Math.round((c - a) / D * e(1, u, v)), d - Math.round((d - b) / D * e(1, u, v))]; L.trail([[a, b], p], { wide: 3, wob: 0 }).boards([p, q], { wide }).trail([q, [c, d]], { wide: 3, wob: 0 }); };
  L.trail([IN, [10, 92]], { wide: 3, wob: 0 }); for (let i = 0; i < 15; i++) hop(i, i + 1, i % 3 === 1 ? 2 : 1); hop(15, 20); hop(15, 16); hop(16, 17); hop(17, 18); hop(18, 19); hop(10, 21); L.trail([[114, 8], [118, 5], OUT], { wide: 3, wob: 0 });
  L.roost(67, 42).meadow(38, 4, 3).scatter('A', 26).scatter('#', 40).scatter('f', 26); L.rect(116, 0, 5, 3, '~').rect(118, 0, 1, 4, 'b').rect(0, 90, 2, 5, '~').rect(0, 92, 4, 1, 'b').put('S', [6, 90]);
  L.hide([5, 29], [20, 17], [46, 15], [70, 19], [92, 14], [104, 94], [34, 100], [118, 74], [6, 60], [98, 46]); finish(L, IN);
  L.watch(['storm1', 'storm2', 'storm3', 'storm4', 'storm5', 'storm6', 'storm7', 'storm8', 'storm9', 'storm10'], IN, [118, 5]); L.exits = { '0,92': ['wyrm', 'storm'], '118,0': ['hook', 'storm'] }; L.arrive = { wyrm: [1, 92], hook: [118, 1] }; L.legs = [[IN, [118, 5]]]; return L;
};
// ---------- The Last Dark: round and round and in. The last lamp is in the middle, and somebody is standing by it ----------
P.last = () => {
  const L = new Land(124, 96, 'C', 89, { floor: 'c', grass: 'g', path: 'o' }), IN = [2, 48], LIGHT = [62, 46];
  const ring = [[10, 48, 7, 6], [14, 26, 8, 7], [34, 12, 9, 6], [60, 10, 10, 5], [88, 12, 9, 6], [108, 26, 8, 7], [114, 48, 7, 7], [108, 72, 8, 7], [88, 84, 9, 6], [60, 86, 10, 5], [36, 82, 9, 6], [28, 66, 7, 6], [32, 48, 7, 7], [44, 32, 8, 6], [66, 28, 9, 5], [86, 38, 7, 6], [86, 58, 7, 6], [66, 68, 9, 5], [48, 58, 6, 6], [62, 48, 10, 7], [10, 84, 6, 5], [114, 8, 6, 4]]; for (const [x, y, a, b] of ring) L.room(x, y, a, b);
  L.trail([IN, ...ring.slice(0, 20).map(([x, y]) => [x, y])], { wide: 3, wob: 2 }).trail([[28, 66], [10, 84]], { wide: 2, path: '' }).trail([[108, 26], [114, 8]], { wide: 2, path: '' }).split(30);
  for (const [x, y] of [[12, 22], [34, 8], [58, 7], [90, 14], [110, 28], [112, 51], [106, 75], [86, 87], [58, 88], [36, 85], [24, 68], [29, 44], [46, 29], [66, 25], [88, 35], [86, 61], [66, 71], [66, 51]]) L.mark('star', x, y, 3, 2, x % 3, 4);
  L.clumps('~', 9, 2.4, 'c').meadow(34, 3.6, 2.6).scatter('A', 44, 'c').scatter('C', 22, 'c').put('L', LIGHT).clear(62, 48, 3, 1).put('L', LIGHT).rect(0, 47, 1, 3, 'C').rect(0, 48, 3, 1, 'c').put('S', [5, 46]);
  L.hide([8, 86], [116, 6], [16, 20], [94, 8], [118, 54], [92, 88], [38, 86], [50, 28], [90, 34], [70, 72]); finish(L, IN);
  L.watch(['last1', 'last2', 'last3', 'last4', 'last5', 'last6', 'last7', 'last8', 'last9', 'last10'], IN, [62, 50], [], [0.04, 0.95]); L.stand.porter = [62, 48, 'd', 0, [65, 47]]; L.exits = { '0,48': ['hook', 'last'] }; L.arrive = { hook: [1, 48] }; L.legs = [[IN, [62, 50]]]; return L;
};
// ---------- towns with nothing old in the middle ----------
const found = (w, h, o) => {
  const L = new Land(w, h, o.fill, o.seed, { floor: '.', path: ':', grass: 'y' }); if (o.isles) for (const [x, y, a, b] of o.isles) L.room(x, y, a, b); else { L.rect(1, 1, w - 2, h - 2, '.'); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = Math.min(x, y, w - 1 - x, h - 1 - y); if (n < 1 || (n < 4 && L.R() < 1 - n / 4.2)) L.set(x, y, o.fill); } }
  L.off = [0, 0]; L.exits = {}; L.gates = {}; L.arrive = {}; L.rooms = []; const [cx, cy] = o.heart; L.patch(cx, cy, 6, 4.4, ':', true, 0.06); for (let j = -4; j < 5; j++) for (let i = -6; i < 7; i++) L.keep.add(cx + i + ',' + (cy + j)); const roads = [];
  const road = (pts, c = ':') => { const cells = L.line(pts, 0); for (const [x, y] of cells) { L.set(x, y, L.at(x, y) === '~' ? 'b' : c); L.keep.add(x + ',' + y); } roads.push(...cells); };
  for (const [x, y, to, flag] of o.ways) { const side = x === 0 ? [1, 0] : y === 0 ? [0, 1] : x === w - 1 ? [-1, 0] : [0, -1]; road([[cx, cy], [x, y]]); if (o.fill !== '~') for (let k = 0; k < 4; k++) for (let j = -3; j <= 3; j++) { const X = x + side[0] * k + (side[0] ? 0 : j), Y = y + side[1] * k + (side[0] ? j : 0); L.set(X, Y, j ? o.fill : ':'); } else { L.rect(Math.min(x, x + side[0] * 3), Math.min(y, y + side[1] * 3), side[0] ? 4 : 1, side[0] ? 1 : 4, 'b'); } if (flag) { const X = x + side[0] * 2, Y = y + side[1] * 2; if (o.fill === '~') for (const j of [-1, 1]) L.set(X + (side[0] ? 0 : j), Y + (side[0] ? j : 0), '~'); L.set(X, Y, 'G'); L.gates[X + ',' + Y] = flag; } L.exits[x + ',' + y] = [to, o.id]; L.arrive[to] = [x + side[0], y + side[1]]; }
  for (const pts of o.lanes || []) road(pts);
  for (const [x, y, a, b, room] of o.houses) { L.rect(x - 1, y - 1, a + 2, b + 2, '.'); L.house(x, y, a, b, b > 3 ? 2 : 1); for (let j = -1; j <= b; j++) for (let i = -1; i <= a; i++) L.keep.add(x + i + ',' + (y + j)); const dx = x + (a >> 1), dy = y + b; L.rooms.push([room, dx, dy]); let best = roads[0], d = 1e9; for (const [u, v] of roads) { const q = Math.abs(u - dx) + Math.abs(v - dy); if (q < d && (v >= dy || Math.abs(u - dx) > a)) { d = q; best = [u, v]; } } const way = L.way([dx, dy], best, 0); if (way) for (const [u, v] of way) { if ('.fy'.includes(L.at(u, v))) L.set(u, v, ':'); L.keep.add(u + ',' + v); } else console.log('no lane to', o.id, room); }
  L.put('L', [cx, cy - 2]).put('S', [cx - 4, cy - 2]); o.more?.(L); L.home = [cx, cy + 2]; L.seal(...L.home); L.legs = Object.values(L.arrive).map((a) => [L.home, a]); return L;
};
P.moth = () => found(66, 54, { id: 'moth', fill: '#', seed: 101, heart: [32, 28], ways: [[32, 53, 'briar'], [65, 28, 'court', 'moth']], houses: [[14, 14, 5, 3, 'shop'], [42, 14, 5, 3, 'roost'], [27, 10, 8, 4, 'hall'], [8, 28, 5, 3, 'h1'], [18, 38, 5, 3, 'h2'], [44, 36, 5, 3, 'h3'], [53, 18, 5, 3, 'h4'], [8, 42, 5, 3, 'h5'], [50, 45, 5, 3, 'h6']],
  more: (L) => { L.clumps('~', 4, 2.6).clumps('#', 8, 1.8).scatter('A', 22).scatter('m', 40).scatter('f', 40).scatter('P', 16, '.', 2).put('K', [27, 26], [28, 26], [36, 26], [37, 26], [27, 31], [36, 31], [37, 31]).put('S', [29, 24]).put('P', [26, 24], [38, 24], [26, 32], [38, 32]); L.hide([5, 8], [60, 48], [60, 8]); } });
P.wyrm = () => found(68, 56, { id: 'wyrm', fill: 'k', seed: 103, heart: [34, 30], ways: [[0, 30, 'cinder'], [34, 0, 'storm', 'wyrm']], houses: [[14, 18, 5, 3, 'shop'], [46, 18, 5, 3, 'roost'], [44, 32, 8, 4, 'hall'], [8, 38, 5, 3, 'h1'], [20, 42, 5, 3, 'h2'], [36, 44, 5, 3, 'h3'], [55, 24, 5, 3, 'h4'], [22, 8, 5, 3, 'h5'], [44, 7, 5, 3, 'h6']],
  more: (L) => { for (let y = 5; y < 54; y += 4) for (const [x, q] of [[29, 0], [39, 1]]) L.mark('arch', x, y, 1, 1, q); L.mark('skull', 24, 50, 4, 2, 0, 5).mark('skull', 6, 25, 4, 2, 0, 5); L.clumps('l', 5, 2).clumps('k', 5, 1.6).scatter('q', 26).scatter('#', 22).scatter('A', 12).scatter('P', 12, '.', 2).put('P', [28, 27], [40, 27], [28, 33], [40, 33]).put('K', [29, 34], [30, 34]).put('U', [38, 31]); L.hide([5, 8], [62, 50], [62, 8]); } });
P.hook = () => found(70, 56, { id: 'hook', fill: '~', seed: 107, heart: [34, 28], isles: [[34, 28, 13, 9], [14, 16, 9, 7], [54, 14, 10, 7], [12, 42, 9, 7], [54, 42, 11, 8], [34, 8, 8, 5], [34, 48, 8, 5]], ways: [[34, 55, 'storm'], [69, 28, 'last', 'hook']], lanes: [[[28, 28], [14, 28], [14, 17]], [[14, 28], [14, 41]], [[40, 28], [54, 28], [54, 15]], [[54, 28], [54, 37], [61, 38]], [[34, 24], [34, 9]]], houses: [[9, 12, 5, 3, 'shop'], [24, 21, 5, 3, 'roost'], [50, 10, 8, 4, 'hall'], [8, 38, 5, 3, 'h1'], [46, 38, 5, 3, 'h2'], [55, 41, 5, 3, 'h3'], [41, 21, 5, 3, 'h4'], [31, 5, 5, 3, 'h5']],
  more: (L) => { L.sky = '~'; L.mark('ship', 18, 50, 6, 2).mark('ship', 40, 3, 6, 2, 1).mark('ship', 61, 32, 6, 2, 2); L.scatter('A', 20).scatter('#', 22).scatter('f', 22).put('P', [29, 25], [39, 25], [29, 31], [39, 31]).put('K', [40, 29], [41, 29]).put('J', [38, 48]); L.hide([8, 46], [60, 46], [58, 18]); } });

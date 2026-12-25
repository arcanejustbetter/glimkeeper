// The three starter families: a bear, a seal and a lion. Sixty-four pixels, four flat tones to a coat (see G.EM in js/ink.js)
(function (G) {
  const B = G.BEAST, far = G.far, as = G.as, { tube, oval, petal } = G, X = '#f8f8f8', K = '#101010';
  const R = (s) => { const v = s.split(' ').map((c) => '#' + c); v.coat = 1; return v; }; // line, deep, shade, base, light, shine
  // small faces. k line, w white, i iris, l its light
  const E = {
    cub: '.kkk./kwwkk/kwkkk/kkkkk/kkiik/.kkk.', cubf: '.kk./kwkk/kkkk/kkik/.kk.', cubz: '...../...../k...k/.kkk.', cubfz: '..../..../k..k/.kk.',
    glare: '.....kk/..kkkkk/kkkiiww/.wikiww/..wwww.', glaref: 'kk.../kkkk./wiikk/wikw./.ww..', glarez: '......./.....kk/..kkkk./kkk....', glarefz: '...../kk.../.kkk.',
    cool: 'kkkkkk/kwwkk./kwkkk./kkkkk./kkiik./.kkk..', coolf: 'kkkkk/.kwkk/.kkkk/.kkkk/.kiik/..kk.', coolz: '....../....../....../kkkkkk/.kkk..', coolfz: '...../...../...../kkkkk/..kk.',
    round: '.kk./kwwk/kwkk/kkkk/kkkk/.kk.', roundf: '.kk/kwk/kkk/kkk/.kk', roundz: '..../..../..../k..k/.kk.', roundfz: '.../.../.../kkk',
  };
  const eye = (p, x, y, n, i, l) => p.px(x, y, E[n + (p.shut ? 'z' : '')], { k: K, w: X, i, l: l || i });
  const toes = (p, l) => l.split(' ').forEach((q) => { const [x, y] = q.split(',').map(Number); p.px(x, y, 'ww/ww/kk', { w: X, k: K }, 1); }); // two white pixels to a claw, black under
  const spots = (p, r, l) => l.split(' ').forEach((q) => { const [x, y, w = 2, h = w * 0.8] = q.split(',').map(Number); p.c(r, oval(x, y, w, h), { b: 1 }); });
  // ---- the bears
  const FUR = R('481810 982810 d05018 f08838 f8b868 f8e0a8'), CR = R('684020 b07840 d8a868 f8e0a0 f8f0d0 f8f8f0'), SOOT = R('201018 382028 583840 785058 987080 b898a8'), PINK = R('602018 a04830 d07050 f0a080 f8c0a0 f8d8c0');
  B.kilnub = (p) => { // a bear cub doing its best impression of a big bear
    const t = p.s(), up = p.k('0:0 .15:8 .3:-4 .45:8 .6:-4 .8:0');
    p.a(far(FUR), tube('24,51,4.6 20,56,3.8')).a(far(SOOT), oval(18, 58.4, 5.2, 2.8)); toes(p, '13,58 16,59');
    p.move({ r: -t * 7 - up, at: [22, 45] }, () => { p.a(far(FUR), tube('23,46,3.6 14,45,3.4 9,39,3')); p.a(far(SOOT), oval(8, 36, 3.8, 3.6)); toes(p, '4,32 7,31'); });
    p.a(FUR, '22,42 28,38 37,39 42,45 42,51 38,56 29,57.4 22,54 19,48', 0, 0, { whole: 0.8 }); p.c(CR, oval(26.6, 49.6, 6.2, 6.8));
    p.a(FUR, tube('37,50,5.6 40,55,4.4'), 0, 0, { open: [[37, 48, 5]] }).a(SOOT, oval(37.4, 58.2, 6.2, 3.2)); toes(p, '31,58 34,59');
    p.move({ r: t * 7 + up, at: [38, 45] }, () => { p.a(FUR, tube('37,45,4.4 45,46,3.8 50,40,3.4'), 0, 0, { open: [[37, 45, 5]] }).a(SOOT, oval(51, 37, 4.2, 4)); toes(p, '49,32 52,32'); });
    p.a(FUR, oval(14, 21, 4)).a(FUR, oval(37, 19, 4.8)).c(PINK, oval(37, 19.4, 2.4)); p.fire(26, 23, 13, 20 * p.k('0:1 .2:1.35 .7:1.3 1:1'), { lean: 0.14 });
    p.a(FUR, '10,32 12,25 18,20 28,18 37,21 42,28 42,34 46,38* 40,39 41,43* 34,42 26,44 16,43 10,38', 0, 1, { whole: 0.6 }); p.a(CR, oval(17, 37, 6.8, 5), 0, 0, { face: 1, cast: 0, noline: 1 });
    p.px(11, 33, 'kwkkk/kkkkk/.kkk.', { k: K, w: '#a08890' }, 0); if (p.open) p.px(12, 37, 'kkkkkkkkk/krwrrrwrk/.krrrrrk./..kkkkk..', { k: K, w: X, r: '#d03030' }); else p.px(12, 38, 'k.......k/.kk...kk./..wkkkw..', { k: '#481810', w: X });
    eye(p, 27, 26, 'cub', '#e85018'); eye(p, 14, 26, 'cubf', '#e85018'); p.px(27, 22, '..kkk/kk...', { k: '#982810' }).px(13, 22, 'kk../..kk', { k: '#982810' });
  };
  B.kilnarch = (p) => { // half grown, fists alight, and it has watched one boxing match
    const t = p.s(), jab = p.k('0:0 .15:9 .22:-3 .34:10 .42:-3 .6:8 .75:0'); p.a(far(FUR), tube('21,45,6 14,50,5.2 13,56,4')).a(far(SOOT), oval(10, 58.4, 6.2, 3)); toes(p, '4,58 7,59 10,59');
    p.move({ r: -t * 6, at: [18, 32], x: -jab * 0.7 }, () => { p.fire(0, 32, 11, 16, { ph: 0.3 }); p.a(far(FUR), tube('20,33,4.6 11,38,4.4 3,36,3.8')).a(far(SOOT), oval(0, 34, 5, 4.8)).px(-3, 33, 'o.o.o', { o: '#201018' }); });
    p.a(FUR, '16,32 23,26 35,26 41,32 42,41 38,49 28,52.6 19,49 14,40', 0, 0, { whole: 0.8 }); p.c(CR, oval(22, 40, 7, 9));
    p.a(FUR, tube('36,45,7 41,50,6 39,56,4.4'), 0, 0, { open: [[36, 41, 6]] }).a(SOOT, oval(36, 58.2, 7, 3.4)); toes(p, '29,58 32,59 35,59');
    p.ox += 2; p.move({ y: t * 0.7, k: 0.86, at: [26, 29] }, () => { p.a(FUR, oval(13, 6, 3.6)).a(FUR, oval(35, 6, 4.6)).c(PINK, oval(35, 6.4, 2.2)); p.fire(24, 9, 13, 17, { lean: 0.26 });
      p.a(FUR, '6,16 9,10 16,6 26,5 35,8 39,15 39,22 42,27* 36,27 35,31* 30,30 26,33* 20,29 9,25', 0, 1, { whole: 0.6 }); p.a(CR, '2,20 5,15 12,14 18,16 20,21 17,26 9,27 3,25', 0, 0, { face: 1, cast: 0 }); p.c(FUR, '12,9* 26,4* 31,10 24,12 18,16*', { t: 0.5 });
      p.px(3, 14, 'kwkkk/kkkkk/.kkk.', { k: K, w: '#a08890' }); if (p.open) p.px(4, 19, 'kkkkkkkkkkkk/kwrrrrrrwrrk/krrrrrrrrrk./.kwrrrrwk../..kkkkkk...', { k: K, w: X, r: '#d03030' }); else p.px(4, 21, 'k.........kk/.kkw...wkk../...kkkkk....', { k: '#481810', w: X });
      eye(p, 23, 11, 'glare', '#f87020'); eye(p, 11, 11, 'glaref', '#f87020'); });
    p.move({ r: t * 7, at: [38, 33], x: jab * 0.4 }, () => { p.fire(29, 34, 12, 16, { ph: 0.6 }); p.a(FUR, tube('39,32,5 44,39,4.6 36,40,4'), 0, 0, { open: [[38, 31, 5]] }).a(SOOT, oval(30, 38, 5.6, 5.2)).px(26, 37, 'o.o.o', { o: '#201018' }); });
  };
  const HIDE = R('181020 302438 483850 685470 9080a0 c0b0c8');
  const COAL = R('401010 802010 b84018 e06828 f09850 f8d098'); // the cub's orange, burnt down a shade
  B.kilnossus = (p) => { // the boxer, all grown up: a heavyweight with a furnace for each fist, one out in front and one cocked behind its ear
    const t = p.s(), hit = p.act && !p.act.idle ? 1 : 0, flare = p.k('0:1 .2:.85 .4:1.5 .7:1.4 1:1'), lift = p.k('0:0 .2:-2 .4:5 .7:4 1:0'), crack = (q) => p.line('#d84010', q, 2, { face: 1 }).line('#f8b030', q, 1, { face: 1 });
    const fist = (r, x, y, near) => { p.a(r, oval(x, y, 7.8, 7.2), 0, 0, { whole: 0.7 }); crack(`${x - 5.6},${y - 1} ${x - 2},${y + 0.6} ${x + 2},${y - 1} ${x + 5.4},${y + 0.6}`); if (near) p.line(r[0], `${x - 1.6},${y + 1.6} ${x - 1.6},${y + 4}`).line(r[0], `${x + 2.4},${y + 1.6} ${x + 2.4},${y + 4}`); };
    // the legs, wide apart
    p.a(far(COAL), tube('22,45,6.6 15,50,5.8 13,56,4.8')).a(far(HIDE), oval(10, 58, 7, 3.4)); toes(p, '3,58 7,59 11,59');
    // the far fist, out in front
    { const u = hit ? Math.max(-1, Math.min(1, t / 2.4)) : 0, x = 3 + (u > 0 ? u * 11 : u * 5), y = 41 - lift + (u > 0 ? u * 3 : 0); p.fire(x, y + 1, 17, 27 * flare, { ph: 0.3 }); p.a(far(COAL), tube(`19,28,6 11,34,5.4 ${x + 5},${y - 1},4.8`)).a(far(HIDE), tube(`${(11 + x) / 2 + 3},${(34 + y) / 2 - 1},5.2 ${x + 2},${y},5`)); fist(far(HIDE), x, y); }
    p.a(COAL, '12,27 19,20 30,17 42,18 50,25 50,35 44,46 32,52 21,49 14,39', 0, 0, { whole: 0.8 }); p.c(CR, '14,30* 24,28 31,33 32,42 27,50 14,50*');
    p.a(COAL, tube('38,46,7.6 44,51,6.4 42,56,5'), 0, 0, { open: [[38, 42, 7]] }).a(HIDE, oval(39, 57.8, 7.8, 3.8)); toes(p, '31,58 35,59 39,59');
    p.fire(26, 17, 20, 25 * flare, { lean: 0.22, ph: 0.5 });
    p.move({ y: t * 0.6 * (1 - hit), k: 0.86, at: [21, 33] }, () => {
      p.a(COAL, oval(12.4, 10, 4)).a(COAL, oval(36, 9.4, 4.6)).c(PINK, oval(36, 10.4, 2));
      p.a(COAL, '9,17 12,11 19,8 29,8 36,12 39,18 38,25 41,30* 35,29 33,34* 27,31 17,31 11,27', 0, 1, { whole: 0.6 }); p.a(CR, '4,22 7,18 14,16 20,19 22,24 18,29 10,30 5,27', 0, 0, { face: 1, cast: 0 });
      p.px(5, 18, 'kwkkk/kkkkk/.kkk.', { k: K, w: '#a08890' }); if (p.open) p.px(6, 23, 'kkkkkkkkkkkk/kwrrrrrrwrrk/krrrrrrrrrk./.kwrrrrwk../..kkkkkk...', { k: K, w: X, r: '#d03030' }); else p.px(6, 25, '.w.......w..k/kkkkkkkkkkkk.', { k: '#401010', w: X });
      eye(p, 23, 15, 'glare', '#f8a020', '#f8d060'); eye(p, 12, 15, 'glaref', '#f8a020', '#f8d060'); });
    // the near fist, cocked by its ear. In a swing it comes round over the elbow
    { const u = hit ? Math.max(-0.35, Math.min(1, t / 2.4)) : 0, a = (hit ? -u * 98 : t * 3 - lift) * Math.PI / 180, go = Math.max(0, u), ex = 54 - go * 32, ey = 32 + go * 5, far2 = 15 + go * 4, x = ex + Math.sin(a) * far2, y = ey - Math.cos(a) * far2; p.fire(x, y + 1, 17, 27 * flare, { ph: 0.7 });
      p.a(COAL, tube(`42,28,7.6 ${(42 + ex) / 2},${ey - 0.6},7 ${ex},${ey},6`), 0, 0, { open: [[41, 28, 7]] }).a(HIDE, tube(`${ex + Math.sin(a) * 2},${ey - Math.cos(a) * 2},6.2 ${x},${y},5.8`), 0, 0, {}); crack(`${ex + Math.sin(a) * 1 + 2},${ey - Math.cos(a) * 1} ${ex + Math.sin(a) * 5 - 1},${ey - Math.cos(a) * 5} ${ex + Math.sin(a) * 8 + 1},${ey - Math.cos(a) * 8}`); fist(HIDE, x, y, 1); }
  };
  // ---- the seals
  const PUP = R('183058 2850a0 5090d8 88c8f0 b8e8f8 f8f8f8'), WAVE = R('102050 1840a0 2870d0 48a8f0 90d8f8 e0f8f8'), DEEP = R('101838 203068 3858a0 5888c8 90b8e0 d0e8f8'), FIN = R('101838 183078 2850b0 4078d0 70a8e8 b0d8f8'), WH = R('485078 8898c0 c0d0e8 f0f8f8 f8f8f8 f8f8f8'), IV = { k: K, d: '#887880', m: '#d8c8b8', l: '#f8f4e0' }, DROP = as(R('1858a0 3090d8 58c0f0 98e8f8 d8f8f8 f8f8f8'), 'gloss');
  B.belbrine = (p) => { // a harbour seal pup in the shape seals make when they are happiest
    const t = p.s(), up = p.k('0:0 .2:-10 .35:4 .5:-10 .65:4 .85:0');
    p.move({ r: t * 8 + up, at: [48, 52] }, () => { p.a(far(FIN), petal(55, 43, -128, 13, 5)); p.a(PUP, tube('41,55,6.4 50,51,5.4 55,44,3.6')); p.a(FIN, petal(55, 44, -40, 13, 5)); });
    p.a(PUP, '13,50 20,45 32,45 42,50 49,53 47,58 40,61 24,61 15,57', 0, 0, { whole: 0.8 }); p.c(WH, '10,50* 20,49 28,54 38,58 44,66* 8,66*');
    p.move({ r: -t * 10 + up, at: [16, 51] }, () => p.a(far(FIN), tube('17,51,3.8 10,53,3.6 3,49,1.2*')));
    p.a(PUP, '9,38 10,30 16,24 25,22 34,25 39,32 39,40 33,47 23,49 14,46', 0, 1, { whole: 0.7 }); spots(p, FIN, '31,27,2.2 35,31,1.6 28,25,1.4');
    p.a(WH, oval(14.6, 41.4, 5, 4.2) + '|' + oval(22, 41.6, 5.6, 4.6), 0, 0, { face: 1, cast: 0, noline: 1 });
    p.px(15, 36, 'kwkk/kkkk/.kk.', { k: K, w: '#a0a8c0' }); if (p.open) p.px(14, 40, 'kkkkkkk/krrrrrk/krpppk./.kkkk..', { k: K, r: '#a02838', p: '#f07888' }); else p.px(13, 39, '....k..../....k..../k..k.k..k/.kk...kk.', { k: K });
    eye(p, 26, 30, 'round'); eye(p, 12, 30, 'roundf'); p.px(27, 41, 'k..../.kkkk', { k: '#2850a0' }).px(27, 44, 'kkkk.', { k: '#2850a0' }).px(6, 41, 'kkk./...k', { k: '#2850a0' }).px(7, 44, 'kkk', { k: '#2850a0' }); p.px(26, 27, '.kk', { k: '#5090d8' }).px(12, 27, 'kk', { k: '#5090d8' });
    p.move({ r: t * 12 + up, at: [29, 51] }, () => p.a(FIN, tube('28,51,4.4 35,56,4.2 43,59,1.2*'), 0, 0, { open: [[28, 50, 4]] }));
  };
  B.knellcrab = (p) => { // Swellop: bolt upright, chest out, balancing a bead of sea it will not explain
    const t = p.s(), toss = p.k('0:0 .2:-14 .35:0 .5:-18 .65:0 .85:0'); p.move({ r: t * 8, at: [47, 57] }, () => p.a(far(FIN), petal(48, 57, -42, 17, 5)).a(FIN, petal(48, 58, -8, 16, 4.6)));
    p.move({ r: -t * 9 - 4, at: [20, 38] }, () => p.a(far(FIN), tube('21,38,4.4 11,41,4.4 2,36,1.2*')));
    p.a(WAVE, '21,20 30,18 33,25 34,34 40,41 48,48 54,55 51,60 40,61.4 27,60.6 18,55 14,46 16,34 21,27', 0, 0, { whole: 0.8 }); p.c(WH, '8,24* 23,24 26,33 28,44 34,55 36,66* 6,66*');
    p.move({ r: t * 11 - p.k('0:0 .25:26 .5:-6 .75:20 1:0'), at: [31, 38] }, () => p.a(FIN, tube('31,38,5 40,44,4.8 50,44,1.2*'), 0, 0, { open: [[30, 37, 5]] }));
    p.move({ r: t * 3 - 6, k: 0.88, at: [28, 25] }, () => { p.move({ y: toss }, () => p.a(DROP, oval(3, 7.6, 5.4, 5.4), 0, 1, { cast: 0 }).px(0, 4, '.ww/w', { w: X }, 1));
      p.a(WAVE, '1,17 4,13 11,11 18,7 27,7 34,12 37,19 35,26 28,30 18,29 8,26 3,22', 0, 1, { whole: 0.7 }); p.c(FIN, '18,0* 44,2* 44,34* 33,25 30,16 24,10', { b: 1 });
      p.a(WH, '2,20 7,18.4 14,18.4 19,20.4 20.4,24 17,27.4 9,27 4,24', 0, 0, { face: 1, cast: 0, noline: 1 }); p.px(2, 14, 'kwkk/kkkk/.kk.', { k: K, w: '#a0a8c0' });
      if (p.open) p.px(6, 20, 'kkkkkkkkkk/kwrrrrrwrk/.krrpprrk./..kkkkk..', { k: K, w: X, r: '#a02838', p: '#f07888' }); else p.px(4, 20, 'k..........kk/.kkk....kkk../....kkkk.....', { k: K });
      p.px(18, 22, 'kkkk/..../kkk.', { k: '#1840a0' }); eye(p, 21.5, 11.6, 'cool', '#68c8f8'); eye(p, 11.8, 11.6, 'coolf', '#68c8f8'); });
  };
  B.carillobster = (p) => { // Floepard: a leopard seal, spotted, reared up, with a pair of tusks it is very proud of
    const t = p.s();
    p.move({ r: t * 7, at: [54, 55] }, () => p.a(far(FIN), petal(55, 55, -100, 17, 5.4)).a(FIN, petal(55, 56, -46, 17, 5.6)));
    p.move({ r: -t * 7 - 3, at: [20, 40] }, () => p.a(far(FIN), tube('21,40,6 11,48,5.8 1,58,1.4*')));
    p.a(DEEP, '18,28 27,20 38,20 45,28 48,38 55,47 61,54 58,59 48,61 25,61 18,53 15,40', 0, 0, { whole: 0.8 }); p.c(WH, '6,30* 21,30 25,42 32,52 40,60 36,68* 6,68*'); for (const q of ['17,40 22,41 26,40', '18,46 24,48 29,47', '20,52 27,55 33,54']) p.line('#8898c0', q); spots(p, FIN, '40,30,2.4 44,38,2.4 37,36,1.8 49,47,2.4 42,44,1.6 53,53,1.8');
    p.move({ r: t * 8 + p.k('0:0 .25:-16 .45:8 .6:0'), at: [33, 42] }, () => p.a(FIN, tube('33,42,6.6 42,51,6.2 54,59,1.4*'), 0, 0, { open: [[32, 41, 6]] }));
    const j = p.open ? 24 : p.k('0:0 .38:0 .46:28 .54:0 .62:28 .7:0'); p.move({ r: 2, k: 0.94, at: [32, 26] }, () => {
      p.move({ r: -j, at: [31, 22] }, () => { p.a(WH, '1,17 12,17 24,17 34,19 37,26 32,32 21,32 10,28 3,24', 0, 0, { t: -0.5 }); if (j > 6) p.a(R('301020 581828 802838 a03848 a03848 a03848'), '8,19 9,6* 28,8* 33,20 32,26 20,27 10,24', 0, 0, { cast: 0 }).px(8, 17, 'w..w..w..w/ww.ww.ww.ww', { w: X }); });
      p.a(DEEP, '-3,15 0,10 9,9 16,4 26,1 36,5 42,13 42,24 46,31* 38,31 32,27 27,21 17,19 3,20', 0, 1, { whole: 0.7 }); p.c(WH, '-8,16* 6,15 17,16 26,19 30,25 26,30* -8,24*'); p.c(FIN, '22,-4* 48,0* 50,34* 38,27 34,14 28,6', { b: 1 }); spots(p, FIN, '28,18,1.6 25,4,1.4');
      p.px(1, 19, 'dmmk/dmmk/dmmk/dmmk/dmmk/dmk./.dmk/.dmk/.dk./..k.', IV, 1).px(10, 19, 'dlllmk/dlllmk/dlllmk/dlllmk/dlllmk/dlllmk/.dllmk/.dllmk/.dllmk/.dllk./..dlk./..dk../..k...', IV, 1); p.px(-1, 11, 'kwkkk/kkkkk/.kkk.', { k: K, w: '#8088a8' }); p.px(8, 15, 'k.k.k', { k: '#8898c0' });
      eye(p, 20, 8, 'glare', '#f8c030', '#f8e078'); eye(p, 9, 8, 'glaref', '#f8c030', '#f8e078'); });
  };
  // ---- the lions
  const LI = R('502810 a05828 d89048 f8c870 f8e8a8 f8f8d8'), LC = R('684020 b08850 e0c088 f8f0d0 f8f8f8 f8f8f8'), LF = as(R('103818 186830 30a040 68d050 b0f080 e0f8b8'), 'leaf'), WT = as(R('582008 a04808 d88010 f8b828 f8e060 f8f8b0'), 'leaf'), MANE = as(R('401808 803008 b86010 e09020 f8c040 f8e080'), 'leaf');
  const leaf = (p, r, x, y, a, l, w, o) => { const q = a * Math.PI / 180; p.a(r, petal(x, y, a, l, w), 0, 0, { cast: 0.6, whole: 0.7, ...o }); if (l > 8) p.line(r[2], `${x + Math.cos(q) * l * 0.3},${y + Math.sin(q) * l * 0.3} ${x + Math.cos(q) * l * 0.76},${y + Math.sin(q) * l * 0.76}`); return p; };
  const ring = (p, r, x, y, n, a0, a1, r0, l, w, o = {}) => { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (n - 1), q = a * Math.PI / 180, L = l * (i % 2 ? o.odd || 0.88 : 1) * p.k(o.flare || '0:1 .3:1.08 .7:1.08 1:1'), S = p.s(i * 0.13) * 4 + p.k('0:0 .15:14 .25:-14 .35:14 .45:-14 .55:9 .65:-5 .8:0') * (o.shake || 0); leaf(p, r, x + Math.cos(q) * r0 * (o.sq || 1), y + Math.sin(q) * r0, a + S, L, w); } };
  const tail = (p, l, k, r = LF) => { p.a(LI, p.whip(l, 16)); const [X0, Y0, A] = p.tip; return [X0, Y0, A, k, r]; };
  B.thatchet = (p) => { // a lion cub, bottom up, about to pounce on you
    const t = p.s(), wag = t * 11 + p.k('0:0 .12:20 .24:-16 .36:20 .48:-16 .6:20 .8:0'); p.move({ r: wag, at: [47, 38] }, () => { const [x, y, a] = tail(p, '46,40,2.6 52,35,2.3 54,27,2.1 51,20,1.8'); leaf(p, LF, x, y, -112 + a * 1.3, 13, 4.6); });
    p.a(far(LI), tube('40,47,5 44,54,3.6 41,58,3')).a(far(LI), oval(39, 59, 4.4, 2.2)); p.move({ x: p.k('0:0 .3:3 .45:3 .52:-4 .7:0') }, () => {
      p.a(far(LI), tube('20,54,3.6 11,58,3.2')).a(far(LI), oval(7, 58.6, 4.4, 2.6)); p.a(LI, '18,50 24,43 34,41 44,37 51,40 54,47 51,54 43,57 30,57 20,58', 0, 0, { whole: 0.8 }); p.c(LC, '16,57* 28,54 38,55 36,66* 14,66*');
      p.a(LI, tube('48,46,6.6 50,53,4.6 47,58,3.4'), 0, 0, { open: [[47, 44, 6]] }).a(LI, oval(45, 58.8, 5.4, 2.6)); toes(p, '40,58 43,59'); p.a(LI, tube('27,53,4.6 19,57,3.8'), 0, 0, { open: [[28, 52, 4]] }).a(LI, oval(14, 58.8, 5.6, 2.8)); toes(p, '9,58 12,59');
      if (p.back) { ring(p, LF, 22, 37, 5, -70, 238, 0.4, 11, 4.4); ring(p, LF, 22, 38, 8, -56, 268, 5, 10, 4.4); }
      ring(p, far(LF), 21, 40, 9, -70, 250, 9, 12.5, 4.6, { shake: 1 }); ring(p, LF, 21, 39, 9, -52, 232, 8.4, 10.6, 4.6, { shake: 1 });
      p.a(LI, oval(11, 28, 3.8)).a(LI, oval(31, 26, 4.6)).c(PINK, oval(31, 26.4, 2.4)); p.a(LI, '6,38 8,31 14,26 23,25 31,28 35,34 34,42 28,47 19,49 11,47 7,43', 0, 1, { whole: 0.6 }); p.a(LC, oval(13.6, 43, 6.4, 4.4), 0, 0, { face: 1, cast: 0, noline: 1 });
      p.px(10, 38, 'kwkkk/kkkkk/.kkk.', { k: '#602020', w: '#e09088' }); if (p.open) p.px(8, 42, 'kkkkkkkkk/kwrrrrrwk/.krrppk../..kkkk..', { k: K, w: X, r: '#a02838', p: '#f07888' }); else p.px(7, 41, '.....k...../k....k....k/.k..k.k..k./..kk...kk..', { k: '#502810' });
      eye(p, 22, 32, 'cub', '#38a030', '#70d050'); eye(p, 10, 32, 'cubf', '#38a030', '#70d050');
      p.move({ r: t * 5, at: [21, 28] }, () => { leaf(p, LF, 20, 29, -132, 10, 3.6); leaf(p, LF, 23, 29, -46, 11, 3.8); leaf(p, LF, 21.5, 30, -92, 13, 4); }); });
  };
  B.ricklord = (p) => { // lean, low and following something
    const t = p.s(), step = p.k('0:0 .3:5 .5:-5 .8:0'); p.ox += 1; p.move({ r: t * 7, at: [50, 38] }, () => { const [x, y, a] = tail(p, '49,38,2.4 55,33,2.1 60,36,1.9 61,42,1.6'); leaf(p, LF, x, y, 92 + a * 1.3, 13, 4.6); });
    p.a(far(LI), tube('45,44,5 49,51,3.6 45,58,3')).a(far(LI), oval(43, 59, 4.6, 2.2)); p.a(far(LI), tube('24,44,5 13,50,3.8 6,55,3')).a(far(LI), oval(4, 56.6, 4.6, 2.6)); toes(p, '0,57 3,57');
    p.a(LI, '18,38 27,33 35,37 44,33 52,36 55,43 51,49 41,48 31,51 21,51', 0, 0, { whole: 0.8 }); p.line(LI[2], '38,40 37,46').line(LI[2], '42,39 41,46');
    p.a(LI, tube('50,42,6.4 53,49,4.2 49,56,3.4'), 0, 0, { open: [[49, 41, 6]] }).a(LI, oval(47, 58.8, 5.4, 2.6)); toes(p, '42,58 45,59'); p.a(LI, tube('30,44,6 28,52,4.2 26,57,3.6'), 0, 0, { open: [[30, 42, 6]] }).a(LI, oval(23, 58.8, 5.8, 2.8)); toes(p, '18,58 21,59 24,59');
    p.move({ y: step * 0.4, x: step * 0.6, k: 0.94, at: [24, 40] }, () => { if (p.back) { ring(p, LF, 19, 27, 5, -70, 238, 0.4, 11, 4.6); ring(p, LF, 19, 28, 8, -56, 268, 5, 11, 4.6); }
      ring(p, far(LF), 21, 30, 9, -84, 222, 9, 17, 4.8, { odd: 0.74 }); ring(p, LF, 20, 30, 8, -84, 196, 8, 12.4, 4.6, { odd: 0.84 });
      p.a(LI, oval(12, 19, 3.2)).a(LI, oval(28, 18, 4)).c(PINK, oval(28, 18.4, 2)); p.a(LI, '6,29 9,22 16,18 25,19 31,24 32,31 28,37 19,39 10,37', 0, 1, { whole: 0.6 }); p.a(LC, '0,31 3,27 10,26 15,28 19,33 16,38 9,40 3,38', 0, 0, { face: 1, cast: 0 });
      p.px(3, 27, 'kkwkk/kkkkk/.kkk.', { k: '#602020', w: '#e09088' }); if (p.open) p.px(3, 31, 'kkkkkkkkkkk/kwrrrrrrwrk/.krrpprrrk./..kwrrwkk../...kkkk....', { k: K, w: X, r: '#a02838', p: '#f07888' }); else p.px(3, 32, '...k......../..k.k.....kk/.kw..kkkkk../.......w....', { k: '#502810', w: X });
      p.c(LI, '14,20* 21,20 18,27*', { t: -1 }); eye(p, 20, 23, 'glare', '#58c838', '#a0f060'); eye(p, 9, 23, 'glaref', '#58c838', '#a0f060'); p.px(26, 32, 'kkkk/..../.kkk', { k: '#a05828' }); });
  };
  B.barnemoth = (p) => { // Reapride: harvest king, sitting for a portrait and expecting a good one
    const t = p.s(), toss = p.k('0:0 .2:-7 .4:6 .6:-3 .85:0'); p.ox -= 1; p.move({ r: t * 6, at: [48, 56] }, () => { const [x, y, a] = tail(p, '44,56,3 54,56,2.6 59,49,2.3 58,42,2'); leaf(p, WT, x, y, -100 + a, 14, 4).a(LF, petal(x, y, -50 + a, 11, 3.6)).a(LF, petal(x, y, -148 + a, 10, 3.4)); });
    p.a(LI, '20,38 32,34 42,40 49,49 49,57 40,60 22,60 17,50', 0, 0, { whole: 0.8 }); p.a(LI, oval(43, 52.5, 8, 7.6), 0, 0, { open: [[42, 46, 6]] }).a(LI, oval(37, 58.6, 6.6, 2.8)); toes(p, '31,58 34,59'); p.a(far(LI), tube('15,44,5 13,52,4.2 12,57,3.6')).a(far(LI), oval(10, 58.4, 5, 2.8)); toes(p, '6,58 9,58');
    p.a(LI, tube('25,43,6.6 24,52,5 23,57,4.4')).a(LI, oval(20, 58.6, 6.2, 3)); toes(p, '14,58 17,59 20,59'); p.move({ r: toss + p.s(0.25) * 1.5, at: [21, 38] }, () => {
      for (const [x, y, a, l] of [[13, 36, 112, 14], [20, 38, 96, 16], [27, 37, 78, 15], [33, 34, 60, 13]]) leaf(p, far(MANE), x, y, a, l, 4.8); for (const [x, y, a, l] of [[16, 34, 104, 13], [23, 36, 86, 14], [30, 34, 68, 12]]) leaf(p, MANE, x, y, a, l, 4.6);
      if (p.back) { ring(p, MANE, 21, 20, 6, -70, 238, 0.4, 13, 5); ring(p, MANE, 21, 22, 10, -56, 270, 8, 14, 5); }
      ring(p, far(MANE), 21, 22, 13, -96, 236, 12, 18, 5, { odd: 0.8, flare: '0:1 .25:.9 .42:1.16 .7:1.1 1:1' }); ring(p, WT, 21, 22, 11, -88, 212, 10.4, 13.4, 4.8);
      p.a(LI, oval(10, 11, 3.6)).a(LI, oval(31, 10, 4.4)).c(PINK, oval(31, 10.4, 2.2)); p.a(LI, '6,22 8,14 15,10 26,10 33,14 35,22 33,29 27,34 18,36 10,33', 0, 1, { whole: 0.6 }); p.a(LC, '5,26 9,22 16,22 22,24 23,30 18,36 13,40* 8,35 5,30', 0, 0, { face: 1, cast: 0 });
      p.px(9, 21, 'kkwkkk/kkkkkk/.kkkk.', { k: '#602020', w: '#e09088' }); if (p.open) p.px(7, 26, 'kkkkkkkkkkkkk/kwrrrrrrrrwrk/.krrrppprrrk./..kwrrrrwkk../...kkkkkk....', { k: K, w: X, r: '#a02838', p: '#f07888' }); else p.px(6, 25, '.....k......./.....k......./..kkk.kk...k./.k..w...kkkw.', { k: '#502810', w: X });
      p.c(LI, '15,11* 22,11 19,19*', { t: -1 }); eye(p, 23, 16, 'glare', '#f8a020', '#f8d060'); eye(p, 10, 16, 'glaref', '#f8a020', '#f8d060'); });
  };
})(globalThis.GK = globalThis.GK || {});

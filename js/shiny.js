// The other colours. Every Glim has a second coat, and one wild one in a few hundred is wearing it.
// Nothing is drawn twice: a creature is made of ramps (js/ink.js), and here each ramp is exchanged for another before the picture is put down, so light, shade and line all stay as they were painted.
// Written with a star after the name: 'kilnub*' is the same species as 'kilnub' everywhere, and only the paint knows the difference.
(function (G) {
  G.LUCK = 1 / 512; G.LUCKY = 1 / 100; // a wild one, and one that somebody gives you or that there is only one of
  // three colours each, as hue, saturation, lightness: the coat, whatever it wears on top of that, and the small things. Then the colour its fire burns
  const LOOK = {
    noir: [[252, 0.34, 0.27], [44, 0.92, 0.62], [352, 0.8, 0.55], 280], pearl: [[228, 0.42, 0.88], [338, 0.72, 0.68], [44, 0.9, 0.62], 330], reef: [[176, 0.72, 0.5], [10, 0.88, 0.66], [48, 0.9, 0.8], 190], royal: [[266, 0.62, 0.55], [152, 0.62, 0.66], [46, 0.92, 0.62], 285],
    sakura: [[340, 0.78, 0.78], [348, 0.6, 0.36], [140, 0.4, 0.62], 330], solar: [[45, 0.94, 0.6], [192, 0.7, 0.42], [0, 0.78, 0.55], 200], mint: [[158, 0.55, 0.74], [292, 0.42, 0.44], [40, 0.9, 0.7], 160], ruby: [[352, 0.76, 0.47], [40, 0.62, 0.86], [44, 0.9, 0.55], 350],
    cobalt: [[218, 0.8, 0.5], [30, 0.96, 0.6], [200, 0.8, 0.82], 205], lime: [[82, 0.74, 0.58], [276, 0.5, 0.48], [330, 0.8, 0.7], 95], rose: [[14, 0.62, 0.74], [186, 0.5, 0.34], [44, 0.86, 0.66], 20], abyss: [[232, 0.55, 0.32], [184, 0.92, 0.62], [312, 0.8, 0.66], 185],
    copper: [[22, 0.68, 0.5], [170, 0.52, 0.55], [48, 0.7, 0.82], 165], lilac: [[262, 0.66, 0.79], [50, 0.94, 0.68], [200, 0.7, 0.6], 270], jade: [[152, 0.58, 0.42], [46, 0.92, 0.62], [6, 0.78, 0.6], 140], frost: [[198, 0.78, 0.78], [226, 0.62, 0.38], [330, 0.7, 0.8], 200],
    neon: [[314, 0.74, 0.55], [182, 0.86, 0.58], [54, 0.95, 0.66], 310], silver: [[216, 0.18, 0.72], [354, 0.76, 0.52], [44, 0.9, 0.6], 210], lava: [[14, 0.2, 0.25], [18, 0.96, 0.56], [48, 0.96, 0.66], 30], dusk: [[288, 0.42, 0.42], [22, 0.92, 0.68], [190, 0.6, 0.7], 300],
    honey: [[36, 0.82, 0.66], [18, 0.56, 0.32], [160, 0.5, 0.6], 40], ghost: [[150, 0.38, 0.8], [260, 0.44, 0.5], [340, 0.7, 0.72], 140], ocean: [[204, 0.74, 0.44], [164, 0.6, 0.72], [44, 0.92, 0.68], 180], wine: [[330, 0.56, 0.36], [34, 0.76, 0.76], [180, 0.44, 0.56], 335],
  };
  // who wears which. Anybody not on the list gets whichever is furthest from what it already wears
  const CHOSEN = {}; G.COATS = (text) => { const l = text.trim().split(/\s+/); for (let i = 0; i < l.length; i += 2) CHOSEN[l[i]] = l[i + 1]; };
  G.COATS(`
kilnub abyss belbrine lava thatchet pearl rushlin neon puddlark rose pennip ghost cobblet ocean sootmoth abyss geodger honey ocarowl silver surfleece rose heathhog ghost
gloamaw solar milestoat copper drumbee abyss scuttlenut frost pennyfox ocean mushamble ghost quillbat mint barkhound pearl bulbeetle abyss mittenkin ruby eiderdrake copper skarnling ocean
coffinch solar stalagmole lime saltamander reef whirligust cobalt cactoad neon dialtoise pearl glassowary lava slagsnail jade jarling honey anchorite lime barnaclown abyss kelpony sakura
gullible ruby blanktern dusk brazern frost octern lava huskern royal pagodern jade skytern dusk lustern lime nocturn honey mirelune ruby anvilisk solar vanehart rose
canopaw royal glacetus lava mirazelle reef knellusa solar matchkin frost epistrel neon hourhare noir parasable honey ribbubble rose tussvole ghost dewdart wine muddlin silver
otterly reef bitterush pearl fendeer honey eelumen copper reedrake sakura willowick rose nixlily lava bogre royal clinket pearl terradillo silver pugnace ocean robrick ghost
coalt lilac smoulverine frost porcelynx dusk giraflue cobalt kilndrake ocean golemug copper flueghast lime phoenash pearl huffin solar glidget cobalt gorsehopper lilac scrabbit dusk
beaconda frost albastorm honey thistledonk copper foghornbill solar griffluff ocean nimbuwyrm lava banshriek ruby menhurl lime magpence solar hamstack noir trundlebug lilac tollgander royal
gobblestone abyss scaredycrow cobalt raccoin copper llamplight ocean tolltroll sakura hollowjack ghost glimmicorn abyss hoardling rose spindoily solar knockwood pearl possember neon antler frost
wherewolf lava nightinglow lime panthicket rose timbeaver silver rustlewyrm frost pageist jade entwig pearl glimfae reef snowslump ruby flurrimp lava lemmidrop silver yetiny dusk
rimewyrm honey wintergeist ruby avalumph lime auroryx copper ossikit reef urnest wine crypfin ruby torchimp jade ossidrake cobalt knightshade honey mimichest ocean gargrowl ruby
scorchion frost dustdevling noir saltling neon scarabask pearl dunewyrm silver mummirage cobalt djinnger ocean riddlynx noir geckiln pearl bottlimp copper cullet lava marblob neon
prismadrake solar reflectre lime slagolem lilac pegaglass noir merpup silver krillowatt cobalt cuddlefish jade coralimp rose leviathimble lava ghostern mint sirenade cobalt krakelp neon
snapdragoon royal ribbeth wine hobthimble abyss duskerie jade gingerbeast ocean talewing ruby briardrake noir spindelle lime grandmawl copper hydrangia lava jellabra solar hippolance jade
gargill reef puffoon abyss squidire lime axolord cobalt nautilord noir wraithelmina wine tritonne abyss mantarchy lava eggnite frost cerbasalt neon candlewight mint geyserpent wine
pitayrex ghost opalatrice reef calderagon frost wyrmraith cobalt forgetaur silver fenrisk lime nimbull solar kitewyrm wine hailfellow royal boltergeist abyss beanstalker dusk cawmulus lime
fulgurwyrm noir valkyrine neon cumulossus royal quetzalux wine cometot ruby moonster noir meteorc mint slumbermare solar orryx rose nebulotus jade andromedrake honey constellion copper
astronaught wine lullabyss solar`);

  const hsl = (c) => { const [a, b, d] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255), x = Math.max(a, b, d), n = Math.min(a, b, d), l = (x + n) / 2, e = x - n; return [e ? ((x === a ? (b - d) / e + 6 : x === b ? (d - a) / e + 2 : (a - b) / e + 4) * 60) % 360 : 0, e ? e / (1 - Math.abs(2 * l - 1)) : 0, l]; };
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), hex = (h, s, l) => { h = ((h % 360) + 360) % 360; l = cl(l); s = cl(s); const k = (n) => { const q = (n + h / 30) % 12, v = l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(q - 3, 9 - q, 1)); return Math.round(v * 255).toString(16).padStart(2, '0'); }; return '#' + k(0) + k(8) + k(4); };
  const turn = (a, b) => ((b - a + 540) % 360) - 180, apart = (a, b) => Math.abs(turn(a, b));
  const base = (r) => hsl(r[3]), hot = (r) => r.blaze; // the middle of a ramp says what colour a thing is
  const chroma = ([, s, l]) => s * (1 - Math.abs(2 * l - 1));

  const root = {}, home = (sp) => { if (!Object.keys(root).length) for (const k in G.SPECIES) if (G.SPECIES[k].grow) root[G.SPECIES[k].grow[0]] = k; for (const k in G.RADIANT) root['r_' + k] = k; while (root[sp]) sp = root[sp]; return sp; };
  // look at the creature once, standing still: which colours it is made of, and how much of each
  const plans = {}; const plan = (sp) => (plans[sp] ??= (() => {
    const seen = new Map(); G.plotBeast(sp, { tally: seen }); const groups = [], add = (h, n, c, l) => { const g = groups.find((q) => apart(q.h, h) < 26); if (g) { g.h += turn(g.h, h) * n / (g.n + n); g.c = (g.c * g.n + c * n) / (g.n + n); g.l = (g.l * g.n + l * n) / (g.n + n); g.n += n; } else groups.push({ h, n, c, l }); }; let grey = 0, gl = 0;
    for (const [r, n] of [...seen].sort((a, b) => b[1] - a[1])) { if (hot(r)) continue; const q = base(r.near || r), c = chroma(q); if (c < 0.13) { grey += n; gl += q[2] * n; } else add(q[0], n, c, q[2]); }
    groups.sort((a, b) => b.n - a.n); const all = groups.reduce((n, g) => n + g.n, 0) + grey, pale = grey > all * 0.45; // a white or a black creature: its grey is its coat
    const fam = home(sp), first = fam === sp ? null : plan(fam); let look = CHOSEN[sp] || CHOSEN[fam] || first?.look;
    if (!look) { const m = pale ? { h: 0, c: 0, l: gl / grey } : groups[0] || { h: 0, c: 0, l: 0.5 }, two = groups[pale ? 0 : 1], salt = [...sp].reduce((n, c) => (n * 33 + c.charCodeAt(0)) >>> 0, 5); let best = -1; for (const [i, k] of Object.keys(LOOK).entries()) { const [A, B] = LOOK[k], dc = Math.abs(chroma(A) - m.c), far = (m.c > 0.1 ? apart(A[0], m.h) / 180 : 0.5) * 1.1 + Math.abs(A[2] - m.l) * 0.7 + dc * 0.3 + (two ? apart(B[0], two.h) / 180 * 0.45 : 0) + ((salt >> (i % 13)) % 7) * 0.07; if (far > best) { best = far; look = k; } } }
    return { look, groups, pale, gl: gl / (grey || 1) };
  })());
  G.coatOf = (sp) => plan(sp).look; G.planOf = plan; G.LOOKS = LOOK;
  const dyed = new Map(); // ramp, for each look and place: the ramp instead
  G.dye = (sp, r) => {
    const P = plan(sp), near = r.near || r, q = base(near), c = chroma(q), T = LOOK[P.look]; let to, from, k;
    if (hot(r)) { k = 'f'; } else if (c < 0.13) { if (!P.pale) { k = 'n'; } else k = 0; } else { let i = 0, best = 1e9; P.groups.forEach((g, j) => { const d = apart(g.h, q[0]) - (j ? 0 : 4); if (d < best) { best = d; i = j; } }); k = Math.min(2, i + (P.pale ? 1 : 0)); from = P.groups[i]; }
    const id = P.look + k + (from ? Math.round(from.l * 20) + ',' + Math.round(from.h) : Math.round(P.gl * 20)); let m = dyed.get(r); if (!m) dyed.set(r, (m = {})); if (m[id]) return m[id];
    let f; if (k === 'f') { const H = T[3]; f = ([h, s, l]) => [H + turn(38, h) * -0.45, Math.min(1, s * 0.96), l]; } // fire of another colour, but still brightest in the middle
    else if (k === 'n') f = ([h, s, l]) => [T[0][0], l > 0.78 ? Math.min(0.5, s + 0.16) : Math.min(0.3, s + 0.1), l]; // whites and greys only catch a little of it
    else { const [H, SA, L] = T[k], bl = k === 0 && P.pale && c < 0.13 ? P.gl : from ? from.l : q[2], bh = from ? from.h : q[0], bc = from ? Math.max(0.2, from.c) : 0.2, mv = L - bl; f = ([h, s, l]) => { const room = l > bl ? (1 - l) / (1 - bl + 0.001) : l / (bl + 0.001), nl = cl(l + mv * Math.min(1, room * 1.02)); return [H + cl(turn(bh, h), -40, 40) * 0.55 + (l < bl ? turn(H, 262) * 0.14 : turn(H, 50) * 0.1) * Math.min(1, Math.abs(l - bl) * 2), cl(SA * cl(0.62 + 0.4 * s / (bc + 0.3), 0.6, 1.12) * (l > 0.93 ? 0.8 : 1)), nl]; }; }
    const v = Array.from(r, (x) => hex(...f(hsl(x)))); if (k !== 'f') v[0] = hex(...(([h, s, l]) => [h, s, Math.min(l, 0.13)])(hsl(v[0]))); v.tex = r.tex; v.coat = r.coat; v.rag = r.rag; return (m[id] = v);
  };

  // ---------- the star after the name
  const bare = (sp) => (typeof sp === 'string' && sp.endsWith('*') ? sp.slice(0, -1) : sp); G.bare = bare;
  const plot = G.plotBeast; G.plotBeast = (sp, o = {}) => (sp.endsWith('*') ? plot(bare(sp), { ...o, dye: bare(sp) }) : plot(sp, o));
  for (const k of ['gait', 'inkSize', 'types', 'owns', 'punch', 'actFor', 'lead', 'pose', 'recover', 'landed', 'soars', 'muzzle', 'span', 'tall']) { const f = G[k]; if (f) G[k] = (sp, ...a) => f(bare(sp), ...a); }
  for (const k in G.ACT) { const f = G.ACT[k]; G.ACT[k] = (q, pow, sp) => f(q, pow, bare(sp)); }
  const fxs = G.drawFx; G.drawFx = (x, move, t, layer, d, sp) => fxs(x, move, t, layer, d, bare(sp));
  for (const k of [...Object.keys(G.SPECIES), ...Object.values(G.RADIANT).map((R) => R.id)]) { Object.defineProperty(G.SPECIES, k + '*', { value: G.SPECIES[k], enumerable: false }); for (const s of [G.FLOATS, G.INKBIG]) if (s.has(k)) s.add(k + '*'); }
  // the glitter as one steps into the light: stars thrown out in a ring, twice. t runs from 0 to about 1.2, and k says how big it is
  G.glitter = (put, x, y, t, k = 1) => { for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const u = (t - r * 0.22) / 0.85; if (u <= 0 || u >= 1) continue; const a = i / 9 * 6.283 + r * 0.35, d = (12 + 34 * (1 - (1 - u) ** 2)) * k * (r ? 0.7 : 1), X = Math.round(x + Math.cos(a) * d), Y = Math.round(y + Math.sin(a) * d * 0.85), s = Math.round((1 - u) * 4 * (i % 2 ? 0.7 : 1)), c = ['#fff6b0', '#ffe060', '#ffffff'][(i + r) % 3]; put(X - s, Y, s * 2 + 1, 1, c); put(X, Y - s, 1, s * 2 + 1, c); put(X - (s >> 1), Y - (s >> 1), (s >> 1) * 2 + 1, (s >> 1) * 2 + 1, c); put(X, Y, 1, 1, '#ffffff'); } };
  // and now and then afterwards, one or two that come and go
  G.twinkles = (put, x, y, w, h, t) => { for (let i = 0; i < 4; i++) { const u = (t * 0.42 + i * 0.27) % 1, n = Math.floor(t * 0.42 + i * 0.27) + i * 17, s = Math.round(Math.sin(Math.min(1, u * 2.2) * Math.PI) * 3), X = Math.round(x + (((n * 73) % 100) / 100 - 0.5) * w), Y = Math.round(y - ((n * 41) % 100) / 100 * h); if (s < 1) continue; put(X - s, Y, s * 2 + 1, 1, '#ffe98a'); put(X, Y - s, 1, s * 2 + 1, '#ffe98a'); put(X, Y, 1, 1, '#ffffff'); } };
})(globalThis.GK = globalThis.GK || {});

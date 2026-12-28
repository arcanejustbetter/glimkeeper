// Overworld, battle screen, menus, saving. Rules live in battle.js, words in story.js.
{
  const G = globalThis.GK, $ = (i) => document.getElementById(i), T = 16; let W = 240, H = 208, pc = false, low = false; // the picture's size in game pixels; `fit` sets it from the window
  const cv = $('cv'), cx = cv.getContext('2d', { willReadFrequently: true }); cx.imageSmoothingEnabled = false;
  const half = Object.assign(document.createElement('canvas'), { width: W, height: H }), hx = half.getContext('2d');
  const KEY = 'glimkeeper-save-1', DIR = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), pick = (a) => a[Math.floor(Math.random() * a.length)];
  const fx = G.audio.fx;
  let S = null, mode = 'title', busy = false, held = [], walk = null, step = 0, motes = [], clock = 0, last = 0, press = null, seenBy = null, B = null, scene = null, mend = null;
  const wait = (ms) => new Promise((r) => (G.fast ? r() : setTimeout(r, ms)));
  const show = (id, on = true) => { $(id).hidden = !on; };

  // ---------- saving ----------
  const fresh = () => ({ v: 1, map: 'keeper', x: 5, y: 5, dir: 'u', party: [], roost: [], bag: {}, shells: 40, flags: {}, seen: {}, got: {}, been: {}, home: 'roost', tide: 0, lamps: 1, land: 2, four: 1, types: 3, fog: {}, shine: {} });
  // Nudge used to come along on top of four chosen moves. Whoever had chosen fewer keeps it as one of the four
  const four4 = (s) => { if (!s.four) for (const m of [...s.party, ...s.roost]) if (m.set?.length && m.set.length < 4 && !m.set.includes('nudge')) m.set.push('nudge'); s.four = 1; };
  const heal1 = (s) => { [...s.party, ...s.roost].forEach(G.unkindle); four4(s); if (s.types !== 3) for (const m of [...s.party, ...s.roost]) { G.retype(m); m.hp = Math.min(m.hp, G.stats(m).hp); } s.types = 3; // 2: earth and stone went their own ways. 3: moves that suit the body
    if (!s.fog) { s.fog = {}; for (const k in s.been || {}) s.fog[k] = 'all'; } s.shine ??= {};
    if (s.me) s.me = G.me.tidy(s.me); s.been ??= { saltmere: 1, ...(s.flags.marsh || s.flags.k_dot || s.flags.k_abel || s.flags.k_tamsin ? { marsh: 1 } : {}), ...(s.flags.marsh ? { hollow: 1 } : {}), ...(s.flags.hollow ? { gale: 1 } : {}) }; s.home ??= 'roost'; s.tide ??= 0; if (s.flags.starter && !s.lamps) s.bag.lamp = (s.bag.lamp || 0) + 10; s.lamps = 1; for (const k of G.PRIZES) if (s.flags[G.ITEMS[k].from] && !s.flags['z_' + k]) { s.flags['z_' + k] = 1; s.bag[k] = (s.bag[k] || 0) + G.ITEMS[k].gift; } /* beaten before they had lamps to give */ if (s.land !== 2) { s.land = 2; if (!G.MAPS[s.map].inside) Object.assign(s, { map: G.MAPS[s.home] ? s.home : 'roost', x: 5, y: 5, dir: 'u' }); } return s; }; // the world grew: anyone left standing in a field wakes up at their Roost
  const brighter = () => say('', `Your Glims can burn brighter now: up to level ${G.cap()}.`);
  // // older saves
  const save = () => { if (!S || mode === 'battle' || mode === 'evolve') return false; crew(); try { localStorage.setItem(KEY, JSON.stringify(S)); G.account?.saved(); return true; } catch (e) { return false; } };
  const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); return s?.v === 1 && G.MAPS[s.map] ? heal1(s) : null; } catch (e) { return null; } };
  const has = (f) => !!S.flags[f]; G.cap = () => (S ? G.limit(has)[1] : G.TOP); G.why = () => G.limit(has)[2];
  const opt = (() => { try { return JSON.parse(localStorage.getItem('glimkeeper-options')) || {}; } catch (e) { return {}; } })(), keep = () => { try { localStorage.setItem('glimkeeper-options', JSON.stringify(opt)); } catch (e) {} }; // choices about this device, not this save

  // ---------- map helpers ----------
  const map = () => G.MAPS[S.map];
  const tileAt = (x, y) => { const c = map().t[y]?.[x]; if (c === 'G') return has(map().gates?.[x + ',' + y] || map().gate) ? ':' : c; return c === '1' ? (S.tide ? '~' : 's') : c === '2' ? (S.tide ? 's' : '~') : c; };
  const byMap = {}; G.PEOPLE.forEach((p) => (byMap[p.m] ??= []).push(p));
  const folk = () => (byMap[S.map] || []).filter((p) => !p.hide?.(has) && !G.tale.acting(p.id)).map((p0) => { const p = G.tale.where(p0), mv = p.moved && has('k_' + p.id); return { ...p, ref: p0, x: mv ? p.moved[0] : p.x, y: mv ? p.moved[1] : p.y, dir: p.face || p.dir }; });
  const things = () => G.PICKUPS.filter((i) => i[0] === S.map && !has('i_' + i.slice(0, 3)) && (!i[5] || has(i[5])));
  const blocked = (x, y) => { const c = tileAt(x, y); return !c || G.SOLID.has(c) || folk().some((p) => p.x === x && p.y === y) || G.tale.solid(x, y); };
  // Old lights: one in a thousand for each wild Glim that appears, tripled once every ordinary kind here is befriended.
  const locals = (m) => G.MAPS[m].wild.map((w) => w[0]);
  G.odds = (m) => 0.001 * (locals(m).every((k) => S.got[k]) ? 3 : 1) * (S.bag.oldcharm ? 2 : 1); const shinier = () => (S.bag.shinycharm ? 2 : 1); // the charms: js/roost.js has the seller
  const omen = () => { const at = S.map; setTimeout(() => { if (S.map !== at || mode !== 'walk') return; fx('omen'); $('place').textContent = 'Something old is awake here'; $('place').classList.add('on'); clearTimeout(enter.t); enter.t = setTimeout(() => $('place').classList.remove('on'), 4200); }, G.fast ? 0 : 1900); };
  const spawn = (n) => {
    const M = map(); if (!M.wild) return;
    const spots = [], people = new Set(folk().map((p) => p.x + ',' + p.y)); M.t.forEach((r, y) => [...r].forEach((c, x) => { if (G.GRASS.has(c) && !people.has(x + ',' + y) && Math.abs(x - S.x) + Math.abs(y - S.y) > 4) spots.push([x, y]); }));
    let calling = M.rare && !S.got[M.rare] && has('aw_' + S.map) && !motes.some((m) => m.rare); // found once, it stays until befriended
    while (n-- > 0 && spots.length) {
      const [x, y] = spots.splice(Math.floor(Math.random() * spots.length), 1)[0], rare = calling || (M.rare && !S.got[M.rare] && !motes.some((m) => m.rare) && Math.random() < G.odds(S.map) * Math.min(1, 10 / (M.motes || 10))); calling = false;
      if (rare) { motes.push({ shiny: Math.random() < G.LUCKY * shinier(), x, y, fx: x, fy: y, sp: M.rare, lvl: 0 | Math.min(G.TOP, 4 + Math.max(...M.wild.map((w) => w[3]))), t: 1, rare: 1 }); S.flags['aw_' + S.map] = 1; omen(); continue; }
      const bagged = M.wild.flatMap((w) => Array(w[1]).fill(w)), odd = Math.random(), lucky = M.rares?.[Math.floor(odd / G.RARE)], w = lucky ? [lucky[0], 1, lucky[1], lucky[2]] : pick(bagged); // each rare has its own one in twenty
      motes.push({ shiny: Math.random() < G.LUCK * shinier(), x, y, fx: x, fy: y, sp: w[0], lvl: Math.min(G.TOP, lucky ? w[2] + Math.floor(Math.random() * 3) : G.wildLevel(S.map, x, y, w[2], w[3])), t: Math.random() * 2 });
    }
  };
  const enter = (m, x, y, quiet) => {
    const old = S.map; Object.assign(S, { map: m, x, y }); if (!G.MAPS[m].inside) S.been[m] = 1; walk = null; motes = []; spawn(map().motes || 0); G.PEOPLE.forEach((p) => delete p.face); G.tale.entered(); G.mini.see(S, W / T, H / T);
    amb = sky().slice(); beam = { r: 0, d: Math.PI / 2, l: Math.PI, u: -Math.PI / 2 }[S.dir]; G.audio.place(m);
    fit(); if (!quiet && old !== m) { $('place').textContent = map().n; $('place').classList.add('on'); clearTimeout(enter.t); enter.t = setTimeout(() => $('place').classList.remove('on'), 1700); }
    save();
  };
  // Going somewhere: cover what you are leaving, change over out of sight, then show what you have come to.
  let shift = null; const passTo = async (m, x, y, how) => {
    if (G.fast || S.map === m && !how) return enter(m, x, y);
    const to = G.MAPS[m], was = busy, fly = !still && how?.fly, kind = still ? 'fade' : fly ? 'fly' : how || (to.inside || map().inside ? 'door' : 'road'), T0 = fly ? [1.7, 1.5, 1.7] : kind === 'door' ? [0.3, 0.06, 0.34] : kind === 'fade' ? [0.2, to.inside ? 0.05 : 0.6, 0.25] : [0.45, 0.52, 0.48], k = S.quick ? 0.6 : 1, until = async (p) => { while (shift.p < p) await wait(16); };
    busy = true; $('place').classList.remove('on'); shift = { kind, p: 0, T: T0.map((v) => v * k), dir: S.dir, mood: to.mood, name: kind === 'door' ? '' : to.n, t: 0, ...(fly ? { im: (t) => G.live(fly, t, 0, 1), him: mine2() } : {}) }; fx(kind === 'door' ? 'door' : fly ? 'gale' : 'pass');
    await until(1); enter(m, x, y, !!shift.name); await until(3); shift = null; busy = was;
  };
  const mine2 = () => { if (S.me) return G.me.small(S.me, 'd', 0); const img = G.person(G.HERO, 'd', 0); return { img, x: img.width >> 1, y: img.height }; };
  const drawShift = (dt) => {
    const Q = shift, i = Math.min(2, Math.floor(Q.p)); Q.t += dt; if (Q.p < 3) Q.p = Math.min(i + 1, Q.p + dt / Q.T[i]); const into = Math.min(1, Q.p), held = Math.max(0, Math.min(1, Q.p - 1)), away = Math.max(0, Q.p - 2), sign = into < 1 ? 0 : away > 0 ? 1 - Math.min(1, away * 3) : Math.min(1, held * 3.2);
    if (Q.kind === 'fly') G.mini.sky(cx, W, H, Q, eye); else if (Q.kind === 'fade') { cx.globalAlpha = away > 0 ? 1 - away : into; cx.fillStyle = '#0c0818'; cx.fillRect(0, 0, W, H); cx.globalAlpha = 1; } else if (Q.kind === 'road' || Q.kind === 'sail') G.sweep(cx, W, H, into, away, Q.kind === 'sail' && !away ? 'sea' : Q.mood, Q.kind === 'sail' ? 'r' : Q.dir, Q.t); else { const v = away > 0 ? away : 1 - into; G.iris(cx, W, H, away > 0 ? v * v : 1 - (1 - v) ** 2, eye[0], eye[1], Q.kind === 'light'); }
    if (Q.name && sign > 0 && Q.kind === 'fly') { cx.save(); cx.translate(0, Math.round(H * 0.2)); G.placard(cx, W, H, Q.name, sign, Q.mood); cx.restore(); } else if (Q.name && sign > 0) { if (Q.kind === 'light') { cx.fillStyle = '#2a1440'; cx.fillRect(0, (H >> 1) - 22, W, 40); } G.placard(cx, W, H, Q.name, sign, Q.kind === 'sail' && !away ? 'sea' : Q.mood); }
  };
  const isLit = () => map().lit && has(map().lit);

  // ---------- talking ----------
  const tap = () => new Promise((r) => { if (G.fast) return r(); press = () => { press = null; r(); }; });
  // the head and shoulders of whoever is talking, cut from their large figure
  const mugs = {}; const mug = (name) => {
    if (!name || G.fast) return ''; const p = folk().find((q) => q.n === name && (q.look || q.mon)) || G.tale.look(name) || G.PEOPLE.find((q) => q.n === name && q.look); if (!p) return ''; const id = p.mon || p.look.join() + p.id; if (mugs[id]) return mugs[id];
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 44; c.height = 40; x.imageSmoothingEnabled = false; if (p.mon) { const i = G.live(p.mon, 0, 0, 1); x.drawImage(i, 22 - (i.width >> 1), Math.max(0, 40 - i.height)); } else { const f = G.figure(p.look, G.wayOf(p.look, p.id), { lead: /^(Warden|Lamplord)/.test(name) }); const d = f.getContext('2d').getImageData(0, 0, f.width, f.height).data; let y0 = 0; while (y0 < f.height && !d.subarray(y0 * f.width * 4, (y0 + 1) * f.width * 4).some((v, i) => i % 4 === 3 && v)) y0++; let l = f.width, r = 0; for (let y = y0; y < y0 + 26; y++) for (let q = 0; q < f.width; q++) if (d[(y * f.width + q) * 4 + 3]) { l = Math.min(l, q); r = Math.max(r, q); } x.drawImage(f, 22 - ((l + r) >> 1), Math.max(0, 2) - y0); }
    return (mugs[id] = `<img class="mug" alt="" src="${c.toDataURL()}">`);
  };
  const say = async (name, ...lines) => {
    show('dlg'); const pic = mug(name); $('dlg').classList.toggle('faced', !!pic);
    for (const t of lines) {
      $('dlg').innerHTML = `${name ? `<b>${esc(name)}</b>` : ''}${pic}<p></p><i class="more" hidden></i>`; const p = $('dlg').querySelector('p');
      if (!G.fast) { let skip = false; press = () => { skip = true; }; for (let i = 1; i <= t.length && !skip; i += opt.brisk ? 6 : 2) { p.textContent = t.slice(0, i); await wait(18); } }
      p.textContent = t; $('dlg').lastElementChild.hidden = false; await tap(); fx('tap');
    }
    show('dlg', false);
  };
  const ask = (name, text, opts) => new Promise((r) => {
    show('dlg'); const pic = mug(name); $('dlg').classList.toggle('faced', !!pic); $('dlg').innerHTML = `${name ? `<b>${esc(name)}</b>` : ''}${pic}<p>${esc(text)}</p><div class="opts${opts.some((o) => o.length > 13) ? ' long' : ''}">${opts.map((o) => `<button>${esc(o)}</button>`).join('')}</div>`;
    const b = [...$('dlg').querySelectorAll('button')]; b.forEach((e, i) => (e.onclick = (v) => { v.stopPropagation(); fx('tap'); show('dlg', false); r(i); })); b[0].focus({ preventScroll: true });
  });
  let fated = null; const lucky = (m, on) => { if (on) m.shiny = 1; return m; }, skin = G.skin; // a shiny one keeps its colours for good, whatever it grows into
  const give = (it, n) => { S.bag[it] = (S.bag[it] || 0) + n; };
  const healAll = () => S.party.concat(S.roost).forEach((m) => (m.hp = G.stats(m).hp));

  // The API that story.js talks to
  const api = {
    say, ask, has, give, prize: (k) => prize(k), val: (f, v) => (v === undefined ? S.flags[f] : (S.flags[f] = v)), met: (sp) => !!S.got[sp], count: (it) => S.bag[it] || 0, tide: () => { S.tide ^= 1; fx('lamp'); }, set: (f) => { S.flags[f] = 1; save(); }, shells: (n) => { S.shells += n; },
    owns: (sp) => S.party.concat(S.roost).some((m) => m.sp === sp),
    join: (sp, lvl) => { const m = typeof sp === 'string' ? G.make(sp, lvl) : sp; if (typeof sp === 'string' && (fated ? fated === sp : Math.random() < G.LUCKY)) m.shiny = 1; if (!m.shiny) delete m.shiny; else (S.shine ??= {})[m.sp] = 1; m.hp = Math.max(1, m.hp); S.got[m.sp] = S.seen[m.sp] = 1; (S.party.length < 4 ? S.party : S.roost).push(m); return m; },
    fight: (team, kind, name, smart) => { const up = Math.max(0, Math.max(...S.party.map((m) => m.lvl)) - G.cap()) + (smart || kind === 'boss' ? G.wary(S.party, kind === 'boss') : 0); return battle(team.map(([s, l]) => G.make(s, Math.min(G.TOP + 4, l + up))), kind, name, smart); }, // a team from before the limits meets keepers who have kept up
    fable: async (sp, lvl) => { fx('omen'); await wait(900); const r = await battle([lucky(G.make(sp, lvl), Math.random() < G.LUCKY)], 'wild', '', false, 'fable'); if (r === 'friend') { S.flags['m_' + sp] = 1; save(); await say('', `${G.SPECIES[sp].n} is a fable. It is also, now, a friend.`); } else if (r !== 'lose') await say('', 'It is gone, for now. Do the same thing again, and it will come back.'); return r; },
    travel: async (m, x, y, home) => { S.home = home || (m === 'saltmere' ? 'roost' : m + '_roost'); $('place').classList.remove('on'); show('dlg', false); await passTo(m, x, y, 'sail'); await wait(150); },
    glory: async () => { fx('lamp'); healAll(); await wait(1800); },
    credits: (t, text) => sheet(t, (b) => page(b, 'pg-end', `<div class="panel note"><p>${text}</p><p>Befriended ${Object.keys(S.got).length} of ${G.ORDER.length} kinds.</p></div>${four()}`)),
    rest: async (who) => { // each lamp is set down on the counter and comes back to life in turn
      if (/roost$/.test(S.map)) S.home = S.map; if (who && !G.fast) { mend = { n: S.party.length, on: 0, y: S.map }; for (let i = 0; i < mend.n; i++) { await wait(330); mend.on = i + 1; fx('note'); } await wait(300); mend.all = clock; }
      healAll(); fx('mend'); if (mend) await wait(900); mend = null; await say(who || '', who ? 'There. Good as new, the lot of them.' : 'You sit by the hearth a while. Every Glim is bright again.'); save(); },
    charms: () => sheet('Not a shop', charmBody, { icon: 'star' }), shop: (where) => sheet(where === 'roost' ? 'The Roost' : 'Chandlery', shopBody(where)), roost: () => sheet('The Roost', roostBody),
    pickStarter: () => new Promise((r) => sheet('Choose your first Glim', (b) => {
      const odd = ['kilnub', 'belbrine', 'thatchet'].filter(() => Math.random() < G.LUCKY); page(b, 'pg-first', ['kilnub', 'belbrine', 'thatchet'].map((k) => `<button class="card pick" data-k="${k}" style="--c:${el(G.SPECIES[k].el).c}">${stand(k + (odd.includes(k) ? '*' : ''))}<span class="txt"><b>${G.SPECIES[k].n}${odd.includes(k) ? ic('star') : ''}</b>${kinds(k)}<small>${G.SPECIES[k].d}</small></span></button>`).join(''));
      b.onclick = (e) => { const k = e.target.closest('[data-k]')?.dataset.k; if (k) { fated = odd.includes(k) ? k : 'nobody'; setTimeout(() => (fated = null), 60000); closeSheet(); fx('win'); r(k); } };
    }, { lock: true })),
    ending: async (how) => {
      if (how === 'friend') await say('', 'It does not go out. It simply stops being afraid.', 'Gloamaw lowers its crown of brass until the great lamp sits in its cradle again, then curls up in the place where a shadow ought to be.');
      else await say('', 'The crown rings on the floor. What is left is small, and blinking, and only a shadow after all.', 'You set the great lamp back in its cradle. The shadow shuffles round behind it, to the place where it belongs.');
      S.flags.end = 1; healAll(); fx('lamp'); await wait(1600); save();
      G.audio.play('title'); await say('', 'Down the coast, one window lights. Then another. Then all of Saltmere.');
      sheet('Glimkeeper', (b) => { page(b, 'pg-end', `<div class="panel note"><h3>The lamp is lit</h3><p>You befriended ${Object.keys(S.got).length} of ${G.ORDER.length} kinds of Glim${how === 'friend' ? ', including the one nobody thought to ask' : ''}.</p><p>Something is blinking back from across the water. Talk to Cass at the Saltmere dock.</p></div>${four()}`); });
    },
  };

  // ---------- acting on the world ----------
  // four notes, played to you, to play back. Each has its own colour and place, so nobody has to do it by ear
  const NOTES = [['#5cb8e0', 72], ['#f0b040', 76], ['#e0607a', 79], ['#8ccf6a', 84]], echo = async (seq, n) => {
    if (G.fast) return; const ring = (b, i) => { b.classList.add('hit'); G.audio.bell(NOTES[i][1]); setTimeout(() => b.classList.remove('hit'), 300); };
    for (;;) {
      show('dlg'); $('dlg').classList.remove('faced'); $('dlg').innerHTML = `<b>${esc(n)}</b><p>Listen.</p><div class="opts bells">${NOTES.map(([c], i) => `<button style="--c:${c}" aria-label="Note ${i + 1}" disabled></button>`).join('')}</div>`; const bs = [...$('dlg').querySelectorAll('button')], p = $('dlg').querySelector('p'); await wait(700);
      for (const i of seq) { ring(bs[i], i); await wait(480); } p.textContent = 'Now you.'; bs.forEach((b) => (b.disabled = false)); bs[0].focus({ preventScroll: true });
      const ok = await new Promise((r) => { let k = 0; bs.forEach((b, i) => (b.onclick = (e) => { e.stopPropagation(); ring(b, i); if (seq[k] !== i) return r(false); if (++k === seq.length) r(true); })); }); bs.forEach((b) => (b.disabled = true)); await wait(450); show('dlg', false); if (ok) return; fx('miss'); await say('', 'Not quite. It waits a moment, and then plays the whole thing again, a little slower. It is being patient with you.');
    }
  };
  // whatever the story has waiting: somebody running up, a guard who has seen you, a place you have just walked into
  const pump = async () => { let f; while (S && mode === 'walk' && !busy && !shift && $('sheet').hidden && pause < 0 && (f = G.tale.due())) { busy = true; held = []; try { await f(); } finally { busy = false; } } };
  const talkTo = async (p) => {
    if (await G.tale.talk(p.id)) return;
    if (has('q_post') && G.LETTERS[p.id] && !has('l_' + p.id)) { const [n, ...l] = G.LETTERS[p.id]; await say('', 'You hand over a very late letter.'); await say(n, ...l); S.flags['l_' + p.id] = 1; fx('heal'); return save(); }
    await p.talk(api);
  };
  const post = async (x, y) => { // the lamp posts of the Hollowwood
    if (!map().posts) return say('', S.map === 'vesper' && !has('vesper') ? 'Something small is curled up inside the glass, giving off light. It looks at you.' : 'It burns with a steady, comfortable light.');
    const k = `p_${x},${y}`; if (has(k)) return say('', 'Burning nicely.');
    S.flags[k] = 1; fx('heal'); const all = [].concat(...map().t.map((r, j) => [...r].map((c, i) => (c === 'P' ? `p_${i},${j}` : 0)).filter(Boolean))), left = all.filter((q) => !has(q)).length;
    await say('', 'You touch your lantern to the wick, and the post catches.', left ? `${left} still dark.` : 'That is all of them. To the north, the dark lets go of the path.'); if (!left) { S.flags.posts = 1; fx('lamp'); } save();
  };
  // ---------- friends: see js/net.js ----------
  const said = { t: '', e: null, at: -99 }, logs = [];
  const note = (who, hue, t, e) => { logs.push({ who, hue, t, e, at: G.net.now }); if (logs.length > 5) logs.shift(); drawLog(); };
  const drawLog = () => { $('log').replaceChildren(...logs.map((l) => { const p = document.createElement('p'), b = document.createElement('b'); if (l.who) { b.textContent = l.who; b.style.color = l.hue; p.append(b, ' '); } p.append(l.t); if (l.e) { const i = new Image(); i.src = G.icon(l.e); i.className = 'ic'; i.alt = l.e; p.append(i); } return p; })); };
  const speak2 = (t, e) => { const r = e === undefined || e === null ? G.net.say(t) : G.net.say('', e); if (!r) return; Object.assign(said, { t: t ? r : '', e: t ? null : r, at: G.net.now }); note(named(), '#fff4d8', said.t, said.e); fx('tap'); };
  const chat = (on = true) => { if (on && (!G.net.on || mode !== 'walk' || busy)) return; held = []; show('chat', on); if (on) { $('said').value = ''; $('said').focus(); } else { $('said').blur(); if (pc) document.activeElement?.blur?.(); } };
  $('chat').onsubmit = (e) => { e.preventDefault(); const t = $('said').value; chat(false); speak2(t); }; $('said').onkeydown = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); chat(false); } }; $('kT').onclick = () => chat();
  $('moods').innerHTML = G.net.EMOTES.map((n, i) => `<button type="button" data-e="${i}" aria-label="${n}">${G.ic(n)}<kbd>${i + 1}</kbd></button>`).join(''); $('moods').onclick = (e) => { const b = e.target.closest('button'); if (b) { chat(false); speak2(null, +b.dataset.e); } };
  G.net.talk = (f) => { note(f.name, f.hue, f.said, f.emote); fx('note'); };
  G.net.news = (what, f) => { if (!S || mode === 'title') return; if (what === 'host') { const b = G.net.friends.find((q) => q.id === f); fx('lamp'); return f === G.online.boss && G.online.state === 'host' ? note(named(), '#fff4d8', 'is hosting now') : b && note(b.name, b.hue, 'is hosting now'); } note(f.name, f.hue, what === 'here' ? 'is here' : 'has gone home'); if (what === 'here') fx('lamp'); };
  G.net.change = () => { const on = G.net.on; show('kT', on); show('tT', on); if (!on) chat(false); if (!$('sheet').hidden && $('body').classList.contains('pg-pals') && document.activeElement?.id !== 'code') { const k = document.activeElement?.dataset?.k; PAGES.Friends($('body'), k && `[data-k="${CSS.escape(k)}"]`); } }; if (G.online) G.online.change = G.net.change;
  const tellThem = () => { const out = S && mode !== 'title'; G.net.me(out ? { at: [S.map, S.x, S.y, S.dir], doing: document.hidden ? 'away' : mode !== 'walk' ? 'battle' : !$('sheet').hidden || pause >= 0 ? 'menu' : '', name: S.name || 'Keeper', look: S.me || null, team: S.party.map((m) => (m.shiny ? [m.sp, m.lvl, 1] : [m.sp, m.lvl])), lit: new Set(Object.values(G.MAPS).filter((m) => m.lit && has(m.lit)).map((m) => m.lit)).size } : { at: null }); };
  // names, bubbles and pointers, written over the picture so they stay sharp
  const tags = new Map(); const drawTags = (pals) => {
    const box = $('tags'), k = cv.clientWidth / W, ox = cv.offsetLeft, oy = cv.offsetTop, now = G.net.now, seen = new Set(), wide = $('stage').clientWidth, tall = $('stage').clientHeight, rem = parseFloat(getComputedStyle(document.documentElement).fontSize), edge = pc ? rem * 1.5 : 6;
    const put = (id, x, y, name, hue, s, doing, mine) => {
      seen.add(id); let e = tags.get(id); if (!e) { e = document.createElement('div'); e.innerHTML = '<p></p><span><i></i><b></b><img class="ic" alt=""></span>'; tags.set(id, e); box.append(e); } const [p, line] = e.children, [ar, b, im] = line.children, talk = now - s.at < 6;
      let X = ox + x * k, Y = oy + y * k; const w = e.offsetWidth / 2, h = e.offsetHeight, far = !mine && (X < edge || X > wide - edge || Y < edge + rem || Y > tall - edge); X = Math.max(edge + w, Math.min(wide - edge - w, X)); Y = Math.max(edge + h, Math.min(tall - edge - (far && pc ? rem * 3 : 0), Y));
      const dx = ox + x * k - X, dy = oy + y * k - Y; e.className = far ? 'far' : ''; ar.className = far ? (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : dy > 0 ? 'd' : 'u') : ''; e.style.transform = `translate(${Math.round(X)}px,${Math.round(Y)}px) translate(-50%,-100%)`; e.style.setProperty('--c', hue);
      if (e.nm !== name) b.textContent = e.nm = name; line.hidden = mine; const pic = { battle: 'heavy', menu: 'Bag', away: 'zzz' }[doing] || ''; if (e.pic !== pic) { e.pic = pic; im.hidden = !pic; if (pic) im.src = G.icon(pic); }
      const key = talk ? s.t + '|' + (s.e || '') : ''; if (e.key !== key) { e.key = key; p.hidden = !key; p.replaceChildren(); if (key) { if (s.t) p.append(s.t); else { const i = new Image(); i.src = G.icon(s.e); i.className = 'ic lg'; i.alt = ''; p.append(i); } p.style.animation = 'none'; void p.offsetWidth; p.style.animation = ''; } }
    };
    for (const { q, x, y } of pals) put(q.id, x, y, q.name, q.hue, { t: q.said, e: q.emote, at: q.saidAt }, q.doing); if (now - said.at < 6) put('me', eye[0], eye[1] - 22, '', '#fff4d8', said, '', true);
    for (const [id, e] of tags) if (!seen.has(id)) { e.remove(); tags.delete(id); }
    while (logs.length && now - logs[0].at > 9) { logs.shift(); drawLog(); }
    const who = G.net.friends.map((f) => [f.name, f.hue, f.map === S.map ? 'here' : S.been[f.map] || G.MAPS[f.map].inside ? G.MAPS[f.map].n : 'somewhere new']), key = JSON.stringify(who); if (drawTags.key !== key) { drawTags.key = key; $('who').replaceChildren(...who.map(([n, c, w]) => { const p = document.createElement('p'), b = document.createElement('b'); b.textContent = n; b.style.color = c; p.append(b, ' ' + w); return p; })); show('who', who.length > 0); }
  };
  const act = async () => {
    if (pause >= 0) return choose();
    if (press) return press();
    if (mode !== 'walk' || busy || walk) return;
    const [dx, dy] = DIR[S.dir]; let x = S.x + dx, y = S.y + dy;
    if (tileAt(x, y) === 'T' && folk().some((p) => p.x === x + dx && p.y === y + dy)) { x += dx; y += dy; }
    const who = folk().find((p) => p.x === x && p.y === y), c = tileAt(x, y), it = things().find((i) => i[1] === x && i[2] === y);
    const bit = !who && (G.tale.at(x, y) || G.tale.at(S.x, S.y)), dig = !who && !bit && !it && G.tale.dig(x, y);
    if (!who && !it && !bit && !dig && !'SLOGBVJUZPMKQ'.includes(c)) return;
    busy = true;
    if (bit) await G.tale.touch(bit); else if (dig) await dig(); else if (who) { who.ref.face = { u: 'd', d: 'u', l: 'r', r: 'l' }[S.dir]; await talkTo(who); }
    else if (it) await grab(it);
    else if (c === 'S') await say('', G.SIGNS[[S.map, x, y]] || 'The paint has worn away.');
    else if (c === 'O') await api.rest();
    else if (c === 'B') await say('', 'Neatly made. Nobody has slept much lately.');
    else if (c === 'V') await say('', 'Wick trimmers, tide tables, one very old biscuit.');
    else if (c === 'G') await say('', 'The dark here is thick enough to lean on.', { hollow: 'It will not thin until the Kiln Hollow beacon burns.', marsh: 'It will not thin until the marsh beacon burns.', posts: 'It will not thin until every post in this wood is lit.', brass: 'It will not thin until the Brasswick lamp burns.', cairn: 'It will not thin until the Highcairn lamp burns.', gale: 'It will not thin until the Galehead beacon burns.', dun: 'The causeway is under water. It will not rise until the Dunmarrow lamp burns.', moth: 'It will not thin until the Mothlight lamp burns.', court: 'The door is shut, and the whole sea is leaning on it. It will not open until the drowned beacon burns.', wyrm: 'It will not thin until the Wyrmrest lamp burns.', hook: 'The dock stops in mid air. There is nothing to walk on until the Skyhook lamp burns.', wex: 'It will not thin until the Wexmoor lamp burns.', fold: 'It will not thin until the Lanternfold lamp burns.' }[map().gates?.[x + ',' + y] || map().gate]);
    else if (c === 'J') { fx('note'); await G.bell(api, S.map, x + ',' + y); }
    else if (c === 'U') await G.fire(api);
    else if (c === 'Z') await G.door(api);
    else if (c === 'P') await post(x, y);
    else if (c === 'M') await say('', 'Cold, clear water. Somebody has thrown a button in for luck.');
    else if (c === 'K') await say('', 'Apples, ribbons, and a pie with a bite out of it.');
    else if (c === 'Q') await say('', /glass|works/.test(S.map) ? 'Crates of empty jars.' : 'Nailed shut.');
    else await beacon();
    busy = false; await pump();
  };
  // A grown Blanktern takes on the flame of whichever lit lamp you hold it to. For good.
  const kindle = async () => {
    const to = G.FLAMES[S.map], ms = S.party.filter((m) => m.sp === 'blanktern'); if (!to || !ms.length || !has(map().lit)) return false;
    const t = G.SPECIES[to], ready = ms.filter((m) => m.lvl >= G.KINDLE);
    if (!ready.length) { await say('', `The flame leans toward your Blanktern, then thinks better of it. It needs to reach level ${G.KINDLE} first.`); return true; }
    const k = await ask('', `The flame leans toward your Blanktern. Lit here, it becomes ${t.el === 'ember' ? 'an' : 'a'} ${el(t.el).name} Glim, and that cannot be undone.`, [...ready.map((m) => (ready.length > 1 ? `Light level ${m.lvl}` : 'Light it')), 'Not here']);
    if (k >= ready.length) return true;
    const m = ready[k], st = G.stats(m), share = m.hp / st.hp; m.sp = to; delete m.set; m.hp = Math.max(1, Math.round(G.stats(m).hp * share)); if (m.shiny) S.shine[to] = 1; save(); const own = t.sig;
    await change(m, 'blanktern', st, own && m.lvl >= own[0] ? [{ t: 'move', move: own[1] }] : []); if (mode === 'evolve') { mode = 'walk'; show('walk'); $('rig').classList.remove('fighting'); fit(); G.audio.place(S.map); } save();
    await say('', t.d, `${Object.values(G.FLAMES).filter((q) => S.got[q]).length} of 7 flames found.`);
    return true;
  };
  const beacon = async () => {
    if (await kindle()) return;
    if (map().lamp) {
      const [k, text, cold, after] = map().lamp, f = map().lit; if (has(f)) return say('', 'It burns steadily. The whole town leans toward it a little.');
      if (!has(k)) return say('', cold || 'The town lamp. Cold. The warden keeps the key to it, in the big hall.');
      await say('', 'You hold your lantern to the wick.'); S.flags[f] = 1; healAll(); fx('lamp'); await wait(1500); save(); await say('', ...[].concat(text), 'Your Glims are bright again.'); if (after) await after(api); return brighter();
    }
    const id = S.map, need = { marsh: 'k_tamsin', hollow: 'k_ignace', gale: 'k_wren' }[id];
    if (!need) return say('', has('end') ? 'Warm brass. It hums a little.' : id === 'lamp' ? 'The cradle is empty.' : 'The village lamp. It takes its fire from the lighthouse, and there is none to take.');
    if (has(id)) return say('', 'It burns steadily. You can see your own shadow again.');
    if (!has(need)) return say('', 'Cold.');
    await say('', 'You hold your lantern to the wick.'); S.flags[id] = 1; healAll(); fx('lamp'); await wait(1500); save();
    await say('', { marsh: 'The Reedmarsh beacon catches. To the north, the dark lets go of the path.', hollow: 'The Kiln Hollow beacon catches. Far off, the gate north of Saltmere breathes out and clears.', gale: 'The Galehead beacon catches. Behind you, a heavy door unsticks.' }[id], 'Your Glims are bright again.'); await brighter();
  };
  const grab = async (i) => { S.flags['i_' + i.slice(0, 3)] = 1; give(i[3], i[4]); fx('heal'); await say('', `You found ${i[4] > 1 ? i[4] + ' × ' : ''}${G.ITEMS[i[3]].n}.`); save(); };

  const arrive = async () => { // called on every new tile
    step++; G.mini.see(S, W / T, H / T);
    const ex = G.tale.exit(S.map, S.x + ',' + S.y) || map().exits[S.x + ',' + S.y];
    if (ex) {
      busy = true;
      if (S.map === 'keeper' && !has('starter')) { S.y--; S.dir = 'u'; await say('Orla', 'Not without a Glim, you do not.'); }
      else if (ex[3] && !has(ex[3])) { S.y++; await say('', ex[4]); }
      else await passTo(ex[0], ex[1], ex[2], ex[5]);
      busy = false; return pump();
    }
    const m = motes.find((q) => q.x === S.x && q.y === S.y); if (m) return meet(m);
    for (const p of folk()) if (p.foe && p.see && !has('k_' + p.id) && !G.tale.gated(p.id)) {
      const [dx, dy] = DIR[p.dir];
      for (let i = 1; i <= p.see; i++) {
        const x = p.x + dx * i, y = p.y + dy * i; if (x === S.x && y === S.y) {
          busy = true; seenBy = p.id; fx('alert'); await wait(650); seenBy = null; S.dir = { u: 'd', d: 'u', l: 'r', r: 'l' }[p.dir]; await talkTo(p); busy = false; return pump();
        } if (blocked(x, y)) break;
      }
    }
    if (!has('wick') && !G.tale.tied() && S.party.some((q) => q.lvl >= G.RADIANT_AT)) { busy = true; await dawn(); busy = false; }
    await pump();
  };
  const meet = async (m) => { if (busy) return; busy = true; motes.splice(motes.indexOf(m), 1); fx('alert'); const r = await battle([lucky(G.make(m.sp, m.lvl), m.shiny)], 'wild', '', false, m.rare && 'old'); if (m.rare && r !== 'friend') await say('', 'The old light slips away between the shadows. It has not gone far. Come back, and it will still be somewhere here.'); const full = map().motes || 0; if (motes.length < full * 0.7) spawn(Math.ceil(full * 0.3)); busy = false; };

  // ---------- battle screen ----------
  const el = (e) => G.EL[e], ic = G.ic, tag = (e) => `<span class="tag" style="--c:${el(e).c}">${ic(e)}${el(e).name}</span>`, kinds = (sp) => G.types(sp).map(tag).join(''), icons2 = (sp) => G.types(sp).map((e) => ic(e)).join(''), flames = (n, of = n) => Array.from({ length: Math.max(n, of) }, (_, i) => `<i class="fl${i < n ? ' on' : ''}"></i>`).join('');
  const pct = (q) => `${Math.max(0, Math.min(1, q)) * 100}%`, bar = (q, c = '') => `<span class="bar ${c}" style="--b:${c === 'xp' ? '#5fc0f0' : hue(q)}"><i style="width:${pct(q)}"></i></span>`;
  // The plates keep their parts from one moment to the next, so health drains instead of jumping, with a pale ghost of what was lost behind it.
  const plate = (id, sp, lv, hp, max, sd) => {
    const e = $(id), s = G.SPECIES[sp], q = hp / max, at = (c) => e.querySelector(c);
    if (e.dataset.sp !== sp) { e.dataset.sp = sp; e.classList.toggle('radiant', !!s.of); e.style.setProperty('--c', el(s.el).c); e.innerHTML = `<span class="pe${s.el2 ? ' two' : ''}"${s.el2 ? ` style="--c2:${el(s.el2).c}"` : ''}>${icons2(sp)}</span><h3><span>${s.of ? ic('radiant') : ''}${s.short || s.n}${sp.endsWith('*') ? `<i class="gleam">${ic('star')}</i>` : ''}</span><em></em></h3><div class="hp"><b>HP</b><span class="bar"><u></u><i></i></span></div><div class="pips"><span class="gl"></span><em></em></div>${id === 'pa' ? '<span class="bar xp" style="--b:#5fc0f0"><i></i></span>' : ''}<div class="mood"></div><div class="troop"></div>`; at('h3 span').classList.toggle('long', (s.short || s.n).length + (s.of ? 2 : 0) > 11); }
    at('h3 em').textContent = `Lv ${lv}`; at('.hp i').style.width = at('.hp u').style.width = pct(q); at('.hp .bar').style.setProperty('--b', hue(q)); at('.hp .bar').classList.toggle('low', q > 0 && q <= 0.22); at('.pips em').textContent = `${hp}/${max}`; at('.gl').innerHTML = flames(sd.glow, 5);
    at('.mood').innerHTML = [sd.burn && (sd.rot ? ['venom', 'Poisoned', 'bad'] : ['ember', 'Burning', 'bad']), sd.daze && ['zzz', 'Dazed', 'bad'], ...[['atk', 'Attack'], ['def', 'Defence'], ['spd', 'Speed']].map(([k, n]) => sd[k] && [sd[k] > 0 ? 'up' : 'down', `${n} ${sd[k] > 0 ? '+' : ''}${sd[k]}`, sd[k] > 0 ? 'good' : 'bad'])].filter(Boolean).map(([i, t, c]) => `<span class="${c}">${ic(i)}${t}</span>`).join('');
  };
  const plates = (s) => { plate('pa', s.asp, s.alv, s.ahp, s.amax, s.a); plate('pf', s.fsp, s.flv, s.fhp, s.fmax, s.f); scene.a.sp = s.asp; scene.f.sp = s.fsp; };
  const xpBar = () => { const m = B?.ally, i = $('pa').querySelector('.xp i'); if (m && i) i.style.width = pct(m.lvl >= G.cap() ? 1 : m.xp / G.need(m.lvl)); };
  const troops = () => { for (const [id, l] of [['pa', B.party], ['pf', B.kind === 'keeper' ? B.foes : []]]) { const e = $(id).querySelector('.troop'); if (e) e.innerHTML = l.length > 1 ? l.map((m) => ic(m.hp > 0 ? 'lamp' : 'dead')).join('') : ''; } xpBar(); };
  const intent = () => {
    const I = B.intent, e = $('intent'), M = I.k === 'move' && G.MOVES[I.move], big = M && M.cost >= 3 && !B.f.daze, [i, t] = B.f.daze ? ['zzz', 'Dazed. It loses its action'] : I.k === 'gather' ? ['gather', 'Gathering glow'] : I.k === 'guard' ? ['guard', 'Guarding'] : I.k === 'salve' ? ['Bag', 'Using a salve'] : I.k === 'swap' ? ['swap', `Sending in ${G.SPECIES[B.foes[I.to].sp].n}`] : [M.cost >= 3 ? 'heavy' : M.el, M.n];
    e.className = big ? 'big' : ''; e.innerHTML = `${ic(i, 'lg')}<span><small>${big ? (M.daze ? 'Next: a daze!' : 'Next: heavy hit!') : 'Next'}</small>${t}</span>`; show('intent');
  };
  const speak = (t) => { $('say').textContent = t; };
  // each element throws its own kind of sparks
  const burst = (w, e, k) => {
    const X = G.HOME[w][0], Y = G.HOME[w][1] - (w === 'a' ? 21 : 19), R = (a) => (Math.random() * 2 - 1) * a, n = 8 + Math.round(Math.min(1, k * 2) * 18);
    for (let i = 0; i < n; i++) { const a = i / n * 6.28, o = { ember: [R(14), R(10) + 8, R(8), -34 - Math.random() * 26, -8], tide: [R(16), -16 + R(6), R(20), -20 + R(14), 130], moss: [R(18), R(16), R(26), R(26), 20], gale: [-26 + R(8), R(18), 80 + R(30), R(6), 0], stone: [R(16), -24, R(8), 10, 220], lumen: [0, 0, Math.cos(a) * 46, Math.sin(a) * 46, 0], gloam: [Math.cos(a) * 26, Math.sin(a) * 26, -Math.cos(a) * 44, -Math.sin(a) * 44, 0], frost: [R(18), -22 + R(8), R(14), 26, 30], bolt: [R(6), R(20), Math.cos(a) * 80, Math.sin(a) * 60, 0], venom: [R(14), R(8), R(12), -22 - Math.random() * 14, 20], spirit: [R(14), 8 + R(8), Math.sin(a) * 16, -36, 0], drake: [R(12), R(8), Math.cos(a) * 40, -30 + Math.sin(a) * 20, 60], earth: [R(18), 16, R(16), -52 - Math.random() * 20, 170] }[e] || [R(6), R(6), R(40), R(40), 0]; scene.bits.push({ x: X + o[0], y: Y + o[1], vx: o[2], vy: o[3], g: o[4], t: 0.35 + Math.random() * 0.3, c: Math.random() < 0.3 ? '#ffffff' : el(e).c, s: e === 'stone' ? 3 : 1 + (i % 2), l: e === 'gale' ? 6 : 0 }); }
  };
  const sparkle = (w) => { if (!scene) return; scene.glit = [...(scene.glit || []), { w, t: -0.25 }]; if (!G.fast) setTimeout(() => fx('shiny'), 250); }; // the light catches it as it steps out
  // a name slides in from its owner's side of the fight: what it always does, when it comes out and whenever that matters
  const banner = (w, who, n, d) => { if (G.fast && !G.banners) return; const e = $('g' + w); e.innerHTML = `<small>${esc(who)}</small><b>${esc(n)}</b>${d ? `<p>${esc(d)}</p>` : ''}`; e.className = `gb ${w}${d ? ' tell' : ''}`; e.hidden = false; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; clearTimeout(banner[w]); banner[w] = setTimeout(() => (e.hidden = true), d ? (S.quick ? 2600 : 3900) : 1500); };
  const castDone = async () => { while (!G.fast && scene?.cast) await wait(30); };
  const play = async (log) => {
    show('intent', false);
    for (const e of log) {
      if (e.t === 'radiant') { await shine(e); continue; }
      if (e.t !== 'xp') plates(e.s);
      if (e.nm && e.w) { const own = e.t === 'hit' ? (e.w === 'a' ? 'f' : 'a') : e.w; banner(own, G.nm(G.bare(e.s[own + 'sp'])), e.nm, e.d); if (e.t === 'gift') { await wait(420); continue; } }
      if (e.t === 'ready' || e.t === 'end') { await castDone(); if (e.text) { speak(e.text); await wait(700); } continue; }
      if (e.text) speak(e.text);
      const side = scene[e.w];
      if (e.t === 'use') {
        await castDone(); if (G.fast) continue; const M = G.MOVES[e.move], sc = G.script(e.move), sp = S.quick ? 1.8 : 1; if (M.sig) fx('own'); fx(M.el);
        if (M.sig) speak(`${e.text.replace(/\.$/, '')}!`); const who = scene[e.w].sp, lead = G.lead(who, e.move); scene.cast = { w: e.w, move: e.move, t: -lead, end: Math.max(sc.end, G.recover(who, e.move)), sp, who }; await wait((sc.hit + lead) * 1000 / sp); continue;
      }
      if (e.t === 'lamp') { if (G.fast) continue; fx('send'); const sn = (scene.snare = G.snare(e.held, e.lamp)); press = () => { press = null; sn.t = Math.max(sn.t, sn.end - 0.3); }; let rung = 0, shut = 0; while (sn.t < sn.end && scene) { if (!shut && sn.t > 0.85) { shut = 1; fx('dim2'); } const n = sn.lit(); if (n > rung) { rung = n; fx('note'); } if (!sn.out && !sn.ok && sn.t > sn.burst) { sn.out = 1; fx('miss'); burst('f', G.SPECIES[scene.f.sp].el, 0.5); } await wait(16); } press = null; if (!sn.ok) scene.snare = null; continue; }
      if (e.t === 'hit') { const k = Math.min(1, e.dmg / e.s[e.w + 'max'] * 1.8); side.hurt = 1; side.blow = 0.35 + k * 0.65; scene.stop = 0.04 + k * 0.07; scene.quake = Math.max(scene.quake || 0, k > 0.3 ? 1 + k * 2.5 : 0); if (k > 0.42) scene.flash = 0.13; scene.hits.push({ w: e.w, t: 0, arc: scene.cast && G.landed(scene.cast.who, scene.cast.move), el: e.el, k, x: (Math.random() - 0.5) * (e.multi ? 16 : 5), y: (Math.random() - 0.5) * (e.multi ? 14 : 4) }); fx(e.dmg > e.s[e.w + 'max'] * 0.3 ? 'big' : 'hit'); scene.pops.push({ w: e.w, n: e.dmg, c: el(e.el).c, t: 0 }); burst(e.w, e.el, e.dmg / e.s[e.w + 'max']); await wait((e.multi ? 170 : e.text ? 700 : 450) / (S.quick ? 1.5 : 1)); continue; }
      if (e.t === 'heal' || e.t === 'gather') { fx('heal'); if (side) side.shine = 1; }
      if (e.t === 'dim') { await castDone(); side.gone = 0.01; fx('dim'); await wait(850); continue; }
      if (e.t === 'enter') { side.gone = 0; side.in = 1; if (e.s[e.w + 'sp'].endsWith('*')) sparkle(e.w); }
      if (e.t === 'passive') { fx(e.nm ? 'note' : 'own'); side.shine = 1; await wait(e.nm ? 150 : 500); }
      if (e.t === 'friend') { side.shine = 1; G.audio.play('won'); await wait(500); }
      if (e.t === 'xp') {
        xpBar(); if (B.over === 'win') G.audio.play('won'); await wait(620);
        for (const r of e.res) {
          const m = B.party[e.i], nm = G.nm(m.sp);
          if (r.t === 'lvl') { fx('win'); speak(`${r.lvl}! Level up.`); }
          if (r.t === 'move') { const M = G.MOVES[r.move]; if (M.sig) fx('own'); speak(m.learn?.includes(r.move) ? `It can learn ${M.n}! Choose after the fight.` : M.sig ? `It learns ${M.n}. Nothing else alive can do that!` : `It learns ${M.n}.`); if (M.sig) await wait(700); }
          if (r.t === 'heart') { fx('own'); speak(`${nm} knows ${G.MOVES[r.move].n} by heart now. It hits a fifth harder!`); await wait(700); }
          await wait(900);
        }
        continue;
      }
      await wait(720);
    }
  };
  const lamps = () => Object.keys(G.ITEMS).filter((k) => G.ITEMS[k].lamp && S.bag[k] > 0), chance = (k) => { const q = B.odds(k) * 100; return q < 1 ? 'under 1%' : `${q < 6 ? q.toFixed(1).replace('.0', '') : Math.round(q)}%`; };
  // pick a lamp: each one shows its real chance on this creature, right now
  const lampBody = (use) => (b) => { const ks = lamps(), n = G.SPECIES[B.foe.sp].n; page(b, 'pg-lamps', `<p class="lead">${!ks.length ? 'No Glimlamps left. Any Roost sells them.' : B.foe.hp > G.stats(B.foe).hp / 2 ? `Wear ${n} down first and the chance goes up.` : `${n} is tired. This is a good moment.`}</p>` + ks.map((k) => `<button class="card odd" data-k="${k}"><img class="it" alt="" src="${G.itemURL(k)}"><span class="txt"><b>${G.ITEMS[k].n}</b><small>You have ${S.bag[k]}${G.ITEMS[k].lamp > 1 ? `, ${G.ITEMS[k].lamp}× catch rate` : ''}</small></span><span class="odds"><b>${chance(k)}</b><small>to catch</small></span></button>`).join('')); onpick(b, (k) => { lampBody.last = k; use(k); }); setTimeout(() => (b.querySelector(`[data-k="${lampBody.last}"]`) || b.querySelector('[data-k]'))?.focus({ preventScroll: true }), 0); };
  const info = (n) => { const e = $('info'), k = n?.dataset.m, v = G.MOVES[k]; if (!v && !n?.dataset.g) { e.textContent = ''; return; } e.innerHTML = v ? `<b>${v.n}</b> ${v.d}` : '<b>Guard</b> Take 60% less this turn, and save up one more glow.'; };
  $('fight').addEventListener('focusin', (e) => info(e.target.closest('button')));
  // all of its light, at once: the fight goes dark, the old shape melts into the new one, and then everybody can see again
  const shine = async (e) => {
    await castDone(); speak(e.text); const s = scene[e.w], Z = G.SPECIES[e.to]; if (G.fast) return plates(e.s);
    await wait(650); const old = document.createElement('canvas'); old.width = W; old.height = H; old.getContext('2d').drawImage(cv, 0, 0); const E = G.evolve({ from: e.from, to: e.to, calm: still, radiant: 1 }), V = (scene.rad = { E, old, q: 0, shut: 0, at: [(W - 240) / 2 + G.HOME[e.w][0] * 2, H * (e.w === 'a' ? 0.62 : 0.4)] });
    $('rig').classList.add('kindling'); fx('kindle'); press = () => { if (E.t < E.T.burst) E.t = E.T.burst; }; const until = async (t) => { while (E.t < t && scene) await wait(16); };
    await until(E.T.burst); fx('radiant'); await until(E.T.reveal); press = null; s.sp = e.to; speak(`Radiant ${Z.short}!`); await until(E.T.show); fx(Z.el); await wait(1100); const g = G.GIFTS[Z.gift]; speak(`${g[0]}! ${g[1]}`); await wait(S.quick ? 1300 : 2300);
    V.shut = 0.001; while (V.shut < 1 && scene) await wait(16); if (!scene) return; scene.rad = null; $('rig').classList.remove('kindling'); plates(e.s); s.shine = 1; troops(); await wait(400);
  };
  const drawShine = (dt) => { const V = scene.rad; if (V.q < 1 && !still) { V.q += dt / 0.4; cx.drawImage(V.old, 0, 0); return G.iris(cx, W, H, Math.max(0, 1 - V.q) ** 1.4, ...V.at); }
    V.floor ??= Math.max(V.E.tall + 8, Math.min(H - 14, H - (pc ? panel * H / innerHeight : 0) - 16)); V.in = Math.min(1, (V.in || 0) + dt / 0.35); V.E.draw(cx, W, H, dt, V.floor, 0); if (V.E.t > V.E.T.reveal) warm(); if (V.in < 1 && !still) G.iris(cx, W, H, V.in ** 1.6, W / 2, V.floor - 40); if (V.shut) { V.shut = Math.min(1, V.shut + dt / 0.35); G.iris(cx, W, H, 1 - V.shut, W / 2, V.floor - 40); } };
  let armed = false; // the Radiant button is down: the next move goes with it
  const controls = () => {
    crew(); troops(); const ready1 = B.canShine('a'); armed &&= ready1; const me = armed ? G.preview(B.ally) : B.ally;
    const ks = G.known(me), foe = B.foe.sp;
    $('moves').innerHTML = ks.map((k) => { const m = G.MOVES[k], f = !m.pow ? 1 : B.pas('f').eat?.[0] === m.el ? 0 : G.eff(m.el, G.types(foe)), cost = armed && k.startsWith('sig_r_') ? m.cost : B.cost('a', k); return `<button data-m="${k}" class="mvb${m.sig ? ' own' : ''}${armed && k.startsWith('sig_r_') ? ' lit' : ''}" style="--c:${el(m.el).c}" ${cost > B.a.glow ? 'disabled' : ''}><i class="ei">${ic(m.el)}<kbd>${ks.indexOf(k) + 1}</kbd></i><b><span>${m.n}</span><span class="cost">${cost ? flames(cost) : 'free'}</span></b><small>${m.pow ? `<span>Power ${power(m, me, k)}</span>` : `<span>${m.heal ? 'Heals' : m.up ? 'Boost' : 'Trick'}</span>`}${f > 1 ? `<em class="good">${ic('up')}${f > 2 ? 'Strong!!' : 'Strong'}</em>` : f < 1 ? `<em class="bad">${ic('down')}${f ? (f < 0.5 ? 'Weak!!' : 'Weak') : 'No use'}</em>` : ''}<q>${m.d}</q></small></button>`; }).join('') + '<button class="mvb none" disabled>Empty</button>'.repeat(4 - ks.length);
    for (const n of $('moves').querySelectorAll('b span:first-child')) { let q = 1; while (n.scrollWidth > n.clientWidth && q > 0.72) n.style.fontSize = (q -= 0.05) + 'em'; if (n.scrollWidth > n.clientWidth) { n.style.whiteSpace = 'normal'; n.style.lineHeight = 0.9; while (n.scrollWidth > n.clientWidth && q > 0.5) n.style.fontSize = (q -= 0.04) + 'em'; } } // long names are written smaller, or over two lines, and never cut off
    const left = lamps().reduce((n, k) => n + S.bag[k], 0); $('tools').classList.toggle('can', ready1); $('tools').innerHTML = `<button data-g="1">${ic('guard')}<span>Guard</span><i>+${flames(1)}</i><kbd>5</kbd></button>` + (ready1 ? `<button data-t="shine" class="${armed ? 'on' : ''}" aria-pressed="${armed}">${ic('radiant')}<span>Radiant</span><i>${armed ? 'On' : ''}</i><kbd>R</kbd></button>` : '') + [['lamp', 'lamp', 'Lamp', B.kind === 'keeper' ? '' : `× ${left}`, B.kind === 'keeper'], ['bag', 'Bag', 'Bag', B.items < 9 ? B.items + ' left' : '', B.items < 1], ['swap', 'swap', 'Swap', '', !B.party.some((m, i) => i !== B.ai && m.hp > 0)], ['flee', 'run', 'Run', '', B.kind === 'keeper']].map(([k, i, n, s, off]) => `<button data-t="${k}" ${off ? 'disabled' : ''}>${ic(i)}<span>${n}</span><i>${s}</i></button>`).join('');
    if (pc) { panel = $('fight').offsetHeight || panel; document.documentElement.style.setProperty('--panel', `${panel}px`); ($('moves').querySelector(`[data-m="${controls.last}"]:not(:disabled)`) || $('moves').querySelector('button:not(:disabled)') || $('tools').firstChild)?.focus({ preventScroll: true }); }
  };
  const whatNow = () => speak(B.kind === 'wild' && Object.keys(S.got).length < 2 ? 'Wear it down, then throw a Lamp to catch it. Do not knock it out!' : B.canShine('a') && !has('shone') ? `${G.nm(B.ally.sp)} can go Radiant now!` : `What will ${G.nm(B.ally.sp)} do?`);
  const choice = () => new Promise((res) => {
    controls(); intent(); const done = (a) => { $('fight').onclick = null; $('moves').innerHTML = $('tools').innerHTML = ''; res(a); };
    G.choose = done;
    $('fight').onclick = async (e) => {
      const b = e.target.closest('button'); if (!b || b.disabled) return; fx('tap'); const d = b.dataset;
      const lit = armed && (d.m || d.g) ? { shine: 1 } : {}; if (lit.shine) { armed = false; S.flags.shone = 1; }
      if (d.t === 'shine') { armed = !armed; fx(armed ? 'shiny' : 'tap'); controls(); if (armed) speak(`${G.nm(B.ally.sp)} is ready to go Radiant. Pick a move.`); else whatNow(); if (pc) $('tools').querySelector('[data-t="shine"]')?.focus({ preventScroll: true }); return; }
      if (d.m) { controls.last = d.m; return done({ move: d.m, ...lit }); } if (d.g) return done({ guard: 1, ...lit });
      if (d.t === 'flee') return done({ flee: 1 });
      if (d.t === 'swap') return sheet('Swap in', partyBody((i) => { closeSheet(); done({ swap: i }); }, (m, i) => m.hp > 0 && i !== B.ai), { tray: 1, icon: 'swap' });
      if (d.t === 'bag') return sheet('Bag', bagBody((it, i) => { closeSheet(); S.bag[it]--; done(G.ITEMS[it].lamp ? { lamp: it } : { item: it, target: i }); }, true), { icon: 'Bag', tray: 1 });
      if (d.t === 'lamp') {
        if (B.kind === 'boss' && B.foe.hp > G.stats(B.foe).hp * 0.4) return speak('No lamp could hold it yet. Wear it down first.');
        return sheet('Throw a lamp', lampBody((k) => { closeSheet(); S.bag[k]--; done({ lamp: k }); }), { tray: 1, icon: 'lamp' });
      }
    };
  });
  const battle = async (foes, kind, name, smart, rank) => {
    const back = map().mood, song = kind === 'boss' ? 'bossfight' : rank ? 'fable' : /Ashby/.test(name) ? 'ashby' : /Night Porter/.test(name) ? 'porter' : smart ? 'warden' : name === 'Collector' ? 'collector' : kind === 'keeper' ? 'keeper' : 'fight', keeper = kind === 'keeper' && (G.PEOPLE.find((p) => p.n === name && p.m === S.map && p.look) || (G.tale.look(name)?.look && { id: name, ...G.tale.look(name) })), wipe = still ? 'plain' : kind === 'boss' ? 'ink' : rank ? 'rays' : smart ? 'warden' : kind === 'keeper' ? 'keeper' : G.WIPE[back] || 'reeds', busy0 = busy;
    busy = true; $('place').classList.remove('on'); show('dlg', false); show('walk', false); show('keys', false); G.audio.play(song, 0.56); fx('meet'); await cutaway(wipe); hints(); cut = null; busy = busy0;
    mode = 'battle'; B = new G.Battle({ party: S.party, foes, kind, smart: smart || kind === 'boss' ? 2 : kind === 'keeper' ? 1 : 0, rank, wick: has('wick'), theirs: !!smart && has('wick') }); armed = false;
    scene = { mood: back, a: { in: G.fast ? 1 : 0 }, f: { in: G.fast ? 1 : 0 }, pops: [], bits: [], hits: [], rank }; G.tidy(foes[0] && skin(foes[0]), S.party[0] && skin(S.party[0])); foes.forEach((f) => (S.seen[f.sp] = 1)); if (S.party.some((m) => m.lvl + 2 >= (G.SPECIES[m.sp].grow?.[1] || 99))) G.audio.soon('evolve', 'grown');
    show('intent', false); show('walk', false); show('fight'); for (const i of ['pa', 'pf']) delete $(i).dataset.sp; plates(B.snap()); $('rig').classList.add('fighting'); fit(); controls(); $('fight').classList.add('hush'); // the buttons keep their place, unseen, until it is your turn
    const foe = G.SPECIES[foes[0].sp].n, mine = G.SPECIES[B.ally.sp].n, first = rank ? `${foe}. ${rank === 'old' ? 'One of the old lights.' : 'It was only ever a story.'}` : kind === 'wild' ? (G.SPECIES[foes[0].sp].rare ? `A rare one! ${foe} looks up.` : `A wild ${foe} looks up.`) : kind === 'boss' ? `${name} blots out the stairs.` : `${name} ${smart ? 'raises a lantern. This one counts.' : 'wants to see your light.'}`;
    if (!G.fast) { // the entrance. Any button skips it
      const way = keeper && G.wayOf(keeper.look, keeper.id), step = () => Math.floor(clock * 5) % 8, op = (scene.op = G.opening({ wipe, team: foes.length, man: keeper && ((up) => G.figure(keeper.look, way, { f: step(), lead: smart, lift: up ? 34 : 0 })), me: (up) => (S.me ? G.me.big(S.me, { f: step(), back: true, lift: up ? 34 : 0, max: 122 }) : G.figure(G.HERO, 'hat', { f: step(), back: true, lift: up ? 34 : 0 })) })), T0 = op.T, until = async (t) => { while (op.t < t && scene) await wait(16); };
      press = () => { press = null; op.t = Math.max(op.t, op.end); }; speak(''); fx('slide'); await until(T0.slide * 0.8); speak(first); if (op.man) { await until(T0.manGo); if (op.t < op.end) fx('send'); speak(`${name} sends out ${foe}.`); await until(T0.foe); if (op.t < op.end) fx('out'); }
      await until(T0.cry); show('pf'); if (op.t < op.end) fx(G.SPECIES[foes[0].sp].el); if (foes[0].shiny) { sparkle('f'); if (kind !== 'keeper') { speak(`It is a different colour! A shiny ${foe}!`); op.hold = 1.7; while (op.hold > 0 && scene) await wait(16); } } await until(T0.meGo); speak(`Go on, ${mine}!`); if (op.t < op.end) fx('send'); await until(T0.mine); show('pa'); if (op.t < op.end) fx('out'); if (B.ally.shiny) sparkle('a'); await until(op.end); press = null; scene.op = null;
    } else { show('pa'); show('pf'); speak(first); }
    await play(B.start()); $('fight').classList.remove('hush');
    while (!B.over) {
      if (B.mustSwap) { const a = await new Promise((r) => { G.choose = (a) => { closeSheet(); r(a); }; sheet('Who goes next?', (b) => { partyBody((i) => { closeSheet(); r({ swap: i }); }, (m, i) => m.hp > 0 && (B.mustSwap !== 'out' || i !== B.ai))(b); if (kind === 'keeper') return; b.insertAdjacentHTML('beforeend', `<button class="card runs" data-k="run">${ic('run', 'lg')}<span class="txt"><b>Run</b><small>Get everyone out of here.</small></span></button>`); const pick = b.onclick; b.onclick = (e) => { if (e.target.closest('[data-k="run"]')) { fx('tap'); closeSheet(); return r({ flee: 1 }); } pick?.call(b, e); }; }, { lock: true, tray: 1, icon: 'swap' }); }); await play(B.turn(a)); continue; }
      whatNow(); await play(B.turn(await choice()));
    }
    let r = B.over; [...S.party, ...foes].forEach(G.unkindle); // the light goes back in
    if (r === 'friend') { const m = B.foe; if (kind === 'boss') m.hp = G.stats(m).hp; const full = S.party.length >= 4; api.join(m); speak(full ? `${G.SPECIES[m.sp].n} is waiting for you at the Roost.` : `${G.SPECIES[m.sp].n} joins your lantern.`); await wait(1300); }
    if (r === 'win' && kind === 'wild') { S.shells += 5 + foes[0].lvl + Math.max(0, foes[0].lvl - 40) * 2; /* salves cost more out here, so the road pays more */ }
    if (r === 'win') { const m = S.party.filter((q) => q.hp > 0 && G.rules(q.sp).coins).sort((x, y) => G.rules(y.sp).coins - G.rules(x.sp).coins)[0]; if (m) { const n = Math.max(1, Math.round(Math.max(...foes.map((q) => q.lvl)) * G.rules(m.sp).coins / 100 * (kind === 'wild' ? 1 : 2))); S.shells += n; if (!G.fast) banner('a', G.SPECIES[m.sp].n, G.rules(m.sp).n); speak(`${G.SPECIES[m.sp].n} found ${n} extra shells.`); fx('note'); await wait(1100); } }
    show('fight', false); show('pa', false); show('pf', false); show('intent', false); show('ga', false); show('gf', false); if (r !== 'lose') await growUp(); show('walk'); mode = 'walk'; B = scene = null; held = []; $('rig').classList.remove('fighting'); fit(); if (r !== 'lose') await learnAll();
    if (r === 'lose') { const loss = Math.floor(S.shells * 0.1); S.shells -= loss; healAll(); await passTo(S.home, 5, 5, 'door'); await say('', 'You wake up at the Roost. Someone carried your lantern in, and you with it.', loss ? `You dropped ${loss} shells on the way.` : 'Nothing lost but pride.'); }
    else G.audio.place(S.map);
    save(); return r;
  };

  // ---------- a fifth move: one of the four has to make room ----------
  const learnAll = async () => {
    const was = busy; busy = true; for (const m of S.party) while (m.learn?.length) {
      const k = m.learn.shift(), on = G.known(m), n = G.SPECIES[m.sp].n; if (on.includes(k) || !G.movesAt(m.sp, m.lvl).includes(k)) continue;
      if (on.length < 4) { m.set = [...on, k]; continue; } if (G.fast) { if (G.MOVES[k].sig || G.MOVES[k].pow) { const i = on.findIndex((q) => !G.MOVES[q].sig && G.MOVES[q].cost > 1); on[i < 0 ? 0 : i] = k; m.set = on; } continue; }
      const got = await new Promise((res) => sheet(`${n} can learn a new move`, (b) => {
        page(b, 'pg-moves pg-learn', `<div class="panel tally">${stand(skin(m))}<div><h3>New move</h3><p>${n} has four already. Which one makes room?</p></div>${moveCard(k, m)}<button data-k="">Keep the four it has</button></div><div class="choices">${on.map((q) => `<button class="mvp on" data-k="${q}"><i class="tick">${ic('swap')}</i>${moveCard(q, m)}</button>`).join('')}<p class="lead">Nothing is forgotten. You can change its moves at any time: Menu, Glims, Change moves.</p></div>`);
        setTimeout(() => { land(b, '[data-k=""]'); onpick(b, (q) => { fx('tap'); closeSheet(); res(q); }); }, 350); // so that whoever is still pressing keys from the fight does not choose by accident
      }, { lock: true, icon: 'fist' }));
      if (got) { on[on.indexOf(got)] = k; m.set = on; if (G.MOVES[k].sig) fx('own'); await say('', `${n} puts ${G.MOVES[got].n} away and learns ${G.MOVES[k].n}.`); }
    } busy = was; S.party.forEach((m) => delete m.learn);
  };

  // ---------- growing up: js/evolve.js draws it, this tells it when ----------
  let evo = null, open1 = 0;
  const growUp = async () => { for (const m of S.party) for (let n = 0; n < 4; n++) { const was = m.sp, st = G.stats(m), res = G.due(m); if (!res.length) break; await change(m, was, st, res); } };
  const change = async (m, was, st, res) => {
    const to = m.sp, A = G.SPECIES[was], Z = G.SPECIES[to], now = G.stats(m), sh = m.shiny ? '*' : ''; S.got[to] = S.seen[to] = 1; if (sh) (S.shine ??= {})[to] = 1; if (G.fast) return;
    const old = document.createElement('canvas'); old.width = W; old.height = H; old.getContext('2d').drawImage(cv, 0, 0); const at = scene ? [W * 0.215, H * 0.55] : eye; // whatever was on the screen closes in on it first
    $('rig').classList.add('fighting', 'growing'); show('walk', false); mode = 'evolve'; const E = G.evolve({ from: was + sh, to: to + sh, calm: still }); evo = { E, old, at, q: 0, shut: 0, side: 0 };
    const tell = (t) => { show('dlg'); $('dlg').innerHTML = '<p></p>'; $('dlg').firstChild.textContent = t; }; tell(`Oh? Something is happening to ${A.n}.`);
    G.audio.play('evolve'); fx('lamp'); let told = 0; press = () => { if (E.t >= E.T.burst) return; if (told) { E.t = E.T.burst; return; } told = 1; tell('Press again to skip.'); setTimeout(() => (told = 0), 2500); };
    const until = async (t) => { while (E.t < t) await wait(16); }; await until(E.T.white); if (!told) tell(`${A.n} is changing!`); await until(E.T.burst); show('dlg', false); await until(E.T.reveal); press = null; G.audio.play('grown'); fx('own');
    await until(E.T.done); const news = res.filter((r) => r.t === 'move').map((r) => r.move);
    $('grown').innerHTML = `<small>${A.n} became</small><h2>${Z.n}${gleam(m)}</h2><p>${kinds(m.sp)}<b>Lv ${m.lvl}</b></p><div class="gains">${Object.entries(NAMES).map(([k, [i, n]], j) => `<span>${ic(i)}${n}</span><i>${st[k]}</i><b>${now[k]}</b><em class="${now[k] >= st[k] ? 'good' : 'bad'}" style="--d:${j}">${now[k] >= st[k] ? '+' : '−'}${Math.abs(now[k] - st[k])}</em>`).join('')}</div>${news.map((k) => `<small>New move</small>${moveCard(k, m)}`).join('')}`; show('grown'); evo.slide = 1; for (let i = 0; i < 4; i++) setTimeout(() => evo && fx('note'), 350 + i * 130);
    await until(E.T.show); await say('', `${A.n} became ${Z.n}!`, ...news.map((k) => (m.learn?.includes(k) ? `It can learn ${G.MOVES[k].n}!` : G.MOVES[k].sig ? `It learned ${G.MOVES[k].n}. Nothing else alive can do that!` : `It learned ${G.MOVES[k].n}.`)));
    show('grown', false); evo.shut = 0.001; while (evo.shut < 1) await wait(16); evo = null; open1 = 1; G.tidy(); $('rig').classList.remove('growing');
  };
  const drawEvolve = (dt) => {
    const V = evo; if (!V) return; if (V.q < 1 && !still) { V.q += dt / 0.55; cx.drawImage(V.old, 0, 0); return G.iris(cx, W, H, Math.max(0, 1 - V.q) ** 1.4, ...V.at); } if (!V.near) { V.near = 1; fit(); } // then in close
    const box = cv.getBoundingClientRect(), d = $('dlg'); if (!d.hidden) V.low = Math.round((Math.min(innerHeight, d.getBoundingClientRect().top) - box.top) * H / box.height); if (V.slide && V.side < 1 && pc) V.side = Math.min(1, V.side + dt / 0.6); V.floor ??= Math.max(Math.min(H - 14, (V.low || H - 30) - 15), Math.min(H - 14, V.E.tall + 10)); V.in = Math.min(1, (V.in || 0) + dt / 0.6);
    V.E.draw(cx, W, H, dt, V.floor, V.side); if (V.in < 1 && !still) G.iris(cx, W, H, V.in ** 1.6, W / 2, V.floor - 40); if (V.shut) { V.shut = Math.min(1, V.shut + dt / 0.45); G.iris(cx, W, H, 1 - V.shut, W * (V.side ? 0.31 : 0.5), V.floor - 40); }
  };

  // ---------- menus ----------
  const hue = (q) => (q > 0.5 ? '#5fd068' : q > 0.22 ? '#f0b030' : '#f04a40'), onpick = (b, f) => { b.onclick = (e) => { const n = e.target.closest('[data-k]'); if (n && !n.disabled) f(n.dataset.k, n, e); }; };
  const mini = (sp, live = true) => `<img alt="" ${live ? `data-sp="${sp}" data-fine="1" ` : ''}class="sp sm" src="${G.fineURL(sp)}" style="--w:${G.wide[sp]}">`;
  const face = (sp, live = true) => `<img alt="" ${live ? `data-sp="${sp}" ` : ''}class="sp${G.INKBIG.has(G.bare(sp)) ? ' vast' : ''}" src="${G.spriteURL(sp)}" style="--w:${G.wide[sp]}">`, power = (v, m, k) => { if (!v.pow) return ''; const p = m && k && G.byHeart(m, k) ? Math.round(v.pow * 1.2) : v.pow; return `${p}${v.hits > 1 ? ` × ${v.hits}` : v.spend ? ' × glow' : ''}`; };
  const stand = (sp, how = '') => `<span class="stand ${how}${G.INKBIG.has(G.bare(sp)) ? ' huge' : ''}">${face(sp, how !== 'unk')}</span>`; // a portrait on its step, in its own element's light
  const gleam = (m) => (m.shiny ? `<i class="gleam" title="Shiny">${ic('star')}</i>` : '');
  const four = () => `<div class="four">${S.party.map((m) => `<div class="bed" style="--c:${el(G.SPECIES[m.sp].el).c}">${stand(skin(m))}<b>${G.SPECIES[m.sp].n}${gleam(m)}</b><small>Level ${m.lvl}</small></div>`).join('')}</div>`;
  let onClose = null, back = false, upTo = null, peek = null, tabOn = null; // back: this page came from the pause list. upTo: this page sits inside another. peek: what to do when the cursor lands on something
  const coins = () => { $('pu').innerHTML = `${ic('shell')}${S?.shells ?? 0}`; };
  const page = (b, c, html) => { b.className = c; b.innerHTML = html; b.scrollTop = 0; peek = null; coins(); }, titled = (t, i) => { $('st').textContent = t; if (i) $('hi').src = G.icon(i); };
  const land = (b, sel) => { const n = (sel && b.querySelector(sel)) || b.querySelector('[data-k]:not(:disabled)') || ($('sx').hidden ? null : $('sx')); if (pc) n?.focus({ preventScroll: true }); if (n?.dataset.k) peek?.(n); };
  const TABS = ['Glims', 'Bag', 'Story', 'Map', 'Notes', 'Keeper', 'Friends', 'Options'], label = (n) => (n === 'Friends' ? 'Friends' : n === 'Notes' ? 'Field notes' : n === 'Keeper' ? named() : n);
  const sheet = (title, fill, o = {}) => new Promise((r) => {
    onClose?.(); onClose = r; upTo = null; tabOn = o.tab || null; titled(title, o.icon || o.tab || 'lamp'); show('sheet'); $('sheet').className = o.tray && pc ? 'tray' : ''; show('sx', !o.lock); $('sx').lastElementChild.textContent = back ? 'Back' : 'Close'; show('pu', !!S && mode === 'walk'); show('tabs', !!o.tab);
    $('tabs').innerHTML = o.tab ? `<kbd>Q</kbd>${TABS.map((n) => `<button data-tab="${n}" class="${n === o.tab ? 'on' : ''}" aria-label="${n}" title="${n}">${ic(n)}</button>`).join('')}<kbd>E</kbd>` : ''; $('hint2').innerHTML = `<span><kbd>Arrows</kbd>Choose</span><span><kbd>Enter</kbd>Pick</span>${o.tab ? '<span><kbd>Q</kbd><kbd>E</kbd>Turn the page</span>' : ''}${o.lock ? '' : '<span><kbd>Esc</kbd>Back</span>'}`;
    const b = $('body'); b.onclick = b.oninput = null; b.className = ''; peek = null; fill(b); land(b);
  });
  const open = (n) => sheet(label(n), PAGES[n], { tab: n }).then(() => { near = false; }), turn = (n) => { if (!tabOn || n === tabOn) return; fx('tap'); if (back) pause0 = LIST.findIndex(([m]) => m === n); open(n); };
  $('tabs').onclick = (e) => { const n = e.target.closest('button')?.dataset.tab; if (n) turn(n); };
  $('body').addEventListener('focusin', (e) => { const n = e.target.closest('[data-k]'); if (n) peek?.(n); });
  const closeSheet = (stay) => { show('sheet', false); const f = onClose; onClose = null; upTo = null; tabOn = null; f?.(); save(); if (back) { back = false; if (stay !== true) pauseMenu(pause0); } if (pc && mode === 'battle') ($('moves').querySelector(`[data-m="${controls.last}"]:not(:disabled)`) || $('moves').querySelector('button:not(:disabled)') || $('tools').firstChild)?.focus?.(); };
  const goBack = () => { if ($('sx').hidden) return; fx('tap'); if (upTo) { const f = upTo; upTo = null; f(); } else closeSheet(); };
  $('sx').onclick = goBack;
  const inner = (title, up, b, c, html) => { page(b, c, html); titled(title); upTo = up; };
  const health = (m) => { const max = G.stats(m).hp; return `<span class="hp"><b>HP</b>${bar(m.hp / max)}<em>${m.hp > 0 ? `${m.hp}/${max}` : 'Dimmed'}</em></span>`; };
  // one creature of yours, as a row you can pick
  const slot = (m, k, o = {}) => `<button class="slot${m.hp > 0 ? '' : ' out'}" data-k="${k}" style="--c:${el(G.SPECIES[m.sp].el).c}" ${o.off ? 'disabled' : ''}><span class="pic">${mini(skin(m))}</span><span class="txt"><b><span>${G.SPECIES[m.sp].n}</span>${gleam(m)}${icons2(m.sp)}<em>Lv ${m.lvl}</em></b>${health(m)}${o.note ? `<small>${o.note}</small>` : ''}</span>${o.end || ''}</button>`;
  const usable = (it, m) => { const I = G.ITEMS[it]; return I.heal ? m.hp > 0 && m.hp < G.stats(m).hp : I.revive ? m.hp <= 0 : false; };
  const partyBody = (use, ok) => (b) => { page(b, 'pg-pick', S.party.map((m, i) => slot(m, i, { off: !ok(m, i), note: B && i === B.ai && m.hp > 0 ? 'Out there now' : '' })).join('')); onpick(b, (k) => use(+k)); };
  const bagBody = (use, inFight) => (b, sel) => {
    const own = Object.keys(G.ITEMS).filter((k) => S.bag[k] > 0 && !(inFight && G.ITEMS[k].key)), again = (k) => { titled('Bag', 'Bag'); bagBody(use, inFight)(b, k); }, shelf = [...G.SHELVES, ...(inFight ? [] : [['Kept things', (I) => I.key]])];
    const can = (k) => { const I = G.ITEMS[k]; return I.key ? false : I.heal || I.revive ? S.party.some((m) => usable(k, m)) : inFight && !((I.chime || I.lamp) && B.kind === 'keeper') && !(I.chime && B.chime) && !(I.lamp && B.kind === 'boss' && B.foe.hp > G.stats(B.foe).hp * 0.4); };
    const why = (k) => { const I = G.ITEMS[k]; return can(k) ? '' : I.key ? 'You keep this one with you.' : I.heal || I.revive ? (I.revive ? 'Nobody is dimmed.' : 'Nobody needs it.') : inFight ? 'Not in this battle.' : 'For use in a battle.'; };
    page(b, 'pg-bag', own.length ? `<div class="shelves">${shelf.map(([t, f]) => [t, own.filter((k) => f(G.ITEMS[k]))]).filter(([, l]) => l.length).map(([t, l]) => `<h3>${t}</h3><div class="tiles">${l.map((k) => `<button class="tile${can(k) ? '' : ' no'}" data-k="${k}"><img class="it" alt="" src="${G.itemURL(k)}"><span class="txt"><b>${G.ITEMS[k].n}</b><small>${G.ITEMS[k].d}</small></span><em>${S.bag[k]}</em></button>`).join('')}</div>`).join('')}</div><aside class="panel" id="pane"></aside>` : `<div class="panel none">${ic('Bag', 'xl')}<p>Empty. Any Roost sells what you need.</p></div>`);
    peek = (n) => { const k = n.dataset.k, I = G.ITEMS[k]; if (!I) return; $('pane').innerHTML = `<span class="plinth"><img class="it xl" alt="" src="${G.itemURL(k)}"></span><h3>${I.n}</h3><p class="lead">You have ${S.bag[k]}</p><p>${I.d}</p><p class="does ${can(k) ? 'good' : ''}">${can(k) ? '<kbd>Enter</kbd>Use it' : why(k)}</p>`; };
    onpick(b, (k) => { const I = G.ITEMS[k]; if (!can(k)) return fx('miss'); fx('tap'); if (!I.heal && !I.revive) return use(k, B.ai); const up = () => { again(`[data-k="${k}"]`); land(b, `[data-k="${k}"]`); }; partyBody((i) => { upTo = null; use(k, i); }, (m) => usable(k, m))(b); titled(`${I.n}: who for?`); upTo = up; land(b); }); if (sel) land(b, sel);
  };
  // a better lamp, handed over by a warden: what it is, what it does, and what is still to be won
  const prize = async (k) => {
    if (S.flags['z_' + k]) return; const I = G.ITEMS[k], line = ['lamp', ...G.PRIZES]; S.flags['z_' + k] = 1; give(k, I.gift); save(); if (G.fast) return; fx('own');
    await sheet('A better Glimlamp', (b) => {
      page(b, 'pg-prize', `<div class="won"><i class="rays"></i><img class="it xl" alt="" src="${G.itemURL(k)}"></div><h3>${I.gift} × ${I.n}</h3><p class="luck">${I.lamp}× <span>catch rate</span></p><div class="line">${line.map((q) => { const L = G.ITEMS[q], on = q === 'lamp' || S.flags['z_' + q]; return `<span class="${q === k ? 'now' : on ? 'on' : 'off'}"><img class="it" alt="" src="${G.itemURL(q)}"><b>${L.lamp}×</b></span>`; }).join('')}</div><p class="lead">Every Roost sells them now.</p><button class="gold" data-k="ok">Take them</button>`);
      setTimeout(() => { land(b, '[data-k="ok"]'); onpick(b, () => { fx('tap'); closeSheet(); }); }, 350);
    }, { lock: true, icon: 'lamp' });
  };
  // the lantern does this by itself, the first time somebody in it is bright enough
  const dawn = async () => {
    S.flags.wick = 1; give('everwick', 1); save(); if (G.fast) return; fx('lamp'); const all = [...S.party, ...S.roost].filter((m) => G.RADIANT[m.sp]).slice(0, 5);
    await say('', 'Your lantern goes quiet. Then it goes very, very bright.', 'You look inside. The wick has stopped burning down. It is exactly as long as the day you lit it.'); fx('radiant');
    await sheet('The Everwick', (b) => {
      page(b, 'pg-prize pg-wick', `<div class="won"><i class="rays"></i><img class="it xl" alt="" src="${G.itemURL('everwick')}"></div><h3>Radiant forms</h3><p class="lead">Once in every fight, press <b>${ic('radiant')}Radiant</b> and pick a move. One Glim lets all of its light out, and stays that way until the fight is over.</p><div class="line">${all.map((m) => `<span class="now">${mini(skin(m))}<b>${G.SPECIES[m.sp].n}</b></span>`).join('')}</div><p class="lead">${all.length ? `${all.length > 1 ? 'These' : 'This one'} of yours can do it, from level ${G.RADIANT_AT}.` : `It takes level ${G.RADIANT_AT}, and the right kind of Glim.`} ${Object.keys(G.RADIANT).length} kinds can. Your Field notes keep the list.</p><button class="gold" data-k="ok">Take it</button>`);
      setTimeout(() => { land(b, '[data-k="ok"]'); onpick(b, () => { fx('tap'); closeSheet(); }); }, 350);
    }, { lock: true, icon: 'radiant' });
  };
  const shopBody = (where) => (b) => { // the Roost keeps the essentials; a chandlery stocks everything
    const top = b.scrollTop, stock = G.sold(has), next = G.PRIZES.find((k) => !has(G.ITEMS[k].from)), N = G.ITEMS[next];
    page(b, 'pg-shop', G.SHELVES.filter((_, i) => where !== 'roost' || i < 3).map(([t, f]) => `<h3>${t}${t === 'Glimlamps' && next ? '<small>Beat wardens to unlock better lamps.</small>' : ''}</h3><div class="wares">` + stock.filter((k) => f(G.ITEMS[k])).map((k) => { const I = G.ITEMS[k]; return `<div class="ware"><img class="it" alt="" src="${G.itemURL(k)}"><div class="txt"><b>${I.n}</b><small>${I.d}</small><small class="have">You carry ${S.bag[k] || 0}</small></div><div class="buy">${[1, 5].map((n) => `<button class="gold" data-k="${k}" data-n="${n}" ${S.shells < I.price * n ? 'disabled' : ''}><span>Buy ${n}</span><em>${ic('shell')}${I.price * n}</em></button>`).join('')}</div></div>`; }).join('') + (t === 'Glimlamps' && next ? `<div class="ware shut"><img class="it" alt="" src="${G.itemURL(next)}"><div class="txt"><b>${N.n}</b><small>${N.lamp} times the catch rate.</small><small class="have">Beat ${N.by} in ${N.at} to unlock it.</small></div></div>` : '') + '</div>').join(''));
    b.scrollTop = top; onpick(b, (k, e) => { const n = +e.dataset.n, c = G.ITEMS[k].price * n; if (S.shells >= c) { S.shells -= c; give(k, n); fx('note'); shopBody(where)(b); (b.querySelector(`[data-k="${k}"][data-n="${n}"]:not(:disabled)`) || b.querySelector(`[data-k="${k}"]:not(:disabled)`) || $('sx')).focus({ preventScroll: true }); } });
  };
  const charmBody = (b) => { // two things, one of each, and you did not get them here
    page(b, 'pg-shop pg-charms', `<h3>Under the coat<small>One of each. They work as long as you carry them.</small></h3><div class="wares">${G.CHARMS.map((k) => { const I = G.ITEMS[k], own = S.bag[k] > 0; return `<div class="ware"><img class="it" alt="" src="${G.itemURL(k)}"><div class="txt"><b>${I.n}</b><small>${I.d}</small></div><div class="buy"><button class="gold" data-k="${k}" ${own || S.shells < I.price ? 'disabled' : ''}>${own ? '<span>Yours</span>' : `<span>Buy</span><em>${ic('shell')}${I.price}</em>`}</button></div></div>`; }).join('')}</div>`);
    onpick(b, (k) => { const I = G.ITEMS[k]; if (S.shells < I.price || S.bag[k]) return; S.shells -= I.price; give(k, 1); save(); fx('shiny'); charmBody(b); (b.querySelector('[data-k]:not(:disabled)') || $('sx')).focus({ preventScroll: true }); });
  };
  const roostBody = (b, sel) => {
    const full = S.party.length >= 4, one = S.party.length < 2;
    page(b, 'pg-roost', `<section><h3>With you<em>${S.party.length} of 4</em></h3>${S.party.map((m, i) => slot(m, 'p' + i, { off: one, note: one ? 'Somebody has to come along' : 'Leave here to rest' })).join('')}${'<div class="slot empty">Room for one more</div>'.repeat(4 - S.party.length)}</section><section><h3>Resting<em>${S.roost.length}</em></h3>${full && S.roost.length ? '<p class="lead">You can carry four. Leave one here to make room.</p>' : ''}${S.roost.map((m, i) => slot(m, 'r' + i, { off: full, note: full ? '' : 'Take along' })).join('') || '<div class="slot empty">Empty beds. Any Glims you catch past four wait here.</div>'}</section>`);
    onpick(b, (k) => { const i = +k.slice(1); if (k[0] === 'p') S.roost.push(...S.party.splice(i, 1)); else S.party.push(...S.roost.splice(i, 1)); fx('tap'); roostBody(b, `[data-k="${k}"]:not(:disabled)`); }); if (sel) land(b, sel);
  };
  const moveCard = (k, m, brag = true) => { const v = G.MOVES[k], own = brag && v.sig ? (v.sig === m.sp ? `Only ${G.SPECIES[v.sig].n} knows this.${G.byHeart(m, k) ? ' It knows it by heart, so it hits a fifth harder.' : ''}` : `Kept from its days as ${G.SPECIES[v.sig].n}.`) : ''; return `<span class="mv${v.sig ? ' own' : ''}" style="--c:${el(v.el).c}"><i class="ei">${ic(v.el)}</i><span class="txt"><b>${v.n}</b><small>${v.d}${own ? ` <u>${own}</u>` : ''}</small></span><span class="mr"><em>${v.pow ? power(v, m, k) : v.heal ? 'Heals' : v.up ? 'Boost' : 'Trick'}</em><span>${v.cost ? flames(v.cost) : 'free'}</span></span></span>`; };
  const moves = (b, m, up, note, sel) => { // pick up to four
    const all = [...new Set(G.movesAt(m.sp, m.lvl))], on = G.known(m), top = b.scrollTop;
    inner(`${G.SPECIES[m.sp].n}'s moves`, up, b, 'pg-moves', `<div class="panel tally">${stand(skin(m))}<div><h3>${on.length} of 4 chosen</h3><p class="fl4">${[0, 1, 2, 3].map((i) => ic(i < on.length ? 'lamp' : 'dead')).join('')}</p><p class="${note ? 'bad' : ''}">${note || (all.length > 4 ? 'Pick any four. The rest stay learned.' : 'It learns more as it grows.')}</p></div></div><div class="choices">${all.map((k) => `<button class="mvp${on.includes(k) ? ' on' : ''}" data-k="${k}" aria-pressed="${on.includes(k)}"><i class="tick">${on.includes(k) ? ic('tick') : ''}</i>${moveCard(k, m)}</button>`).join('')}</div>`); b.scrollTop = note ? 0 : top; land(b, sel);
    onpick(b, (k) => { const at = on.indexOf(k), s = `[data-k="${k}"]`; fx('tap'); if (at >= 0) { if (on.length < 2) return moves(b, m, up, 'It needs at least one.', s); on.splice(at, 1); } else if (on.length < 4) on.push(k); else return moves(b, m, up, 'That is already four. Drop one first.', s); m.set = on; delete m.learn; moves(b, m, up, '', s); });
  };
  // where it came from and what it turns into
  const before = {}; for (const k in G.SPECIES) { const g = G.SPECIES[k].grow; if (g) before[g[0]] = k; }
  const family = (sp, now) => { let a = sp; while (G.SPECIES[a].from || before[a]) a = G.SPECIES[a].from || before[a]; const l = [a]; while (G.SPECIES[l[l.length - 1]].grow) l.push(G.SPECIES[l[l.length - 1]].grow[0]); if (!l.includes(sp)) l.push(sp); return l.length < 2 ? '<p class="lead">This one never changes. It is already all it will ever be.</p>' : `<div class="line">${l.map((k, i) => `${i ? `<i><b>Lv ${G.SPECIES[l[i - 1]].grow?.[1] ?? '?'}</b></i>` : ''}<span class="${k === now ? 'now' : ''}" style="--c:${el(G.SPECIES[k].el).c}"><span class="${S.seen[k] || k === now ? '' : 'unk'}">${mini(k, false)}</span><small>${S.seen[k] || k === now ? G.SPECIES[k].n : '???'}</small></span>`).join('')}</div>`; };
  const duel = (sp) => { const t = G.types(sp), by = (f) => G.TYPES.filter((k) => f(G.eff(k, t))), g = G.TYPES.filter((k) => t.some((e) => G.eff(e, k) > 1)), x = (l) => l.map((k) => `<span class="tag just" style="--c:${el(k).c}" title="${el(k).name}" aria-label="${el(k).name}">${ic(k)}${G.eff(k, t) > 2 ? '<b>!!</b>' : ''}</span>`).join(''), none = by((v) => !v); return `<div class="duel"><span>${ic('up')}Strong against</span><span>${g.map((k) => x([k]).replace('<b>!!</b>', '')).join('') || '<small>nothing</small>'}</span><span>${ic('down')}Watch out for</span><span>${x(by((v) => v > 1))}</span>${none.length ? `<span>${ic('guard')}Untouched by</span><span>${x(none)}</span>` : ''}</div>`; };
  const NAMES = { hp: ['star', 'Health'], atk: ['fist', 'Attack'], def: ['guard', 'Defence'], spd: ['fast', 'Speed'] }, tops = {}, best = (lvl) => (tops[lvl] ??= Object.fromEntries(Object.keys(NAMES).map((k) => [k, Math.max(...G.ORDER.map((sp) => G.stats({ sp, lvl })[k]))])));
  const gift = (sp) => { const g = G.passive(sp); return g ? `<div class="gift">${ic('star')}<span><i>Passive</i><b>${g.n}</b><small>${g.d}</small>${g.say ? `<q>${g.say}</q>` : ''}</span></div>` : ''; }; // what a fable is always doing
  // the other shape it has, for one fight at a time
  const radiance = (sp, m) => { const R = G.RADIANT[sp]; if (!R) return ''; const Z = G.SPECIES[R.id], id = R.id + (m?.shiny || (!m && other && S.shine?.[sp]) ? '*' : ''), a = m && G.stats(m), z = m && G.stats({ ...m, sp: R.id }), ok = has('wick') && (!m || m.lvl >= G.RADIANT_AT); return `<div class="glory"><h4>${ic('radiant')}Radiant ${Z.short}</h4><div class="top">${stand(id)}<div>${ok ? '' : `<p class="lead">${m && m.lvl < G.RADIANT_AT ? `From level ${G.RADIANT_AT}` : 'It is waiting for something in your lantern to change'}.</p>`}<p class="tags">${kinds(R.id)}</p>${m ? `<p class="ups">${['atk', 'def', 'spd'].filter((k) => z[k] > a[k]).map((k) => `<span>${ic(NAMES[k][0])}${NAMES[k][1]} <b>+${z[k] - a[k]}</b></span>`).join('')}</p>` : ''}</div></div>${gift(R.id)}${moveCard(Z.sig[1], { sp: R.id, lvl: m?.lvl || 1 }, false)}</div>`; };
  const figures = (m) => { const st = G.stats(m), top = best(m.lvl); return `<div class="stats">${Object.entries(NAMES).map(([k, [i, n]]) => `<span>${ic(i)}${n}</span><b>${st[k]}</b>${bar(1, 'st').replace('100%', pct(st[k] / top[k]))}`).join('')}</div>`; };
  const nextXp = (m) => { const need = G.need(m.lvl), full = m.lvl >= G.cap(); return `<span class="hp"><b class="x">XP</b>${bar(full ? 1 : m.xp / need, 'xp')}<em>${full ? 'Full' : `${need - m.xp} to go`}</em></span>`; };
  const glim = (b, i, up) => { // one creature, everything about it
    const m = S.party[i], s = G.SPECIES[m.sp], again = () => glim(b, i, up), full = m.lvl >= G.cap() && m.lvl < G.TOP;
    inner(s.n, up, b, 'pg-glim', `<section class="panel hero" style="--c:${el(s.el).c}">${stand(skin(m))}<h3><span>${s.n}${gleam(m)}</span><em>Lv ${m.lvl}</em></h3><p class="tags">${kinds(m.sp)}</p>${health(m)}${nextXp(m)}${full ? `<p>That is as bright as your lantern can hold until ${G.why().replace(/burns$/, 'is lit')}.</p>` : ''}<div class="row"><button class="gold" data-k="moves">${ic('fist')}Change moves</button>${i ? `<button data-k="lead">${ic('up')}Put in front</button>` : ''}</div></section><section class="panel"><p class="says">${s.d}</p>${gift(m.sp)}${figures(m)}${duel(m.sp)}<h4>How it grows</h4>${family(m.sp, m.sp)}${radiance(m.sp, m)}</section><section class="set"><h4>Moves it carries</h4>${G.known(m).map((k) => moveCard(k, m)).join('')}</section>`); land(b);
    onpick(b, (k) => { fx('tap'); if (k === 'moves') return moves(b, m, again); S.party.unshift(...S.party.splice(i, 1)); up(); });
  };
  // a Glim with wings takes you anywhere you have been. It needs the sky, and it needs to be awake
  const flier = () => S.party.find((m) => m.hp > 0 && G.WINGED.has(m.sp)), roofed = () => map().inside || map().cave || map().dark, land0 = (m) => { const at = Object.entries(G.MAPS[m === 'saltmere' ? 'roost' : m + '_roost']?.exits || {})[0]; if (at) return at[1].slice(1, 3); const M = G.MAPS[m]; if (Array.isArray(M.arrive)) return M.arrive; for (const k in G.MAPS) if (S.been[k]) for (const e of Object.values(G.MAPS[k].exits || {})) if (e[0] === m) return e.slice(1, 3); return null; };
  const fliesTo = () => Object.keys(G.MAPS).filter((m) => G.MAPS[m].at && S.been[m] && m !== S.map && land0(m));
  const fly = async (m) => { const g = flier(); if (!g || roofed() || G.tale.tied()) return; closeSheet(true); fx(G.SPECIES[g.sp].el); await passTo(m, ...land0(m), { fly: skin(g) }); await pump(); };
  // the place you are in, dot for dot
  let near = false; const plotHere = () => ({ marks: G.mini.marks(S, has, folk()), aim: opt.guide === false ? null : G.tale.point(), pals: G.net.here(S.map).map((q) => ({ x: q.x, y: q.y, c: q.hue })), t: clock });
  const around = (b) => { near = true; const box0 = innerWidth;
    page(b, 'pg-map pg-here', `<div id="map"></div><div class="side"><div class="flip"><button data-v="far">${ic('Map')}Whole coast</button><button class="on" data-v="near">${ic('pin')}${esc(map().n)}</button></div><section class="panel goal"><h4>${ic('pin')}Where next</h4><p>${esc(G.goal(has))}</p></section><p class="key"><i style="background:#fff"></i>You<i style="background:#ffd24a"></i>Go here<i style="background:#ff6a5a"></i>Keeper to beat<i style="background:#9a7ce0"></i>Way out</p><p class="lead">${map().town || map().inside ? '' : `You have seen ${Math.round(G.mini.share(S, S.map) * 100)}% of this place.`}</p></div>`);
    const r = $('map').getBoundingClientRect(), d = devicePixelRatio || 1, c = G.mini.whole(S, plotHere(), [Math.max(200, (r.width - 24)), Math.max(150, pc ? Math.min(r.height, $('sheet').lastElementChild.getBoundingClientRect().top - r.top || r.height) - 26 : box0)]); c.setAttribute('role', 'img'); c.setAttribute('aria-label', `Map of ${map().n}`); $('map').append(c); void d;
    b.onclick = (e) => { if (e.target.closest('[data-v="far"]')) { fx('tap'); near = false; atlas(b); land(b, '[data-v="near"]'); } }; };
  const atlas = (b) => { if (near) return around(b);
    const go = has('end') && !map().dark, been = (m) => S.been[m], MP = G.MAPS, here0 = !map().inside ? S.map : S.map.split('_').length > 1 ? S.map.split('_')[0] : S.map === 'lamp' ? 'gale' : 'saltmere', here = MP[here0]?.at ? here0 : here0.split('_')[0], act2 = has('sailed');
    const next = (m) => G.ROADS.some(([x, y]) => (x === m && been(y)) || (y === m && been(x))) && (act2 || ['saltmere', 'marsh', 'hollow', 'gale'].includes(m)), towns = Object.keys(MP).filter((m) => MP[m].at && been(m) && MP[m].town && m !== S.map);
    const bird = flier(), there = fliesTo(), wings = there.length ? `<section class="wings"><h4>${ic('gale')}Fly</h4>${!bird ? '<p class="lead">Bring a Glim with wings, and it can carry you anywhere you have been.</p>' : roofed() ? `<p class="lead">${G.SPECIES[bird.sp].n} needs open sky. Go outside first.</p>` : G.tale.tied() ? '<p class="lead">Not in the middle of this.</p>' : `<p class="lead">${G.SPECIES[bird.sp].n} will take you. Pick a place.</p><div class="towns">${there.map((m) => `<button data-k="f:${m}">${ic(MP[m].town || m === 'saltmere' ? 'lamp' : 'moss')}${MP[m].n}</button>`).join('')}</div>`}</section>` : '';
    page(b, 'pg-map', `<div id="map" role="img" aria-label="Map of the coast. You are at ${MP[here].n}. Visited: ${Object.keys(MP).filter((m) => MP[m].at && been(m)).map((m) => MP[m].n).join(', ')}."></div><div class="side"><div class="flip"><button class="on" data-v="far">${ic('Map')}Whole coast</button><button data-v="near">${ic('pin')}${esc(map().n)}</button></div><section class="panel goal"><h4>${ic('pin')}Where next</h4><p>${esc(G.goal(has))}</p></section><p class="key"><i style="background:#e8503f"></i>You<i style="background:#e8ae45"></i>Lit<i style="background:#8a7fa8"></i>Dark<i style="background:#6a6488"></i>Not visited</p>`
      + wings + (go && towns.length && !(flier() && !roofed()) ? `<section><h4>${ic('lamp')}Travel by lamplight</h4><div class="towns">${towns.map((m) => `<button data-k="${m}">${MP[m].n}</button>`).join('')}</div></section>` : '')
      + (has('end') ? `<section><h4>${ic('Notes')}Fables</h4>${G.QUESTS.map((q) => `<div class="tale${has(q.done) ? ' done' : has(q.on) ? ' on' : ''}">${ic(has(q.done) ? 'tick' : has(q.on) ? 'star' : 'zzz')}<span class="txt"><b>${has(q.on) ? q.n : 'Untold'}</b><small>${has(q.done) ? 'Finished.' : has(q.on) ? q.t(has, api) : `Starts with ${q.who}.`}</small></span></div>`).join('')}</section>` : '') + '</div>');
    const d = devicePixelRatio || 1, box = $('map').getBoundingClientRect(); for (const far of MP[here].far ? [true, false] : been('briar') ? [false, true] : [false]) { const c = G.chart({ far, act2, here, been, next, lit: (m) => (MP[m].lit ? has(MP[m].lit) : m === 'saltmere' && has('end')) }); c.dataset.far = far ? 1 : 0; c.style.width = `${Math.max(1, Math.floor(Math.min(box.width - 24, pc ? (box.height - 24) * 312 / 232 : 1000) * d / 312)) * 312 / d}px`; $('map').append(c); }
    b.addEventListener('click', atlas.on ??= (e) => { if (!$('body').classList.contains('pg-map') || near) return; if (e.target.closest('[data-v="near"]')) { fx('tap'); e.stopPropagation(); around($('body')); return land($('body'), '[data-v="far"]'); } const c = e.target.closest('#map canvas'); if (!c || !flier() || roofed() || G.tale.tied()) return; const q = c.getBoundingClientRect(), X = (e.clientX - q.left) / q.width * 312, Y = (e.clientY - q.top) / q.height * 232, m = fliesTo().filter((k) => !!G.MAPS[k].far === (c.dataset.far === '1')).map((k) => [k, Math.hypot(G.MAPS[k].at[0] - X, G.MAPS[k].at[1] - Y)]).sort((p, r) => p[1] - r[1])[0]; if (m && m[1] < 16) { fx('tap'); fly(m[0]); } });
    onpick(b, (k) => { if (k.startsWith('f:')) return fly(k.slice(2)); closeSheet(true); fx('lamp'); S.home = k === 'saltmere' ? 'roost' : k + '_roost'; passTo(k, ...MP[k].arrive, 'light'); });
  };
  const time = () => { const s = Math.floor(S.secs || 0), h = Math.floor(s / 3600); return `${h ? h + ' h ' : ''}${Math.floor(s / 60) % 60} min`; }, named = () => S.name || 'Keeper';
  const KINDS = [['All', () => true, ''], ['Common', (s) => !s.rank && !s.rare, 'Nearly all of them grow up into something else. Those ones are never found wild.'], ['Rare', (s) => s.rare, 'Four in each wild place. Any wild Glim there has a 1 in 20 chance to be one particular rare. The rest are what they grow into.'], ['Old lights', (s) => s.rank === 'old', 'One for each kind of country. 1 in 1,000 to meet, or 3 in 1,000 once you have befriended every ordinary kind in that place.'], ['Fables', (s) => s.rank === 'fable', 'Found by finishing their stories.'], ['Radiant', (s) => s.radiant, 'From level 45, these can let all of their light out: once in a fight, until it ends.']];
  // every type, and what it does to every other
  let typeAt = 'ember';
  const typeChart = (b, up) => {
    const col = (t, h, l) => (l.length ? `<h4 class="${t}">${h}</h4><p class="tags">${l.map(tag).join('')}</p>` : ''), hit = (e, f) => G.TYPES.filter((k) => f(G.eff(e, k))), take = (e, f) => G.TYPES.filter((k) => f(G.eff(k, e)));
    const about = (e) => { const n = G.ORDER.filter((k) => S.seen[k] && G.types(k).includes(e)).length; return `<h3 class="ty" style="--c:${el(e).c}">${ic(e, 'lg')}<span>${el(e).name}</span><em>${n} seen</em></h3><div class="sides"><section><h5>When it attacks</h5>${col('good', 'Strong against', hit(e, (v) => v > 1))}${col('bad', 'Weak against', hit(e, (v) => v && v < 1))}${col('bad', 'Does nothing to', hit(e, (v) => !v))}</section><section><h5>When it is hit</h5>${col('bad', 'Hurt more by', take(e, (v) => v > 1))}${col('good', 'Hurt less by', take(e, (v) => v && v < 1))}${col('good', 'Untouched by', take(e, (v) => !v))}</section></div><p class="lead">Two types count together: both weak to something is very weak. A move of a Glim's own type hits a quarter harder.</p>`; };
    inner('Types', up, b, 'pg-types', `<div class="kinds">${G.TYPES.map((e) => `<button data-k="${e}" style="--c:${el(e).c}">${ic(e)}<span>${el(e).name}</span></button>`).join('')}</div><section class="panel" id="pane"></section>`);
    const show1 = (e) => { typeAt = e; $('pane').innerHTML = about(e); b.querySelectorAll('.kinds button').forEach((n) => n.classList.toggle('on', n.dataset.k === e)); }; peek = (n) => G.EL[n.dataset.k] && show1(n.dataset.k); show1(typeAt); onpick(b, (k) => { fx('tap'); show1(k); if (!pc) $('pane').scrollIntoView({ block: 'nearest' }); }); land(b, `[data-k="${typeAt}"]`);
  };
  let kind = 0, noted = null; const nth = (k) => String(G.ORDER.indexOf(k) + 1).padStart(3, '0');
  let other = false; const entry = (k, long) => { // what your notes say about one kind
    const s = G.SPECIES[k], sn = S.seen[k], got = S.got[k], cls = s.rank === 'old' ? 'Old light' : s.rank === 'fable' ? 'Fable' : s.rare ? 'Rare' : '';
    return `<section class="panel hero" style="--c:${sn ? el(s.el).c : '#6a64a0'}"><h3><span>${sn ? s.n : 'Unknown'}</span><em>No. ${nth(k)}</em></h3><div class="top">${stand(k + (other && S.shine?.[k] ? '*' : ''), sn ? '' : 'unk')}<p class="tags">${sn ? kinds(k) : ''}${cls && sn ? `<span class="tag rare">${ic('star')}${cls}</span>` : ''}<span class="tag ${got ? 'yes' : 'not'}">${ic(got ? 'lamp' : 'dead')}${got ? 'Befriended' : sn ? 'Seen' : 'Not met'}</span>${got ? `<button class="tag coat${S.shine?.[k] ? '' : ' none'}" data-coat="${k}" ${S.shine?.[k] ? '' : 'disabled'}>${ic('star')}${S.shine?.[k] ? (other ? 'Usual colours' : 'Shiny colours') : 'No shiny yet'}</button>` : ''}</p></div>${got ? `<p class="says">${s.d}</p>${gift(k)}` : ''}${sn ? duel(k) : ''}${s.where && (sn || s.rank || S.got[s.from]) ? `<p class="where">${ic('pin')}<span>${s.where}</span></p>` : !sn ? '<p class="says">Nobody has written this page yet.</p>' : ''}${sn && (s.from || s.grow) ? `<h4>How it grows</h4>${family(k, k)}` : ''}${got && s.sig ? `<h4>Its own move, at level ${s.sig[0]}</h4>${moveCard(s.sig[1], { sp: k, lvl: 1 }, false)}` : ''}${got ? radiance(k) : sn && s.radiant ? `<p class="where">${ic('radiant')}<span>It has a Radiant form. Catch it to find out.</span></p>` : ''}</section>`;
  };
  $('body').addEventListener('click', (e) => { const n = e.target.closest('[data-coat]'); if (!n) return; e.stopPropagation(); fx('shiny'); other = !other; const k = n.dataset.coat, box = $('pane') || $('body'); const y = box.scrollTop; box.innerHTML = entry(k); box.scrollTop = y; if (pc) box.querySelector('[data-coat]')?.focus({ preventScroll: true }); }, true);
  // the story so far: what you are doing, the pages you have found, and the chapters behind you
  const leafBody = (c) => `<div class="leaf"><canvas width="96" height="60"></canvas><div>${c.page.map((l) => `<p>${esc(l)}</p>`).join('')}</div></div>`, doodle = (b, c) => { const k = b.querySelector('.leaf canvas'); if (k) G.tale.doodle(k.getContext('2d'), c.id); };
  G.tale.leaf = (c) => sheet('A page of the notebook', (b) => { page(b, 'pg-leaf', leafBody(c)); doodle(b, c); }, { icon: 'Story' });
  const PAGES = {
    Story: (b, sel) => {
      const t = G.tale, all = G.TALES, c = t.track(), card = t.card(), own = all.filter((q) => q.page && (t.done(q) || all.indexOf(q) < t.from())), extra = all.filter((q) => all.indexOf(q) < t.from() && !t.done(q)), past = all.filter((q) => t.done(q)), again = () => { titled('Story', 'Story'); PAGES.Story(b, sel0); }; let sel0 = '';
      page(b, 'pg-story', `<div class="cols"><section class="panel goal"><h4>${ic('pin')}${c ? `Chapter ${all.indexOf(c) + 1} of ${all.length}` : 'Back by breakfast'}</h4><h3>${esc(card ? card.n : 'The end')}</h3><p>${esc(card ? card.t + (card.c ? ` ${card.c}.` : '') : 'Everybody got home.')}</p></section>`
        + (own.length ? `<section><h4>${ic('Story')}The notebook</h4><div class="leaves">${own.map((q) => `<button data-k="p:${q.id}"><b>${all.indexOf(q) + 1}</b><span>${esc(q.place)}</span></button>`).join('')}</div></section>` : '')
        + (extra.length ? `<section><h4>${ic('star')}Still to do, if you like</h4><p class="lead">These places had trouble of their own before you knew to look. Go back whenever you want to.</p>${extra.map((q) => `<div class="tale${t.stage(q) ? ' on' : ''}">${ic(t.stage(q) ? 'star' : 'zzz')}<span class="txt"><b>${esc(q.n)}</b><small>${esc(q.place)}. ${esc(t.step(q)?.t || '')}</small></span><button data-k="f:${q.id}" class="${S.follow === q.id ? 'gold' : ''}">${S.follow === q.id ? 'Following' : 'Follow'}</button></div>`).join('')}</section>` : '')
        + (past.length ? `<section><h4>${ic('tick')}Finished</h4>${past.reverse().map((q) => `<div class="tale done">${ic('tick')}<span class="txt"><b>${esc(q.n)}</b><small>${esc(q.sum)}</small></span></div>`).join('')}</section>` : '') + '</div>');
      onpick(b, (k) => { const q = all.find((x) => x.id === k.slice(2)); fx('tap'); if (k[0] === 'f') { if (S.follow === q.id) delete S.follow; else S.follow = q.id; save(); const y = b.scrollTop; PAGES.Story(b, `[data-k="${k}"]`); b.scrollTop = y; return; } sel0 = `[data-k="${k}"]`; inner(q.place, again, b, 'pg-leaf', leafBody(q)); doodle(b, q); land(b); }); land(b, sel);
    },
    Glims: (b, sel) => {
      const again = () => { titled('Glims', 'Glims'); PAGES.Glims(b, `[data-k=m${Math.max(0, at)}]`); }; let at = -1;
      page(b, 'pg-team', `<section class="panel hero" id="big"></section><div class="slots">${S.party.map((m, i) => slot(m, 'm' + i, { note: i ? '' : `${ic('lamp')}Goes out first` })).join('')}${'<div class="slot empty">Room for one more</div>'.repeat(4 - S.party.length)}${S.roost.length ? `<p class="lead">${S.roost.length} more resting at the Roost.</p>` : ''}</div>`);
      peek = (n) => { const i = +n.dataset.k.slice(1); if (i === at) return; at = i; const m = S.party[i], s = G.SPECIES[m.sp]; $('big').style.setProperty('--c', el(s.el).c); $('big').innerHTML = `${stand(skin(m))}<h3><span>${s.n}${gleam(m)}</span><em>Lv ${m.lvl}</em></h3><p class="tags">${kinds(m.sp)}<span class="pn">${ic('star')}${G.passive(m.sp)?.n || ''}</span></p>${health(m)}${nextXp(m)}<div class="chips">${G.known(m).map((k) => `<span style="--c:${el(G.MOVES[k].el).c}">${ic(G.MOVES[k].el)}${G.MOVES[k].n}</span>`).join('')}</div>`; };
      if (S.party.length) peek(b.querySelector('[data-k]')); onpick(b, (k) => { fx('tap'); at = +k.slice(1); glim(b, at, again); }); if (sel) land(b, sel);
    },
    Bag: (b, sel) => bagBody((k, i) => { const I = G.ITEMS[k], m = S.party[i], max = G.stats(m).hp; m.hp = I.revive ? Math.round(max * I.revive) : Math.min(max, m.hp + I.heal); S.bag[k]--; fx('heal'); titled('Bag', 'Bag'); PAGES.Bag(b, `[data-k="${k}"]`); })(b, sel),
    Map: (b) => atlas(b),
    Notes: (b) => {
      const got = (k) => S.got[k], ks = G.ORDER.filter((k) => KINDS[kind][1](G.SPECIES[k])), n = ks.filter(got).length;
      page(b, 'pg-notes', `<div class="tabs2">${KINDS.map(([t, f], i) => { const all = G.ORDER.filter((k) => f(G.SPECIES[k])); return `<button data-k="t${i}" class="${i === kind ? 'on' : ''}">${t}<em>${all.filter(got).length}/${all.length}</em></button>`; }).join('')}<button data-k="types">Types<span>${ic('ember')}</span></button></div><div class="book"><div class="done">${bar(1, 'st gold').replace('100%', pct(n / ks.length))}</div>${KINDS[kind][2] ? `<p class="lead">${KINDS[kind][2]}</p>` : ''}<div class="grid">${ks.map((k) => `<button data-k="${k}" class="${got(k) ? 'got' : S.seen[k] ? 'met' : 'unk'}" style="--c:${S.seen[k] ? el(G.SPECIES[k].el).c : '#3c3672'}" aria-label="${S.seen[k] ? G.SPECIES[k].n : 'Unknown'}"><img alt="" ${G.drawn(k) ? `src="${G.spriteURL(k)}"` : `data-late="${k}"`}><small>${nth(k)}</small>${got(k) ? ic('lamp') : ''}</button>`).join('')}</div></div><aside id="pane"></aside>`);
      const late = () => { const l = [...b.querySelectorAll('[data-late]')]; if (!l.length) return; const box = b.getBoundingClientRect(), i = l.find((n) => { const r = n.getBoundingClientRect(); return r.bottom > box.top && r.top < box.bottom; }) || l[0]; i.src = G.spriteURL(i.dataset.late); delete i.dataset.late; setTimeout(late, 0); }; setTimeout(late, 0); // whoever has not been drawn yet, the ones on screen first
      const first = ks.includes(noted) ? noted : ks.find((k) => S.seen[k]) || ks[0]; peek = (n) => { const k = n.dataset.k; if (!G.SPECIES[k] || $('pane').dataset.of === k) return; noted = k; $('pane').dataset.of = k; $('pane').innerHTML = entry(k); }; peek({ dataset: { k: first } });
      onpick(b, (k) => { fx('tap'); if (k === 'types') return typeChart(b, () => { titled('Field notes', 'Notes'); PAGES.Notes(b); land(b, '[data-k="types"]'); }); if (k[0] === 't' && KINDS[k.slice(1)]) { kind = +k.slice(1); PAGES.Notes(b); return land(b, `[data-k="${k}"]`); } if (pc) return peek(b.querySelector(`[data-k="${k}"]`)); const y = b.scrollTop; inner(S.seen[k] ? G.SPECIES[k].n : 'Unknown', () => { titled('Field notes', 'Notes'); PAGES.Notes(b); b.scrollTop = y; }, b, 'pg-entry', entry(k)); });
      if (pc) setTimeout(() => { const n = b.querySelector(`.grid [data-k="${first}"]`); if (n && document.activeElement?.closest('#body') && !document.activeElement.closest('.tabs2 .on ~ *')) n.scrollIntoView({ block: 'nearest' }); }, 0);
    },
    Keeper: (b) => {
      const towns = Object.values(G.MAPS).filter((m, i, a) => m.lit && a.findIndex((q) => q.lit === m.lit) === i), n = towns.filter((m) => has(m.lit)).length;
      page(b, 'pg-me', `<section class="panel card0"><div class="photo"><img alt="" src="${G.me.portrait(S.me ? G.me.big(S.me) : G.figure(G.HERO, 'hat', {}))}"></div><div class="who"><label for="named">Name</label><input id="named" maxlength="10" autocomplete="off" value="${esc(named())}"><p>Keeper of the ${n ? `${n} lit ${n > 1 ? 'lamps' : 'lamp'}` : 'last lantern'}</p><button id="look" class="gold" data-k="look">Change look</button></div></section><section class="facts">${[['pin', 'Place', map().n], ['shell', 'Shells', S.shells], ['Glims', 'Kinds befriended', `${Object.keys(S.got).length} of ${G.ORDER.length}`], ['clock', 'Time on the road', time()]].map(([i, a, c]) => `<div class="well">${ic(i, 'lg')}<span><small>${a}</small><b>${c}</b></span></div>`).join('')}<div class="panel goal"><h4>${ic('star')}Where next</h4><p>${G.goal(has)}</p></div></section><section class="panel badges"><h4>${ic('lamp')}Lamps you have lit<em>${n} of ${towns.length}</em></h4><div>${towns.map((m) => `<span class="${has(m.lit) ? 'on' : ''}">${ic(has(m.lit) ? 'lamp' : 'dead', 'lg')}<small>${S.been[Object.keys(G.MAPS).find((k) => G.MAPS[k] === m)] || has(m.lit) ? m.n.replace('The ', '') : '???'}</small></span>`).join('')}</div></section>`); b.onclick = null;
      $('look').onclick = async () => { fx('tap'); const again = back, t = tabOn; back = false; const me = await maker(S.me, S.name); if (me) { S.me = me.look; S.name = me.name || S.name; save(); fx('win'); } back = again; sheet(named(), PAGES.Keeper, { tab: t, icon: 'Keeper' }); }; $('named').oninput = (e) => { S.name = e.target.value.trim(); titled(named()); }; $('named').onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); $('look').focus(); } };
    },
    Friends: (b, sel) => {
      const l = G.net.friends, O = G.online, N = G.net, boss = l.find((f) => f.id === O.boss), busyNow = ['opening', 'joining'].includes(O.state), more = N.waiting ? `<p class="lead">${N.waiting} ${N.waiting > 1 ? 'others have' : 'other has'} the game open but ${N.waiting > 1 ? 'have' : 'has'} not started walking yet.</p>` : '', wrong = O.why ? `<p class="bad">${O.why}</p>` : '';
      // how things stand, in plain words, whatever they are
      const how = O.can ? (O.state === 'host' ? `<section class="panel stand2"><div class="txt"><small>You are hosting. Tell your friends this code:</small><b class="code">${O.code}</b><small>They open Glimkeeper, go to Friends, pick Join and type it. ${l.length ? 'You can leave: somebody else takes over.' : 'It works for as long as somebody is here.'}${O.listed ? '' : ' Taking over the code, one moment.'}</small></div><div class="does2"><button class="gold" data-k="copy">Copy code</button><button data-k="leave">${l.length ? 'Leave' : 'Stop hosting'}</button></div></section>` : O.state === 'guest' ? `<section class="panel stand2"><div class="txt"><b class="good">Connected</b><small>You are in game ${O.code}.${boss ? ` ${esc(boss.name)} is hosting.` : ''} It goes on if the host leaves.</small></div><div class="does2"><button data-k="leave">Leave</button></div></section>` : O.state === 'moving' ? `<section class="panel stand2"><div class="txt"><b>The host is gone. Keeping you together<i class="dots"></i></b><small>Somebody else is taking over game ${O.code}.</small></div><div class="does2"><button data-k="leave">Leave</button></div></section>` : busyNow ? `<section class="panel stand2"><div class="txt"><b>${O.waits === 'us' ? 'Getting an update' : O.waits === 'them' ? 'Your friends are updating' : O.waits === 'relay' ? 'Trying another way in' : O.waits === 'back' ? 'Going back to ' + O.code : O.state === 'opening' ? 'Opening your game' : 'Looking for ' + O.code}<i class="dots"></i></b><small>${O.waits === 'us' ? 'Your friend has a newer version. The game restarts by itself, then joins them.' : O.waits === 'them' ? 'Your version is newer. You join them by yourself as soon as they have it too. You can keep playing.' : O.waits === 'relay' ? 'Your networks do not connect directly, so the game goes through a relay.' : 'This takes a few seconds.'}</small></div><div class="does2"><button data-k="leave">Cancel</button></div></section>` : `<div class="two"><section class="panel"><h3>${ic('lamp', 'lg')}Host a game</h3><p>You get a code to give your friends. They walk into your world, up to ${O.MAX} of you at once.</p><button class="gold" data-k="host">Host a game</button></section><section class="panel"><h3>${ic('Exit', 'lg')}Join a friend</h3><p>Type the code they gave you.</p><form id="joining"><input id="code" maxlength="7" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="CODE" aria-label="Code"><button class="gold" type="submit">Join</button></form></section></div>${wrong ? `<div class="panel note">${wrong}</div>` : ''}<p class="lead">Your story, your save and your Glims stay your own.</p>`)
        : N.how === 'looking' ? `<section class="panel stand2"><div class="txt"><b>Connecting<i class="dots"></i></b><small>This can take up to a minute.</small></div></section>` : N.on ? `<section class="panel stand2"><div class="txt"><b class="good">Connected</b><small>${l.length ? 'Playing together.' : 'Nobody else is here yet.'}</small></div></section>` : N.how === 'on' ? `<section class="panel stand2"><div class="txt"><b class="bad">Connection lost</b><small>Trying to get it back.</small></div></section>` : '';
      const web = O.can || l.length ? '' : `<div class="panel none">${ic('Friends', 'xl')}<h3>${N.on || N.how === 'looking' ? 'How to play together' : 'You cannot connect from here'}</h3><p>${N.on || N.how === 'looking' ? 'On this page you only see people who were <u>invited by name</u> from the Share menu and are signed in. Friends who came through a public link can play, but nobody can see them.' : 'Friends who come through a public link, or are not signed in, can play but cannot see each other.'}</p><p>The easy way is <u>Glimkeeper for Windows</u>: one of you hosts, the others type in a code. No accounts needed.</p></div>`;
      page(b, 'pg-pals', how + more + (l.length ? `${l.map((f) => { const way = G.net.way(f, S, has), near = f.map === S.map, known = near || S.been[f.map] || G.MAPS[f.map].inside; f.face ??= G.me.portrait(f.look ? G.me.big(f.look) : G.figure(G.HERO, 'hat', {})); return `<div class="panel pal" style="--c:${f.hue}"><div class="photo"><img alt="" src="${f.face}"></div><div class="txt"><b>${esc(f.name)}</b><small>${ic('pin')}${near ? 'Right here with you' : known ? G.MAPS[f.map].n : 'Somewhere you have not been yet'}</small><small>${ic(f.doing === 'battle' ? 'heavy' : f.doing === 'away' ? 'zzz' : 'lamp')}${{ battle: 'In a battle', menu: 'Looking at a menu', away: 'Away for a moment' }[f.doing] || 'Out walking'}${f.lit ? `. ${f.lit} ${f.lit > 1 ? 'lamps' : 'lamp'} lit` : ''}</small><div class="crewed">${f.team.map(([sp, lv, sh]) => `<span title="${G.SPECIES[sp].n}">${mini(sp + (sh ? '*' : ''), false)}<em>Lv ${lv}</em></span>`).join('')}</div></div><div class="does2"><button class="gold" data-k="go:${esc(f.id)}" ${way ? '' : 'disabled'}>${near ? 'Already here' : way ? 'Go to them' : 'Can’t get there yet'}</button><button data-k="mute:${esc(f.id)}">${f.mute ? 'Hear them again' : 'Mute'}</button></div></div>`; }).join('')}<button class="gold" data-k="talk">${ic('talk')}Say something</button>` : web));
      if ($('joining')) $('joining').onsubmit = (e) => { e.preventDefault(); const v = $('code').value; $('code').blur(); fx('tap'); O.join(v); };
      onpick(b, (k, t) => { fx('tap'); if (k === 'host') return O.host(); if (k === 'leave') return O.leave(); if (k === 'copy') { const done = () => { t.textContent = 'Copied'; }; navigator.clipboard?.writeText(O.code).then(done, () => (t.textContent = O.code)); return; } if (k === 'talk') { closeSheet(true); return chat(); } const i = k.indexOf(':'), f = G.net.friends.find((q) => q.id === k.slice(i + 1)); if (!f) return PAGES.Friends(b); if (k.startsWith('mute')) { f.mute = !f.mute; PAGES.Friends(b); return land(b, `[data-k="${CSS.escape(k)}"]`); } const way = G.net.way(f, S, has); if (!way) return; closeSheet(true); fx('lamp'); passTo(...way, 'light'); }); if (sel) land(b, sel);
    },
    Options: (b, sel) => {
      const L = opt.light || 'auto', row = (i, h, p, k, on, vs) => `<button class="opt" data-k="${k}">${ic(i, 'lg')}<span class="txt"><b>${h}</b><small>${p}</small></span><span class="seg">${vs.map(([v, t]) => `<i data-v="${v}" class="${v === on ? 'on' : ''}">${t}</i>`).join('')}</span></button>`, act = (i, h, p, k, c = '') => `<button class="opt ${c}" data-k="${k}">${ic(i, 'lg')}<span class="txt"><b>${h}</b><small>${p}</small></span></button>`, slide = (i, h, k) => { const v = Math.round(G.audio.vol[k] * 100); return `<label class="opt vol">${ic(i, 'lg')}<span class="txt"><b>${h}</b></span><span class="slides"><input type="range" min="0" max="100" step="5" value="${v}" data-vol="${k}" aria-label="${h}" ${G.audio.on ? '' : 'disabled'}></span><em>${v}</em></label>`; }, OO = [['on', 'On'], ['off', 'Off']], oo = (v) => (v ? 'on' : 'off');
      page(b, 'pg-opts', row('sound', 'Sound', 'Everything, on or off', 'snd', oo(G.audio.on), OO) + slide('sound', 'Music volume', 'music') + slide('sound', 'Effects volume', 'sound') + row('fast', 'Move animations', 'Quick plays them faster', 'quick', oo(S.quick), [['off', 'Full'], ['on', 'Quick']]) + row('talk', 'Text', 'How fast people talk', 'brisk', oo(opt.brisk), [['off', 'Normal'], ['on', 'Fast']]) + row('sunny', 'Lighting', L === 'auto' ? `Drops if the game runs slow. Now ${light ? 'light' : 'full'}` : L === 'light' ? 'Rougher, but less work' : 'Always full detail', 'light', L, [['auto', 'Auto'], ['full', 'Full'], ['light', 'Light']])
        + row('pin', 'Quest tracker', 'The strip along the top, and the arrow when you stand still', 'guide', oo(opt.guide !== false), OO) + row('Map', 'Mini map', 'In the corner. Press it, or N, to open it', 'mini', oo(opt.mini !== false), OO) + (document.fullscreenEnabled ? row('screen', 'Full screen', document.body.classList.contains('touch') ? 'Hides everything but the game' : 'Or press F at any time', 'full', oo(document.fullscreenElement), OO) : '') + (pc && !document.body.classList.contains('touch') ? row('keys', 'Key hints', 'The strips along the bottom', 'keys', oo(opt.keys !== false), OO) : '') + (G.account.can ? act('Keeper', 'Account', G.account.state === 'in' ? esc(G.account.email) : 'Play the same save on your phone and your computer', 'acct') : '') + act('title', 'Start screen', 'Saves first, then goes back to the title', 'title') + act('bin', 'Erase save', 'Starts over. This cannot be undone', 'new', 'danger') + `<p class="lead">${ic('Save')}The game also saves by itself.</p>`);
      b.oninput = (e) => { const k = e.target.dataset?.vol; if (!k) return; const v = +e.target.value; G.audio.level(k, v / 100); opt['v_' + k] = v; keep(); e.target.closest('label').lastElementChild.textContent = v; if (k === 'sound' && clock - (b.rang || 0) > 0.12) { b.rang = clock; fx('note'); } };
      onpick(b, (k, t, e) => { fx('tap'); const v = e.target.dataset?.v, flip = (now) => (v ? v === 'on' : !now); if (k === 'snd' && flip(G.audio.on) !== G.audio.on) G.audio.toggle(); if (k === 'full') { full(); setTimeout(() => PAGES.Options(b, '[data-k=full]'), 250); return; } if (k === 'guide') { opt.guide = flip(opt.guide !== false); keep(); } if (k === 'mini') { opt.mini = flip(opt.mini !== false); keep(); } if (k === 'keys') { opt.keys = flip(opt.keys !== false); keep(); hints(); } if (k === 'quick') S.quick = flip(S.quick); if (k === 'brisk') { opt.brisk = flip(opt.brisk); keep(); } if (k === 'light') { opt.light = v || { auto: 'full', full: 'light', light: 'auto' }[L]; slow = 0; light = opt.light === 'light'; keep(); } if (k === 'title') { closeSheet(true); return toTitle(); } if (k === 'acct') { const again = back; back = false; closeSheet(true); back = again; return account(); } if (k === 'new') { t.dataset.k = 'sure'; t.querySelector('b').textContent = 'Really erase it?'; t.querySelector('small').textContent = 'Pick this again and it is gone for good'; return; } if (k === 'sure') { closeSheet(true); toTitle(true); started = true; return newGame(); } save(); PAGES.Options(b, `[data-k=${k}]`); }); if (sel) land(b, sel);
    },
  };
  // ---------- accounts: js/account.js ----------
  const ago = (t) => { const m = Math.floor((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.floor(m / 60)} h ago` : `${Math.floor(m / 1440)} days ago`; };
  const account = () => sheet('Account', (b) => {
    const A = G.account; let said = '', wrong = '', email = '', sure = false, wait = false; const HOW = { kept: () => (A.at ? `Saved to your account ${ago(A.at)}` : 'Ready. Your next save goes to your account'), looking: () => 'Looking at your account', waiting: () => 'A newer save is ready. It comes in as soon as you stop', asking: () => 'Two saves to choose from', behind: () => A.why, away: () => A.why };
    const draw = () => {
      if (!b.isConnected || !b.classList.contains('pg-acct')) return; if (document.activeElement?.tagName === 'INPUT' && b.contains(document.activeElement) && A.state === 'out' && !wrong && !said) return;
      if (A.state === 'in') { const old = A.old && A.about(A.old); page(b, 'pg-acct', `<div class="panel"><h3>${esc(A.email)}</h3><p>${(HOW[A.how] || HOW.looking)()}.</p>${wrong ? `<p class="wrong">${wrong}</p>` : ''}<p class="lead">Sign in on your other devices with the same email and password, and carry on where you left off.</p><div class="row"><button data-k="sync">Save now</button><button data-k="out">Sign out</button></div></div>${old ? `<div class="panel"><h3>An earlier game</h3><p>${esc(old.name)}, level ${old.top}, ${Math.floor(old.mins / 60)} h ${old.mins % 60} min. It was replaced by a new game.</p><div class="row"><button data-k="old">Swap it back in</button></div></div>` : ''}<button class="opt danger" data-k="end">${ic('bin', 'lg')}<span class="txt"><b>${sure ? 'Really delete it?' : 'Delete account'}</b><small>${sure ? 'Pick this again and the account and its save are gone. The save on this device stays' : 'Removes your email and your saved copy'}</small></span></button>`); }
      else { page(b, 'pg-acct', `<form class="panel" id="sign"><h3>One save on every device</h3><p>Play on your computer, carry on from your phone.</p><label for="em">Email</label><input id="em" type="email" inputmode="email" autocomplete="username" maxlength="120" value="${esc(email)}"><label for="pw">Password</label><input id="pw" type="password" autocomplete="current-password" minlength="6" maxlength="100"><p class="${wrong || A.why ? 'wrong' : 'fine'}" role="status">${wrong || said || A.why || 'New here? Pick a password you do not use anywhere else.'}</p><div class="row"><button type="submit" class="gold" data-k="in">Sign in</button><button type="button" data-k="up">Create account</button></div><button type="button" class="link" data-k="lost">I forgot my password</button></form>`); $('sign').onsubmit = (e) => { e.preventDefault(); go('in'); }; }
      b.querySelectorAll('button').forEach((q) => (q.disabled = wait));
    };
    const go = async (k) => {
      if (wait) return; fx('tap'); const em = $('em'), pw = $('pw'), p = pw?.value || ''; if (em) email = em.value; em?.blur(); pw?.blur(); if (k !== 'end') sure = false; wrong = said = ''; A.why = A.state === 'out' ? '' : A.why; wait = true; b.querySelectorAll('button').forEach((q) => (q.disabled = true));
      try { if (k === 'in') await A.signIn(email, p); if (k === 'up') { await A.signUp(email, p); fx('win'); } if (k === 'lost') { await A.forgot(email); said = 'If that email has an account, a link to choose a new password is on its way. Look in your spam too.'; } if (k === 'sync') { save(); await A.sync(); } if (k === 'out') { save(); await A.sync(); A.out(); said = 'Signed out. Your save is still on this device too.'; } if (k === 'old') { closeSheet(true); A.bringBack(); return; } if (k === 'end') { if (!sure) sure = true; else { await A.end(); sure = false; said = 'The account is gone.'; } } } catch (e) { wrong = esc(e.message); }
      wait = false; draw(); if (b.classList.contains('pg-acct')) land(b, '[data-k]');
    };
    b.className = 'pg-acct'; A.change = () => { if (!wait) draw(); }; draw(); onpick(b, (k) => { if (k !== 'in') go(k); }); if (A.state === 'in') { land(b, '[data-k]'); if (A.how !== 'looking') A.sync(); } else if (!document.body.classList.contains('touch')) $('em').focus();
  }, { icon: 'Keeper' }).then(() => { G.account.change = accountTag; accountTag(); });
  const accountTag = () => { const A = G.account; show('bAc', A.can && mode === 'title' && started); $('bAc').textContent = A.state === 'in' ? 'Account' : 'Sign in'; };
  const fresher = () => { if (mode === 'title' && started) { show('bGo', !!load()); $('bNew').textContent = 'New game'; delete $('bNew').dataset.sure; } }; G.account.fresh = fresher; G.account.change = accountTag;
  // two devices both moved on: which one?
  G.account.choose = (here, there) => new Promise((done) => sheet('Which game do you want?', (b) => {
    const card = (q, k, t, sub) => `<div class="panel"><h3>${t}</h3><p class="lead">${sub}</p><div class="crewed">${(q?.party || []).map((sp) => mini(sp, false)).join('')}</div><p><b>${esc(q?.name || '')}</b><br>${q?.place || ''}<br>Strongest Glim: level ${q?.top || 0}<br>${q?.kinds || 0} kinds befriended<br>Played ${Math.floor((q?.mins || 0) / 60)} h ${(q?.mins || 0) % 60} min</p><button class="gold" data-k="${k}">Keep this one</button></div>`;
    page(b, 'pg-which', `<p class="lead">You played on two devices without a connection, so there are two games. The other one is put aside, not thrown away.</p>${card(here, 'here', 'On this device', 'What you have been playing here')}${card(there, 'there', 'In your account', `From your ${there.by === 'Phone' ? 'phone' : 'computer'}, ${ago(there.at)}`)}`); onpick(b, (k) => { fx('tap'); const again = mode === 'title'; closeSheet(true); done(k); if (again) fresher(); });
  }, { lock: true, icon: 'Keeper' }));
  // ---------- the mirror: making yourself. Gives back { look, name }, or nothing if you back out ----------
  const maker = (old, name = '') => new Promise((done) => {
    let me = G.me.tidy(old), tab = 'Body', turn = 0, t = 0, last = performance.now(), alive = true; const L = G.me.LISTS, SL = G.me.SLIDERS, CO = G.me.COLOURS;
    const TABS = { Body: [['shape'], ['colour', 'skin', 'Skin'], ['slide', 'size legs legw feet torso chest belly hips arms armw hands neck head headw'.split(' ')]], Face: [['list', 'eye', 'Eyes'], ['colour', 'eyec', 'Eye colour'], ['slide', ['eyes', 'gap', 'eyey', 'nose', 'mouth', 'ears']], ['list', 'brow', 'Eyebrows'], ['list', 'nos', 'Nose'], ['list', 'lip', 'Mouth'], ['list', 'ear', 'Ears'], ['list', 'extra', 'Extras']], Hair: [['list', 'hair', 'Hair'], ['colour', 'hairc', 'Hair colour'], ['list', 'beard', 'Beard']], Clothes: [['list', 'top', 'Outfit'], ['colour', 'topc', 'Main colour'], ['colour', 'legc', 'Second colour'], ['list', 'hat', 'Hat'], ['colour', 'hatc', 'Hat colour']] };
    const finish = (v) => { alive = false; onClose = null; upTo = null; show('sheet', false); $('body').className = ''; done(v); };
    sheet(old ? 'Change your look' : 'Make your keeper', (b) => {
      b.classList.add('making'); b.innerHTML = `<div class="mirror"><canvas id="mv" width="100" height="100"></canvas><div class="row"><button data-a="random">Random</button><button data-a="silly">Silly</button><button data-a="turn">Turn</button></div><div class="sign"><input id="mn" aria-label="Name" maxlength="10" autocomplete="off" placeholder="Your name" value="${esc(name || '')}"><button data-a="done" class="go">${old ? 'Keep it' : 'Start'}</button></div></div><div class="wardrobe"><nav>${Object.keys(TABS).map((k) => `<button data-tab="${k}">${k}</button>`).join('')}</nav><div id="mk"></div></div>`;
      const paint = () => { b.querySelectorAll('nav button').forEach((q) => q.classList.toggle('on', q.dataset.tab === tab)); $('mk').innerHTML = TABS[tab].map(([kind, k, title]) => kind === 'shape' ? `<h3>Shape</h3><div class="chips">${Object.keys(G.me.SHAPES).map((n) => `<button data-shape="${n}">${n}</button>`).join('')}</div>` : kind === 'list' ? `<h3>${title}</h3><div class="chips">${L[k].map((n, i) => `<button data-list="${k}" data-v="${i}" class="${me[k] === i ? 'on' : ''}">${n}</button>`).join('')}</div>` : kind === 'colour' ? `<h3>${title}</h3><div class="dyes">${CO[k].map((c, i) => `<button data-dye="${k}" data-v="${c}" class="${me[k] === c ? 'on' : ''}" style="--c:${c}" aria-label="${title} ${i + 1}"></button>`).join('')}</div>` : `<div class="slides">${k.map((q) => `<label><span>${SL[q][0]}</span><input type="range" min="-100" max="100" step="5" value="${me[q]}" data-s="${q}"></label>`).join('')}</div>`).join(''); };
      paint(); b.oninput = (e) => { const s = e.target.dataset.s; if (s) me = { ...me, [s]: Math.abs(+e.target.value) < 6 ? 0 : +e.target.value }; };
      b.onclick = (e) => { const q = e.target.closest('button')?.dataset; if (!q) return; fx('tap'); const keepAt = (sel) => { const y = $('mk').scrollTop; paint(); $('mk').scrollTop = y; b.querySelector(sel)?.focus({ preventScroll: true }); };
        if (q.tab) { tab = q.tab; paint(); $('mk').scrollTop = 0; } if (q.shape) { me = { ...me, ...Object.fromEntries(Object.keys(SL).map((k) => [k, 0])), ...G.me.SHAPES[q.shape] }; keepAt(`[data-shape="${q.shape}"]`); } if (q.list) { me = { ...me, [q.list]: +q.v }; keepAt(`[data-list="${q.list}"][data-v="${q.v}"]`); } if (q.dye) { me = { ...me, [q.dye]: q.v }; keepAt(`[data-dye="${q.dye}"][data-v="${q.v}"]`); }
        if (q.a === 'random' || q.a === 'silly') { me = G.me.random(q.a === 'silly'); const y = $('mk').scrollTop; paint(); $('mk').scrollTop = y; } if (q.a === 'turn') turn ^= 1; if (q.a === 'done') finish({ look: me, name: $('mn').value.trim() }); };
      let V = 0; const cv = $('mv'), g = cv.getContext('2d'), r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, look = (now) => {
        if (!alive || !cv.isConnected) return; t += Math.min(0.05, (now - last) / 1000); last = now; const im = G.me.big(me, { f: still ? 0 : Math.floor(t * 5) % 8, back: !!turn, shut: t % 3.4 > 3.26 }), box = G.me.extent(im), need = Math.max(box.h + 17, box.w * 2 + 6), want = [100, 133, 200].find((v) => need <= v - (V && v < V ? 5 : 0)) || 200; if (want !== V) { V = cv.width = cv.height = want; } // stand back for the big ones
        const F = V - 36, M = V >> 1; for (let y = 0; y < V; y++) r(0, y, V, 1, y < F ? ((V - y) % 20 === 0 ? '#23414c' : '#2d5561') : (y - F) % 9 === 6 ? '#5f3f34' : '#7a5442'); r(0, F - 4, V, 4, '#1f343e'); r(0, F - 4, V, 1, '#4a7a84');
        for (let y = -7; y <= 7; y++) { const w = Math.round(V * 0.36 * Math.sqrt(1 - (y / 7.5) ** 2)); r(M - w, V - 17 + y, w * 2, 1, '#a83e48'); r(M - w + 4, V - 17 + y, w * 2 - 8, 1, Math.abs(y) < 5 ? '#c85a58' : '#e8b84a'); } g.globalAlpha = 0.3; r(M - 20, V - 16, 40, 3, '#1a103a'); r(M - 15, V - 17, 30, 5, '#1a103a'); g.globalAlpha = 1;
        g.drawImage(im, M - im.width / 2, V - 13 - im.height); const st = still ? 0 : Math.floor(t * 5) % 4, sm = G.me.small(me, turn ? 'u' : 'dlur'[Math.floor(t / 1.6) % 4], [0, 1, 0, 2][st]), X = V - 13; g.globalAlpha = 0.3; r(X - 6, V - 7, 12, 2, '#1a103a'); g.globalAlpha = 1; g.drawImage(sm.img, X - sm.x, V - 5 - sm.y); requestAnimationFrame(look); }; requestAnimationFrame(look);
    }); upTo = () => finish(null); $('hi').src = G.icon('Keeper'); show('pu', false); $('sx').lastElementChild.textContent = 'Back'; setTimeout(() => { if (alive) $('body').querySelector('[data-a=silly]')?.focus({ preventScroll: true }); }, 30);
  });
  const hints = () => { show('keys', opt.keys !== false); show('hint2', opt.keys !== false); };
  // The pop-up list. It floats over the world; the pad moves the lantern, Act chooses, Menu puts it away.
  let pause = -1, pause0 = 0;
  const LIST = [['Glims', () => 'See your team, their moves and their health.'], ['Bag', () => 'What you are carrying.'], ['Story', () => { const c = G.tale.card(); return c ? `${c.n}. ${c.t}` : 'Everything that has happened so far.'; }], ['Map', () => 'Where you are, and everywhere you have been.'], ['Notes', () => `Field notes. ${Object.keys(S.got).length} of ${G.ORDER.length} kinds befriended.`], ['Keeper', () => 'Your own page: your name, your look and the lamps you have lit.'], ['Friends', () => (G.net.friends.length ? `Here now: ${G.net.friends.map((f) => f.name).join(', ')}.` : 'Play in the same world as your friends.')], ['Save', () => 'Write everything down now.'], ['Options', () => 'Sound, speed, lighting and text.'], ['Exit', () => 'Back to the road.']];
  const point = (i) => { pause = pause0 = (i + LIST.length) % LIST.length; [...$('list').children].forEach((c, j) => { c.classList.toggle('on', j === pause); c.setAttribute('aria-current', j === pause); }); $('tip').textContent = LIST[pause][1](); };
  const pauseMenu = (i = 0) => {
    if (mode !== 'walk' || busy) return; held = []; $('list').innerHTML = LIST.map(([n]) => `<button>${ic(n)}<span>${n === 'Keeper' ? esc(named()) : n}</span></button>`).join('');
    $('ph').innerHTML = `<b>${map().n}</b><span>${ic('shell')}${S.shells}</span><span>${ic('clock')}${time()}</span>`; $('pt').innerHTML = S.party.map((m) => `<div class="${m.hp > 0 ? '' : 'out'}" style="--c:${el(G.SPECIES[m.sp].el).c}"><span class="pic">${mini(skin(m), false)}</span><b>Lv ${m.lvl}</b>${bar(m.hp / G.stats(m).hp)}</div>`).join('');
    show('pause'); $('bM').textContent = 'Close'; point(i);
  };
  const unpause = () => { pause = -1; show('pause', false); $('bM').textContent = 'Menu'; };
  const choose = () => {
    const n = LIST[pause][0]; fx('tap'); if (n === 'Exit') return unpause(); if (n === 'Save') { $('tip').textContent = save() ? 'Saved.' : 'This browser would not let the game save.'; fx('heal'); return; }
    unpause(); back = true; open(n);
  };
  const rowAt = (e) => [...$('list').children].indexOf(e.target.closest('button'));
  $('list').onclick = (e) => { const i = rowAt(e); if (i >= 0) { point(i); choose(); } }; $('list').onpointermove = (e) => { const i = rowAt(e); if (e.pointerType === 'mouse' && i >= 0 && i !== pause) { fx('tap'); point(i); } };
  // One cursor. On a computer the mouse moves the same cursor the arrow keys do
  document.addEventListener('pointermove', (e) => { if (!pc || e.pointerType !== 'mouse' || !(e.movementX || e.movementY)) return; const n = e.target.closest?.('#body button,#fight button,#dlg button,#start button'); if (n && !n.disabled && n !== document.activeElement && document.activeElement?.tagName !== 'INPUT') n.focus({ preventScroll: true }); });
  let after = null; const menu = (tab) => { if (mode !== 'walk' || busy) return; if (walk) { after = () => menu(tab); held = []; return; } /* finish the step first */ if (pause >= 0) return unpause(); if (!tab) { fx('tap'); return pauseMenu(0); } open(tab); };
  // the team along the top of the deck, where a tall phone has room for it
  const crew = () => { const e = $('crew'); if (!S?.party.length) { e.innerHTML = ''; return; } e.innerHTML = S.party.map((m, i) => `<button data-k="${i}" class="${m.hp > 0 ? '' : 'out'}" style="--c:${el(G.SPECIES[m.sp].el).c}" aria-label="${G.SPECIES[m.sp].n}, level ${m.lvl}"><img alt="" src="${G.spriteURL(skin(m))}">${bar(m.hp / G.stats(m).hp)}</button>`).join(''); };
  onpick($('crew'), (k) => { if (mode !== 'walk' || busy || walk) return; unpause(); fx('tap'); sheet('Glims', (b) => glim(b, +k, () => { titled('Glims', 'Glims'); PAGES.Glims(b); }), { icon: 'Glims' }); upTo = null; });

  G.tale.bind({ S: () => S, api, wait, fx, save, folk, tile: tileAt, echo, passTo, enter: (m, x, y) => enter(m, x, y, true) });

  // ---------- drawing: overworld ----------
  // One game pixel is always a whole number of screen pixels. On a computer the picture fills the window, and a bigger window shows
  // more of the world. A phone on its side is the same picture with everything around it drawn tighter and the controls laid over it (`low`).
  // On a phone held upright it is a square above the touch controls.
  const fit = () => {
    const d = devicePixelRatio || 1, st = $('stage'), rig = $('rig'); let k, w, h; pc = innerWidth > innerHeight * 1.15 && innerWidth >= 480 || innerWidth >= 900 && innerWidth > innerHeight; low = pc && innerHeight < 560;
    if (pc) { const sw = innerWidth * d, sh = innerHeight * d, want = mode === 'title' ? 218 : mode === 'battle' ? 205 : mode === 'evolve' ? (evo?.near ? 165 : 205) : map().inside ? 172 : 236; k = Math.max(1, Math.round(sh / want)); while (k > 1 && sw / k < (mode === 'evolve' ? 260 : 300)) k--; w = Math.min(600, Math.ceil(sw / k)); h = Math.min(330, Math.ceil(sh / k)); w += w % 2; }
    else {
      const room = innerWidth, tall = innerHeight - 250, most = Math.min(room, tall * 240 / 208) * d; h = 208; k = Math.max(1, Math.round(most / 240)); while (k > 1 && (208 * k / d > tall + 40 || most / k < 208)) k--;
      w = Math.min(272, Math.max(208, Math.floor(Math.min(room * d, most * 1.12) / k))); if (room > 620) { while (k > 1 && 240 * k / d > room) k--; w = 240; } w -= w % 2;
    }
    const left = innerHeight - h * k / d; rig.classList.toggle('pc', pc); rig.classList.toggle('deep', !pc && left > 404); rig.classList.toggle('roomy', !pc && (left > 372 || innerWidth > 620 && left > 330)); for (const e of [rig, document.body]) { e.classList.toggle('pc', pc); e.classList.toggle('low', low); }
    const root = document.documentElement.style; const em = low ? Math.max(9.6, Math.min(innerWidth / 62, innerHeight / 35.5)) : pc ? Math.max(12.5, Math.min(innerWidth / 85.4, innerHeight / 48, 34)) : 16, px = (v) => `${Math.max(1, Math.round(v * d)) / d}px`; root.fontSize = `${em}px`; root.setProperty('--u', `${Math.max(2, Math.min(k / d, 4))}px`); root.setProperty('--e', pc ? px(em / 5.4) : '2px'); root.setProperty('--k', pc ? px(em / 8) : '2px'); root.setProperty('--zz', Math.max(1, Math.round(em / 14))); for (const [n, q] of [['1', 16], ['2', 8], ['3', 5.3], ['4', 7.4]]) root.setProperty('--s' + n, pc ? px(em / q) : `${n}px`); root.setProperty('--menu', `${Math.max(280, (w - (w > 330 ? 144 : 158)) * k / d)}px`); big = w * h > 66000;
    st.style.width = pc ? '100vw' : `${w * k / d}px`; cv.style.width = `${w * k / d}px`; cv.style.aspectRatio = `${w}/${h}`; if (w === W && h === H && cv.width === w && cv.height === h) return;
    W = w; H = h; cv.width = half.width = W; cv.height = half.height = H; cx.imageSmoothingEnabled = hx.imageSmoothingEnabled = false;
  };
  let big = false; // a large picture works its light out on the half-size grid unless told not to
  const built = {}, hash = (x, y) => (Math.imul(x * 73856093 ^ y * 19349663, 2654435761) >>> 9) % 97;
  // Past the edge of a map the same country carries on, so a wide screen never shows a hole.
  const PLAIN = new Set('#~.:,yshCckbgol12'.split('')), vis = (x, y) => { const t = map().t, Y = Math.max(0, Math.min(t.length - 1, y)), X = Math.max(0, Math.min(t[Y].length - 1, x)); if (X === x && Y === y) return tileAt(x, y); const c = tileAt(X, Y); return PLAIN.has(c) ? c : '.'; };
  const layout = () => { // find whole buildings and stands of trees in the text map, once per map
    const id = S.map; if (built[id]) return built[id]; const M = map(), t = M.t, at = (x, y) => t[y]?.[x], rows = {}, add = (row, o) => (rows[row] ??= []).push(o), used = new Set(); let n = 0;
    t.forEach((r, y) => [...r].forEach((c, x) => {
      if (c === 'R' && at(x - 1, y) !== 'R' && at(x, y - 1) !== 'R') { let w = 1, h = 1; while (at(x + w, y) === 'R') w++; while ('RHD'.includes(at(x, y + h) || '.')) h++; let walls = 0, door = 0; for (let j = y; j < y + h; j++) if ('HD'.includes(at(x, j))) walls++; for (let i = 0; i < w; i++) if (at(x + i, y + h - 1) === 'D') door = i; const to = M.exits[`${x + door},${y + h - 1}`]?.[0] || '', kind = to.split('_').pop(), H0 = G.house(w, h, walls, M.mood, kind, id.length * 3 + n++, door); add(y + h - 1, { x: x * T, y: y * T, w: w * T, h: h * T, ...H0 }); }
      if (c === 'x' && at(x - 1, y) !== 'x' && at(x, y - 1) !== 'x' && M.mood === 'cliff' && !used.has('tower')) { used.add('tower'); add(y + 3, { x: x * T, y: y * T, w: 96, h: 64, tower: 1, ox: -2, oy: -20, glow: [[14, 24], [64, 24], [80, 24]] }); }
      if (c === 'M' && at(x - 1, y) !== 'M') { const n = at(x + 1, y) === 'M' ? 2 : 1; add(y, { x: x * T, y: y * T, w: n * T, h: T, wet: n, ox: -1, oy: -22 }); }
    }));
    for (const [kind, x, y, w, h, q] of G.LANDS[id]?.marks || []) { const I = G.mark(kind, q); add(y + h - 1, { x: x * T, y: y * T, w: w * T, h: h * T, flat: 1, img: I.img, ox: Math.round((w * T - I.img.width) / 2) + (I.dx || 0), oy: h * T - I.img.height + 1, glow: I.glow?.map(([a, b, s]) => [a + Math.round((w * T - I.img.width) / 2) + (I.dx || 0), b + h * T - I.img.height + 1, s]) }); }
    const wood = (x, y) => vis(x, y) === '#', all = (fn) => { for (let y = -12; y < t.length + 12; y++) for (let x = -22; x < t[0].length + 22; x++) if (wood(x, y)) fn(x, y); };
    all((x, y) => { if (!(x % 2) && !(y % 2) && wood(x + 1, y) && wood(x, y + 1) && wood(x + 1, y + 1)) { for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) used.add(x + a + ',' + (y + b)); add(y + 1, { x: x * T, y: y * T, w: 32, h: 32, img: G.tree(M.mood, hash(x, y)), ox: -1 + (hash(y, x) % 3) - 1, oy: -15, tree: 1 }); } });
    all((x, y) => { if (!used.has(x + ',' + y)) add(y, { x: x * T, y: y * T, w: 16, h: 16, img: G.shrub(M.mood, hash(x, y)), ox: -1, oy: -7, tree: 1 }); });
    return (built[id] = rows);
  };
  let amb = [0.5, 0.5, 0.8], beam = 0; const DRIFT = { snow: '#ffffff', wood: '#a8d890', marsh: '#ffe27a', meadow: '#ffe9a0', town: '#ffe27a', sea: '#e8fbff', cliff: '#ffffff', ...G.AIR };
  const dayAt = () => (clock / 420) % 1, sky = () => (map().inside ? (map().tint || (map().dark || map().dim ? G.NIGHT.boss : [0.8, 0.72, 0.76])) : map().cave ? (S.map === 'last' && has('dawn') ? [0.98, 0.9, 1] : G.NIGHT[map().mood]) : S.map === 'vesper' && !has('vesper') ? [1.02, 0.98, 1.06] : isLit() ? G.daylight(dayAt()) : G.NIGHT[map().mood]);
  const OPAQUE = new Set('#RHWCkNxX'.split(''));
  // Indoors the whole room is one picture, with the furniture standing in it so you can walk behind things.
  const indoors = () => { const id = S.map, M = map(), [a, b] = id.split('_'); return G.room(id, M, M.style || G.MOOD[b ? G.MAPS[a].mood : 'town'].house || 'cottage', b || (id === 'keeper' ? 'keeper' : id)); };
  let slow = 0, light = false; // `light` halves the lighting grid on phones that cannot keep up
  const drawWorld = (dt = 0) => { G.net.tick(dt);
    const glows = G.GLOWS[map().inside ? '' : map().mood];
    const M = map(), w = M.t[0].length * T, h = M.t.length * T, f = Math.floor(clock * 2) % 2, lights = [], L = (x, y, r, k = 0.8, c = '#ffb25a') => lights.push([x, y, r, k, c]);
    let px = S.x * T, py = S.y * T; if (walk) { px -= DIR[S.dir][0] * T * (1 - walk.p); py -= DIR[S.dir][1] * T * (1 - walk.p); } px = Math.round(px); py = Math.round(py);
    const camX0 = w < W ? (w - W) >> 1 : Math.max(0, Math.min(w - W, px + 8 - (W >> 1))), camY0 = h < H ? (h - H) >> 1 : Math.max(0, Math.min(h - H, py + 8 - (H >> 1))), [camX, camY] = G.tale.lens(camX0, camY0, W, H, w, h);
    cx.fillStyle = map().inside ? '#1d1430' : '#0c0818'; cx.fillRect(0, 0, W, H); cx.save(); cx.translate(-camX, -camY);
    eye = [px + 8 - camX, py + 6 - camY]; const x0 = Math.floor(camX / T), x1 = Math.ceil((camX + W) / T), y0 = Math.floor(camY / T), y1 = Math.ceil((camY + H) / T) + 1, room = M.inside ? indoors() : null, rows = room ? room.objs : layout();
    const SAME = { path: ':DbGSLsMJ', sand: 's:bULD~J', water: '~blk' }, open4 = (x, y, c) => { const k = SAME[c] || c, o = (a, b) => { const q = vis(a, b); return q && !k.includes(q) ? 1 : 0; }; return o(x, y + 1) | o(x, y - 1) << 1 | o(x + 1, y) << 2 | o(x - 1, y) << 3; }; // which sides meet something different
    const skin = (c, x, y) => (c === 'L' ? +has(M.lit) : c === 'P' ? (M.posts ? +has(`p_${x},${y}`) : S.map === 'vesper' && !has('vesper') ? 2 : 1) : 'Ck'.includes(c) ? open4(x, y, c) + ((x * 7 + y * 3) % 5 < 2 ? 16 : 0) : hash(x, y) % 11);
    if (room) cx.drawImage(room.bg, 0, 0); else for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { // ground
      const c = vis(x, y); if (!c) continue; const i = G.tile(c, M.mood, skin(c, x, y), f, 0); if (i) cx.drawImage(i, x * T, y * T - T); const kind = c === ':' ? 'path' : c === 's' && M.mood !== 'sea' ? 'sand' : c === '~' ? 'water' : 0; if (kind) { const e = G.edge(kind, open4(x, y, kind), M.mood, f); if (e) cx.drawImage(e, x * T, y * T); }
    }
    if (room) for (const [x, y, r, k, c, live] of room.lights) L(x, y, r + (live ? f * 2 : 0), k, c);
    // shadows fall to the lower right, as flat translucent pixels
    cx.fillStyle = '#1a103a'; cx.globalAlpha = 0.26; if (room) for (const row of room.objs) for (const o of row || []) { const w0 = o.img?.width || 30, h0 = o.img?.height || 36; if (o.y > 20) cx.fillRect(o.x + 3, o.y + h0 - 2, w0 - 1, 3); } else for (let y = y0; y <= y1 + 2; y++) for (const o of rows[y] || []) { if (o.flat) continue; const B = o.y + o.h; if (o.tree) { const m = o.w / 2 + 2; for (let j = -5; j <= 4; j++) { const q = Math.round(Math.sqrt(1 - (j / 5.5) ** 2) * m); cx.fillRect(o.x + o.w / 2 - q + 4, B - 2 + j, q * 2, 1); } } else for (let j = 0; j < o.h - 6; j++) cx.fillRect(o.x + o.w - 1, B - j - 1, Math.min(9, 2 + j * 0.6 | 0), 1); } cx.globalAlpha = 1;
    G.tale.under(cx, clock, L);
    // people, lights and props, row by row
    const foot = (x, y) => { cx.fillStyle = '#1a103a'; cx.globalAlpha = 0.34; cx.fillRect(x + 4, y + 13, 9, 1); cx.fillRect(x + 3, y + 14, 11, 2); cx.globalAlpha = 1; };
    const orb = (x, y, c) => { x = Math.round(x); y = Math.round(y); const d = G.mix(c, '#1d1430', 0.35); cx.fillStyle = d; cx.fillRect(x - 3, y - 2, 6, 5); cx.fillRect(x - 2, y - 3, 4, 7); cx.fillStyle = c; cx.fillRect(x - 3, y - 2, 5, 4); cx.fillRect(x - 2, y - 3, 3, 6); cx.fillStyle = '#fff'; cx.fillRect(x - 2, y - 2, 2, 2); cx.fillStyle = c; for (let i = 0; i < 3; i++) { const a = clock * 2 + i * 2.1; cx.fillRect(Math.round(x + Math.cos(a) * 7), Math.round(y + Math.sin(a) * 4), 1, 1); } L(x, y, 30 + f * 2, 0.85, c); };
    const star = (x, y) => { x = Math.round(x); y = Math.round(y); cx.fillStyle = '#ffe27a'; for (let i = 0; i < 8; i++) { const a = i * 0.785 + clock, d = 9 + Math.sin(clock * 5 + i) * 3; cx.fillRect(Math.round(x + Math.cos(a) * d), Math.round(y + Math.sin(a) * d), 2, 2); } cx.fillRect(x - 5, y - 3, 10, 6); cx.fillRect(x - 3, y - 5, 6, 10); cx.fillStyle = '#fff'; cx.fillRect(x - 3, y - 2, 6, 4); cx.fillRect(x - 2, y - 3, 4, 6); L(x, y, 84, 1.1, '#ffe27a'); };
    const ents = folk().map((p) => ({ y: p.y * T, draw: () => {
      if (p.mon) { const s = G.live(p.mon, clock, 0, 1); cx.drawImage(s, p.x * T + 8 - (s.width >> 1), p.y * T + 17 - s.height + f); L(p.x * T + 8, p.y * T - 10, 60, 0.8, '#b48aff'); return; }
      foot(p.x * T, p.y * T); cx.drawImage(G.person(p.look, p.dir, (clock * 1.3 + p.x * 0.37) % 1 < 0.45 ? 3 : 0, p.id), p.x * T, p.y * T - 10);
      if (seenBy === p.id) { const X = p.x * T + 3, Y = p.y * T - 26; cx.fillStyle = '#1d1430'; cx.fillRect(X - 1, Y, 12, 13); cx.fillRect(X, Y - 1, 10, 15); cx.fillStyle = '#fbf0d4'; cx.fillRect(X, Y, 10, 13); cx.fillStyle = '#c4432f'; cx.fillRect(X + 4, Y + 2, 2, 6); cx.fillRect(X + 4, Y + 9, 2, 2); }
    } }));
    if (S.map === 'keeper' && !has('starter')) ['#ff8a4c', '#5cc4e0', '#9ccc55'].forEach((c, i) => ents.push({ y: 49, late: 1, draw: () => orb((3 + i) * T + 8, 3 * T + 2, c) }));
    things().forEach((i) => ents.push({ y: i[2] * T, draw: () => { const x = i[1] * T, y = i[2] * T, r = (a, b, w, h, c) => { cx.fillStyle = c; cx.fillRect(x + a, y + b, w, h); }; r(3, 13, 11, 2, '#0004'); r(3, 5, 10, 9, '#3a2430'); r(4, 6, 8, 7, '#c89458'); r(4, 6, 8, 2, '#ecc890'); r(7, 6, 2, 7, '#d0503f'); r(4, 9, 8, 1, '#d0503f'); r(5, 3, 3, 2, '#d0503f'); r(9, 3, 3, 2, '#e8705a'); r(11, 8, 1, 5, '#9a6a40'); L(x + 8, y + 8, 24, 0.5, '#ffe9a0'); } }));
    motes.forEach((m) => { ents.push({ y: m.fy * T, late: 1, draw: () => (m.rare ? star(m.fx * T + 8, m.fy * T + 2 + Math.sin(clock * 2) * 3) : orb(m.fx * T + 8, m.fy * T + 4 + Math.sin(clock * 3 + m.x) * 2, el(G.SPECIES[m.sp].el).c)) }); if (m.shiny) ents.push({ y: m.fy * T + 0.2, late: 1, draw: () => { G.twinkles((a, b, w, h, c) => { cx.fillStyle = c; cx.fillRect(a, b, w, h); }, m.fx * T + 8, m.fy * T + 14, 30, 26, clock * 2.4 + m.x); L(m.fx * T + 8, m.fy * T + 4, 44, 0.8, '#fff0a0'); } }); });
    const palm = (mine, dir) => (mine ? [6 + mine.hand[0], Math.min(6, 13 + mine.hand[1])] : { u: [13, 5], d: [-1, 6], l: [-2, 6], r: [13, 6] }[dir]), st = walk && walk.p < 0.6 ? 1 + (step & 1) : 0, mine = S.me && G.me.small(S.me, S.dir, st), hand = palm(mine, S.dir);
    const someone = (px, py, mine, hand, dir, st) => {
 foot(px, py); if (mine?.wide > 2) { cx.fillStyle = '#1a103a'; cx.globalAlpha = 0.3; cx.fillRect(px + 4 - mine.wide, py + 14, 9 + mine.wide * 2, 1); cx.globalAlpha = 1; } const lamp = () => { const x = px + hand[0], y = py + hand[1] + (st && !mine ? 1 : 0), r = (a, b, w, h, c) => { cx.fillStyle = c; cx.fillRect(x + a, y + b, w, h); }; r(1, -2, 3, 1, '#3a2a35'); r(0, 0, 5, 8, '#3a2a35'); r(1, -1, 3, 1, '#c89a3a'); r(1, 1, 3, 5, '#ffb347'); r(2, 2, 1, 3, '#fffbe0'); r(1, 6, 3, 1, '#c89a3a'); }; if (dir === 'u') lamp(); if (mine) cx.drawImage(mine.img, px + 8 - mine.x, py + 14 - mine.y); else cx.drawImage(G.person(G.HERO, dir, st), px, py - 10); if (dir !== 'u') lamp(); };
    if (!shift?.held) ents.push({ y: py + 0.1, draw: () => someone(px, py, mine, hand, S.dir, st) });
    const pals = G.net.here(S.map).map((q) => { const x = Math.round(q.px * T), y = Math.round(q.py * T), s2 = q.moving && q.gone % 1 < 0.6 ? 1 + (Math.floor(q.gone) & 1) : 0; if (x > camX - 40 && x < camX + W + 40 && y > camY - 40 && y < camY + H + 40) { const m = q.look && G.me.small(q.look, q.way, s2), h2 = palm(m, q.way); ents.push({ y: y + 0.05, draw: () => someone(x, y, m, h2, q.way, s2) }); L(x + h2[0] + 2, y + h2[1] + 3, 78 + f, 0.95, '#ffb25a'); } return { q, x: x + 8 - camX, y: y - 16 - camY }; }); // friends, each with a lantern of their own
    G.tale.ents({ ents, cx, L, clock, orb, foot, px, py, walk, step });
    ents.sort((a, b) => a.y - b.y); let k = 0; while (k < ents.length && Math.ceil(ents[k].y / T - 0.05) < y0) k++;
    for (let y = y0; y <= y1 + 1; y++) {
      const hold = []; while (k < ents.length && Math.ceil(ents[k].y / T - 0.05) <= y) { if (ents[k].late) hold.push(ents[k]); else ents[k].draw(); k++; }
      if (room) for (const o of rows[y] || []) { cx.drawImage(o.fire ? room.fire(Math.floor(clock * 7) % 4) : o.img, o.x, o.y); if (o.flame) { const F = Math.floor(clock * 7 + o.x) % 3, r = (a, b, w, h, c) => { cx.fillStyle = c; cx.fillRect(o.x + a, o.y + b, w, h); }; r(5, 5 - F, 8, 5 + F, '#e8562f'); r(6, 4 - (F + 1) % 3, 5, 6 + (F + 1) % 3, '#ff9a3c'); r(8, 6 - F, 2, 4 + F, '#ffe9a0'); } } else for (const o of rows[y] || []) { if (o.x > camX + W + 8 || o.x + o.w < camX - 8) continue; cx.drawImage(o.tower ? G.lighthouse(+has('end')) : o.wet ? G.fountain(o.wet, M.mood, f) : o.img, o.x + o.ox, o.y + o.oy); if (o.tower && has('end')) L(o.x + 40, o.y - 10, 120, 1, '#ffe9a0'); for (const [a, b, z] of o.glow || []) L(o.x + a, o.y + b, z === 1 ? 46 : z ? 14 : 24, z === 1 ? 0.9 : 0.55); if (o.smoke) for (let i = 0; i < 4; i++) { const q = (clock * 0.22 + i / 4) % 1; cx.globalAlpha = 0.7 * (1 - q); cx.fillStyle = i % 2 ? '#d8ccd8' : '#b8a8bc'; const z = 2 + (q * 4 | 0); cx.fillRect(Math.round(o.x + o.smoke[0] + Math.sin(q * 7 + i) * 2 + q * 9), Math.round(o.y + o.smoke[1] - q * 26), z, z); cx.globalAlpha = 1; } }
      for (let x = x0; x <= x1; x++) { const c = room ? tileAt(x, y) : vis(x, y); if (!c || (room ? c !== 'L' : 'RHD#xX'.includes(c))) continue; const v = skin(c, x, y), i = G.tile(c, M.mood, v, f, 1); if (i) cx.drawImage(i, x * T, y * T - T);
        if (c === 'L' && v) L(x * T + 8, y * T, 130, 1.1, '#ffc46a'); else if (c === 'P' && v) L(x * T + 8, y * T - 6, 66, 0.95, v === 2 ? '#c9b8ff' : '#ffb85a'); else if (c === 'l' && (x + y) % 2) L(x * T + 8, y * T + 8, 46, 0.6, '#ff6a2a'); else if (c === 'g' && !glows && !(hash(x, y) % 3)) L(x * T + 8, y * T + 8, 26, 0.5, M.mood === 'glass' ? '#ffb0d0' : M.mood === 'ice' ? '#8ac8ff' : '#6af0d0'); else if (glows?.[c] && (c !== '~' && c !== 'y' && c !== 'g' || !(hash(x, y) % 5))) L(x * T + 8, y * T + 6, ...glows[c]); else if (c === 'm' && M.mood === 'wood' && !(hash(x, y) % 2)) L(x * T + 8, y * T + 8, 18, 0.4, '#7ae0c0'); }
      hold.forEach((e) => e.draw());
    }
    if (mend && mend.y === S.map) for (let i = 0; i < mend.n; i++) { const X = 5 * T + 8 - mend.n * 6 + i * 12, Y = 3 * T - 8, on = i < mend.on, hop = mend.all ? Math.max(0, Math.sin((clock - mend.all) * 9 - i * 0.7)) * 3 | 0 : 0; G.smallLamp(cx, X, Y - hop, on ? el(G.SPECIES[S.party[i].sp].el).c : '#5a5068', on); if (on) L(X + 5, Y + 6, mend.all ? 34 : 22, 0.8, '#ffd890'); }
    // drifting things: snow, fireflies, blown leaves
    const air = DRIFT[M.mood]; if (air && !M.inside) for (let i = 0; i < Math.round((M.mood === 'snow' ? 46 : 12) * W / 240); i++) { const s = i * 97.13, fall = M.mood === 'snow' ? 26 : 5, glowing = ['marsh', 'town', 'meadow', 'briar', 'moth', 'last'].includes(M.mood), wide = W + 40, tall = H + 40, home = (v, cam, n) => cam - 20 + (((v - cam + 20) % n) + n) % n, /* each one keeps its own place on the ground; it only comes round again once it is well out of sight */ X = home(s * 7 + Math.sin(clock * 0.7 + i) * (glowing ? 7 : 14) + (glowing ? 0 : M.mood === 'snow' ? clock * 9 : clock * 4), camX, wide), Y = home(s * 3 + (glowing ? Math.sin(clock * 0.9 + i * 1.7) * 5 : clock * fall * (1 + (i % 3) * 0.3)), camY, tall); if (glowing && (isLit() && dayAt() < 0.6 || Math.sin(clock * 1.6 + i * 2) < 0)) continue; cx.fillStyle = air; cx.fillRect(Math.round(X), Math.round(Y), M.mood === 'snow' && i % 3 === 0 ? 2 : 1, M.mood === 'snow' && i % 3 === 0 ? 2 : 1); if (glowing) L(X, Y, 11, 0.55, '#ffe27a'); }
    cx.restore(); if (G.net.friends.length || tags.size || logs.length || drawTags.key) drawTags(pals);
    // light
    const goal = sky(); amb = amb.map((v, i) => v + (goal[i] - v) * Math.min(1, dt * 1.6)); if (G.snap) { amb = goal.slice(); }
    const lum = Math.max(...amb), need = Math.max(0, 1.02 - lum), want = { r: 0, d: Math.PI / 2, l: Math.PI, u: -Math.PI / 2 }[S.dir]; let turn = want - beam; while (turn > Math.PI) turn -= Math.PI * 2; while (turn < -Math.PI) turn += Math.PI * 2; beam += turn * (G.snap ? 1 : Math.min(1, dt * 11)); if (beam > Math.PI) beam -= Math.PI * 2; if (beam < -Math.PI) beam += Math.PI * 2;
    const out = [], hx0 = px + hand[0] + 2, hy0 = py + hand[1] + 3; for (const [x, y, r, k2, c] of lights) { const X = x - camX, Y = y - camY; if (X > -r && X < W + r && Y > -r && Y < H + r) out.push({ x: X, y: Y, r, k: k2 * Math.min(1, need * 1.9 + 0.12), c: G.rgb(c) }); }
    const solid = (x, y) => OPAQUE.has(tileAt(Math.floor((x + camX) / T), Math.floor((y + camY) / T))), sway = still ? 0 : Math.sin(clock * 5) * 1.5;
    if (need > 0.08) { const X = px + 8 - camX, Y = py + 9 - camY, m = G.shadowMap(X, Y, 118, solid), c = G.rgb('#ffb668'); out.push({ x: X, y: Y, r: 112 + sway, k: 1.15 * Math.min(1, need * 1.8), c, map: m, cone: beam, wide: 0.52, spill: 0.12 }, { x: hx0 - camX, y: hy0 - camY, r: 48 + sway, k: 0.62 * Math.min(1, need * 1.8), c, map: m }); }
    G.relight(cx, W, H, amb, out, light || (big && opt.light !== 'full'));
  };

  let cut = null; const cutaway = async (kind) => { if (G.fast) return; cut = { t: 0, kind, len: still ? 0.35 : S.quick ? 0.75 : 1.15 }; while (cut.t < cut.len) await wait(16); };
  const drawCut = (dt) => { cut.t += dt; const q = Math.min(1, cut.t / cut.len), w = map().w ?? map().t[0].length * T, X = eye[0], Y = eye[1]; if (still) { cx.globalAlpha = q; cx.fillStyle = G.wipeColour(cut.kind); cx.fillRect(0, 0, W, H); cx.globalAlpha = 1; } else G.wipe(cx, W, H, q, cut.kind, X, Y); };
  let eye = [0, 0];
  // ---------- drawing: battle, at the same pixel size as the world and with the same ground ----------
  const SKY = { ...G.SKY, town: ['#3a5a94', '#6c9cc4', '#f0c89a'], marsh: ['#2c6470', '#5aa29a', '#d0dc9a'], cave: ['#2a1e30', '#4a3444', '#8a4e3e'], cliff: ['#3a64ae', '#78b0d8', '#f6dcb4'], boss: ['#150e28', '#2a1c48', '#4b3778'], city: ['#3a508a', '#7090bc', '#f0bc94'], meadow: ['#4470b4', '#94bcdc', '#fce09a'], wood: ['#183840', '#2c6460', '#6aa47a'], snow: ['#5480b8', '#a8c8e6', '#fbe8ee'], ice: ['#16243e', '#2f4f78', '#6aa0c8'], salt: ['#9a6488', '#e69c84', '#fde4b0'], glass: ['#2a1622', '#5a2f34', '#d0704a'], sea: ['#2c5288', '#5c9cbc', '#d0ece0'], vesper: ['#2c2664', '#6656a8', '#d8b8ec'] };
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, drops = {};
  // Kept pale and quiet on purpose, so the two creatures are the only things with dark lines and strong colour.
  const backdrop = (mood) => {
    if (drops[mood]) return drops[mood]; const c = document.createElement('canvas'), X0 = -166, W0 = 620, hor = 112, M = G.MOOD[mood], [a, b, d] = SKY[mood], mix = G.mix; c.width = W0; c.height = 400; const x = c.getContext('2d'); x.translate(166, 60); const r = (X, Y, q, h, k) => { x.fillStyle = k; x.fillRect(X, Y, q, h); };
    const deep = ['cave', 'ice', 'glass', 'boss', 'court', 'last'].includes(mood), up = (k, t) => mix(k, deep ? mix(d, '#ffffff', 0.35) : '#ffffff', t), sky = [up(a, 0.22), up(mix(a, b, 0.5), 0.3), up(b, 0.38), up(mix(b, d, 0.4), 0.48), up(mix(b, d, 0.75), 0.56), up(d, 0.62)], bh = 20;
    r(X0, -60, W0, 62, sky[0]); sky.forEach((k, i) => { r(X0, i * bh, W0, bh + 1, k); if (i) { r(X0, i * bh - 2, W0, 1, k); r(X0, i * bh - 5, W0, 1, mix(sky[i - 1], k, 0.5)); } });
    const hill = (base, amp, f, seed, k, tip) => { for (let X = X0; X < X0 + W0; X++) { const Y = Math.round(base - amp * (Math.sin(X * f + seed) * 0.6 + Math.sin(X * f * 2.7 + seed * 3) * 0.4) - (tip ? Math.abs(((X + 700) % tip) - tip / 2) * -0.5 - tip * 0.25 : 0)); r(X, Y, 1, hor + 2 - Y, k); r(X, Y, 1, 1, mix(k, '#ffffff', 0.35)); } };
    if (G.BACKS[mood]) G.BACKS[mood]({ r, hill, sky, mix, hor, X0, W0, raw: [a, b, d] }); else if (deep) { hill(84, 12, 0.05, 1, mix(sky[4], a, 0.3), 26); hill(100, 7, 0.08, 4, mix(sky[4], a, 0.5), 18); for (let i = -10; i < 28; i++) { const X = i * 17 - 4, h = 10 + ((i + 20) * 37) % 26, k = mix(sky[0], a, 0.55); r(X, -60, 17, 61, k); for (let q = 0; q < h; q++) { const n = Math.max(1, Math.round((1 - q / h) * 15)); r(X + 8 - (n >> 1), q, n, 1, k); } } }
    else { hill(90, 9, 0.03, 1, mix(sky[4], mix(b, M.g, 0.5), 0.4)); hill(103, 5, 0.05, 2, mix(sky[5], M.g, 0.45), ['wood', 'snow', 'town', 'meadow', 'marsh'].includes(mood) ? 14 : 0); }
    const g = mix(mix(M.pave || M.g, '#ffffff', deep ? 0.12 : 0.34), d, 0.12), g2 = mix(g, '#ffffff', 0.16), g3 = mix(g, '#3a2a6a', 0.08); r(X0, hor, W0, 290, g); let y = hor, n = 2; while (y < 330) { r(X0, y, W0, Math.max(1, n >> 1), g2); r(X0, y + n + 1, W0, 1, g3); y += n * 2 + 2; n += 1; }
    r(X0, hor, W0, 1, mix(g, '#ffffff', 0.5)); r(X0, hor + 1, W0, 1, mix(g, '#2a2050', 0.2));
    const P = mix(M.pave ? mix(M.pave, '#ffffff', 0.2) : M.path, '#ffffff', deep ? 0.05 : 0.2), edge = mix(P, '#3a2450', 0.42), lit = mix(P, '#ffffff', 0.42), low = mix(P, '#4a2a50', 0.2); // two clean platforms
    c.pads = [[84, 188, 78, 17], [200, 161, 62, 13]].map(([X0, Y0, A, B]) => { const o = document.createElement('canvas'); o.width = A * 2 + 10; o.height = B * 2 + 12; const x = o.getContext('2d'), X = A + 5, Y = B + 4, r = (a, b, q, h, k) => { x.fillStyle = k; x.fillRect(a, b, q, h); }; o.X = X0 - X - 10; o.Y = Y0 - Y; for (let q = -B - 2; q <= B + 3; q++) { const w = (k) => { const t = 1 - (q / (B + k)) ** 2; return t > 0 ? Math.round((A + k * 2) * Math.sqrt(t)) : 0; }, w2 = w(2), w0 = w(0), wi = w(-4); if (w2) r(X - w2, Y + q + 2, w2 * 2, 1, edge); if (w0) { r(X - w0, Y + q, w0 * 2, 1, q > B * 0.45 ? low : P); if (wi) r(X - wi, Y + q, wi * 2, 1, q > B * 0.2 ? P : lit); } } return o; });
    return (drops[mood] = c);
  };
  const me0 = (k) => (k === 'a' ? 0 : 1);
  let lift = -1; // how much further back the other one stands, in screen pixels: as far as its height allows
  let panel = 170; // how tall the battle controls are on a computer, in screen pixels
  const idle = (s, k) => G.live(s.sp, clock, me0(k), 2, k === 'a');
  // drawings are made one per frame before they are wanted: the idles first, then this creature's own ways of attacking
  let ready = '', queue = []; const warm = () => { const k = scene.f.sp + scene.a.sp; if (k !== ready) { ready = k; queue = []; for (let i = 0; i < G.LOOP; i++) { const f = G.loopF(i); queue.push(() => scene.a.sp && G.frame(scene.a.sp, f, false, false, 2, true), () => scene.f.sp && G.frame(scene.f.sp, f)); } for (const [w, m] of [['a', B?.a], ['f', B?.f]]) { const seen = new Set(['hurt']); const add = ([n, p]) => { if (n !== 'hurt') { if (seen.has(n)) return; seen.add(n); } const N = n === 'own' ? G.OWN_N : G.ACT_N; for (let i = 0; i <= N; i++) queue.push(() => scene[w].sp === skin(m) && G.actFrame(skin(m), n, i / N, w === 'a', p)); }; if (m) { add(['own', 1]); try { G.known(m).forEach((v) => add(G.actFor(m.sp, v))); } catch (e) { ready = k; } add(['hurt', 1]); } } } queue.shift()?.(); };
  const drawBattle = (dt) => { if (scene.rad) return drawShine(dt); warm();
    const ox = ((W - 240) >> 1) - (pc && W > 300 ? 15 : 0), oy = pc ? Math.round(Math.max(-64, Math.min(40, H - 189 - panel * H / innerHeight))) : 0, r = (x, y, w, h, col) => { hx.fillStyle = col; hx.fillRect(x, y, w, h); }; hx.setTransform(1, 0, 0, 1, 0, 0); hx.globalAlpha = 1; { const b = backdrop(scene.mood); hx.drawImage(b, ox - 190, oy - 60); } const HOME = G.HOME; { const wide = W > 300, tall = scene.f.sp ? G.tall(scene.f.sp) : 60, room = 161 + oy - tall - 3, up = Math.max(0, Math.min(wide ? 26 : 16, room)); lift = lift < 0 || mode !== 'battle' || scene.op ? up : lift + Math.max(-60 * dt, Math.min(60 * dt, up - lift)); HOME.a = [Math.round(((wide ? W * 0.215 : W * 0.21) - ox)) / 2, G.EM.has(scene.a.sp) ? 92 : 95]; HOME.f = [Math.round(((wide ? W * 0.755 : W * 0.77) - ox)) / 2, Math.round(162 - lift) / 2]; } Object.assign(G, { fxL: -ox / 2, fxR: (W - ox) / 2, fxT: -oy / 2 });
    const [, sb, sc] = SKY[scene.mood]; if (!['cave', 'ice', 'glass', 'boss', 'court', 'last', 'storm', 'hook'].includes(scene.mood)) for (const [q, y, z] of [[10, 26, 1], [120, 44, 0.7], [205, 20, 0.85], [330, 36, 0.9], [440, 22, 0.75]].slice(0, W > 300 ? 5 : 3)) { const X = Math.round(((q + clock * 2.4) % (W + 80)) - 40), hi = G.mix(sc, '#ffffff', 0.6), lo = G.mix(sb, '#ffffff', 0.45); for (const [a, b, w, h] of [[0, 6, 44, 6], [6, 3, 32, 4], [12, 0, 16, 4], [26, 1, 9, 3]]) r(X + a * z | 0, oy + y + b, w * z | 0, h, hi); r(X + 2, oy + y + 11, 40 * z | 0, 2, lo); r(X + 8, oy + y + 9, 22 * z | 0, 1, lo); }
    if (scene.rank) { const k = scene.rank === 'old' ? '#fff0b8' : '#d9ccff'; hx.globalAlpha = 0.2; for (let i = 0; i < 9; i++) { const q = i * 0.698 + clock * 0.25; for (let z = 26; z < 190 + ox; z += 1) { const w = z * 0.16; r(Math.round(ox + HOME.f[0] * 2 + Math.cos(q) * z - w / 2), Math.round(oy + HOME.f[1] * 2 - 50 + Math.sin(q) * z), Math.round(w), 1, k); } } hx.globalAlpha = 1; }
    if (!still) for (const w of ['f', 'a']) { const sp = scene[w].sp; if (!sp?.startsWith('r_') || scene[w].gone) continue; const X = ox + HOME[w][0] * 2, Y = oy + HOME[w][1] * 2 - 40; for (let i = 0; i < 10; i++) { const q = i * 0.628 + clock * 0.3, z1 = 74 + 12 * Math.sin(clock * 1.7 + i * 2.1); hx.globalAlpha = 0.2 + 0.08 * Math.sin(clock * 2 + i); for (let z = 30; z < z1; z++) { const v = Math.max(1, z * 0.15); r(Math.round(X + Math.cos(q) * z * 1.15 - v / 2), Math.round(Y + Math.sin(q) * z * 0.9), Math.round(v), 1, i % 2 ? '#fff6c8' : '#ffdf70'); } } for (let i = 0; i < 9; i++) { const q = (clock * 0.45 + i / 9) % 1; hx.globalAlpha = Math.sin(q * Math.PI) * 0.9; const a = Math.round(X + Math.sin(i * 2.4 + clock) * (34 + i * 2)), b = Math.round(Y + 40 - q * 84); r(a - 1, b, 3, 1, '#ffe27a'); r(a, b - 1, 1, 3, '#ffe27a'); r(a, b, 1, 1, '#ffffff'); } hx.globalAlpha = 1; } // light it cannot keep in
    const op = scene.op, OT = op?.T, ease = (v) => 1 - (1 - Math.max(0, Math.min(1, v))) ** 3, far = Math.ceil((W + 240) / 2), slide = op && !still ? Math.round((1 - ease(op.t / OT.slide)) * far) : 0; // how far everything still has to come, in screen pixels
    if (op) { if (op.hold > 0) op.hold -= dt; else op.t += dt * (S.quick ? 1.7 : 1); }
    backdrop(scene.mood).pads.forEach((q, i) => hx.drawImage(q, ox + q.X + (i ? HOME.f[0] * 2 - 187 - slide : HOME.a[0] * 2 - 71 + slide), oy + q.Y + (i ? HOME.f[1] * 2 - 162 : HOME.a[1] * 2 - 190)));
    hx.save(); hx.translate(ox, oy); hx.scale(2, 2); // creature and effect positions are in half-pixels
    if (scene.stop > 0) { scene.stop -= dt; } else if (scene.cast) { scene.cast.t += dt * scene.cast.sp; if (scene.cast.t >= scene.cast.end) scene.cast = null; }
    const cast = scene.cast, cd = cast?.w === 'a' ? 1 : -1; if (cast) G.drawFx(hx, cast.move, cast.t, 'back', cd, cast.who);
    const GROUND = (k) => HOME[k][1] + (G.INKBIG.has(scene[k].sp) ? (k === 'a' ? 5 : 4) : 0);
    for (const k of cast?.w === 'f' ? ['a', 'f'] : ['f', 'a']) { // whoever is attacking is in front
      const s = scene[k];
      if (op) { const go = k === 'a' ? OT.meGo : OT.manGo, who = k === 'a' ? op.me : op.man, home = HOME[k]; if (who && op.t < go + 0.55) { const left = Math.max(0, op.t - go) / 0.55, im = who(op.t < go ? 0 : 1); hx.globalAlpha = 0.34; hx.fillStyle = '#1a103a'; const X = home[0] + (k === 'a' ? slide : -slide) / 2 + (k === 'a' ? -1 : 1) * Math.round(left * left * far) / 2; for (let j = -2; j <= 2; j += 0.5) { const w = Math.round(13 * Math.sqrt(1 - (j / 2.4) ** 2) * 2) / 2; hx.fillRect(X - w, home[1] - 0.5 + j, w * 2, 0.5); } hx.globalAlpha = 1; hx.drawImage(im, X - im.width / 4, home[1] + 0.5 - im.height / 2, im.width / 2, im.height / 2); } }
      const born = op ? (k === 'a' ? OT.mine : op.man ? OT.foe : -1) : -1, sn = k === 'f' && scene.snare, grow = sn ? sn.size() : op && born > 0 ? Math.min(1, (op.t - born) / 0.3) : 1; if (!s.sp || grow <= 0) continue; const C = cast?.w === k ? cast : null, P = (C && !still && G.pose(s.sp, C.move, C.t)) || {}, big = G.INKBIG.has(s.sp), cry = op && k === 'f' && op.t > OT.cry && op.t < OT.cry + 0.5;
      const im = P.name ? G.actFrame(s.sp, P.name, P.q, k === 'a', P.k0 ?? G.actFor(s.sp, C.move)[1]) : s.gone ? G.actFrame(s.sp, 'faint', s.gone, k === 'a') : s.hurt > 0 && !still ? G.actFrame(s.sp, 'hurt', 1 - s.hurt, k === 'a') : cry ? G.actFrame(s.sp, 'cast', 0.4 + (op.t - OT.cry) * 1.1, k === 'a') : idle(s, k), me = k === 'a', d = me ? 1 : -1, air = G.FLOATS.has(s.sp); let x = HOME[k][0] - (me && big ? 4 : 0), y = GROUND(k) + (air ? Math.round(Math.sin(clock * 2.4 + d) * 3.2) / 2 - 3 : 0);
      for (const q of ['hurt', 'shine', 'in']) if (s[q] > 0) s[q] = Math.max(0, s[q] - (q === 'hurt' && scene.stop > 0 ? 0 : dt) * (q === 'shine' ? 1.1 : q === 'hurt' ? 2 : 2.6)); if (s.gone) s.gone = Math.min(1, s.gone + dt * 1.6);
      const h2 = (v) => Math.round(v * 2) / 2, ground0 = GROUND(k); if (s.shine > 0) y -= h2(Math.abs(Math.sin(s.shine * 7)) * 3); const t0 = me ? 'f' : 'a', near = P.near || 0, span = HOME.f[0] - HOME.a[0], reach = Math.max(18, span - (big ? 26 : 19) - (G.INKBIG.has(scene[t0].sp) ? 20 : 13)), ground = ground0 + near * (HOME[t0][1] - HOME[k][1]) * (reach / span + 0.25); if (air && near) y += near * 3;
      if (op && k === 'f' && !op.man) x -= slide / 2; if (op && k === 'f' && op.t > OT.cry && op.t < OT.cry + 0.4 && !still) x += (Math.floor(op.t * 26) % 2) / 2;
      x += d * h2((P.x || 0) + near * reach) - d * h2((s.in || 0) * 60); y += ground - ground0; if (s.hurt) x -= d * h2(Math.sin(Math.min(1, (1 - s.hurt) * 3.2 + 0.35) * Math.PI / 2) * s.hurt ** 1.4 * 11 * (s.blow || 0.5)); // knocked back, then finds its feet if (s.gone >= 1) continue;
      { const q = Math.max(8, (big ? 32.5 : 26.5) - (me ? 12 : 7) + (P.y || 0) * 0.3); hx.globalAlpha = 0.34 * (1 - (s.gone || 0)) * (1 - Math.max(0, Math.min(1, P.fade || 0))); hx.fillStyle = '#1a103a'; for (let j = -3; j <= 3; j += 0.5) { const w = h2(q * Math.sqrt(1 - (j / 3.4) ** 2)); hx.fillRect(h2(x) - w + 1, ground - 1 + j, w * 2, 0.5); } hx.globalAlpha = 1; } if (P.y < 0 && !G.soars(s.sp, P.name)) y = Math.max(y + h2(P.y), Math.min(y, h2((G.tall(s.sp) + 1 - oy) / 2))); else y += h2(P.y || 0); // nobody's head leaves the picture, unless leaving it is the attack
      hx.save(); const seen = (1 - (s.gone || 0)) * (1 - Math.max(0, Math.min(1, P.fade || 0))); hx.globalAlpha = seen; hx.translate(h2(x), h2(y)); if (s.gone) { hx.beginPath(); hx.rect(-60, -110, 120, 111); hx.clip(); hx.translate(0, h2(Math.max(0, s.gone - 0.35) * 60)); } if (me) hx.scale(-1, 1); if (P.flip) hx.scale(-1, 1); const iw = im.width / 2, ih = im.height / 2;
      if (P.sink) { hx.beginPath(); hx.rect(-70, -110, 140, 112); hx.clip(); hx.translate(0, h2(ih * P.sink)); }
      if (P.name && C && !still && seen > 0.9) { const M = G.MOVES[C.move], g = G.glowOf(M.el), big2 = M.sig || M.cost >= 3, wind = Math.min(1, P.q / 0.46), at = (o, a, b) => { hx.save(); hx.translate(a, b); if (me) hx.scale(-1, 1); hx.drawImage(o, -iw / 2, -ih + 1 + G.PAD, iw, ih); hx.restore(); };
        if (big2 && P.q < 0.62) { const o = G.tinted(im, g[1]); hx.globalAlpha = P.q < 0.46 ? wind * (0.55 + 0.25 * Math.sin(clock * 40)) : 0.6 * (0.62 - P.q) / 0.16; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0.5, 0.5], [-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5]]) at(o, a, b); }
        const px0 = s.px ?? x, sp = (x - px0) * d; if (Math.abs(sp) > 1.6 && P.q > 0.3) for (const [k2, a] of [[2.6, 0.22], [1.3, 0.4]]) { hx.globalAlpha = a; at(G.tinted(im, g[a > 0.3 ? 1 : 2]), -sp * k2, (s.py ?? y) - y > 0 ? 1 : -1); } hx.globalAlpha = seen; } s.px = x; s.py = y;
      if (P.ghost) { hx.save(); for (const [o, a] of [[16, 0.18], [9, 0.32]]) { hx.globalAlpha = a; hx.save(); hx.translate(o, 0); if (me) hx.scale(-1, 1); hx.drawImage(im, -iw / 2, -ih + 1 + G.PAD, iw, ih); hx.restore(); } hx.restore(); }
      if (grow < 1) { const z = Math.ceil(grow * 6) / 6; hx.scale(z, z); hx.filter = 'brightness(0) invert(1) sepia(.35)'; } else if (op && k === 'f' && !op.man && op.t < OT.foe) hx.filter = 'brightness(0.14) saturate(.6)'; // a shape first, then who it is
      else if (s.shine > 0) hx.filter = `brightness(${1 + s.shine})`; else if (s.hurt > 0.86 || s.hurt > 0.3 && s.hurt < 0.8 && Math.floor(s.hurt * 16) % 3 === 0) hx.filter = 'brightness(0) invert(1)'; // one white flash, then a flicker
      if (me) hx.scale(-1, 1); hx.drawImage(im, -iw / 2, -ih + 1 + G.PAD, iw, ih); hx.restore();
      if (s.sp.endsWith('*') && !still && !s.gone && grow >= 1 && !op) { hx.save(); hx.scale(0.5, 0.5); G.twinkles((a, b, w, h, c) => { hx.fillStyle = c; hx.fillRect(a, b, w, h); }, x * 2, ground * 2 - 6, big ? 96 : 70, big ? 92 : 68, clock + (me ? 0 : 3)); hx.restore(); }
      if (!still && !s.gone && grow >= 1 && !op) G.aura(hx, x, ground, clock + (me ? 0 : 7), G.SPECIES[s.sp].el, big ? 26 : 18, big ? 42 : 32);
      if (P.name && C && !still && P.q < 0.47 && G.MOVES[C.move].pow) G.charge(hx, h2(x), h2(y) - (big ? 24 : 18), P.q / 0.47, G.MOVES[C.move].el, G.MOVES[C.move].sig || G.MOVES[C.move].cost >= 3);
      if (P.name && near !== undefined && G.landed(s.sp, C.move) && !air) { const s2 = (P.q - 0.3) / 0.22, s3 = (P.q - 0.5) / 0.25; G.puffs(hx, HOME[k][0], ground0, s2, 4, 8); G.puffs(hx, x, ground, s3, 5, 12); }
    }
    for (const q of scene.hits) { if (q.arc) G.arc(hx, HOME[q.w][0], GROUND(q.w) - 20, q.t - 0.01, q.w === 'f' ? 1 : -1, q.el, q.k); G.impact(hx, HOME[q.w][0] + q.x, GROUND(q.w) - 19 + q.y, (q.t += dt), q.el, q.k); } scene.hits = scene.hits.filter((q) => q.t < 0.5);
    if (scene.snare) { const sn = scene.snare, put = (a, b, w, h, c) => { hx.fillStyle = c; hx.fillRect(a, b, w, h); }; sn.t += dt * (S.quick ? 1.7 : 1); hx.save(); hx.scale(0.5, 0.5); sn.glow = sn.draw(put, HOME.f[0] * 2, HOME.f[1] * 2 + (scene.f.sp && G.INKBIG.has(scene.f.sp) ? 10 : 2), clock, el(G.SPECIES[scene.f.sp].el).c, still, HOME.a[0] * 2 + 14, 158); hx.restore(); }
    if (op) { hx.save(); hx.scale(0.5, 0.5); const put = (a, b, w, h, c) => { hx.fillStyle = c; hx.fillRect(a, b, w, h); }; op.glow = null; for (const [who, go, born, a, b] of [[op.man, OT.manGo, OT.foe, [HOME.f[0] * 2 - 20, HOME.f[1] * 2 - 30], [HOME.f[0] * 2, HOME.f[1] * 2 - 12]], [op.me, OT.meGo, OT.mine, [HOME.a[0] * 2 + 22, 160], [HOME.a[0] * 2, 176]]]) { if (!who) continue; const p = G.spark(put, ...a, ...b, (op.t - go) / (born - go), clock); if (p) op.glow = p; const tall = Math.min(70, scene[who === op.me ? 'a' : 'f'].sp && G.INKBIG.has(scene[who === op.me ? 'a' : 'f'].sp) ? 70 : 52); G.bloom(put, b[0], b[1] + 12, (op.t - born) / 0.55, tall); if (op.t > born && op.t < born + 0.4) op.glow = [b[0], b[1] - 16]; }
      if (op.man && op.t > 0.9 && op.t < OT.manGo + 0.2) for (let i = 0; i < 4; i++) { const n = Math.min(1, (op.t - 0.9 - i * 0.07) / 0.12); if (n <= 0) continue; const X = HOME.f[0] * 2 - 64 + i * 13, Y = HOME.f[1] * 2 - 84, on = i < op.team; put(X, Y + 2, 9, 11, '#1b1226'); put(X + 3, Y, 3, 2, '#1b1226'); put(X + 1, Y + 3, 7, 9, on ? '#f0a030' : '#4a4060'); if (on) { put(X + 2, Y + 4, 5, 6, '#ffd860'); put(X + 3, Y + 5, 2, 3, '#ffffff'); } } hx.restore(); }
    scene.bits = scene.bits.filter((q) => (q.t -= dt) > 0); for (const q of scene.bits) { q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; r(Math.round(q.x * 2) / 2, Math.round(q.y * 2) / 2, q.l || q.s * 0.75 + 0.25, q.l ? 0.5 : q.s * 0.75 + 0.25, q.c); }
    if (scene.glit?.length) { hx.save(); hx.scale(0.5, 0.5); for (const q of scene.glit) { q.t += dt; if (!still) G.glitter((a, b, w, h, c) => { hx.fillStyle = c; hx.fillRect(a, b, w, h); }, HOME[q.w][0] * 2, GROUND(q.w) * 2 - 44, q.t, 1.25); } hx.restore(); scene.glit = scene.glit.filter((q) => q.t < 1.4); }
    if (scene.flash > 0) { const q = scene.flash / 0.13, w = scene.hits.at(-1)?.w || 'f', [X0, Y0] = [HOME[w][0], GROUND(w) - 20]; scene.flash -= dt; hx.globalAlpha = q * 0.5; hx.fillStyle = '#ffffff'; hx.fillRect(G.fxL - 1, G.fxT - 1, G.fxR - G.fxL + 2, 170); hx.globalAlpha = 0.9 * q; for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283 + (i * 37 % 10) * 0.03, r0 = 26 + (i * 53 % 17) + (1 - q) * 16, l = 24 + (i * 31 % 30); for (let k = 0; k < l; k += 0.5) { const z = Math.max(0.5, Math.round(k / l * 5) / 2); hx.fillRect(Math.round((X0 + Math.cos(a) * (r0 + k)) * 2) / 2, Math.round((Y0 + Math.sin(a) * (r0 + k) * 0.8) * 2) / 2, z, z); } } hx.globalAlpha = 1; }
    let quake = 0; if (cast) quake = G.drawFx(hx, cast.move, cast.t, 'front', cd, cast.who); if (scene.quake > 0) { quake = Math.max(quake, scene.quake); scene.quake = Math.max(0, scene.quake - dt * 9); } if (still) quake = 0; hx.restore();
    cx.globalAlpha = 1; cx.drawImage(half, Math.round((Math.random() - 0.5) * quake * 2), Math.round((Math.random() - 0.5) * quake * 2));
    // the fight is lit by where you are, by your lantern, and by the moves themselves
    { const s0 = sky(), a = s0.map((v) => Math.min(1.02, 0.78 + v * 0.24)), dim = 1.02 - Math.max(...a), Ls = [{ x: ox + HOME.a[0] * 2, y: oy + 146, r: 92, k: dim * 1.3, c: G.rgb('#ffc07a') }, { x: ox + HOME.f[0] * 2, y: oy + HOME.f[1] * 2 - 38, r: 88, k: dim, c: G.rgb('#ffe0b0') }].filter(() => dim > 0.06); { const g = scene.snare?.glow; if (g) Ls.push({ x: ox + g[0], y: oy + g[1], r: 66, k: 0.8, c: G.rgb('#ffd890') }); } if (op?.glow) Ls.push({ x: ox + op.glow[0], y: oy + op.glow[1], r: 60, k: 0.8, c: G.rgb('#ffd890') }); if (cast) for (const q of G.fxLights(cast.move, cast.t, cd)) Ls.push({ x: ox + q.x * 2, y: oy + q.y * 2, r: q.r * 2, k: q.k, c: G.rgb(q.c) }); G.relight(cx, W, H, cast ? a.map((v) => v * 0.94) : a, Ls, light || (big && opt.light !== 'full'), true); }
    if (op && op.t < 0.4) { const q = ease(op.t / 0.4), k = G.wipeColour(op.wipe); cx.fillStyle = k; const n = Math.round(H / 2 * (1 - q)); cx.fillRect(0, 0, W, n); cx.fillRect(0, H - n, W, n); if (n > 0) { cx.fillStyle = '#f0b840'; cx.fillRect(0, n, W, 1); cx.fillRect(0, H - n - 1, W, 1); } }
    scene.pops = scene.pops.filter((p) => (p.t += dt) < 0.9); 
    for (const p of scene.pops) { const x = ox + HOME[p.w][0] * 2, y = Math.max(16, Math.round(oy + (p.w === 'a' ? 128 : HOME.f[1] * 2 - 70) - p.t * 20)); G.text(cx, String(p.n), x, y - 14, p.c, '#1b1226', true, 2); }
  };
  // The start screen: Vanehart on the headland at dusk, the lit coast behind it, and the name across the sky.
  let still0 = null, stillW = ''; const drawTitle = () => {
    const r = (x, y, w, h, c) => { cx.fillStyle = c; cx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }, t = still ? 0 : clock, yo = H - 208, SEA = 134, sx = W - (W > 330 ? 150 : 164) - (W > 320 ? Math.round((W - 320) * 0.1) : 0), sy = 52; cx.save(); cx.translate(0, yo);
    if (!still0 || stillW !== W + 'x' + H) { // everything that does not move is drawn once
      const B = ['#16153a', '#201c4c', '#30285f', '#4a3570', '#6f4478', '#a85878', '#e07f66', '#f8b46a']; r(0, -yo, W, yo + 1, B[0]); for (let i = 0; i < yo; i++) r((i * 57) % W, -i, 1, 1, i % 5 ? '#b9b0e0' : '#ffffff'); B.forEach((c, i) => { r(0, i * 17, W, 18, c); if (i) for (let x = 0; x < W; x += 4) { r(x, i * 17 - 1, 2, 1, c); r(x + 2, i * 17 - 3, 1, 1, c); r(x + 1, i * 17 + 1, 1, 1, B[i - 1]); } });
      for (let i = 0; i < Math.round(W / 5); i++) r((i * 83) % W, (i * 41) % 84, 1, 1, i % 6 ? '#b9b0e0' : '#ffffff'); for (const [x, y] of [[14, 70], [W - 20, 60], [46, 88]]) { r(x - 1, y, 3, 1, '#ffffff'); r(x, y - 1, 1, 3, '#ffffff'); }
      const cloud = (x, y, z, c, hi) => { for (const [a, b, w, h] of [[0, 5, 46, 4], [5, 2, 30, 4], [12, 0, 14, 3], [-6, 7, 58, 2]]) r(x + a * z, y + b, w * z, h, c); r(x + 12 * z, y, 14 * z, 1, hi); r(x + 5 * z, y + 2, 7 * z, 1, hi); r(x + 26 * z, y + 2, 9 * z, 1, hi); }; cloud(8, 78, 1.2, '#7c4a80', '#e8937a'); cloud(W - 60, 92, 1.1, '#b8607a', '#ffc08a'); cloud(60, 104, 1, '#d87a6c', '#ffd49a'); if (W > 320) { cloud(W * 0.42, 84, 1.4, '#6f4478', '#c8707a'); cloud(W * 0.6, 100, 1.1, '#c0647a', '#ffc08a'); }
      for (let x = 0; x < W; x++) { const a = Math.round(8 + Math.sin(x * 0.045) * 5 + Math.sin(x * 0.13) * 2); r(x, SEA - a, 1, a, '#6a4274'); r(x, SEA - a, 1, 1, '#b06a80'); }
      for (let y = SEA; y < 190; y++) { const k = (y - SEA) / 56; r(0, y, W, 1, G.mix('#c0687a', '#1c2458', Math.min(1, Math.ceil(k * 7) / 7 * 1.15))); } r(0, SEA, W, 1, '#ffd49a'); for (let i = 0; i < W * 0.3; i++) r((i * 47) % W, SEA + 2 + (i * 13) % 50, 3 + i % 8, 1, i % 3 ? '#e88f78' : '#ffc890');
      { const x = 20, y = SEA - 34; for (let j = 0; j < 14; j++) r(x - 13 - j * 0.7, SEA - 6 + j, 36 + j * 1.5, 1, j < 1 ? '#8a5a7c' : j % 4 ? '#38264e' : '#4a3260'); for (let j = 0; j < 30; j++) { const w = 7 + (j >> 3); r(x + 4 - (w >> 1), y + j, w, 1, (j >> 3) % 2 ? '#c04a4a' : '#e8d8c8'); r(x + 4 + (w >> 1) - 2, y + j, 2, 1, (j >> 3) % 2 ? '#80304a' : '#9a86a0'); } r(x, y - 1, 9, 2, '#38264e'); r(x + 1, y - 7, 7, 6, '#fff3c0'); r(x + 3, y - 7, 1, 6, '#c88a44'); r(x, y - 9, 9, 2, '#80304a'); r(x + 2, y - 11, 5, 2, '#c04a4a'); }
      still0 = document.createElement('canvas'); still0.width = W; still0.height = H; still0.getContext('2d').drawImage(cv, 0, 0); stillW = W + 'x' + H;
    }
    cx.globalAlpha = 1; cx.drawImage(still0, 0, -yo); for (let i = 0; i < 12; i++) if (Math.sin(t * 2 + i * 2.3) > 0.55) r((i * 83 * 6) % W, (i * 41 * 6) % 84, 1, 1, '#16153a'); for (let i = 0; i < 22; i++) if ((i + Math.floor(t * 2.4)) % 3 === 0) r((i * 61 + 11) % W, SEA + 4 + (i * 17) % 46, 4 + i % 5, 1, '#ffe0a8');
    const crag = (x0) => { const x = W > 320 ? x0 - W + 300 : x0; return 195 - Math.round(Math.min(14, Math.max(0, x - 20) * 0.16)) + Math.round(Math.sin(x * 0.21) * 1.4 + Math.sin(x * 0.07) * 2); };
    for (let x = 0; x < W; x++) { const y = crag(x); r(x, y - 6, 1, 208 - y + 6, '#2c2a58'); if ((x * 7) % 5 < 3) r(x, y - 8, 1, 3, '#2c2a58'); }
    const m = G.mascot(still ? 0 : Math.floor(t * 5) % 8); cx.drawImage(m, sx + 50 - (m.width >> 1), sy + 157 - m.height);
    for (let x = 0; x < W; x++) { const y = crag(x) + 5, n = (x * 37 + (x * x) % 11) % 23, h = 3 + n % 6, lean = Math.round(Math.sin(t * 1.4 + x * 0.08) * 1.2); r(x, y, 1, 208 - y, x % 9 < 2 ? '#38356c' : '#322f62'); r(x, y - 1, 1, 3, '#5a5a94'); r(x, y - h, 1, h, '#4c4c86'); if (n % 4 === 0) { r(x + lean, y - h - 2, 1, 3, '#8a7ac0'); r(x + lean, y - h - 3, 1, 1, '#e08ac0'); } if (n === 5) { r(x, y + 9, 5, 1, '#5a5a94'); r(x + 1, y + 17, 7, 1, '#46447e'); } }
    if (clock - blink > 0) for (let i = 0; i < 9; i++) { const a = t * 0.5 + i * 2.4, x = (i * 53 + Math.sin(a) * 16 + W) % W, y = 150 + (i * 29) % 44 + Math.cos(a * 1.3) * 6; if (Math.sin(t * 2.2 + i * 1.9) > -0.2) { r(x - 1, y, 3, 1, '#ffb347'); r(x, y - 1, 1, 3, '#ffb347'); r(x, y, 1, 1, '#ffffff'); } }
    const fl = Math.sin(t * 9) * 2 + Math.sin(t * 5.3) * 2;
    cx.restore(); G.relight(cx, W, H, [0.86, 0.8, 0.98], [{ x: sx + 78, y: yo + sy + 40, r: 96 + fl, k: 0.8, c: G.rgb('#ffd890') }, { x: 24, y: yo + SEA - 38, r: 40, k: 0.7, c: G.rgb('#ffdc90') }, { x: 24, y: yo + SEA - 38, r: 190, k: 0.55, c: G.rgb('#ffe0a0'), cone: Math.sin(t * 0.4) * 0.5 - 0.16, wide: 0.05, spill: 0 }], light || big);
    const g = G.logo(); cx.drawImage(g, W > 320 ? Math.max(8, Math.round((sx - g.width) / 2) + 2) : Math.round((W - g.width) / 2), W > 320 ? Math.round(H * 0.14) : 1);
  };
  // the strip along the top: which chapter, what to do now, how far along it is, and which way to walk
  let carded = '', spun = '', plotted = -9; const RIGHT = { u: 0, r: 90, d: 180, l: 270 }; const card = () => {
    const on = mode === 'walk' && opt.guide !== false && !busy && !shift, c = on ? G.tale.card() : null, k = c ? c.n + c.t + c.c + c.at : ''; void RIGHT;
    if (k !== carded) { carded = k; $('quest').classList.toggle('on', !!c); if (c) { $('quest').innerHTML = `<i class="way"></i><span class="what"><small>${c.no ? `${c.side ? 'Side story' : `Chapter ${c.no}`}${c.place ? ` · ${esc(c.place)}` : ''}` : 'Where next'}</small><b>${esc(c.n)}</b><span>${esc(c.t)}${c.c ? ` <em>${c.c}</em>` : ''}</span><u></u></span>${c.steps > 1 ? `<span class="pips0">${Array.from({ length: c.steps }, (_, i) => `<i class="${i < c.at ? 'done' : i === c.at ? 'now' : ''}"></i>`).join('')}</span>` : ''}`; $('quest').classList.toggle('new', G.tale.fresh()); setTimeout(() => $('quest').classList.remove('new'), 1600); spun = ''; } }
    if (!on && !carded && $('mini').classList.contains('on') === false || clock - plotted < 0.15) return; plotted = clock; const show1 = mode === 'walk' && !shift && opt.mini !== false && !map().inside; $('mini').classList.toggle('on', show1); if (!c && !show1) return;
    const p = c || opt.guide !== false ? G.tale.point() : null;
    if (c) { const dx = p ? p.x - S.x : 0, dy = p ? p.y - S.y : 0, at = p && p.steps <= 2, a = p && !at ? Math.round(Math.atan2(dx, -dy) * 180 / Math.PI / 45) * 45 : 0, t = !p ? (c.blind ? 'Have a look round' : '') : at ? 'Right here' : `${p.steps} steps${p.here ? '' : `, then ${S.been[p.next] || G.MAPS[p.next]?.inside ? G.MAPS[p.next].n : 'somewhere new'}`}`, q = a + t + at + !p; if (q !== spun) { spun = q; const w = $('quest').querySelector('.way'), u = $('quest').querySelector('u'); if (w) { w.className = 'way' + (!p ? ' lost' : at ? ' here' : ''); w.style.setProperty('--a', a + 'deg'); u.textContent = t; } } }
    if (show1) G.mini.corner($('mini').firstChild, S, { ...plotHere(), aim: p, t: clock });
  };
  $('quest').onclick = () => { if (mode === 'walk' && !busy && !walk) menu('Story'); }; $('mini').onclick = () => { if (mode === 'walk' && !busy) { near = true; menu('Map'); } };
  let started = false, run = false; const blink = 0;

  // ---------- main loop ----------
  let shown = 0;
  const tick = (dt) => { tellThem();
    clock += dt;
    if (!$('sheet').hidden && clock - shown > 0.14) { shown = clock; const im = $('body').querySelectorAll('img[data-sp]'); if (im.length < 12) im.forEach((e, i) => { e.src = G.liveURL(e.dataset.sp, clock + i * 0.5, e.dataset.fine); }); } // menu portraits move too
    if (mode === 'title') return drawTitle();
    if (mode === 'battle') return scene && drawBattle(dt); if (mode === 'evolve') return drawEvolve(dt);
    S.secs = (S.secs || 0) + dt; { const off = !!shift || pause >= 0 || !$('sheet').hidden; G.tale.tick(dt, off || busy && !!G.tale.busyPic); if (!G.fast && !walk && !busy && !off) pump(); } if (walk) { walk.p += dt * (has('sailed') ? 8 : 6) * (run ? 1.6 : 1); if (walk.p >= 1) { walk = null; arrive(); const f = after; after = null; if (!busy) f?.(); } }
    if (!walk && !busy && held.length && pause < 0 && $('sheet').hidden) { const d = held[held.length - 1], [dx, dy] = DIR[d]; S.dir = d; if (!blocked(S.x + dx, S.y + dy) && !things().some((i) => i[1] === S.x + dx && i[2] === S.y + dy)) { G.tale.moved(S.x, S.y); S.x += dx; S.y += dy; walk = { p: Math.min(0.9, dt * (has('sailed') ? 8 : 6) * (run ? 1.6 : 1)) }; } }
    if ($('sheet').hidden && !busy && pause < 0) for (const m of motes) {
      m.fx += (m.x - m.fx) * Math.min(1, dt * 4); m.fy += (m.y - m.fy) * Math.min(1, dt * 4); m.t -= dt;
      if (m.t < 0) { m.t = 1.2 + Math.random() * 2; const [dx, dy] = DIR[pick('udlr')]; if (G.GRASS.has(tileAt(m.x + dx, m.y + dy)) && !motes.some((o) => o.x === m.x + dx && o.y === m.y + dy) && !(m.x + dx === S.x && m.y + dy === S.y)) { m.x += dx; m.y += dy; } }
    }
    $('stage').classList.toggle('quiet', mode !== 'walk'); drawWorld(dt); G.tale.over(cx, W, H, eye, { clock, busy: busy || !!shift, walking: !!walk, guide: opt.guide !== false }); card(); if (open1 > 0) { open1 -= dt / 0.45; if (open1 > 0) G.iris(cx, W, H, (1 - open1) ** 1.6, ...eye); } if (cut) drawCut(dt); if (shift) drawShift(dt);
  };
  const loop = (t) => { const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t; if (!G.paused) { const a = performance.now(); tick(dt); pace(performance.now() - a, dt); } requestAnimationFrame(loop); };
  const pace = (ms, dt) => { const want = opt.light || 'auto'; if (want !== 'auto') { light = want === 'light'; return; } if (dt < 0.05) slow += ((ms > 9 ? 1 : 0) - slow) * 0.03; if (!light && slow > 0.6) light = true; }; // once it has dropped, it stays dropped until you say otherwise

  // ---------- input ----------
  // arrow keys move between buttons by where they are on the screen, not by the order they were written
  const nudge = (d, all) => { const now = document.activeElement, i = all.indexOf(now); if (i < 0) return all[0]?.focus(); const c = (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [x, y] = c(now), [dx, dy] = DIR[d]; let best = null, bd = 1e9; for (const e of all) { if (e === now) continue; const [a, b] = c(e), along = (a - x) * dx + (b - y) * dy, off = Math.abs((a - x) * dy) + Math.abs((b - y) * dx); if (along < 6) continue; const q = along + off * 2.2; if (q < bd) { bd = q; best = e; } } if (best) { best.focus(); best.scrollIntoView?.({ block: 'nearest' }); fx('tap'); } };
  const KEYS = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r', w: 'u', s: 'd', a: 'l', d: 'r' };
  const down = (d) => { if (pause >= 0) { if (d === 'u' || d === 'd') { fx('tap'); point(pause + (d === 'd' ? 1 : -1)); } return; } held = held.filter((x) => x !== d); held.push(d); }, up = (d) => { held = held.filter((x) => x !== d); };
  addEventListener('keydown', (e) => { if (e.target.id === 'said') return;
    G.audio.start(); const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, d = KEYS[k];
    if (!$('sheet').hidden) { 
      if (e.target.tagName === 'INPUT' && !(e.target.type === 'range' && (d === 'u' || d === 'd' || k === 'Escape'))) return; if (k === 'Escape' || k === 'x' || k === 'Backspace') { e.preventDefault(); return goBack(); }
      if (tabOn && (k === 'q' || k === 'e')) { e.preventDefault(); if (!e.repeat) turn(TABS[(TABS.indexOf(tabOn) + (k === 'e' ? 1 : TABS.length - 1)) % TABS.length]); return; } if (e.repeat && ['Enter', ' '].includes(k)) return e.preventDefault(); if (k === 'z') { e.preventDefault(); if (!e.repeat) document.activeElement?.closest?.('#sheet button')?.click(); return; }
      if (d) { e.preventDefault(); nudge(d, [...$('sheet').querySelectorAll('button:not([hidden]):not(:disabled),input')].filter((b) => b.offsetParent)); } return; }
    if (k === 'Shift') run = true; if (k === 'f') { full(); return; }
    if (mode === 'title') { if (started && d) { e.preventDefault(); return nudge(d, ['bGo', 'bNew'].map($).filter((b) => !b.hidden)); } if (!started && ['Enter', ' ', 'z', 'e'].includes(k)) { e.preventDefault(); pressStart(); } return; }
    if (pause >= 0) { if (k === 'Escape' || k === 'x' || k === 'm') { e.preventDefault(); return unpause(); } if (d) { e.preventDefault(); return down(d); } if (['Enter', ' ', 'z'].includes(k)) { e.preventDefault(); if (!e.repeat) choose(); return; } }
    if (d && mode === 'walk' && !(busy && $('dlg').querySelector('.opts') && !$('dlg').hidden)) { e.preventDefault(); if (!e.repeat) down(d); return; }
    if (d && (mode === 'battle' || !$('dlg').hidden)) { const all = [...(mode === 'battle' ? $('fight') : $('dlg')).querySelectorAll('button:not(:disabled):not([hidden])')]; if (all.length) { e.preventDefault(); return nudge(d, all); } }
    if (['Enter', ' ', 'z', 'e'].includes(k) && !e.repeat) { if (press) { e.preventDefault(); return act(); } if (document.activeElement?.tagName === 'BUTTON' && !['bA', 'bM'].includes(document.activeElement.id) && !document.activeElement.closest('#pad')) return; if (mode === 'walk') { e.preventDefault(); act(); } }
    if (k === 'n' && mode === 'walk' && !busy && !e.repeat && pause < 0) { near = true; return menu('Map'); }
    if ((k === 'm' || k === 'x' || k === 'Escape') && mode === 'walk') menu();
    if (G.net.on && mode === 'walk' && !busy && pause < 0 && !e.repeat) { if (k === 't') { e.preventDefault(); return chat(); } if (/^[1-6]$/.test(k)) return speak2(null, k - 1); }
    if (mode === 'battle' && k === 'r') return $('tools').querySelector('[data-t="shine"]')?.click();
    if (mode === 'battle' && /^[1-5]$/.test(k)) (k === '5' ? $('tools').querySelector('[data-g]') : $('moves').children[k - 1])?.click();
  });
  const full = () => { const D = document; if (D.fullscreenElement) return D.exitFullscreen(); D.documentElement.requestFullscreen?.().catch(() => {}); };
  addEventListener('keyup', (e) => { if (e.key === 'Shift') run = false; const d = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (d) up(d); });
  addEventListener('blur', () => { held = []; run = false; }); addEventListener('pointerdown', () => G.audio.start(), true);
  document.addEventListener('visibilitychange', () => { held = []; if (document.hidden) save(); });
  { // d-pad: slide between directions without lifting
    let cur = null; const pad = $('pad'), at = (e) => { const r = pad.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; const n = Math.hypot(x, y) < 12 ? cur : Math.abs(x) > Math.abs(y) ? (x < 0 ? 'l' : 'r') : y < 0 ? 'u' : 'd'; if (n !== cur) { if (cur) up(cur); if (n) down(n); cur = n; } };
    pad.addEventListener('pointerdown', (e) => { e.preventDefault(); pad.setPointerCapture(e.pointerId); at(e); }); pad.addEventListener('pointermove', (e) => { if (cur) at(e); });
    for (const v of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(v, () => { if (cur) up(cur); cur = null; });
  }
  { // on its side, a phone gets a stick wherever the left thumb lands: a small push walks, a full push runs
    const z = $('stick'), nub = $('nub'); let id = null, x0 = 0, y0 = 0, cur = null; const reach = () => Math.max(34, innerHeight * 0.12), go = (d) => { if (d === cur) return; if (cur) up(cur); if (d) down(d); cur = d; };
    const move = (e) => { if (e.pointerId !== id) return; let x = e.clientX - x0, y = e.clientY - y0; const R = reach(), n = Math.hypot(x, y); if (n > R * 1.6) { x0 += x * (1 - R * 1.6 / n); y0 += y * (1 - R * 1.6 / n); x = e.clientX - x0; y = e.clientY - y0; } const m = Math.min(1, R / (n || 1)); nub.style.transform = `translate(${x * m}px,${y * m}px)`; z.style.setProperty('--x', x0 + 'px'); z.style.setProperty('--y', y0 + 'px'); run = n > R * 0.8; z.classList.toggle('run', run); if (n < R * 0.28) return go(null); const side = 'lr'.includes(cur || '?') ? 1.25 : cur ? 0.8 : 1; go(Math.abs(x) * side > Math.abs(y) ? (x < 0 ? 'l' : 'r') : y < 0 ? 'u' : 'd'); };
    const end = (e) => { if (e && e.pointerId !== id) return; id = null; go(null); run = false; nub.style.transform = ''; z.classList.remove('held', 'run'); };
    z.addEventListener('pointerdown', (e) => { if (id !== null) return; e.preventDefault(); id = e.pointerId; try { z.setPointerCapture(id); } catch (q) {} x0 = e.clientX; y0 = e.clientY; z.classList.add('held'); move(e); }); z.addEventListener('pointermove', move); for (const v of ['pointerup', 'pointercancel', 'lostpointercapture']) z.addEventListener(v, end); addEventListener('blur', () => end());
    $('tA').addEventListener('pointerdown', (e) => { e.preventDefault(); act(); }); $('tM').onclick = () => menu(); $('tT').onclick = () => chat();
    const touch = (on) => { if (document.body.classList.contains('touch') !== on) { for (const e of [document.body, $('rig')]) e.classList.toggle('touch', on); hints(); } }; touch(matchMedia('(pointer:coarse)').matches); addEventListener('pointerdown', (e) => touch(e.pointerType !== 'mouse'), true); addEventListener('keydown', (e) => e.isTrusted && !$('sheet').contains(e.target) && e.target.tagName !== 'INPUT' && touch(false));
    document.addEventListener('contextmenu', (e) => document.body.classList.contains('touch') && e.target.tagName !== 'INPUT' && e.preventDefault());
  }
  hints(); $('kA').onclick = act; $('kM').onclick = () => menu(); $('bA').onclick = act; $('bM').onclick = () => menu();
  $('stage').onclick = (e) => { if (mode === 'title' && !started) return pressStart(); if (pause >= 0 && !e.target.closest('#pause')) return unpause(); if (press && !e.target.closest('button')) press(); };

  const pressStart = async () => { if (started) return; started = true; G.audio.start(); fx('lamp'); if (G.account.state === 'in' && G.account.how !== 'kept') { $('bS').textContent = 'One moment'; await Promise.race([G.account.ready, new Promise((q) => setTimeout(q, 3500))]); $('bS').textContent = 'Press start'; if (mode !== 'title') return; } accountTag(); show('bS', false); show('bNew'); show('bGo', !!load()); $('bNew').textContent = 'New game'; delete $('bNew').dataset.sure; $(load() ? 'bGo' : 'bNew').focus({ preventScroll: true }); };
  const toTitle = (wiped) => { if (wiped !== true) save(); mode = 'title'; G.audio.play('title'); started = false; unpause(); show('walk', false); show('cover'); show('start'); show('bS'); show('bGo', false); show('bNew', false); show('bAc', false); $('place').classList.remove('on'); $('rig').classList.add('front'); fit(); };
  for (const k of ['music', 'sound']) if (typeof opt['v_' + k] === 'number') G.audio.level(k, opt['v_' + k] / 100);
  G.audio.play('title'); $('bS').onclick = pressStart; // browsers only let sound begin once you have pressed something, so it starts with your first key or click
  const begin = async (cont) => {
    unpause(); $('rig').classList.remove('front', 'fighting');
    show('cover', false); show('start', false); show('walk'); show('dlg', false); mode = 'walk'; busy = false; held = [];
    if (!has('starter')) S = { ...fresh(), ...(S.me ? { me: S.me } : {}), ...(S.name ? { name: S.name } : {}) };
    enter(S.map, S.x, S.y, true);
    if (!has('starter')) { busy = true; await G.PEOPLE[0].talk(api); S.tale = { from: 0 }; busy = false; save(); }
  };
  $('bAc').onclick = () => { fx('tap'); account(); };
  $('bGo').onclick = () => { G.audio.start(); S = load() || fresh(); begin(); };
  $('bNew').onclick = (e) => { if (!$('bGo').hidden && !e.target.dataset.sure) { e.target.dataset.sure = 1; e.target.textContent = G.account.state === 'in' ? 'Replace old game?' : 'Erase old save?'; return; } G.audio.start(); newGame(); };
  // a new game starts at the mirror. Backing out leaves the old save alone
  const newGame = async () => { const me = G.fast ? {} : await maker(); if (!me) { if (mode !== 'title') return; started = false; return pressStart(); } S = fresh(); if (me.look) S.me = me.look; if (me.name) S.name = me.name; begin(); };
  const hot = globalThis.claude?.hot;
  hot?.snapshot?.(() => (S && mode === 'walk' ? { S } : {}));
  G.dress(); fit(); addEventListener('resize', fit); G.net.start(); document.addEventListener('visibilitychange', tellThem);
  const boot = (d) => { if (d?.S?.v === 1 && G.MAPS[d.S.map]) { S = heal1(d.S); save(); } requestAnimationFrame(loop); };
  { const todo = [...G.ORDER], idle = globalThis.requestIdleCallback || ((f) => setTimeout(f, 60)), next = () => { if (G.fast) return; const k = todo.shift(); if (k) { G.spriteURL(k); idle(next); } else for (const m of S?.party || []) G.frame(m.sp, 0, false, false, 2, true); }; setTimeout(next, 900); } // so the field notes open at once
  if (hot?.ready) hot.ready(boot); else boot(hot?.data);
  if (matchMedia('(pointer:coarse)').matches) $('hint').textContent = 'Made for a computer. On a phone, slide on the pad to walk and tap Act.';
  // for updates (desktop/app.js): may the game stop now, and how to come back to the very same spot
  G.pausable = () => (mode === 'title' ? $('sheet').hidden : mode === 'walk' ? (busy ? 'talk' : true) : false); G.keepNow = save; G.tellAll = (t) => note('Glimkeeper', '#ffd45e', t);
  G.carryOn = () => { const s = load(); if (!s) return false; started = true; S = s; G.audio.start(); begin(); return true; };
  // hooks for tests/play.py
  G.dbg = { redraw() { plates(B.snap()); troops(); intent(); }, get shift() { return shift; }, get S() { return S; }, set S(v) { S = v; }, get B() { return B; }, get mode() { return mode; }, get busy() { return busy; }, get motes() { return motes; }, get walking() { return !!walk; }, get scene() { return scene; }, begin, enter, act, meet, tick, down, up, blocked, battle, api, menu, closeSheet, get pause() { return pause; }, get light() { return light; }, set light(v) { opt.light = v; }, setLight(v) { light = v; }, toTitle, spawn, has, folk, tileAt, pump };
}

// Overworld, battle screen, menus, saving. Rules live in battle.js, words in story.js.
{
  const G = globalThis.GK, $ = (i) => document.getElementById(i), W = 240, H = 208, T = 16;
  const cv = $('cv'), cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false;
  const shade = Object.assign(document.createElement('canvas'), { width: W, height: H }), sx = shade.getContext('2d');
  const half = Object.assign(document.createElement('canvas'), { width: W / 2, height: H / 2 }), hx = half.getContext('2d');
  const KEY = 'glimkeeper-save-1', DIR = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), pick = (a) => a[Math.floor(Math.random() * a.length)];
  const fx = G.audio.fx;
  let S = null, mode = 'title', busy = false, held = [], walk = null, step = 0, motes = [], dark = 0.6, clock = 0, last = 0, press = null, seenBy = null, B = null, scene = null, ring = null;
  const wait = (ms) => new Promise((r) => (G.fast ? r() : setTimeout(r, ms)));
  const show = (id, on = true) => { $(id).hidden = !on; };

  // ---------- saving ----------
  const fresh = () => ({ v: 1, map: 'keeper', x: 5, y: 5, dir: 'u', party: [], roost: [], bag: {}, shells: 40, flags: {}, seen: {}, got: {} });
  const save = () => { if (!S || mode === 'battle') return; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); return s?.v === 1 && G.MAPS[s.map] ? s : null; } catch (e) { return null; } };
  const has = (f) => !!S.flags[f];

  // ---------- map helpers ----------
  const map = () => G.MAPS[S.map];
  const tileAt = (x, y) => { const c = map().t[y]?.[x]; return c === 'G' && has(map().gate) ? ':' : c; };
  const folk = () => G.PEOPLE.filter((p) => p.m === S.map && !p.hide?.(has)).map((p) => { const mv = p.moved && has('k_' + p.id); return { ...p, ref: p, x: mv ? p.moved[0] : p.x, y: mv ? p.moved[1] : p.y, dir: p.face || p.dir }; });
  const things = () => G.PICKUPS.filter((i) => i[0] === S.map && !has('i_' + i.slice(0, 3)));
  const blocked = (x, y) => { const c = tileAt(x, y); return !c || G.SOLID.has(c) || folk().some((p) => p.x === x && p.y === y); };
  const spawn = (n) => {
    const M = map(); if (!M.wild) return;
    const spots = []; M.t.forEach((r, y) => [...r].forEach((c, x) => { if (G.GRASS.has(c) && Math.abs(x - S.x) + Math.abs(y - S.y) > 4) spots.push([x, y]); }));
    while (n-- > 0 && spots.length) {
      const [x, y] = spots.splice(Math.floor(Math.random() * spots.length), 1)[0], bagged = M.wild.flatMap((w) => Array(w[1]).fill(w)), w = pick(bagged);
      motes.push({ x, y, fx: x, fy: y, sp: w[0], lvl: w[2] + Math.floor(Math.random() * (w[3] - w[2] + 1)), t: Math.random() * 2 });
    }
  };
  const enter = (m, x, y, quiet) => {
    const old = S.map; Object.assign(S, { map: m, x, y }); walk = null; motes = []; spawn(map().motes || 0); G.PEOPLE.forEach((p) => delete p.face);
    dark = night(); G.audio.play(map().mood);
    if (!quiet && old !== m) { $('place').textContent = map().n; $('place').classList.add('on'); clearTimeout(enter.t); enter.t = setTimeout(() => $('place').classList.remove('on'), 1700); }
    save();
  };
  const isLit = () => map().lit && has(map().lit);
  const night = () => map().inside && !map().dark ? 0.12 : isLit() ? 0.14 : map().cave ? 0.76 : 0.6;

  // ---------- talking ----------
  const tap = () => new Promise((r) => { if (G.fast) return r(); press = () => { press = null; r(); }; });
  const say = async (name, ...lines) => {
    show('dlg');
    for (const t of lines) {
      $('dlg').innerHTML = `${name ? `<b>${esc(name)}</b>` : ''}<p></p>`; const p = $('dlg').lastElementChild;
      if (!G.fast) { let skip = false; press = () => { skip = true; }; for (let i = 1; i <= t.length && !skip; i += 2) { p.textContent = t.slice(0, i); await wait(18); } }
      p.textContent = t; await tap(); fx('tap');
    }
    show('dlg', false);
  };
  const ask = (name, text, opts) => new Promise((r) => {
    show('dlg'); $('dlg').innerHTML = `${name ? `<b>${esc(name)}</b>` : ''}<p>${esc(text)}</p><div class="opts">${opts.map((o) => `<button>${esc(o)}</button>`).join('')}</div>`;
    const b = [...$('dlg').querySelectorAll('button')]; b.forEach((e, i) => (e.onclick = (v) => { v.stopPropagation(); fx('tap'); show('dlg', false); r(i); })); b[0].focus({ preventScroll: true });
  });
  const give = (it, n) => { S.bag[it] = (S.bag[it] || 0) + n; };
  const healAll = () => S.party.concat(S.roost).forEach((m) => (m.hp = G.stats(m).hp));

  // The API that story.js talks to
  const api = {
    say, ask, has, give, set: (f) => { S.flags[f] = 1; save(); }, shells: (n) => { S.shells += n; },
    owns: (sp) => S.party.concat(S.roost).some((m) => m.sp === sp),
    join: (sp, lvl) => { const m = typeof sp === 'string' ? G.make(sp, lvl) : sp; m.hp = Math.max(1, m.hp); S.got[m.sp] = S.seen[m.sp] = 1; (S.party.length < 4 ? S.party : S.roost).push(m); return m; },
    fight: (team, kind, name) => battle(team.map(([s, l]) => G.make(s, l)), kind, name),
    rest: async () => { healAll(); fx('heal'); await say('', 'You sit by the hearth a while. Every Glim is bright again.'); save(); },
    shop: () => sheet('Chandlery', shopBody), roost: () => sheet('The Roost', roostBody),
    pickStarter: () => new Promise((r) => sheet('Choose your first Glim', (b) => {
      b.innerHTML = ['kilnub', 'belbrine', 'thatchet'].map((k) => card(k, `<p>${tag(G.SPECIES[k].el)}</p><p>${G.SPECIES[k].d}</p>`, 'Choose', k)).join('');
      b.onclick = (e) => { const k = e.target.dataset?.k; if (k) { closeSheet(); fx('win'); r(k); } };
    }, { lock: true })),
    ending: async (how) => {
      if (how === 'friend') await say('', 'It does not go out. It simply stops being afraid.', 'Gloamaw lowers its crown of brass until the great lamp sits in its cradle again, then curls up in the place where a shadow ought to be.');
      else await say('', 'The crown rings on the floor. What is left is small, and blinking, and only a shadow after all.', 'You set the great lamp back in its cradle. The shadow shuffles round behind it, to the place where it belongs.');
      S.flags.end = 1; healAll(); fx('lamp'); await wait(1600); save();
      await say('', 'Down the coast, one window lights. Then another. Then all of Saltmere.');
      sheet('Glimkeeper', (b) => { b.innerHTML = `<div class="wheel"><h3 style="font-size:32px">The lamp is lit</h3><p>You befriended ${Object.keys(S.got).length} of ${Object.keys(G.SPECIES).length} kinds of Glim${how === 'friend' ? ', including the one nobody thought to ask' : ''}.</p></div>${S.party.map((m) => card(m.sp, `<p>Level ${m.lvl}</p>`)).join('')}<p>The coast is still open. Wander as long as you like.</p>`; });
    },
  };

  // ---------- acting on the world ----------
  const act = async () => {
    if (press) return press();
    if (ring) return ring.hit();
    if (mode !== 'walk' || busy || walk) return;
    const [dx, dy] = DIR[S.dir]; let x = S.x + dx, y = S.y + dy;
    if (tileAt(x, y) === 'T' && folk().some((p) => p.x === x + dx && p.y === y + dy)) { x += dx; y += dy; }
    const who = folk().find((p) => p.x === x && p.y === y), c = tileAt(x, y), it = things().find((i) => i[1] === x && i[2] === y);
    if (!who && !it && !'SLOGBV'.includes(c)) return;
    busy = true;
    if (who) { who.ref.face = { u: 'd', d: 'u', l: 'r', r: 'l' }[S.dir]; await who.talk(api); }
    else if (it) await grab(it);
    else if (c === 'S') await say('', G.SIGNS[[S.map, x, y]] || 'The paint has worn away.');
    else if (c === 'O') await api.rest();
    else if (c === 'B') await say('', 'Neatly made. Nobody has slept much lately.');
    else if (c === 'V') await say('', 'Wick trimmers, tide tables, one very old biscuit.');
    else if (c === 'G') await say('', 'The dark here is thick enough to lean on.', S.map === 'saltmere' ? 'It will not thin until the Kiln Hollow beacon burns.' : 'It will not thin until the marsh beacon burns.');
    else await beacon();
    busy = false;
  };
  const beacon = async () => {
    const id = S.map, need = { marsh: 'k_tamsin', hollow: 'k_ignace', gale: 'k_wren' }[id];
    if (!need) return say('', has('end') ? 'Warm brass. It hums a little.' : id === 'lamp' ? 'The cradle is empty.' : 'The village lamp. It takes its fire from the lighthouse, and there is none to take.');
    if (has(id)) return say('', 'It burns steadily. You can see your own shadow again.');
    if (!has(need)) return say('', 'Cold.');
    await say('', 'You hold your lantern to the wick.'); S.flags[id] = 1; healAll(); fx('lamp'); await wait(1500); save();
    await say('', { marsh: 'The Reedmarsh beacon catches. To the north, the dark lets go of the path.', hollow: 'The Kiln Hollow beacon catches. Far off, the gate north of Saltmere breathes out and clears.', gale: 'The Galehead beacon catches. Behind you, a heavy door unsticks.' }[id], 'Your Glims are bright again.');
  };
  const grab = async (i) => { S.flags['i_' + i.slice(0, 3)] = 1; give(i[3], i[4]); fx('heal'); await say('', `You found ${i[4] > 1 ? i[4] + ' × ' : ''}${G.ITEMS[i[3]].n}.`); save(); };

  const arrive = async () => { // called on every new tile
    step++;
    const ex = map().exits[S.x + ',' + S.y];
    if (ex) {
      busy = true;
      if (S.map === 'keeper' && !has('starter')) { S.y--; S.dir = 'u'; await say('Orla', 'Not without a Glim, you do not.'); }
      else if (ex[3] && !has(ex[3])) { S.y++; await say('', ex[4]); }
      else enter(ex[0], ex[1], ex[2]);
      busy = false; return;
    }
    const m = motes.find((q) => q.x === S.x && q.y === S.y); if (m) return meet(m);
    for (const p of folk()) if (p.foe && p.see && !has('k_' + p.id)) {
      const [dx, dy] = DIR[p.dir];
      for (let i = 1; i <= p.see; i++) {
        const x = p.x + dx * i, y = p.y + dy * i; if (x === S.x && y === S.y) {
          busy = true; seenBy = p.id; fx('alert'); await wait(650); seenBy = null; S.dir = { u: 'd', d: 'u', l: 'r', r: 'l' }[p.dir]; await p.talk(api); busy = false; return;
        } if (blocked(x, y)) break;
      }
    }
  };
  const meet = async (m) => { if (busy) return; busy = true; motes.splice(motes.indexOf(m), 1); fx('alert'); await battle([G.make(m.sp, m.lvl)], 'wild'); if (motes.length < 3) spawn(3); busy = false; };

  // ---------- battle screen ----------
  const el = (e) => G.EL[e], tag = (e) => `<span class="tag" style="--c:${el(e).c}">${el(e).name}</span>`;
  const plate = (id, sp, lv, hp, max, sd) => {
    const st = [sd.burn && 'Burning', sd.daze && 'Dazed', sd.atk && `Atk ${sd.atk > 0 ? '+' : ''}${sd.atk}`, sd.def && `Def ${sd.def > 0 ? '+' : ''}${sd.def}`, sd.spd && `Spd ${sd.spd > 0 ? '+' : ''}${sd.spd}`].filter(Boolean).join(', ');
    $(id).innerHTML = `<h3><span style="color:${el(G.SPECIES[sp].el).c}">${G.SPECIES[sp].n}</span><span>${lv}</span></h3><div class="bar"><i style="width:${hp / max * 100}%;background:${hp / max > 0.5 ? '#8fd06a' : hp / max > 0.22 ? '#f2b63c' : '#f0604a'}"></i></div><div class="pips">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= sd.glow ? 'on' : ''}"></i>`).join('')}<em>${hp}/${max}</em></div>${st ? `<div style="font-size:13px;color:#ffd9b0">${st}</div>` : ''}`;
  };
  const plates = (s) => { plate('pa', s.asp, s.alv, s.ahp, s.amax, s.a); plate('pf', s.fsp, s.flv, s.fhp, s.fmax, s.f); scene.a.sp = s.asp; scene.f.sp = s.fsp; };
  const intent = () => {
    const I = B.intent, e = $('intent'), M = I.k === 'move' && G.MOVES[I.move], big = M && M.cost >= 3;
    e.className = big ? 'big' : ''; e.textContent = 'Next: ' + (I.k === 'gather' ? 'gathering glow' : I.k === 'guard' ? 'guarding' : `${M.n}${big ? (M.daze ? ', a daze!' : ', heavy!') : ''}`); show('intent', !B.f.daze || true);
    if (B.f.daze) e.textContent = 'Dazed: loses its action';
  };
  const speak = (t) => { $('say').textContent = t; };
  const play = async (log) => {
    show('intent', false);
    for (const e of log) {
      if (e.t !== 'xp') plates(e.s);
      if (e.t === 'ready' || e.t === 'end') { if (e.text) { speak(e.text); await wait(700); } continue; }
      if (e.text) speak(e.text);
      const side = scene[e.w];
      if (e.t === 'use') { side.lunge = 1; await wait(330); continue; }
      if (e.t === 'hit') { side.hurt = 1; fx(e.dmg > e.s[e.w + 'max'] * 0.3 ? 'big' : 'hit'); scene.pops.push({ w: e.w, n: e.dmg, c: el(e.el).c, t: 0 }); await wait(e.text ? 700 : 450); continue; }
      if (e.t === 'heal' || e.t === 'gather') { fx('heal'); if (side) side.shine = 1; }
      if (e.t === 'dim') { side.gone = 0.01; fx('dim'); await wait(850); continue; }
      if (e.t === 'enter') { side.gone = 0; side.in = 1; }
      if (e.t === 'friend') { side.shine = 1; fx('win'); await wait(500); }
      if (e.t === 'xp') {
        await wait(620);
        for (const r of e.res) {
          const m = B.party[e.i], nm = G.SPECIES[m.sp].n;
          if (r.t === 'lvl') { fx('win'); speak(`${r.lvl}! Level up.`); }
          if (r.t === 'move') speak(`It learns ${G.MOVES[r.move].n}.`);
          if (r.t === 'grow') { fx('lamp'); if (e.i === B.ai) { scene.a.sp = r.to; scene.a.shine = 1.6; } S.got[r.to] = S.seen[r.to] = 1; speak(`${G.SPECIES[r.from].n} flares up, and becomes ${nm}!`); await wait(1300); }
          await wait(900);
        }
        continue;
      }
      await wait(720);
    }
  };
  const controls = () => {
    const ks = G.movesAt(B.ally.sp, B.ally.lvl), fe = G.SPECIES[B.foe.sp].el;
    $('moves').innerHTML = ks.map((k) => { const m = G.MOVES[k], f = m.pow ? G.eff(m.el, fe) : 1; return `<button data-m="${k}" style="--c:${el(m.el).c}" ${m.cost > B.a.glow ? 'disabled' : ''}><b><span>${m.n}</span><span>${m.cost ? '●'.repeat(m.cost) : 'free'}</span></b><small>${f > 1 ? 'Strong here. ' : f < 1 ? 'Weak here. ' : ''}${f === 1 ? m.d : ''}</small></button>`; }).join('') + `<button data-g="1" style="--c:#fff"><b><span>Guard</span><span>+1 ●</span></b><small>Take 60% less, save glow.</small></button>`;
    $('tools').innerHTML = [['attune', 'Attune', B.kind === 'keeper'], ['bag', 'Bag'], ['swap', 'Swap', !B.party.some((m, i) => i !== B.ai && m.hp > 0)], ['flee', 'Leave', B.kind !== 'wild']].map(([k, n, off]) => `<button data-t="${k}" ${off ? 'disabled' : ''}>${n}</button>`).join('');
  };
  const choice = () => new Promise((res) => {
    controls(); intent(); const done = (a) => { $('fight').onclick = null; $('moves').innerHTML = $('tools').innerHTML = ''; res(a); };
    G.choose = done;
    $('fight').onclick = async (e) => {
      const b = e.target.closest('button'); if (!b || b.disabled) return; fx('tap'); const d = b.dataset;
      if (d.m) return done({ move: d.m }); if (d.g) return done({ guard: 1 });
      if (d.t === 'flee') return done({ flee: 1 });
      if (d.t === 'swap') return sheet('Swap in', partyBody((i) => { closeSheet(); done({ swap: i }); }, (m, i) => m.hp > 0 && i !== B.ai, 'Send in'));
      if (d.t === 'bag') return sheet('Bag', bagBody((it, i) => { closeSheet(); S.bag[it]--; done({ item: it, target: i }); }, true));
      if (d.t === 'attune') {
        if (B.kind === 'boss' && B.foe.hp > G.stats(B.foe).hp * 0.4) return speak('It cannot hear you yet. Wear it down first.');
        $('fight').onclick = null; $('moves').innerHTML = $('tools').innerHTML = ''; done({ attune: await attune() });
      }
    };
  });
  const attune = () => new Promise((res) => { // strike when the needle crosses the lit arc
    const r = B.ring(); show('intent', false); show('ring'); speak('Strike as the needle crosses the lit arc.');
    const aim = (a) => (a + 0.3 + Math.random() * 0.45) % 1;
    const end = () => { show('ring', false); const n = ring.notes; setTimeout(() => (ring = null), 250); ring.over = true; res(n); };
    ring = { a: 0, w: r.w, spd: r.spd, z: aim(0), notes: B.notes, t: 0, hit() {
      if (this.over) return; const off = Math.abs(((this.a - this.z + 1.5) % 1) - 0.5);
      if (off <= this.w / 2 + 0.012) { this.notes++; this.flash = 1; fx('note'); if (this.notes >= 3) return end(); this.z = aim(this.a); this.spd *= 1.12; this.w *= 0.9; this.t = 0; } else { fx('miss'); end(); }
    }, end };
  });
  const battle = async (foes, kind, name) => {
    const back = map().mood; mode = 'battle'; B = new G.Battle({ party: S.party, foes, kind });
    scene = { mood: back, a: { in: 1 }, f: { in: 1 }, pops: [] }; foes.forEach((f) => (S.seen[f.sp] = 1));
    G.audio.play(kind === 'boss' ? 'bossfight' : 'fight'); show('walk', false); show('fight'); show('pa'); show('pf'); plates(B.snap());
    speak(kind === 'wild' ? `A wild ${G.SPECIES[foes[0].sp].n} looks up.` : `${name} ${kind === 'boss' ? 'blots out the stairs.' : `sends out ${G.SPECIES[foes[0].sp].n}.`}`); await wait(1100);
    while (!B.over) {
      if (B.mustSwap) { const i = await new Promise((r) => { G.choose = (a) => { closeSheet(); r(a.swap); }; sheet('Who goes next?', partyBody((i) => { closeSheet(); r(i); }, (m) => m.hp > 0, 'Send in'), { lock: true }); }); await play(B.turn({ swap: i })); continue; }
      speak(`What will ${G.SPECIES[B.ally.sp].n} do?`); await play(B.turn(await choice()));
    }
    let r = B.over;
    if (r === 'friend') { const m = B.foe; if (kind === 'boss') m.hp = G.stats(m).hp; const full = S.party.length >= 4; api.join(m); speak(full ? `${G.SPECIES[m.sp].n} is waiting for you at the Roost.` : `${G.SPECIES[m.sp].n} joins your lantern.`); await wait(1300); }
    if (r === 'win' && kind === 'wild') { S.shells += 4 + foes[0].lvl; }
    show('fight', false); show('pa', false); show('pf', false); show('intent', false); show('walk'); mode = 'walk'; B = scene = null; held = [];
    if (r === 'lose') { const loss = Math.floor(S.shells * 0.2); S.shells -= loss; healAll(); enter('roost', 5, 5); await say('Bede', 'Easy. You are at the Roost. Someone carried your lantern in, and you with it.', loss ? `You dropped ${loss} shells on the way.` : 'Nothing lost but pride.'); }
    else G.audio.play(back);
    save(); return r;
  };

  // ---------- menus ----------
  const card = (sp, html, btn, k, unk) => `<div class="card"><img alt="" class="${unk ? 'unk' : ''}" src="${G.spriteURL(sp)}"><div><h3>${unk ? 'Unknown' : G.SPECIES[sp].n}</h3>${html}</div>${btn ? `<button data-k="${k}">${btn}</button>` : ''}</div>`;
  let onClose = null;
  const sheet = (title, fill, o = {}) => new Promise((r) => {
    onClose?.(); onClose = r; $('st').textContent = title; show('sheet'); show('sx', !o.lock); $('tabs').innerHTML = o.tabs || ''; $('body').onclick = null; $('body').scrollTop = 0; fill($('body'));
  });
  const closeSheet = () => { show('sheet', false); const f = onClose; onClose = null; f?.(); save(); };
  $('sx').onclick = closeSheet;
  const line = (m) => { const max = G.stats(m).hp; return `<div class="bar"><i style="width:${m.hp / max * 100}%"></i></div><p>${tag(G.SPECIES[m.sp].el)} Level ${m.lvl}, ${m.hp ? `${m.hp}/${max} health` : 'dimmed'}, ${G.need(m.lvl) - m.xp} xp to next</p>`; };
  const partyBody = (use, ok, label) => (b) => { b.innerHTML = S.party.map((m, i) => card(m.sp, line(m), ok(m, i) ? label : '', i)).join(''); b.onclick = (e) => { const k = e.target.dataset?.k; if (k) use(+k); }; };
  const usable = (it, m) => { const I = G.ITEMS[it]; return I.heal ? m.hp > 0 && m.hp < G.stats(m).hp : I.revive ? m.hp <= 0 : false; };
  const bagBody = (use, inFight) => (b) => {
    const ks = Object.keys(G.ITEMS).filter((k) => S.bag[k] > 0);
    b.innerHTML = `<p>${S.shells} shells</p>` + (ks.map((k) => { const I = G.ITEMS[k], ok = I.heal || I.revive ? S.party.some((m) => usable(k, m)) : inFight && !(I.chime && (B.kind === 'keeper' || B.chime)); return `<div class="card"><div><h3>${I.n} × ${S.bag[k]}</h3><p>${I.d}</p></div>${ok ? `<button data-k="${k}">Use</button>` : ''}</div>`; }).join('') || '<p>Empty. Dilys at the chandlery sells what you need.</p>');
    b.onclick = (e) => { const k = e.target.dataset?.k; if (!k) return; const I = G.ITEMS[k]; if (!I.heal && !I.revive) return use(k, B.ai); $('st').textContent = I.n; partyBody((i) => use(k, i), (m) => usable(k, m), 'Use')(b); };
  };
  const shopBody = (b) => {
    b.innerHTML = `<p>You have ${S.shells} shells.</p>` + Object.entries(G.ITEMS).map(([k, I]) => `<div class="card"><div><h3>${I.n}</h3><p>${I.d} You carry ${S.bag[k] || 0}.</p></div><button data-k="${k}" ${S.shells < I.price ? 'disabled' : ''}>${I.price} shells</button></div>`).join('');
    b.onclick = (e) => { const k = e.target.dataset?.k; if (k && S.shells >= G.ITEMS[k].price) { S.shells -= G.ITEMS[k].price; give(k, 1); fx('note'); shopBody(b); } };
  };
  const roostBody = (b) => {
    b.innerHTML = '<h3 style="font-size:26px">With you</h3>' + S.party.map((m, i) => card(m.sp, line(m), S.party.length > 1 ? 'Leave' : '', 'p' + i)).join('') + '<h3 style="font-size:26px">Resting</h3>' + (S.roost.map((m, i) => card(m.sp, line(m), S.party.length < 4 ? 'Take' : '', 'r' + i)).join('') || '<p>Empty beds. You can carry four Glims, and any others wait here.</p>');
    b.onclick = (e) => { const k = e.target.dataset?.k; if (!k) return; const i = +k.slice(1); if (k[0] === 'p') S.roost.push(...S.party.splice(i, 1)); else S.party.push(...S.roost.splice(i, 1)); fx('tap'); roostBody(b); };
  };
  const menu = (tab = 'Glims') => {
    if (mode !== 'walk' || busy || walk) return; const tabs = ['Glims', 'Bag', 'Notes', 'Game'];
    const body = {
      Glims: (b) => { b.innerHTML = `<div class="wheel"><p>${G.goal(has)}</p></div>` + (S.party.map((m, i) => card(m.sp, line(m), i ? 'Lead' : '', i)).join('') || '<p>No Glims yet.</p>'); b.onclick = (e) => { const k = e.target.dataset?.k; if (k) { S.party.unshift(...S.party.splice(+k, 1)); fx('tap'); body.Glims(b); } }; },
      Bag: (b) => bagBody((k, i) => { const I = G.ITEMS[k], m = S.party[i], max = G.stats(m).hp; m.hp = I.revive ? Math.round(max * I.revive) : Math.min(max, m.hp + I.heal); S.bag[k]--; fx('heal'); $('st').textContent = 'Bag'; body.Bag(b); })(b),
      Notes: (b) => { b.onclick = null; const all = Object.keys(G.SPECIES); b.innerHTML = `<div class="wheel"><p>Ember beats moss, moss beats stone, stone beats gale, gale beats tide, tide beats ember.</p></div><p>Befriended ${Object.keys(S.got).length} of ${all.length}</p>` + all.map((k) => card(k, S.seen[k] ? `<p>${tag(G.SPECIES[k].el)}${S.got[k] ? ' Befriended' : ' Seen'}</p>${S.got[k] ? `<p>${G.SPECIES[k].d}</p>` : ''}` : '<p>Not met yet.</p>', '', '', !S.seen[k])).join(''); },
      Game: (b) => { b.innerHTML = `<div class="card"><div><h3>Sound</h3><p>Music and effects.</p></div><button data-k="snd">${G.audio.on ? 'Turn off' : 'Turn on'}</button></div><div class="card"><div><h3>Saving</h3><p>The game saves itself in this browser. Clearing browser data erases it.</p></div></div><div class="card"><div><h3>Start over</h3><p>Erases this save for good.</p></div><button data-k="new">Erase save</button></div>`; b.onclick = (e) => { const t = e.target, k = t.dataset?.k; if (k === 'snd') { G.audio.toggle(); body.Game(b); } if (k === 'new') { t.dataset.k = 'sure'; t.textContent = 'Really erase'; } if (k === 'sure') { closeSheet(); S = fresh(); begin(); } }; },
    };
    sheet('Menu', body[tab], { tabs: tabs.map((t) => `<button class="${t === tab ? 'on' : ''}">${t}</button>`).join('') });
    $('tabs').onclick = (e) => { const t = e.target.textContent; if (body[t]) { [...$('tabs').children].forEach((c) => c.classList.toggle('on', c === e.target)); $('st').textContent = 'Menu'; $('body').scrollTop = 0; body[t]($('body')); } };
  };

  // ---------- drawing: overworld ----------
  const disc = (x, y, r, a) => { sx.globalAlpha = a; for (const k of [1, 0.78, 0.55]) { sx.beginPath(); sx.arc(Math.round(x), Math.round(y), r * k, 0, 7); sx.fill(); } };
  const drawWorld = () => {
    const M = map(), w = M.t[0].length * T, h = M.t.length * T, f = Math.floor(clock * 2) % 2;
    let px = S.x * T, py = S.y * T; if (walk) { px -= DIR[S.dir][0] * T * (1 - walk.p); py -= DIR[S.dir][1] * T * (1 - walk.p); }
    const camX = Math.round(w < W ? (w - W) / 2 : Math.max(0, Math.min(w - W, px + 8 - W / 2))), camY = Math.round(h < H ? (h - H) / 2 : Math.max(0, Math.min(h - H, py + 8 - H / 2)));
    cx.fillStyle = '#120c2a'; cx.fillRect(0, 0, W, H); cx.save(); cx.translate(-camX, -camY);
    const x0 = Math.floor(camX / T), x1 = x0 + W / T + 1, y0 = Math.floor(camY / T), y1 = y0 + H / T + 2, lights = [];
    const each = (y, layer) => { for (let x = x0; x <= x1; x++) { const c = tileAt(x, y); if (!c) continue; const v = c === 'L' ? (S.map === 'lamp' || S.map === 'saltmere' ? +has('end') : +has(S.map)) : (x * 7 + y * 13) % 11, i = G.tile(c, M.mood, v, f, layer); if (i) cx.drawImage(i, x * T, y * T - T);
      if (layer && c === 'L' && v) lights.push([x * T + 8, y * T, 90]); if (layer) { if (c === 'O') lights.push([x * T + 8, y * T + 8, 40]); if ((c === 'H' && (x * 7 + y * 13) % 11 % 3) || (c === 'D' && !M.inside)) lights.push([x * T + 8, y * T + 8, 20]); if (c === 'l' && (x + y) % 2) lights.push([x * T + 8, y * T + 8, 20]); if (c === 'g' && (x + y) % 3 === 0) lights.push([x * T + 8, y * T + 8, 12]); } } };
    for (let y = y0; y <= y1; y++) each(y, 0);
    const ents = folk().map((p) => ({ y: p.y * T, draw: () => {
      if (p.mon) { const s = G.sprite(p.mon); cx.drawImage(s, p.x * T + 8 - 28, p.y * T - 38 + f); return; }
      cx.fillStyle = '#0004'; cx.fillRect(p.x * T + 3, p.y * T + 13, 10, 3); cx.drawImage(G.person(p.look, p.dir, 0), p.x * T - 4, p.y * T - 8);
      if (seenBy === p.id) { cx.fillStyle = '#f8ebd0'; cx.fillRect(p.x * T + 3, p.y * T - 24, 10, 13); cx.fillStyle = '#c4432f'; cx.fillRect(p.x * T + 7, p.y * T - 22, 2, 6); cx.fillRect(p.x * T + 7, p.y * T - 15, 2, 2); }
    } }));
    if (S.map === 'keeper' && !has('starter')) ['#ff8a4c', '#5cc4e0', '#9ccc55'].forEach((c, i) => ents.push({ y: 49, late: 1, draw: () => orb((3 + i) * T + 8, 3 * T + 2, c) }));
    things().forEach((i) => ents.push({ y: i[2] * T, draw: () => { const x = i[1] * T, y = i[2] * T; cx.fillStyle = '#1b1226'; cx.fillRect(x + 3, y + 5, 10, 9); cx.fillStyle = '#d0a670'; cx.fillRect(x + 4, y + 6, 8, 7); cx.fillStyle = '#e4583f'; cx.fillRect(x + 7, y + 6, 2, 7); cx.fillRect(x + 4, y + 8, 8, 2); lights.push([x + 8, y + 8, 12]); } }));
    motes.forEach((m) => ents.push({ y: m.fy * T, late: 1, draw: () => orb(m.fx * T + 8, m.fy * T + 4 + Math.sin(clock * 3 + m.x) * 2, el(G.SPECIES[m.sp].el).c) }));
    const orb = (x, y, c) => { x = Math.round(x); y = Math.round(y); cx.fillStyle = c; cx.fillRect(x - 3, y - 2, 6, 4); cx.fillRect(x - 2, y - 3, 4, 6); cx.fillStyle = '#fff'; cx.fillRect(x - 1, y - 1, 2, 2); lights.push([x, y, 15 + f, c]); };
    ents.push({ y: py + 0.1, draw: () => {
      const st = walk ? +(walk.p < 0.5) ^ (step & 1) : 0, L = { u: [11, 3], d: [-1, 6], l: [-3, 5], r: [12, 5] }[S.dir];
      cx.fillStyle = '#0004'; cx.fillRect(px + 3, py + 13, 10, 3); const lamp = () => { cx.fillStyle = '#1b1226'; cx.fillRect(px + L[0], py + L[1], 5, 6); cx.fillStyle = '#ffd266'; cx.fillRect(px + L[0] + 1, py + L[1] + 1, 3, 4); };
      if (S.dir === 'u') lamp(); cx.drawImage(G.person(['#c4432f', '#4a2c22', '#d89a70', '#e3b04b'], S.dir, st), px - 4, py - 8); if (S.dir !== 'u') lamp();
    } });
    ents.sort((a, b) => a.y - b.y); let k = 0;
    for (let y = y0; y <= y1; y++) { const hold = []; while (k < ents.length && Math.ceil(ents[k].y / T - 0.05) <= y) (ents[k].late ? hold : [ents[k]]).push(ents[k]) && (ents[k].late || ents[k].draw()), k++; each(y, 1); hold.forEach((e) => e.draw()); }
    cx.restore();
    // darkness, cut away in stepped pools of light
    sx.globalCompositeOperation = 'source-over'; sx.globalAlpha = 1; sx.clearRect(0, 0, W, H); sx.fillStyle = '#120c2a'; sx.globalAlpha = dark; sx.fillRect(0, 0, W, H); sx.globalCompositeOperation = 'destination-out'; sx.fillStyle = '#000';
    disc(px + 8 - camX, py + 6 - camY, 62 + Math.sin(clock * 5) * 1.2, 0.5); lights.forEach(([x, y, r]) => disc(x - camX, y - camY, r, 0.42)); cx.drawImage(shade, 0, 0);
    if (dark > 0.2) { cx.globalCompositeOperation = 'lighter'; const glow = (x, y, r, c, a) => { const g = cx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, c); g.addColorStop(1, '#0000'); cx.globalAlpha = a; cx.fillStyle = g; cx.fillRect(x - r, y - r, r * 2, r * 2); }; glow(px + 8 - camX, py + 6 - camY, 60, '#ff9a3c', 0.2); lights.forEach(([x, y, r, c]) => glow(x - camX, y - camY, r * 1.4, c || '#ff9a3c', 0.22)); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; }
  };

  // ---------- drawing: battle, on a half-size canvas ----------
  const SKY = { town: ['#2c3f66', '#4f6f8f', '#d9a07a', '#5a8a55'], marsh: ['#1f4a55', '#3f7f7a', '#a8c48a', '#5b7f46'], cave: ['#2f2030', '#4d3340', '#7a4438', '#6b5560'], cliff: ['#34508a', '#6a9abf', '#f0c9a0', '#5f8a66'], boss: ['#150e28', '#2a1c48', '#4b3778', '#4a3b5e'] };
  const drawBattle = (dt) => {
    const [a, b, c, g] = SKY[scene.mood], r = (x, y, w, h, col) => { hx.fillStyle = col; hx.fillRect(x, y, w, h); }, w = W / 2;
    r(0, 0, w, 26, a); r(0, 26, w, 20, b); r(0, 46, w, 14, c); for (let i = 0; i < w; i += 2) { r(i, 25, 1, 1, b); r(i, 45, 1, 1, c); }
    for (let i = 0; i < 9; i++) { const x = i * 15 - 4, h = 7 + (i * 37) % 11; if (scene.mood === 'cave') { r(x, 0, 9, h + 6, G.mix(a, '#000000', 0.35)); r(x + 2, h + 6, 5, 4, G.mix(a, '#000000', 0.35)); } else if (scene.mood !== 'boss') { r(x, 60 - h, 16, h, G.mix(g, '#1a1030', 0.4)); r(x + 3, 57 - h, 9, 4, G.mix(g, '#1a1030', 0.4)); } }
    r(0, 58, w, 46, g); for (let i = 0; i < 34; i++) r((i * 53) % w, 60 + (i * 29) % 42, 3 + i % 4, 1, G.mix(g, i % 2 ? '#1a1030' : '#fff3d0', 0.16));
    const pad = (x, y) => { hx.fillStyle = G.mix(g, '#1a1030', 0.3); hx.beginPath(); hx.ellipse(x, y, 25, 6, 0, 0, 7); hx.fill(); hx.fillStyle = G.mix(g, '#ffd98a', 0.35); hx.beginPath(); hx.ellipse(x, y - 1, 23, 5, 0, 0, 7); hx.fill(); };
    pad(30, 92); pad(88, 80);
    for (const k of ['f', 'a']) {
      const s = scene[k]; if (!s.sp) continue; const im = G.sprite(s.sp), me = k === 'a', d = me ? 1 : -1; let x = me ? 30 : 88, y = (me ? 93 : 81) + Math.round(Math.sin(clock * 2.4 + d) * 0.7);
      for (const q of ['lunge', 'hurt', 'shine', 'in']) if (s[q] > 0) s[q] = Math.max(0, s[q] - dt * (q === 'lunge' ? 3.2 : q === 'shine' ? 1.1 : 2.6)); if (s.gone) s.gone = Math.min(1, s.gone + dt * 1.6);
      x += d * Math.round(Math.sin((s.lunge || 0) * Math.PI) * 13) - d * Math.round((s.in || 0) * 60); if (s.hurt) x += Math.round(Math.sin(clock * 70) * 2);
      if (s.gone >= 1) continue; hx.save(); hx.globalAlpha = 1 - (s.gone || 0); hx.translate(Math.round(x), y + Math.round((s.gone || 0) * 12)); if (me) hx.scale(-1, 1);
      if (s.hurt > 0.5 || s.shine > 0) hx.filter = s.shine > 0 ? `brightness(${1 + s.shine})` : 'brightness(2.2)';
      hx.drawImage(im, -im.width / 2, -im.height + 1); hx.restore();
    }
    cx.globalAlpha = 1; cx.drawImage(half, 0, 0, W, H);
    scene.pops = scene.pops.filter((p) => (p.t += dt) < 0.9); cx.textAlign = 'center'; cx.font = '26px "Jersey 10",monospace';
    for (const p of scene.pops) { const x = p.w === 'a' ? 60 : 176, y = (p.w === 'a' ? 112 : 92) - p.t * 26; cx.fillStyle = '#1b1226'; for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 2]]) cx.fillText(p.n, x + i, y + j); cx.fillStyle = p.c; cx.fillText(p.n, x, y); }
    if (ring) {
      if (!ring.over) { ring.a = (ring.a + dt * ring.spd) % 1; ring.t += dt * ring.spd; if (ring.t > 2.2) { fx('miss'); ring.end(); } }
      const X = 176, Y = 122, R = 44, A = (v) => v * Math.PI * 2 - Math.PI / 2, arc = (r0, r1, lw, col) => { cx.beginPath(); cx.arc(X, Y, R, A(r0), A(r1)); cx.lineWidth = lw; cx.strokeStyle = col; cx.stroke(); };
      arc(0, 1, 11, '#1b1226'); arc(0, 1, 6, '#5a4470'); arc(ring.z - ring.w / 2, ring.z + ring.w / 2, 8, '#ffd266');
      cx.lineWidth = 3; cx.strokeStyle = '#fff'; cx.beginPath(); cx.moveTo(X + Math.cos(A(ring.a)) * (R - 9), Y + Math.sin(A(ring.a)) * (R - 9)); cx.lineTo(X + Math.cos(A(ring.a)) * (R + 9), Y + Math.sin(A(ring.a)) * (R + 9)); cx.stroke();
      for (let i = 0; i < 3; i++) { cx.fillStyle = '#1b1226'; cx.fillRect(X - 24 + i * 17, Y + 54, 14, 14); cx.fillStyle = i < ring.notes ? '#ffd266' : '#5a4470'; cx.fillRect(X - 22 + i * 17, Y + 56, 10, 10); }
    }
  };
  const drawTitle = () => {
    const r = (x, y, w, h, c) => { cx.fillStyle = c; cx.fillRect(x, y, w, h); }, f = Math.floor(clock * 2) % 2;
    ['#1f1a44', '#2c2a5e', '#44427c', '#6a5a94', '#a8708e', '#e0906e'].forEach((c, i) => { r(0, i * 24, W, 26, c); for (let x = 0; x < W; x += 4) r(x, i * 24 - 2, 2, 2, c); });
    for (let i = 0; i < 26; i++) r((i * 83) % W, (i * 41) % 66, 1, 1, (i + f) % 5 ? '#e9dcf5' : '#fff');
    r(0, 140, W, 68, '#2a5f86'); for (let i = 0; i < 40; i++) r((i * 47 + f * 3) % W, 142 + (i * 23) % 64, 6 + i % 7, 1, i % 3 ? '#4f8fae' : '#e0906e');
    const sway = Math.sin(clock * 0.5) * 9; cx.globalAlpha = 0.22; cx.fillStyle = '#ffe3a0'; cx.beginPath(); cx.moveTo(196, 87); cx.lineTo(0, 92 + sway); cx.lineTo(0, 124 + sway); cx.fill(); cx.globalAlpha = 1;
    for (let i = 0; i < 9; i++) r(150 + i * 5 - (i % 3) * 3, 160 - i * 5, W, 60, i % 2 ? '#3c3450' : '#463c5c'); r(168, 120, 72, 5, '#4f7a5c'); r(180, 116, 60, 5, '#5f8f66');
    r(186, 92, 20, 28, '#efe3cb'); r(184, 104, 24, 16, '#e3d3b6'); r(186, 98, 20, 6, '#c4432f'); r(184, 110, 24, 6, '#c4432f'); r(184, 88, 24, 4, '#3a2a35'); r(188, 78, 16, 10, '#ffe3a0'); r(192, 80, 8, 7, '#fff'); r(186, 74, 20, 4, '#8f2c26'); r(192, 69, 8, 5, '#8f2c26'); r(194, 112, 5, 8, '#3a2a35');
    r(0, 184, 150, 30, '#2f4a45'); r(0, 180, 130, 6, '#4f7a5c'); r(0, 177, 100, 4, '#5f8f66');
    [['belbrine', 10], ['kilnub', 52], ['thatchet', 94]].forEach(([s, x], i) => cx.drawImage(G.sprite(s), x, 141 + (Math.sin(clock * 2.4 + i * 2) > 0.5 ? -1 : 0)));
  };

  // ---------- main loop ----------
  const tick = (dt) => {
    clock += dt;
    if (mode === 'title') return drawTitle();
    if (mode === 'battle') return scene && drawBattle(dt);
    dark += (night() - dark) * Math.min(1, dt * 1.4);
    if (walk) { walk.p += dt * 5.6; if (walk.p >= 1) { walk = null; arrive(); } }
    if (!walk && !busy && held.length && $('sheet').hidden) { const d = held[held.length - 1], [dx, dy] = DIR[d]; S.dir = d; if (!blocked(S.x + dx, S.y + dy) && !things().some((i) => i[1] === S.x + dx && i[2] === S.y + dy)) { S.x += dx; S.y += dy; walk = { p: Math.min(0.9, dt * 5.6) }; } }
    if ($('sheet').hidden && !busy) for (const m of motes) {
      m.fx += (m.x - m.fx) * Math.min(1, dt * 4); m.fy += (m.y - m.fy) * Math.min(1, dt * 4); m.t -= dt;
      if (m.t < 0) { m.t = 1.2 + Math.random() * 2; const [dx, dy] = DIR[pick('udlr')]; if (G.GRASS.has(tileAt(m.x + dx, m.y + dy)) && !motes.some((o) => o.x === m.x + dx && o.y === m.y + dy) && !(m.x + dx === S.x && m.y + dy === S.y)) { m.x += dx; m.y += dy; } }
    }
    drawWorld();
  };
  const loop = (t) => { const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t; if (!G.paused) tick(dt); requestAnimationFrame(loop); };

  // ---------- input ----------
  const KEYS = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r', w: 'u', s: 'd', a: 'l', d: 'r' };
  const down = (d) => { held = held.filter((x) => x !== d); held.push(d); }, up = (d) => { held = held.filter((x) => x !== d); };
  addEventListener('keydown', (e) => {
    G.audio.start(); const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, d = KEYS[k];
    if (!$('sheet').hidden) { if (k === 'Escape' && !$('sx').hidden) closeSheet(); return; }
    if (d && mode === 'walk') { e.preventDefault(); if (!e.repeat) down(d); return; }
    if (['Enter', ' ', 'z'].includes(k) && !e.repeat) { if (ring || press) { e.preventDefault(); return act(); } if (document.activeElement?.tagName === 'BUTTON' && !['bA', 'bM'].includes(document.activeElement.id) && !document.activeElement.closest('#pad')) return; if (mode === 'walk') { e.preventDefault(); act(); } }
    if ((k === 'm' || k === 'x') && mode === 'walk') menu();
    if (mode === 'battle' && /^[1-9]$/.test(k)) $('moves').children[k - 1]?.click();
  });
  addEventListener('keyup', (e) => { const d = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (d) up(d); });
  addEventListener('blur', () => { held = []; }); addEventListener('pointerdown', () => G.audio.start(), true);
  document.addEventListener('visibilitychange', () => { held = []; if (document.hidden) save(); });
  { // d-pad: slide between directions without lifting
    let cur = null; const pad = $('pad'), at = (e) => { const r = pad.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; const n = Math.hypot(x, y) < 12 ? cur : Math.abs(x) > Math.abs(y) ? (x < 0 ? 'l' : 'r') : y < 0 ? 'u' : 'd'; if (n !== cur) { if (cur) up(cur); if (n) down(n); cur = n; } };
    pad.addEventListener('pointerdown', (e) => { e.preventDefault(); pad.setPointerCapture(e.pointerId); at(e); }); pad.addEventListener('pointermove', (e) => { if (cur) at(e); });
    for (const v of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(v, () => { if (cur) up(cur); cur = null; });
  }
  $('bA').onclick = act; $('bM').onclick = () => menu(); $('ring').onpointerdown = (e) => { e.preventDefault(); ring?.hit(); }; $('ring').onclick = (e) => { if (e.detail === 0) ring?.hit(); };
  $('stage').onclick = (e) => { if (press && !e.target.closest('button')) press(); };

  const begin = async (cont) => {
    show('cover', false); show('start', false); show('walk'); show('dlg', false); mode = 'walk'; busy = false; held = [];
    if (!has('starter')) { S = fresh(); }
    enter(S.map, S.x, S.y, true);
    if (!has('starter')) { busy = true; await G.PEOPLE[0].talk(api); busy = false; save(); }
  };
  $('bGo').onclick = () => { G.audio.start(); S = load() || fresh(); begin(); };
  $('bNew').onclick = (e) => { if (!$('bGo').hidden && !e.target.dataset.sure) { e.target.dataset.sure = 1; e.target.textContent = 'Erase old save?'; return; } G.audio.start(); S = fresh(); begin(); };
  const hot = globalThis.claude?.hot;
  hot?.snapshot?.(() => (S && mode === 'walk' ? { S } : {}));
  const boot = (d) => { if (d?.S?.v === 1) { S = d.S; save(); } $('bGo').hidden = !load(); requestAnimationFrame(loop); };
  if (hot?.ready) hot.ready(boot); else boot(hot?.data);
  if (matchMedia('(pointer:coarse)').matches) $('hint').textContent = 'Slide on the pad to walk. Tap Act to talk and look.';
  // hooks for tests/play.py
  G.dbg = { get S() { return S; }, set S(v) { S = v; }, get B() { return B; }, get mode() { return mode; }, get busy() { return busy; }, get motes() { return motes; }, get ring() { return ring; }, get walking() { return !!walk; }, begin, enter, act, meet, tick, down, up, blocked, battle, api, menu, has, folk, tileAt };
}

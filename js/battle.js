// Turn engine. No DOM: takes an action, returns a list of events for the UI to play.
(function (G) {
  const CAP = 5;
  const side = (glow = 2) => ({ glow, atk: 0, def: 0, spd: 0, burn: 0, daze: 0, calm: 0, guard: false });
  const mul = (s) => 1 + 0.25 * s;

  class Battle {
    constructor({ party, foes, kind = 'wild', smart = 0, rank = '', rng = Math.random }) {
      Object.assign(this, { party, foes, kind, rank, smart, salves: smart > 1 ? (foes.length > 4 ? 3 : 2) : 0, items: kind === 'keeper' ? 3 : kind === 'boss' ? 4 : Infinity, rng, ai: party.findIndex((m) => m.hp > 0), fi: 0, turnNo: 1, over: null, chime: 0 });
      this.a = side(); this.f = side(kind === 'boss' ? 1 : 2);
      if (kind === 'boss') for (const m of foes) { m.boss = 1; m.hp = G.stats(m).hp; } // far more health than its kind, for as long as it is the one in the way
      this.did = new Set(); this.past = new Map();
      this.used = new Set([this.ai]);
      this.plan();
    }
    get ally() { return this.party[this.ai]; }
    get foe() { return this.foes[this.fi]; }
    snap() {
      const A = this.ally, F = this.foe;
      return { ai: this.ai, fi: this.fi, asp: G.skin(A), alv: A.lvl, amax: G.stats(A).hp, fsp: G.skin(F), flv: F.lvl, fmax: G.stats(F).hp, ahp: A.hp, fhp: F.hp, a: { ...this.a }, f: { ...this.f } };
    }
    ev(t, o = {}) { this.log.push({ t, ...o, s: this.snap() }); }
    // what the fables always do, without being asked: see js/passives.js
    gift(w) { const m = w === 'a' ? this.ally : this.foe; return m.hp > 0 && G.SPECIES[m.sp].gift; }
    once(m, k) { const id = m.id + k; if (this.did.has(id)) return false; this.did.add(id); return true; }
    name(w) { return G.SPECIES[(w === 'a' ? this.ally : this.foe).sp].n; }

    // what a move would do to whoever is standing opposite, on average
    guess(w, key) { const o = w === 'a' ? 'f' : 'a', M = G.MOVES[key], m = w === 'a' ? this.ally : this.foe, t = w === 'a' ? this.foe : this.ally; if (!M.pow) return 0; const A = G.stats(m).atk * mul(this[w].atk), D = G.stats(t).def * mul(this[o].def); return (M.pow * 2 / 100) * A * (A / (A + D)) * G.punch(m.sp, key, t.sp) * (M.hits || 1); }
    // how well one Glim stands against another: what it can do to it, less what it would take
    match(m, t) { const best = (x, y) => Math.max(...G.known(x).filter((k) => G.MOVES[k].pow).map((k) => G.punch(x.sp, k, y.sp))); return best(m, t) - best(t, m); }
    plan() { // choose what the foe will do next, and show it
      const f = this.foe, me = this.f, max = G.stats(f).hp, r = this.rng, S = this.smart, last = this.intent?.k, set = (I) => void (this.intent = I);
      const all = G.known(f), can = all.filter((k) => G.MOVES[k].cost <= me.glow), low = f.hp < max * 0.4;
      if (!can.length) return set({ k: 'gather' });
      const big = all.filter((k) => G.MOVES[k].cost >= 3 && G.MOVES[k].pow);
      if (S > 1 && this.salves && low && r() < 0.85) return set({ k: 'salve' });
      if (S > 1 && this.kind === 'keeper' && this.turnNo > (this.swapped || 0) + 2 && !me.atk) { // a warden does not leave a Glim standing in front of the thing that beats it
        const here = this.match(f, this.ally), o = this.foes.map((m, i) => [i, m]).filter(([i, m]) => i !== this.fi && m.hp > 0).map(([i, m]) => [i, this.match(m, this.ally) + m.hp / G.stats(m).hp * 0.3]).sort((x, y) => y[1] - x[1])[0];
        if (o && here < -0.3 && o[1] > here + 0.9 && r() < 0.6) return set({ k: 'swap', to: o[0] });
      }
      const kill = S && can.filter((k) => this.guess('f', k) * 0.92 >= this.ally.hp).sort((x, y) => G.MOVES[x].cost - G.MOVES[y].cost)[0]; if (kill && r() < (S > 1 ? 0.95 : 0.7)) return set({ k: 'move', move: kill });
      if (S > 1 && last !== 'guard' && this.a.glow >= 3 && r() < (low ? 0.34 : 0.2)) return set({ k: 'guard' });
      if (this.kind === 'boss') {
        if (can.includes('swallow') && r() < 0.8) return set({ k: 'move', move: 'swallow' });
        if (me.glow === 3 && r() < 0.6) return set({ k: 'gather' });
      } else if (big.length && !big.some((k) => can.includes(k)) && r() < (S ? 0.34 : 0.28)) return set({ k: 'gather' });
      if (S === 1 && r() < 0.08) return set({ k: 'guard' });
      const w = can.map((k) => {
        const m = G.MOVES[k];
        if (m.heal && !m.pow) return f.hp < max * 0.5 && (f.mends || 0) < 2 ? (S > 1 ? 150 : 90) : 0;
        if (m.up) return Object.keys(m.up).every((s) => me[s] < 1) && (!S || f.hp > max * 0.6) ? (S > 1 && this.turnNo < 4 ? 90 : 35) : 0;
        if (S > 1 && m.daze && !this.a.calm && !this.a.daze) return 110;
        const v = m.pow * (m.hits || 1) * G.punch(f.sp, k, this.ally.sp) * (S && this.a.guard && !m.pierce ? 0.7 : 1);
        return S > 1 ? v * v * v / 9000 : S ? v * v / 60 : v; // keepers favour the move that hurts, and wardens hardly ever choose another
      });
      let t = r() * w.reduce((x, y) => x + y, 0), i = 0;
      while (i < w.length - 1 && (t -= w[i]) > 0) i++;
      if (G.MOVES[can[i]].heal && !G.MOVES[can[i]].pow) f.mends = (f.mends || 0) + 1; // nobody gets to heal for ever
      set({ k: 'move', move: can[i] });
    }

    useMove(w, key, echo) {
      const o = w === 'a' ? 'f' : 'a', me = this[w], them = this[o], M = G.MOVES[key];
      const m = w === 'a' ? this.ally : this.foe, t = w === 'a' ? this.foe : this.ally;
      if (!echo) me.glow -= M.cost;
      this.ev('use', { w, move: key, text: echo ? `It is still ${this.name(w)}'s turn. It checked.` : `${this.name(w)} uses ${M.n}.` });
      let dealt = 0;
      for (let hit = 0; M.pow && hit < (M.hits || 1) && t.hp > 0; hit++) {
        const A = G.stats(m).atk * mul(me.atk), D = G.stats(t).def * mul(them.def), e = G.eff(M.el, G.types(t.sp));
        let d = (M.pow * 2 / 100) * A * (A / (A + D)) * G.punch(m.sp, key, t.sp) * (0.92 + this.rng() * 0.16);
        if (them.guard && !M.pierce) d *= 0.4; if (echo) d *= echo; if (this.gift(o) === 'shelter') d *= 0.75;
        const back = this.gift(o) === 'return' && this.once(t, 'return'); if (back) d *= 0.5;
        if (!e) { this.ev('msg', { text: `It does nothing at all to ${this.name(o)}.` }); return; }
        d = Math.max(1, Math.round(d));
        const low = this.rank && o === 'f' ? 1 : 0; // the rare ones can be worn down, never put out
        t.hp = Math.max(low, t.hp - d); dealt += d;
        this.ev('hit', { w: o, dmg: d, e, el: M.el, multi: M.hits && hit < M.hits - 1, text: hit ? '' : them.guard && M.pierce ? 'Straight through the guard.' : e > 2 ? 'It bites very deep!' : e > 1 ? 'It bites deep.' : e < 0.5 ? 'It hardly notices.' : e < 1 ? 'It barely takes.' : '' });
        if (back && m.hp > 0) { const b = Math.min(Math.max(1, Math.round(d)), m.hp - (this.rank && w === 'f' ? 1 : 0)); m.hp -= b; this.ev('passive', { w: o, text: 'Return to sender! Half of it goes straight back.' }); this.ev('hit', { w, dmg: b, e: 1, el: M.el, text: '' }); if (m.hp <= 0) break; }
        if (t.hp <= low && this.gift2(t) === 'relight' && this.once(t, 'relight')) { const h = Math.round(G.stats(t).hp / 3); t.hp = Math.max(1, h); this.ev('passive', { w: o, text: `${this.name(o)} goes out. ${this.name(o)} does not stay out.` }); this.ev('heal', { w: o, dmg: h, text: 'It catches light again, all by itself!' }); if (!G.types(m.sp).includes('ember') && !me.cool) { me.burn = 3; me.rot = false; this.ev('stat', { w, up: 0, text: `${this.name(w)} was standing too close, and catches light.` }); } break; }
        if (low && t.hp === 1 && dealt === d) this.ev('msg', { text: 'It will not go out. It is waiting to hear you.' });
      }
      if (M.drain && dealt && m.hp > 0) { const max = G.stats(m).hp, h = Math.min(max - m.hp, Math.round(dealt * M.drain)); if (h > 0) { m.hp += h; this.ev('heal', { w, dmg: h, text: `${this.name(w)} takes back ${h}.` }); } }
      if (m.hp <= 0) return; if (M.rewind) { const l = this.past.get(m) || [], was = l[0]; for (const k of ['atk', 'def', 'spd']) me[k] = Math.max(0, me[k]); me.burn = 0; if (was > m.hp) { const h = was - m.hp; m.hp = was; this.ev('heal', { w, dmg: h, text: `It is a moment ago again. ${this.name(w)} has ${h} more health than it had.` }); } else this.ev('msg', { text: 'It is a moment ago again. Nothing much was happening.' }); }
      if (M.team) { const l = w === 'a' ? this.party : this.foes; let n = 0; for (const q of l) if (q.hp > 0) { const h = Math.min(G.stats(q).hp - q.hp, Math.round(G.stats(q).hp * M.team)); if (h > 0) { q.hp += h; n++; } } this.ev('heal', { w, dmg: 0, text: n > 1 ? 'Everybody on its side feels better, even the ones waiting.' : n ? `${this.name(w)} feels better.` : 'Nobody needed it, but it was a kind thought.' }); }
      if (M.clear) { for (const k of ['atk', 'def', 'spd']) me[k] = Math.max(0, me[k]); me.burn = me.daze = 0; me.cool = 1; me.calm = 4; this.ev('msg', { text: `Nothing can get at ${this.name(w)} under there.` }); }
      if (M.heal) {
        const max = G.stats(m).hp, h = Math.min(max - m.hp, Math.round(max * M.heal));
        m.hp += h; this.ev('heal', { w, dmg: h, text: `${this.name(w)} recovers ${h}.` });
      }
      if (M.up) { for (const s in M.up) me[s] = Math.min(2, me[s] + M.up[s]); this.ev('stat', { w, up: 1, text: `${this.name(w)} sharpens up.` }); }
      if (t.hp > 0) {
        if (M.down) { for (const s in M.down) them[s] = Math.max(-2, them[s] - M.down[s]); this.ev('stat', { w: o, up: 0, text: `${this.name(o)}'s guard slips.` }); }
        if (M.burn && them.cool) this.ev('msg', { text: `The balm holds. ${this.name(o)} does not catch.` }); else if (M.burn) { const rot = M.el === 'venom', safe = G.types(t.sp).some((k) => (rot ? k === 'venom' || k === 'iron' : k === 'ember')); if (safe) this.ev('msg', { text: rot ? `${this.name(o)} cannot be poisoned.` : `${this.name(o)} does not burn.` }); else { them.burn = M.burn; them.rot = rot; this.ev('stat', { w: o, up: 0, text: rot ? `${this.name(o)} is poisoned.` : `${this.name(o)} catches light.` }); } }
        if (M.steal && them.glow > 0) { them.glow--; me.glow = Math.min(CAP, me.glow + 1); this.ev('stat', { w: o, up: 0, text: 'A little of your light goes missing.' }); }
        if (M.daze) {
          if (them.calm) this.ev('msg', { text: `${this.name(o)} is ready for it this time.` });
          else { them.daze = 1; this.ev('stat', { w: o, up: 0, text: `${this.name(o)} is dazed.` }); }
        }
      }
    }

    gift2(m) { return G.SPECIES[m.sp].gift; }
    twice(w, key) { if (this.gift(w) !== 'early' || this.turnNo % 3 || !G.MOVES[key].pow || this.over || (w === 'a' ? this.foe : this.ally).hp <= 0) return; this.useMove(w, key, 0.6); } // every third turn it has time for another

    foeActs() {
      const me = this.f, I = this.intent;
      if (this.foe.hp <= 0 || this.over) return;
      if (me.daze) { me.daze = 0; me.calm = 3; return this.ev('msg', { text: `${this.name('f')} is too dazed to act.` }); }
      if (I.k === 'gather' || (I.k === 'move' && G.MOVES[I.move].cost > me.glow)) { me.glow = Math.min(CAP, me.glow + 1); return this.ev('gather', { w: 'f', text: `${this.name('f')} gathers its glow.` }); }
      if (I.k === 'guard') return;
      if (I.k === 'swap') { if (this.foes[I.to]?.hp > 0) { this.swapped = this.turnNo; this.fi = I.to; const g = me.glow; this.f = side(Math.max(2, g)); this.ev('enter', { w: 'f', text: `Come back. Go on, ${this.name('f')}.` }); } return; }
      if (I.k === 'salve') { this.salves--; const max = G.stats(this.foe).hp, h = Math.min(max - this.foe.hp, Math.round(max * 0.45)); this.foe.hp += h; return this.ev('heal', { w: 'f', dmg: h, text: `${this.name('f')} is given a salve, and recovers ${h}.` }); }
      this.useMove('f', I.move); this.twice('f', I.move);
    }

    settle() { // fainting, on either side. Returns true if the turn is cut short.
      if (this.foe.hp <= 0 && !this.over) {
        this.ev('dim', { w: 'f', text: this.kind === 'boss' ? 'Gloamaw folds in on itself, and goes quiet.' : `${this.name('f')} dims and slips away.` });
        const xp = G.reward(this.foe, this.kind);
        this.party.forEach((m, i) => {
          const gap = Math.min(1.3, Math.max(0.05, ((this.foe.lvl + 3) / (m.lvl + 3)) ** 4)); // strong Glims learn little from weak foes
          if (m.lvl >= Math.min(G.TOP, G.cap?.() ?? G.TOP)) { if (this.used.has(i) && !this.told && m.lvl < G.TOP) { this.told = 1; this.ev('msg', { text: `${G.SPECIES[m.sp].n} cannot burn any brighter until ${G.why?.() || 'another lamp is lit'}.` }); } return; }
          const got = Math.max(1, Math.round((this.used.has(i) ? xp : xp * 0.5) * gap)), res = G.gain(m, got, true); // nobody changes shape in the middle of a fight: see `growUp` in game.js
          if (this.used.has(i) || res.length) this.ev('xp', { i, xp: got, res, text: `${G.SPECIES[m.sp].n} gains ${got} experience.` });
        });
        this.used = new Set([this.ai]);
        const next = this.foes.map((m, i) => [i, m]).filter(([, m]) => m.hp > 0).map(([i, m]) => [i, this.smart > 1 ? this.match(m, this.ally) : -i]).sort((x, y) => y[1] - x[1])[0];
        if (next) {
          this.fi = next[0]; this.f = side(this.smart > 1 ? 3 : 2);
          this.ev('enter', { w: 'f', text: `${this.name('f')} steps into the light.` });
          this.cut = true;
        } else { this.over = 'win'; this.ev('end', { text: '' }); return true; }
      }
      if (this.ally.hp <= 0 && !this.over) {
        this.ev('dim', { w: 'a', text: `${this.name('a')} has dimmed.` });
        if (this.party.some((m) => m.hp > 0)) this.mustSwap = true;
        else { this.over = 'lose'; this.ev('end', { text: '' }); }
        return true;
      }
      return !!this.over;
    }

    swapTo(i) {
      this.ai = i; const g = this.a.glow; this.a = side(Math.max(1, g)); this.used.add(i);
      this.ev('enter', { w: 'a', text: `Go on, ${this.name('a')}.` });
    }

    // action: {move}|{guard}|{swap}|{item,target}|{flee}|{lamp: which}
    turn(act) {
      this.log = []; this.cut = false;
      if (act.flee) { // you can always walk away from a wild Glim, whatever it is and whatever state you are in. Only other keepers hold you to a fight
        if (this.kind === 'keeper') { this.ev('msg', { text: 'You cannot walk out on another keeper.' }); return this.log; }
        this.mustSwap = false; this.over = 'fled'; this.ev('end', { text: 'You get away safely.' }); return this.log;
      }
      if (this.mustSwap) {
        this.mustSwap = false; this.swapTo(act.swap); this.endTurn(false);
        return this.log;
      }
      this.a.guard = this.f.guard = false;
      if (this.intent.k === 'guard' && !this.f.daze) { this.f.guard = true; this.ev('guard', { w: 'f', text: `${this.name('f')} guards.` }); }
      let mine = null;
      if ('move' in act) mine = () => {
        if (this.ally.hp <= 0) return;
        if (this.a.daze) { this.a.daze = 0; this.a.calm = 3; return this.ev('msg', { text: `${this.name('a')} is too dazed to act.` }); }
        this.useMove('a', act.move); this.twice('a', act.move);
      };
      if (act.guard) { this.a.guard = true; this.a.daze = 0; this.a.glow = Math.min(CAP, this.a.glow + 1); this.ev('guard', { w: 'a', text: `${this.name('a')} guards and saves its glow.` }); }
      if ('swap' in act) this.swapTo(act.swap);
      if (act.item) {
        this.items--;
        const it = G.ITEMS[act.item], t = this.party[act.target ?? this.ai], n = G.SPECIES[t.sp].n;
        if (it.heal) { const h = Math.min(it.heal, G.stats(t).hp - t.hp); t.hp += h; this.ev('heal', { w: act.target === this.ai ? 'a' : '', dmg: h, text: `${n} recovers ${h}.` }); }
        if (it.glow) { this.a.glow = Math.min(CAP, this.a.glow + it.glow); this.ev('gather', { w: 'a', text: `${this.name('a')} glows brighter.` }); }
        if (it.revive) { t.hp = Math.round(G.stats(t).hp * it.revive); this.ev('msg', { text: `${n} flickers back.` }); }
        if (it.cure) { const c = it.cure, a = this.a; if (c !== 'daze') { a.burn = 0; a.cool = 1; } if (c !== 'burn') { a.daze = 0; a.calm = 99; } if (c === 'all') for (const q of ['atk', 'def', 'spd']) a[q] = Math.max(0, a[q]); this.ev('heal', { w: 'a', dmg: 0, text: `${this.name('a')} ${c === 'burn' ? 'cools down. No more burning.' : c === 'daze' ? 'shakes its head clear.' : 'feels like itself again.'}` }); }
        if (it.chime) { this.chime = 1; this.ev('msg', { text: 'The chime hangs in the air. It leans in to listen.' }); }
      }
      if (act.lamp) { // three swings of the lantern, each as likely to hold as the last; all three together come to exactly the odds
        const each = Math.cbrt(this.odds(act.lamp)); let held = 0; while (held < 3 && this.rng() < each) held++;
        this.ev('lamp', { w: 'f', held, lamp: act.lamp, text: `You throw a ${G.ITEMS[act.lamp].n}!` });
        if (held === 3) { delete this.foe.boss; this.foe.hp = Math.min(this.foe.hp, G.stats(this.foe).hp); this.over = 'friend'; this.ev('friend', { w: 'f', text: `Got it! ${this.name('f')} likes it in there.` }); return this.log; }
        this.ev('msg', { text: ['It slips straight back out.', 'It stays a moment, then slips out.', 'So close. It nearly stayed.'][held] });
      }
      const sa = G.stats(this.ally).spd * mul(this.a.spd), sf = G.stats(this.foe).spd * mul(this.f.spd);
      const fa = 'move' in act && G.MOVES[act.move].first, ff = this.intent.k === 'move' && G.MOVES[this.intent.move].first;
      const ea = this.gift('a') === 'early' && 'move' in act, ef = this.gift('f') === 'early'; const first = mine && (fa !== ff ? !!fa : ea !== ef ? ea : sa === sf ? this.rng() < 0.5 : sa > sf);
      if (first) { mine(); if (this.settle() || this.cut) return this.endTurn(!this.over && !this.mustSwap), this.log; }
      this.foeActs(); if (this.settle()) return this.endTurn(false), this.log;
      if (mine && !first) { mine(); if (this.settle()) return this.endTurn(false), this.log; }
      this.endTurn(true);
      return this.log;
    }

    endTurn(ticks) {
      if (this.over) return;
      if (ticks && !this.cut) for (const w of ['f', 'a']) {
        const m = w === 'a' ? this.ally : this.foe;
        if (this[w].burn && m.hp > 0) {
          this[w].burn--; const d = Math.max(1, Math.round(G.stats(m).hp * 0.07));
          m.hp = Math.max(this.rank && w === 'f' ? 1 : 0, m.hp - d); this.ev('hit', { w, dmg: d, e: 1, el: this[w].rot ? 'venom' : 'ember', text: `${this.name(w)} is still ${this[w].rot ? 'poisoned' : 'burning'}.` });
          this.settle(); if (this.over) return;
        }
      }
      if (this.kind === 'boss' && !this.rage && this.foe.hp > 0 && this.foe.hp < G.stats(this.foe).hp * 0.5) { // halfway down it stops playing
        this.rage = 1; const max = G.stats(this.foe).hp, h = Math.round(max * 0.2); this.foe.hp += h; Object.assign(this.f, { atk: 1, def: 0, spd: 0, burn: 0, daze: 0, calm: 3, glow: 3 });
        this.ev('msg', { text: 'Gloamaw swallows the last of the lamplight. The room goes completely dark.' }); this.ev('heal', { w: 'f', dmg: h, text: 'It gets back up, and it is bigger.' }); this.ev('stat', { w: 'f', up: 1, text: 'Everything about it sharpens.' });
      }
      for (const [w, l] of [['a', this.party], ['f', this.foes]]) if (this.gift(w) === 'shelter') { const cur = w === 'a' ? this.ally : this.foe; let n = 0; for (const m of l) if (m !== cur && m.hp > 0 && m.hp < G.stats(m).hp) { m.hp = Math.min(G.stats(m).hp, m.hp + Math.ceil(G.stats(m).hp * 0.06)); n++; } if (n) this.ev('passive', { w, text: `There is room under ${this.name(w)} for everybody who is waiting. They mend a little.` }); }
      for (const m of [this.ally, this.foe]) { const l = this.past.get(m) || []; l.push(m.hp); while (l.length > 2) l.shift(); this.past.set(m, l); }
      for (const w of ['a', 'f']) { this[w].glow = Math.min(CAP, this[w].glow + 1); if (this[w].calm) this[w].calm--; }
      this.turnNo++;
      this.plan();
      this.ev('ready');
    }

    // The chance, 0 to 1, that a lamp holds right now. Common kinds are easy once they are worn down; the old lights and the fables never are.
    odds(k = 'lamp') {
      const f = this.foe, w = G.SPECIES[f.sp].wide, hurt = 1 - f.hp / G.stats(f).hp, help = (this.f.daze ? 1.25 : 1) * (this.chime ? 1.35 : 1) * (G.ITEMS[k].lamp || 1);
      if (this.rank) return Math.min(0.05, (0.002 + 0.014 * hurt ** 1.2) * help); // nearly out: about 1.5% with a plain lamp, 4% with a Star, and never more than 5%
      if (this.kind === 'boss') return Math.min(0.2, 0.1 * hurt * help); // met only once, so a little kinder
      return Math.min(0.95, w * (1.5 + 2.5 * hurt) * help);
    }
  }
  G.Battle = Battle;
})(globalThis.GK = globalThis.GK || {});

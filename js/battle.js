// Turn engine. No DOM: takes an action, returns a list of events for the UI to play.
(function (G) {
  const CAP = 5;
  const side = (glow = 2) => ({ glow, atk: 0, def: 0, spd: 0, burn: 0, daze: 0, calm: 0, guard: false, t: 0, first: true, struck: 0, chain: 0, was: false }); // the last five: turns it has been out, whether it has made a move, been hit, hit several times in a row, and guarded last turn
  const mul = (s) => 1 + 0.25 * s;

  class Battle {
    constructor({ party, foes, kind = 'wild', smart = 0, rank = '', rng = Math.random, wick = false, theirs = false }) {
      Object.assign(this, { party, foes, kind, rank, smart, salves: smart > 1 ? (foes.length > 4 ? 3 : 2) : 0, items: kind === 'keeper' ? 3 : kind === 'boss' ? 4 : Infinity, rng, ai: party.findIndex((m) => m.hp > 0), fi: 0, turnNo: 1, over: null, chime: 0 });
      this.a = side(); this.f = side(kind === 'boss' ? 1 : 2);
      if (kind === 'boss') for (const m of foes) { m.boss = 1; m.hp = G.stats(m).hp; } // far more health than its kind, for as long as it is the one in the way
      this.did = new Set(); this.past = new Map();
      this.used = new Set([this.ai]); this.wick = wick; this.theirs = theirs; // who may still go Radiant, once each in a fight. `wick` is a list of the kinds you have the stones for, or true for all of them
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
    gift(w) { const m = w === 'a' ? this.ally : this.foe; return (m.hp > 0 && G.does(m.sp)) || ''; }
    has(w, k) { return this.gift(w).split(' ').includes(k); }
    once(m, k) { const id = m.id + k; if (this.did.has(id)) return false; this.did.add(id); return true; }
    name(w) { const s = G.SPECIES[(w === 'a' ? this.ally : this.foe).sp]; return s.short || s.n; }
    canShine(w) { return w === 'a' ? !!this.wick && G.canRadiate(this.ally) && (this.wick === true || this.wick.includes(this.ally.sp)) : this.theirs && G.canRadiate(this.foe); }
    // ---------- passives: js/gifts.js says who has which, and what the rules mean
    pas(w) { return G.rules((w === 'a' ? this.ally : this.foe).sp); }
    cost(w, k) { return this[w].first && this.pas(w).free ? 0 : G.MOVES[k].cost; }
    quick(w) { return G.stats(w === 'a' ? this.ally : this.foe).spd * mul(this[w].spd); }
    lines(w) { return w === 'a' ? this.party : this.foes; }
    // how many times over a "hits harder when" holds right now: 0, 1, or a count
    when(k, w, key, glow) {
      const M = G.MOVES[key], me = this[w], o = w === 'a' ? 'f' : 'a', T = this[o], m = w === 'a' ? this.ally : this.foe, t = w === 'a' ? this.foe : this.ally, mx = G.stats(m).hp, tx = G.stats(t).hp;
      switch (k) {
        case 'all': return 1; case 'weak': return +(M.cost <= 1); case 'big': return +(M.cost >= 3); case 'multi': return +(M.hits > 1); case 'other': return +!G.types(m.sp).includes(M.el); case 'full': return +(m.hp >= mx); case 'low': return +(m.hp < mx / 3); case 'fresh': return +(t.hp >= tx); case 'hurt': return +(t.hp < tx / 2);
        case 'ill': return +!!(T.burn || T.daze || T.atk < 0 || T.def < 0 || T.spd < 0); case 'sup': return +(G.eff(M.el, G.types(t.sp)) > 1); case 'not': return +(G.eff(M.el, G.types(t.sp)) < 1); case 'slow': return +(this.quick(w) < this.quick(o)); case 'fast': return +(this.quick(w) > this.quick(o)); case 'bigger': return +(tx > mx); case 'first': return +me.first; case 'guarded': return +me.was; case 'third': return +(this.turnNo % 3 === 0); case 'odd': return this.turnNo % 2;
        case 'turn': return Math.min(5, me.t); case 'chain': return Math.min(4, me.chain); case 'fallen': return this.lines(w).filter((q) => q.hp <= 0).length; case 'team': return this.lines(w).filter((q) => q !== m && q.hp > 0).length; case 'glow': return glow ?? me.glow;
      } return +(M.el === k);
    }
    // everything both passives have to say about one blow: how much harder, and how much of it gets through
    edge(w, key, glow) {
      const o = w === 'a' ? 'f' : 'a', M = G.MOVES[key], t = w === 'a' ? this.foe : this.ally, T = this[o], P = this.pas(w), Q = this.pas(o); let d = 1; if (Q.eat?.[0] === M.el) return 0;
      for (const [k, n] of P.plus) d *= 1 + n / 100 * this.when(k, w, key, glow);
      for (const [k, n] of Q.minus) { const tx = G.stats(t).hp; d *= 1 - n / 100 * (k === 'all' ? 1 : k === 'full' ? t.hp >= tx : k === 'low' ? t.hp < tx / 3 : k === 'weak' ? M.cost <= 1 : k === 'big' ? M.cost >= 3 : k === 'multi' ? M.hits > 1 : k === 'sup' ? G.eff(M.el, G.types(t.sp)) > 1 : k === 'first' ? !T.struck : k === 'turn' ? Math.min(5, T.t) : M.el === k); }
      return d;
    }
    say(w, text) { this.ev('passive', { w, nm: this.pas(w).n, text }); }
    // somebody new is standing there: who they are, what comes with them, and what the other one makes of it
    arrive(w) { const o = w === 'a' ? 'f' : 'a', m = w === 'a' ? this.ally : this.foe; if (m.hp <= 0) return; const g = G.passive(m.sp); if (g) this.ev('gift', { w, nm: g.n, d: g.d }); if (this.pas(w).copy) { const me = this[w], T = this[o]; let n = 0; for (const k of ['atk', 'def', 'spd']) if (T[k] > me[k] && T[k] > 0) { me[k] = T[k]; n++; } if (n) this.say(w, `${this.name(w)} does whatever ${this.name(o)} has done.`); } this.spark(w, 'in'); this.spark(w, 'face'); this.greet(o); this.greet(w); this.spark(o, 'face'); }
    start() { this.log = []; this.arrive('f'); this.arrive('a'); return this.log; }
    leave(w) { const m = w === 'a' ? this.ally : this.foe, n = this.pas(w).rest; if (!n || m.hp <= 0) return; m.hp = Math.min(G.stats(m).hp, m.hp + Math.round(G.stats(m).hp * n / 100)); }
    // one of its moments has come: at each `in`, `hit`, `turn` and so on, whatever its rules say happens
    spark(w, at) {
      const o = w === 'a' ? 'f' : 'a', m = w === 'a' ? this.ally : this.foe, t = w === 'a' ? this.foe : this.ally, me = this[w], T = this[o], X = this.name(w), Y = this.name(o), N = { a: ['atk', 'attack'], d: ['def', 'defence'], s: ['spd', 'speed'] };
      for (const g of this.pas(w).on[at] || []) {
        if ((m.hp <= 0 && at !== 'out') || (g.half && m.hp >= G.stats(m).hp / 2) || (g.p < 1 && this.rng() >= g.p)) continue; const words = [], after = [];
        for (const [k, n] of g.does) {
          if (N[k]) { const [f, name] = N[k], v = Math.max(-2, Math.min(2, me[f] + n)); if (v !== me[f]) { me[f] = v; words.push(`${X}'s ${name} goes ${n > 0 ? 'up' : 'down'}.`); } }
          else if (N[k.toLowerCase()]) { const [f, name] = N[k.toLowerCase()]; if (t.hp <= 0 || this.pas(o).nostat || this.has(o, 'calm')) continue; const v = Math.max(-2, T[f] + n); if (v !== T[f]) { T[f] = v; words.push(`${Y}'s ${name} goes down.`); } }
          else if (k === 'g') { const v = Math.min(CAP, me.glow + n); if (v !== me.glow) { me.glow = v; words.push(`${X} gains glow.`); } }
          else if (k === 'G') { if (t.hp > 0 && T.glow > 0) { T.glow--; words.push(`${Y} loses a glow.`); } }
          else if (k === 'h') { const max = G.stats(m).hp, h = Math.min(max - m.hp, Math.max(1, Math.round(max * n / 100))); if (h > 0 && m.hp > 0) { m.hp += h; after.push(['heal', { w, dmg: h, nm: this.pas(w).n, text: `${X} mends ${h}.` }]); } }
          else if (k === 'H') { const h = Math.min(t.hp - 1, Math.max(1, Math.round(G.stats(t).hp * (t.boss ? 0.3 : 1) * n / 100))); if (h > 0) { t.hp -= h; after.push(['hit', { w: o, dmg: h, e: 1, el: G.SPECIES[m.sp].el, nm: this.pas(w).n, text: `${Y} loses ${h}.` }]); } } // it wears you down, but it never finishes you
          else if (k === 'cure') { if (me.burn || ['atk', 'def', 'spd'].some((q) => me[q] < 0)) { me.burn = 0; for (const q of ['atk', 'def', 'spd']) me[q] = Math.max(0, me[q]); words.push(`${X} shakes it all off.`); } }
          else if (t.hp > 0) { const s = this.hurt(o, k, n); if (s) words.push(s); }
        }
        if (words.length) this.ev('passive', { w, nm: this.pas(w).n, text: words.join(' ') }); for (const [e, v] of after) this.ev(e, v);
      }
    }
    // burns, poison and dazes, wherever they come from. Returns what to say, or nothing if it does not take
    hurt(o, k, n) {
      const T = this[o], t = o === 'a' ? this.ally : this.foe, Q = this.pas(o); if (this.has(o, 'calm') || t.hp <= 0) return '';
      if (k === 'daze') { if (Q.nodaze || T.calm || T.daze) return ''; T.daze = 1; return `${this.name(o)} is dazed.`; }
      if (T.cool || Q.noburn || T.burn || G.types(t.sp).some((q) => (k === 'rot' ? q === 'venom' || q === 'iron' : q === 'ember'))) return ''; T.burn = n; T.rot = k === 'rot'; return k === 'rot' ? `${this.name(o)} is poisoned.` : `${this.name(o)} catches light.`;
    }
    shine(w) { const m = w === 'a' ? this.ally : this.foe; if (!this.canShine(w)) return; if (w === 'a') this.wick = false; else this.theirs = false; const from = G.skin(m); G.kindle(m); this.ev('radiant', { w, from, to: G.skin(m), text: `${this.name(w)} lets all of its light out!` }); this.greet(w); }
    // some of them are felt before they have done anything
    greet(w) { if (!this.has(w, 'chill')) return; const o = w === 'a' ? 'f' : 'a', T = this[o]; if ((o === 'a' ? this.ally : this.foe).hp <= 0 || this.has(o, 'calm')) return; T.spd = Math.max(-2, T.spd - 1); this.ev('passive', { w, text: `${this.name(o)} thinks twice. Its speed goes down.` }); }

    // what a move would do to whoever is standing opposite, on average
    guess(w, key) { const o = w === 'a' ? 'f' : 'a', M = G.MOVES[key], m = w === 'a' ? this.ally : this.foe, t = w === 'a' ? this.foe : this.ally; if (!M.pow) return 0; const A = G.stats(m).atk * mul(this.pas(o).unaware ? Math.min(0, this[w].atk) : this[w].atk), D = G.stats(t).def * mul(this.pas(w).unaware ? Math.min(0, this[o].def) : this[o].def); return this.edge(w, key) * (this.might(w, key) * 2 / 100) * A * (A / (A + D)) * G.punch(m.sp, key, t.sp) * (M.hits || 1); }
    // how hard a move is right now: knowing it by heart, being cornered, a foe already in trouble, and how much glow goes into it all count
    might(w, key, glow = this[w].glow, m = w === 'a' ? this.ally : this.foe) { const M = G.MOVES[key], T = this[w === 'a' ? 'f' : 'a']; return M.pow * (G.byHeart(m, key) ? 1.2 : 1) * (M.spend ? Math.max(1, glow) : 1) * (M.cornered && m.hp < G.stats(m).hp * 0.34 ? 1.6 : 1) * (M.exploit && (T.burn || T.daze || T.atk < 0 || T.def < 0 || T.spd < 0) ? 1.5 : 1); }
    // how well one Glim stands against another: what it can do to it, less what it would take
    match(m, t) { const best = (x, y) => Math.max(...G.known(x).filter((k) => G.MOVES[k].pow).map((k) => G.punch(x.sp, k, y.sp))); return best(m, t) - best(t, m); }
    plan() { // choose what the foe will do next, and show it
      const f = this.foe, me = this.f, max = G.stats(f).hp, r = this.rng, S = this.smart, last = this.intent?.k, set = (I) => void (this.intent = I);
      const all = G.known(f), can = all.filter((k) => this.cost('f', k) <= me.glow), low = f.hp < max * 0.4;
      if (!can.length) return set({ k: 'gather' });
      const does = (k) => G.MOVES[k].pow && G.punch(f.sp, k, this.ally.sp) > 0; if (!can.some(does) && all.some(does) && me.glow < CAP && !can.some((k) => !G.MOVES[k].pow && G.MOVES[k].daze)) return set({ k: 'gather' }); // no use throwing what does nothing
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
        const v = this.might('f', k) * (m.hits || 1) * G.punch(f.sp, k, this.ally.sp) * (S ? this.edge('f', k) : 1) * (S && this.a.guard && !m.pierce ? 0.7 : 1);
        return S > 1 ? v * v * v / 9000 : S ? v * v / 60 : v; // keepers favour the move that hurts, and wardens hardly ever choose another
      });
      let t = r() * w.reduce((x, y) => x + y, 0), i = 0;
      while (i < w.length - 1 && (t -= w[i]) > 0) i++;
      if (G.MOVES[can[i]].heal && !G.MOVES[can[i]].pow) f.mends = (f.mends || 0) + 1; // nobody gets to heal for ever
      set({ k: 'move', move: can[i] });
    }

    useMove(w, key, echo, then) {
      const o = w === 'a' ? 'f' : 'a', me = this[w], them = this[o], M = G.MOVES[key], glow0 = me.glow;
      const m = then?.m || (w === 'a' ? this.ally : this.foe), t = w === 'a' ? this.foe : this.ally;
      const P = this.pas(w), Q = this.pas(o), mine = !then && !echo; if (mine) me.glow = M.spend ? 0 : Math.max(0, me.glow - this.cost(w, key)); // a move already begun goes ahead, even if the foe has just pocketed some of the glow for it
      const edge = this.edge(w, key, glow0), hp0 = m.hp; if (mine) me.first = false;
      if (M.later && !then && !echo) { this.set ??= []; this.ev('gather', { w, text: `${this.name(w)} uses ${M.n}. Nothing happens. Not yet.` }); this.set.push({ at: this.turnNo + 2, w, key, m }); return; }
      this.ev('use', { w, move: key, text: then ? `Here it is. ${M.n}!` : echo ? `It is still ${this.name(w)}'s turn. It checked.` : `${this.name(w)} uses ${M.n}.` });
      if (M.pow && Q.eat?.[0] === M.el && t.hp > 0) { const k = Q.eat[1], max = G.stats(t).hp; this.say(o, `${this.name(o)} was hoping for that.`); if (k === 'h') { const h = Math.min(max - t.hp, Math.round(max * 0.2)); t.hp += h; this.ev('heal', { w: o, dmg: h, text: h ? `It takes nothing, and mends ${h}.` : 'It takes nothing.' }); } else if (k === 'g') { them.glow = Math.min(CAP, them.glow + 1); this.ev('gather', { w: o, text: 'It takes nothing, and glows brighter.' }); } else { const f = k === 'a' ? 'atk' : 'spd'; them[f] = Math.min(2, them[f] + 1); this.ev('stat', { w: o, up: 1, text: `It takes nothing. Its ${k === 'a' ? 'attack' : 'speed'} goes up.` }); } return; }
      if (M.pow && Q.dodge && t.hp > 0 && !them.daze && this.rng() < Q.dodge / 100) { this.say(o, `${this.name(o)} is not where it was. It misses!`); return; }
      if (M.shatter && ['atk', 'def', 'spd'].some((k) => them[k] > 0)) { for (const k of ['atk', 'def', 'spd']) them[k] = Math.min(0, them[k]); this.ev('stat', { w: o, up: 0, text: `Everything ${this.name(o)} had built up is gone.` }); }
      let dealt = 0; const might = this.might(w, key, glow0, m);
      for (let hit = 0; M.pow && hit < (M.hits || 1) && t.hp > 0; hit++) {
        const A = G.stats(m).atk * mul(Q.unaware ? Math.min(0, me.atk) : me.atk), D = G.stats(t).def * mul(P.unaware ? Math.min(0, them.def) : them.def), e = G.eff(M.el, G.types(t.sp));
        let d = (might * 2 / 100) * A * (A / (A + D)) * G.punch(m.sp, key, t.sp) * (0.92 + this.rng() * 0.16);
        const through = M.pierce || this.has(w, 'pierce'); if (them.guard && !through) d *= P.pierce ? 0.8 : Q.wall ? 0.2 : 0.4; d *= edge; const lucky = P.crit && this.rng() < P.crit / 100; if (lucky) d *= 1.5; if (echo) d *= echo; if (this.has(o, 'shelter')) d *= 0.75; if (e > 1 && this.has(o, 'solid')) d *= 0.67;
        const back = this.has(o, 'return') && this.once(t, 'return'); if (back) d *= 0.5;
        if (!e) { this.ev('msg', { text: `It does nothing at all to ${this.name(o)}.` }); return; }
        d = Math.max(1, Math.round(d));
        const low = this.rank && o === 'f' ? 1 : 0; // the rare ones can be worn down, never put out
        t.hp = Math.max(low, t.hp - d); dealt += d;
        this.ev('hit', { w: o, dmg: d, e, el: M.el, multi: M.hits && hit < M.hits - 1, text: lucky ? 'Exactly right! Half as hard again.' : hit ? '' : them.guard && through ? 'Straight through the guard.' : e > 2 ? 'It bites very deep!' : e > 1 ? 'It bites deep.' : e < 0.5 ? 'It hardly notices.' : e < 1 ? 'It barely takes.' : '' });
        if (back && m.hp > 0) { const b = Math.min(Math.max(1, Math.round(d)), m.hp - (this.rank && w === 'f' ? 1 : 0)); m.hp -= b; this.ev('passive', { w: o, text: 'Return to sender! Half of it goes straight back.' }); this.ev('hit', { w, dmg: b, e: 1, el: M.el, text: '' }); if (m.hp <= 0) break; }
        if (t.hp <= low && !low) { // the ones that do not go down when they should
          if (Q.sturdy && this.once(t, 'up')) { t.hp = 1; this.say(o, `${this.name(o)} does not go down!`); break; }
          if (Q.lives && (this.did.lives = this.did.lives || new Map(), this.did.lives.get(t) || 0) < 3 && this.rng() < Q.lives / 100) { this.did.lives.set(t, (this.did.lives.get(t) || 0) + 1); t.hp = 1; this.say(o, `${this.name(o)} was not using that one.`); break; }
          if (Q.relight && this.once(t, 'up')) { const h = Math.round(G.stats(t).hp * Q.relight / 100); t.hp = Math.max(1, h); this.say(o, `${this.name(o)} goes out, sighs, and gets back up.`); this.ev('heal', { w: o, dmg: h, text: 'It has done this before.' }); break; }
        }
        if (t.hp <= low && (G.does(t.sp) || '').includes('relight') && this.once(t, 'relight')) { const h = Math.round(G.stats(t).hp / 3); t.hp = Math.max(1, h); this.ev('passive', { w: o, text: `${this.name(o)} goes out. ${this.name(o)} does not stay out.` }); this.ev('heal', { w: o, dmg: h, text: 'It catches light again, all by itself!' }); if (!G.types(m.sp).includes('ember') && !me.cool) { me.burn = 3; me.rot = false; this.ev('stat', { w, up: 0, text: `${this.name(w)} was standing too close, and catches light.` }); } break; }
        if (low && t.hp === 1 && dealt === d) this.ev('msg', { text: 'It will not go out. It is waiting to hear you.' });
      }
      if (dealt) them.struck++; if (dealt && !then) me.chain++;
      if (dealt && P.cull && t.hp > 0 && !this.rank && !t.boss && t.hp < G.stats(t).hp * P.cull / 100) { const h = t.hp; t.hp = 0; this.say(w, 'That is quite enough of that.'); this.ev('hit', { w: o, dmg: h, e: 1, el: M.el, text: '' }); }
      if (dealt && !then && m.hp > 0) {
        if (P.leech) { const h = Math.min(G.stats(m).hp - m.hp, Math.round(dealt * P.leech / 100)); if (h > 0) { m.hp += h; this.ev('heal', { w, dmg: h, nm: P.n, text: `${this.name(w)} takes back ${h}.` }); } }
        if (Q.thorn) { const b = Math.min(m.hp - 1, Math.max(1, Math.round(dealt * Q.thorn / 100))); if (b > 0) { m.hp -= b; this.ev('hit', { w, dmg: b, e: 1, el: G.SPECIES[t.sp].el, nm: Q.n, text: `${this.name(w)} gets ${b} of it back.` }); } }
        this.spark(w, 'deal'); if (!echo) this.spark(o, 'hit'); }
      if (dealt && t.hp > 0 && t.hp < G.stats(t).hp / 3 && Q.on.low && this.once(t, 'low')) this.spark(o, 'low'); if (hp0 >= G.stats(m).hp / 3 && m.hp > 0 && m.hp < G.stats(m).hp / 3 && P.on.low && this.once(m, 'low')) this.spark(w, 'low');
      if (dealt && t.hp > 0 && !then) { // what being hit does to some of them, and to whoever did it
        if (this.has(o, 'grudge') && them.atk < 2) { them.atk++; this.ev('passive', { w: o, text: `${this.name(o)} liked that. Its attack goes up.` }); }
        if (this.has(o, 'scorch') && !me.burn && !me.cool && m.hp > 0 && !this.has(w, 'calm') && !G.types(m.sp).includes('ember')) { me.burn = 2; me.rot = false; this.ev('passive', { w: o, text: `${this.name(w)} got too close, and catches light.` }); }
        if (this.has(o, 'thorns') && m.hp > 1) { const b = Math.min(m.hp - 1, Math.max(1, Math.round(dealt / 6))); m.hp -= b; this.ev('passive', { w: o, text: t.sp === 'r_panthorn' ? 'Mind the thorns.' : 'Some of that goes straight back.' }); this.ev('hit', { w, dmg: b, e: 1, el: 'moss', text: '' }); } }
      if (this.has(w, 'feast') && !M.drain && dealt && m.hp > 0 && !then) { const h = Math.min(G.stats(m).hp - m.hp, Math.round(dealt * 0.2)); if (h > 0) { m.hp += h; this.ev('heal', { w, dmg: h, text: `${this.name(w)} takes back ${h}.` }); } }
      if (Q.noheal && (M.heal || M.drain) && t.hp > 0 && m.hp > 0) this.say(o, `Not in front of ${this.name(o)}. Nobody mends.`);
      if (M.drain && dealt && m.hp > 0 && !(Q.noheal && t.hp > 0)) { const max = G.stats(m).hp, h = Math.min(max - m.hp, Math.round(dealt * M.drain)); if (h > 0) { m.hp += h; this.ev('heal', { w, dmg: h, text: `${this.name(w)} takes back ${h}.` }); } }
      if (M.recoil && dealt && m.hp > 1 && !then) { const b = Math.min(m.hp - 1, Math.max(1, Math.round(dealt * M.recoil))); m.hp -= b; this.ev('hit', { w, dmg: b, e: 1, el: M.el, text: `It costs ${this.name(w)} something as well.` }); }
      if (then) return; if (m.hp <= 0) return; if (M.rewind) { const l = this.past.get(m) || [], was = l[0]; for (const k of ['atk', 'def', 'spd']) me[k] = Math.max(0, me[k]); me.burn = 0; if (was > m.hp) { const h = was - m.hp; m.hp = was; this.ev('heal', { w, dmg: h, text: `It is a moment ago again. ${this.name(w)} has ${h} more health than it had.` }); } else this.ev('msg', { text: 'It is a moment ago again. Nothing much was happening.' }); }
      if (M.team) { const l = w === 'a' ? this.party : this.foes; let n = 0; for (const q of l) if (q.hp > 0) { const h = Math.min(G.stats(q).hp - q.hp, Math.round(G.stats(q).hp * M.team)); if (h > 0) { q.hp += h; n++; } } this.ev('heal', { w, dmg: 0, text: n > 1 ? 'Everybody on its side feels better, even the ones waiting.' : n ? `${this.name(w)} feels better.` : 'Nobody needed it, but it was a kind thought.' }); }
      if (M.clear) { for (const k of ['atk', 'def', 'spd']) me[k] = Math.max(0, me[k]); me.burn = me.daze = 0; me.cool = 1; me.calm = 4; this.ev('msg', { text: `Nothing can get at ${this.name(w)} under there.` }); }
      if (M.heal && !(Q.noheal && t.hp > 0)) {
        const max = G.stats(m).hp, h = Math.min(max - m.hp, Math.round(max * M.heal));
        m.hp += h; this.ev('heal', { w, dmg: h, text: `${this.name(w)} recovers ${h}.` });
      }
      if (M.up) { for (const s in M.up) me[s] = Math.min(2, me[s] + M.up[s]); this.ev('stat', { w, up: 1, text: `${this.name(w)} sharpens up.` }); }
      if (t.hp > 0 && this.has(o, 'calm') && !M.steal && (M.down || M.burn || M.daze)) this.ev('msg', { text: `${this.name(o)} does not so much as blink.` });
      else if (t.hp > 0) { const back = Q.mirror && (M.down || M.burn || M.daze) && m.hp > 0;
        if (M.down && Q.nostat) this.say(o, `Nothing about ${this.name(o)} goes down.`); else if (M.down) { for (const s in M.down) them[s] = Math.max(-2, them[s] - M.down[s]); this.ev('stat', { w: o, up: 0, text: `${this.name(o)}'s guard slips.` }); }
        if (M.burn && Q.noburn) this.say(o, `It does not take. ${this.name(o)} is fine.`); else if (M.burn && them.cool) this.ev('msg', { text: `The balm holds. ${this.name(o)} does not catch.` }); else if (M.burn) { const rot = M.el === 'venom', safe = G.types(t.sp).some((k) => (rot ? k === 'venom' || k === 'iron' : k === 'ember')); if (safe) this.ev('msg', { text: rot ? `${this.name(o)} cannot be poisoned.` : `${this.name(o)} does not burn.` }); else { them.burn = M.burn; them.rot = rot; this.ev('stat', { w: o, up: 0, text: rot ? `${this.name(o)} is poisoned.` : `${this.name(o)} catches light.` }); } }
        if (M.steal && them.glow > 0) { them.glow--; me.glow = Math.min(CAP, me.glow + 1); this.ev('stat', { w: o, up: 0, text: 'A little of your light goes missing.' }); }
        if (M.daze) {
          if (Q.nodaze) this.say(o, `${this.name(o)} is not the sort to be dazed.`); else if (them.calm) this.ev('msg', { text: `${this.name(o)} is ready for it this time.` });
          else { them.daze = 1; this.ev('stat', { w: o, up: 0, text: `${this.name(o)} is dazed.` }); }
        }
        if (back) { const l = []; if (M.down && !P.nostat) { for (const s in M.down) me[s] = Math.max(-2, me[s] - M.down[s]); l.push(`${this.name(w)}'s guard slips as well.`); } if (M.burn) l.push(this.hurt(w, M.el === 'venom' ? 'rot' : 'burn', M.burn)); if (M.daze) l.push(this.hurt(w, 'daze', 1)); const s = l.filter(Boolean).join(' '); if (s) this.say(o, s); }
      }
    }

    // hits, and hands over to somebody who is waiting. A player chooses who; a keeper sends whoever stands best against you
    handOver(w, key) {
      const M = G.MOVES[key], m = w === 'a' ? this.ally : this.foe; if (!M.out || m.hp <= 0 || this.over || (w === 'a' ? this.foe : this.ally).hp <= 0) return; const l = this.lines(w), rest = l.map((q, i) => [i, q]).filter(([i, q]) => i !== (w === 'a' ? this.ai : this.fi) && q.hp > 0); if (!rest.length) return;
      if (w === 'a') { this.ev('msg', { text: `${this.name('a')} steps back. Somebody else's turn.` }); this.mustSwap = 'out'; return; }
      this.leave('f'); this.fi = rest.map(([i, q]) => [i, this.match(q, this.ally)]).sort((x, y) => y[1] - x[1])[0][0]; const g = this.f.glow; this.f = side(Math.max(2, g)); this.swapped = this.turnNo; this.ev('enter', { w: 'f', text: `${this.name('f')} takes over.` }); this.arrive('f');
    }
    twice(w, key) { const n = this.pas(w).again, t0 = w === 'a' ? this.foe : this.ally; if (n && G.MOVES[key].pow && !G.MOVES[key].later && !this.over && t0.hp > 0 && (w === 'a' ? this.ally : this.foe).hp > 0 && this.rng() < n / 100) { this.say(w, 'And again!'); this.useMove(w, key, 0.4); return; }
      if (!this.has(w, 'early') || this.turnNo % 3 || !G.MOVES[key].pow || this.over || (w === 'a' ? this.foe : this.ally).hp <= 0) return; this.useMove(w, key, 0.6); } // every third turn it has time for another

    foeActs() {
      const me = this.f, I = this.intent;
      if (this.foe.hp <= 0 || this.over) return;
      if (me.daze) { me.daze = 0; me.calm = 3; return this.ev('msg', { text: `${this.name('f')} is too dazed to act.` }); }
      if (I.k === 'gather' || (I.k === 'move' && this.cost('f', I.move) > me.glow)) { me.chain = 0; me.glow = Math.min(CAP, me.glow + 1); return this.ev('gather', { w: 'f', text: `${this.name('f')} gathers its glow.` }); }
      if (I.k === 'guard') return;
      if (I.k === 'swap') { if (this.foes[I.to]?.hp > 0) { this.leave('f'); this.swapped = this.turnNo; this.fi = I.to; const g = me.glow; this.f = side(Math.max(2, g)); this.ev('enter', { w: 'f', text: `Come back. Go on, ${this.name('f')}.` }); this.arrive('f'); } return; }
      if (I.k === 'salve') { this.salves--; const max = G.stats(this.foe).hp, h = Math.min(max - this.foe.hp, Math.round(max * 0.45)); this.foe.hp += h; return this.ev('heal', { w: 'f', dmg: h, text: `${this.name('f')} is given a salve, and recovers ${h}.` }); }
      this.useMove('f', I.move); this.twice('f', I.move); this.handOver('f', I.move);
    }

    settle() { // fainting, on either side. Returns true if the turn is cut short.
      if (this.foe.hp <= 0 && !this.over) {
        this.ev('dim', { w: 'f', text: this.kind === 'boss' ? 'Gloamaw folds in on itself, and goes quiet.' : `${this.name('f')} dims and slips away.` }); if (this.ally.hp > 0) { this.spark('f', 'out'); this.spark('a', 'ko'); }
        const xp = G.reward(this.foe, this.kind);
        this.party.forEach((m, i) => {
          const gap = Math.min(1.3, Math.max(0.05, ((this.foe.lvl + 3) / (m.lvl + 3)) ** 4)); // strong Glims learn little from weak foes
          if (m.lvl >= Math.min(G.TOP, G.cap?.() ?? G.TOP)) { if (this.used.has(i) && !this.told && m.lvl < G.TOP) { this.told = 1; this.ev('msg', { text: `${G.nm(m.sp)} cannot burn any brighter until ${G.why?.() || 'another lamp is lit'}.` }); } return; }
          const got = Math.max(1, Math.round((this.used.has(i) ? xp : xp * 0.5) * gap)), res = G.gain(m, got, true); // nobody changes shape in the middle of a fight: see `growUp` in game.js
          if (this.used.has(i) || res.length) this.ev('xp', { i, xp: got, res, text: `${G.nm(m.sp)} gains ${got} experience.` });
        });
        this.used = new Set([this.ai]);
        const next = this.foes.map((m, i) => [i, m]).filter(([, m]) => m.hp > 0).map(([i, m]) => [i, this.smart > 1 ? this.match(m, this.ally) : -i]).sort((x, y) => y[1] - x[1])[0];
        if (next) {
          this.fi = next[0]; this.f = side(this.smart > 1 ? 3 : 2);
          this.ev('enter', { w: 'f', text: `${this.name('f')} steps into the light.` }); this.arrive('f');
          this.cut = true;
        } else { this.over = 'win'; this.ev('end', { text: '' }); return true; }
      }
      if (this.ally.hp <= 0 && !this.over) {
        this.ev('dim', { w: 'a', text: `${this.name('a')} has dimmed.` }); if (this.foe.hp > 0) { this.spark('a', 'out'); this.spark('f', 'ko'); }
        if (this.party.some((m) => m.hp > 0)) this.mustSwap = true;
        else { this.over = 'lose'; this.ev('end', { text: '' }); }
        return true;
      }
      return !!this.over;
    }

    swapTo(i) {
      this.leave('a'); this.ai = i; const g = this.a.glow; this.a = side(Math.max(1, g)); this.used.add(i);
      this.ev('enter', { w: 'a', text: `Go on, ${this.name('a')}.` }); this.arrive('a');
    }

    // action: {move}|{guard}|{swap}|{item,target}|{flee}|{lamp: which}
    turn(act) {
      this.log = []; this.cut = false;
      if (act.flee) { // you can always walk away from a wild Glim, whatever it is and whatever state you are in. Only other keepers hold you to a fight
        if (this.kind === 'keeper') { this.ev('msg', { text: 'You cannot walk out on another keeper.' }); return this.log; }
        this.mustSwap = false; this.over = 'fled'; this.ev('end', { text: 'You get away safely.' }); return this.log;
      }
      if (this.mustSwap) {
        const kept = this.kept, out = this.mustSwap === 'out'; this.mustSwap = this.kept = false; this.swapTo(act.swap); if (out && kept) { this.foeActs(); this.settle(); } this.endTurn(out && !this.over && !this.mustSwap);
        return this.log;
      }
      if (act.shine) this.shine('a'); if (this.theirs && this.turnNo > 1 && this.canShine('f')) { this.shine('f'); this.plan(); }
      this.a.was = this.a.guard; this.f.was = this.f.guard; this.a.guard = this.f.guard = false; if (!('move' in act)) this.a.chain = 0;
      if (this.intent.k === 'guard' && !this.f.daze) { this.f.guard = true; this.ev('guard', { w: 'f', text: `${this.name('f')} guards.` }); this.spark('f', 'guard'); }
      let mine = null;
      if ('move' in act) mine = () => {
        if (this.ally.hp <= 0) return;
        if (this.a.daze) { this.a.daze = 0; this.a.calm = 3; return this.ev('msg', { text: `${this.name('a')} is too dazed to act.` }); }
        this.useMove('a', act.move); this.twice('a', act.move); this.handOver('a', act.move);
      };
      if (act.guard) { this.a.guard = true; this.a.daze = 0; this.a.glow = Math.min(CAP, this.a.glow + 1); this.ev('guard', { w: 'a', text: `${this.name('a')} guards and saves its glow.` }); this.spark('a', 'guard'); }
      if ('swap' in act) this.swapTo(act.swap);
      if (act.item) {
        this.items--;
        const it = G.ITEMS[act.item], t = this.party[act.target ?? this.ai], n = G.nm(t.sp);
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
      const fa = 'move' in act && G.MOVES[act.move].first && !this.pas('f').noqueue, ff = this.intent.k === 'move' && G.MOVES[this.intent.move].first && !this.pas('a').noqueue;
      const soon = (w) => this.has(w, 'early') || this.has(w, 'swift'), ea = soon('a') && 'move' in act, ef = soon('f'); const first = mine && (fa !== ff ? !!fa : ea !== ef ? ea : sa === sf ? this.rng() < 0.5 : sa > sf);
      if (first) { mine(); if (this.settle() || this.cut) return this.mustSwap === 'out' && !this.over ? this.log : (this.endTurn(!this.over && !this.mustSwap), this.log); if (this.mustSwap === 'out') { this.kept = true; return this.log; } }
      this.foeActs(); if (this.settle()) return this.endTurn(false), this.log;
      if (mine && !first) { mine(); if (this.settle()) return this.endTurn(false), this.log; if (this.mustSwap === 'out') return this.log; }
      this.endTurn(true);
      return this.log;
    }

    endTurn(ticks) {
      if (this.over) return;
      for (const q of (this.set || []).filter((q) => q.at <= this.turnNo)) { this.set.splice(this.set.indexOf(q), 1); const t = q.w === 'a' ? this.foe : this.ally; if (t.hp <= 0) continue; this.useMove(q.w, q.key, 0, q); this.settle(); if (this.over) return; }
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
      for (const [w, l] of [['a', this.party], ['f', this.foes]]) if (this.has(w, 'shelter')) { const cur = w === 'a' ? this.ally : this.foe; let n = 0; for (const m of l) if (m !== cur && m.hp > 0 && m.hp < G.stats(m).hp) { m.hp = Math.min(G.stats(m).hp, m.hp + Math.ceil(G.stats(m).hp * 0.06)); n++; } if (n) this.ev('passive', { w, text: `There is room under ${this.name(w)} for everybody who is waiting. They mend a little.` }); }
      for (const m of [this.ally, this.foe]) { const l = this.past.get(m) || []; l.push(m.hp); while (l.length > 2) l.shift(); this.past.set(m, l); }
      if (ticks) for (const w of ['f', 'a']) if (!this.over && !this.mustSwap && (!this.cut || w === 'a')) this.spark(w, 'turn');
      for (const w of ['a', 'f']) if (this.has(w, 'bask')) { const m = w === 'a' ? this.ally : this.foe, max = G.stats(m).hp, h = Math.min(max - m.hp, Math.round(max * 0.07)); if (h > 0) { m.hp += h; this.ev('heal', { w, dmg: h, text: `${this.name(w)} mends in the light.` }); } }
      for (const w of ['a', 'f']) { this[w].glow = Math.min(CAP, this[w].glow + (this.has(w, 'spring') ? 2 : 1)); this[w].t++; if (this[w].calm) this[w].calm--; }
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

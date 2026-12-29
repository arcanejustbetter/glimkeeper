// Accounts: an email and a password, and your save follows you to every device you sign in on.
//
// The save on this device is always the one being played; the account keeps a copy. Every copy has a number, and the database only takes a copy
// numbered one higher than the one it has. So a device that is behind can never write over newer progress: it finds out, looks, and
//   - if nothing was played here since, takes the newer save;
//   - if both moved on, asks you which to keep, and puts the other one aside.
(function (G) {
  const A = (G.account = { can: false, state: 'out', email: '', how: '', at: 0, why: '' }), W = G.WHERE || {}, KEY = 'glimkeeper-save-1', ME = 'glimkeeper-account', MARK = 'glimkeeper-copy', ASIDE = 'glimkeeper-save-aside';
  A.can = !!(W.key && W.db); const LS = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} } }, obj = (s) => { try { return JSON.parse(s); } catch (e) { return null; } };
  const AUTH = W.auth || 'https://identitytoolkit.googleapis.com/v1/accounts:', TOKEN = W.token || 'https://securetoken.googleapis.com/v1/token', DB = (W.db || '').replace(/\/+$/, ''), wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const mark = (s) => { let a = 5381, b = 52711; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a, 33) ^ c; b = Math.imul(b, 31) + c | 0; } return (a >>> 0).toString(36) + (b >>> 0).toString(36) + s.length; };
  const heart = (s) => { const o = obj(s); if (!o) return ''; for (const k of ['secs', 'x', 'y', 'dir', 'tide', 'map', 'home', 'quick']) delete o[k]; return mark(JSON.stringify(o)); }; // what has really been achieved, leaving out the clock and where you happen to stand
  let who = null, id = null, till = 0, busy = null, due = 0, last = 0, asking = false;
  const set = (o) => { Object.assign(A, o); A.change?.(); }, ver = () => globalThis.GLIM?.v || 0, copy = () => { const c = obj(LS.get(MARK)); return c && who && c.uid === who.uid ? c : null; }, keepMark = (n, s) => LS.set(MARK, JSON.stringify({ uid: who.uid, n, m: mark(s), h: heart(s) }));
  const NET = 'Could not reach your account. Check your internet.', WHY = { EMAIL_EXISTS: 'There is already an account with that email. Sign in instead.', INVALID_LOGIN_CREDENTIALS: 'That email and password do not match.', INVALID_PASSWORD: 'That email and password do not match.', EMAIL_NOT_FOUND: 'That email and password do not match.', INVALID_EMAIL: 'That does not look like an email address.', MISSING_EMAIL: 'Type your email first.', MISSING_PASSWORD: 'Type a password.', WEAK_PASSWORD: 'Use a longer password: 6 letters or more.', PASSWORD_DOES_NOT_MEET_REQUIREMENTS: 'Use a longer password, with letters and numbers.', TOO_MANY_ATTEMPTS_TRY_LATER: 'Too many tries. Wait a few minutes.', USER_DISABLED: 'This account has been turned off.', OPERATION_NOT_ALLOWED: 'Accounts are not switched on yet.', CREDENTIAL_TOO_OLD_LOGIN_AGAIN: 'Sign out and in again first, then try once more.' };
  const ask = async (url, body, form) => { let r, j; try { r = await fetch(`${url}?key=${encodeURIComponent(W.key)}`, form ? { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(body) } : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); j = await r.json(); } catch (e) { throw Object.assign(Error(NET), { net: 1 }); } if (!r.ok) { const k = String(j?.error?.message || '').split(/[ :]/)[0]; throw Object.assign(Error(WHY[k] || 'That did not work. Try again in a minute.'), { k }); } return j; };
  const enter = (j, email) => { id = j.idToken; till = Date.now() + (+j.expiresIn || 3600) * 1000 - 300000; who = { uid: j.localId, email, t: j.refreshToken }; LS.set(ME, JSON.stringify(who)); set({ state: 'in', email, why: '' }); };
  const token = async () => { if (id && Date.now() < till) return id; const j = await ask(TOKEN, { grant_type: 'refresh_token', refresh_token: who.t }, true); id = j.id_token; till = Date.now() + (+j.expires_in || 3600) * 1000 - 300000; if (j.refresh_token && who) { who.t = j.refresh_token; LS.set(ME, JSON.stringify(who)); } return id; };
  const db = async (method, body, keepalive) => { const t = await token(); let r; try { r = await fetch(`${DB}/saves/${who.uid}.json?auth=${encodeURIComponent(t)}`, { method, body, keepalive, cache: 'no-store' }); } catch (e) { throw Object.assign(Error(NET), { net: 1 }); } if (r.status === 401 || r.status === 403) { if (method === 'GET') id = null; throw Object.assign(Error('refused'), { no: 1 }); } if (!r.ok) throw Object.assign(Error(NET), { net: 1 }); return r.json().catch(() => null); };

  // ---------- keeping the two copies the same ----------
  const tell = (s) => { const o = obj(s); if (!o?.party) return null; return { name: o.name || 'Keeper', place: G.MAPS[o.map]?.n || '', top: Math.max(0, ...o.party.map((m) => m.lvl)), mins: Math.floor((o.secs || 0) / 60), kinds: Object.keys(o.got || {}).length, party: o.party.map((m) => m.sp) }; };
  const device = () => (globalThis.document?.body?.classList.contains('touch') ? 'Phone' : 'Computer');
  const push = async (n, s, prev, leaving) => {
    const doc = { n, at: { '.sv': 'timestamp' }, by: device(), save: s }; if (ver()) doc.ver = ver(); const a = prev && obj(prev), b = obj(s); // a new game over a long one keeps the long one beside it
    if (a && b && (a.secs || 0) > 600 && (b.secs || 0) < (a.secs || 0) / 2) doc.old = prev; else if (A.old) doc.old = A.old; const body = JSON.stringify(doc); await db('PUT', body, leaving && body.length < 60000); A.old = doc.old || ''; keepMark(n, s); last = Date.now(); set({ how: 'kept', at: last, why: '' });
  };
  const take = async (doc) => { // put the account's save into play, as soon as nobody is in the middle of anything
    let mine = LS.get(KEY); while (G.dbg.mode !== 'title' && G.pausable?.() !== true) { set({ how: 'waiting' }); await wait(1500); if (!who) return; if (G.dbg.mode !== 'title' && heart(LS.get(KEY)) !== heart(mine)) return 'again'; }
    mine = LS.get(KEY); if (mine && mine !== doc.save) LS.set(ASIDE, mine); LS.set(KEY, doc.save); keepMark(doc.n, doc.save); set({ how: 'kept', at: doc.at, why: '' }); if (G.dbg.mode === 'title') A.fresh?.(); else { G.carryOn(); G.tellAll(`carries on from your ${doc.by === 'Phone' ? 'phone' : 'computer'}`); }
  };
  const same = async () => {
    const doc = await db('GET'), s = LS.get(KEY), c = copy(); if (!who) return; A.old = doc?.old || '';
    if (!doc) { if (s) await push(1, s); else set({ how: 'kept', at: 0 }); return; }
    if (doc.ver > ver() && ver()) { globalThis.GLIM?.now?.(); set({ how: 'behind', why: 'Your save comes from a newer version. This one updates first.' }); return; }
    if (s === doc.save) { keepMark(doc.n, s); set({ how: 'kept', at: doc.at, why: '' }); return; }
    if (c && c.n === doc.n) { if (s && mark(s) !== c.m) await push(doc.n + 1, s, doc.save); else set({ how: 'kept', at: doc.at, why: '' }); return; }
    if (!s || (c && heart(s) === c.h) || heart(s) === heart(doc.save)) return take(doc);
    if (asking) return; asking = true; set({ how: 'asking' }); let pick; try { while (G.dbg.mode !== 'title' && G.pausable?.() !== true) { await wait(1500); if (!who) return; } pick = await A.choose?.(tell(LS.get(KEY)), { ...tell(doc.save), at: doc.at, by: doc.by }); } finally { asking = false; }
    if (pick === 'there') return take(doc); if (pick === 'here') { LS.set(ASIDE, doc.save); await push(doc.n + 1, LS.get(KEY), doc.save); }
  };
  A.sync = () => { if (!A.can || !who) return Promise.resolve(); return (busy ??= (async () => { if (A.how !== 'kept') set({ how: 'looking' }); try { for (let i = 0; i < 3; i++) { try { if ((await same()) !== 'again') break; } catch (e) { if (!e.no || i > 1) throw e; } } } catch (e) { if (['TOKEN_EXPIRED', 'INVALID_REFRESH_TOKEN', 'USER_NOT_FOUND', 'USER_DISABLED', 'INVALID_GRANT_TYPE'].includes(e.k)) { A.out(); set({ why: 'Please sign in again.' }); } else set({ how: 'away', why: e.net ? NET : 'Could not save to your account just now. Your game is safe on this device.' }); } finally { busy = null; } })()); };
  // called on every save. The copy goes out a little later, and not more than every twenty seconds
  A.saved = () => { if (!who || due) return; due = setTimeout(() => { due = 0; A.sync(); }, Math.max(2500, 20000 - (Date.now() - last))); };
  const leaving = () => { const c = copy(), s = LS.get(KEY); if (!who || busy || !c || !s || !id || Date.now() > till || mark(s) === c.m) return; clearTimeout(due); due = 0; push(c.n + 1, s, null, true).catch(() => {}); }; // straight out, without looking first: if somebody else moved on, the database says no

  // ---------- coming and going ----------
  const hello = async (path, email, pass) => { G.keepNow?.(); /* whatever has been played up to this second counts */ email = String(email).trim(); if (!email) throw Error(WHY.MISSING_EMAIL); if (!pass) throw Error(WHY.MISSING_PASSWORD); enter(await ask(AUTH + path, { email, password: pass, returnSecureToken: true }), email); const c = obj(LS.get(MARK)), s = LS.get(KEY), theirs = s && c && c.uid !== who.uid; if (theirs) LS.set(ASIDE, s);
    if (theirs && path !== 'signUp' && c.h === heart(s)) LS.set(KEY, null); // signing in to another account: this save is already safe in the one it came from. A new account always starts from the game on this device
    await A.sync(); if (s && !LS.get(KEY)) { LS.set(KEY, s); await A.sync(); } }; // and nobody is ever left with nothing
  A.signUp = (e, p) => hello('signUp', e, p); A.signIn = (e, p) => hello('signInWithPassword', e, p);
  A.forgot = async (email) => { email = String(email).trim(); if (!email) throw Error(WHY.MISSING_EMAIL); try { await ask(AUTH + 'sendOobCode', { requestType: 'PASSWORD_RESET', email }); } catch (e) { if (e.k !== 'EMAIL_NOT_FOUND') throw e; } }; // it never says whether an address has an account
  A.out = () => { clearTimeout(due); due = 0; who = id = null; LS.set(ME, null); set({ state: 'out', email: '', how: '', at: 0, why: '', old: '' }); };
  A.end = async () => { await db('DELETE'); await ask(AUTH + 'delete', { idToken: await token() }); LS.set(MARK, null); A.out(); };
  A.bringBack = () => { const o = A.old; if (!o || !tell(o)) return false; const mine = LS.get(KEY), c = copy(); if (mine) { LS.set(ASIDE, mine); } LS.set(KEY, o); A.old = mine || ''; if (G.dbg.mode === 'title') A.fresh?.(); else G.carryOn(); if (c) push(c.n + 1, o, null).catch(() => A.sync()); return true; }; // in one go, so that nothing can save the other game in between
  A.about = tell; A.ready = Promise.resolve();
  if (A.can) {
    who = obj(LS.get(ME)); if (who?.uid && who.t) { A.state = 'in'; A.email = who.email; } else who = null;
    addEventListener('load', () => { if (who) A.ready = A.sync(); }); addEventListener('online', () => A.sync()); addEventListener('pagehide', leaving);
    document.addEventListener('visibilitychange', () => { if (document.hidden) leaving(); else if (Date.now() - last > 3000) A.sync(); }); setInterval(() => { if (who && A.how === 'away') A.sync(); }, 45000);
  }
})(globalThis.GK = globalThis.GK || {});

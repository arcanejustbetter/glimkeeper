// Only in the desktop version: put the save file's contents where the game looks for them, and send every change back.
(() => {
  const kept = /*KEPT*/{}, S = Storage.prototype, set = S.setItem, wait = {}; let due = 0;
  try { localStorage.clear(); for (const k in kept) set.call(localStorage, k, kept[k]); } catch (e) {}
  const send = () => { due = 0; const b = JSON.stringify(wait); for (const k in wait) delete wait[k]; if (b !== '{}') fetch('keep', { method: 'POST', body: b, keepalive: b.length < 60000 }).catch(() => {}); };
  S.setItem = function (k, v) { set.call(this, k, v); wait[k] = String(v); if (!due) due = setTimeout(send, 30); };
  addEventListener('pagehide', send); addEventListener('visibilitychange', () => { if (document.hidden) send(); });
  // full screen belongs to the window here, not to the page
  if (__OWN_WINDOW__) { let on = __IS_FULL__; const flip = () => { on = !on; fetch('full', { method: 'POST' }); document.dispatchEvent(new Event('fullscreenchange')); return Promise.resolve(); }; Element.prototype.requestFullscreen = flip; Document.prototype.exitFullscreen = flip; Object.defineProperty(Document.prototype, 'fullscreenElement', { get: () => (on ? document.documentElement : null) }); }
  addEventListener('keydown', (e) => { if (e.key === 'F11') { e.preventDefault(); document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } else if (e.key === 'F5' || e.key === 'F3' || e.key === 'F7' || (e.ctrlKey && 'rpfgjuso+-='.includes(e.key.toLowerCase()))) e.preventDefault(); }, true);
  addEventListener('contextmenu', (e) => e.preventDefault()); addEventListener('wheel', (e) => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
  addEventListener('load', () => GK.audio.start()); // no need to wait for a key press before the music here
  // Updates. The program fetches them by itself; the page says so on the title screen, and swaps to the new game only when nobody is in the middle of anything.
  const post = (p) => fetch(p, { method: 'POST' }).catch(() => ({})), up = document.createElement('div'); up.id = 'up'; up.hidden = true; let from = 0;
  const idle = () => GK.dbg.mode === 'title' && document.getElementById('sheet').hidden && !document.getElementById('cover').hidden && GK.online.state === 'off';
  const look = async () => {
    let u; try { u = await (await fetch('update')).json(); } catch (e) { return; } const v = String(u.v).replace(/^(....)(..)(..)(....)$/, '$1.$2.$3.$4'); globalThis.GLIM = u;
    if (u.how === 'ready' && idle()) { up.textContent = 'Updating'; from ||= Date.now(); if (Date.now() - from > 900) { if (due) { clearTimeout(due); send(); await new Promise((r) => setTimeout(r, 200)); } if ((await post('update')).ok) return location.reload(); } }
    else up.textContent = `Version ${v}` + ({ checking: '. Looking for updates', current: '. Up to date', getting: '. Getting an update', ready: '. Update ready', exe: '. Get the new Glimkeeper.exe', offline: '. Could not look for updates' }[u.how] || '');
    up.classList.toggle('go', u.how === 'exe'); up.hidden = GK.dbg.mode !== 'title'; setTimeout(look, up.hidden ? 3000 : 700);
  };
  up.onclick = () => up.classList.contains('go') && post('exe');
  addEventListener('load', () => { if (globalThis.GK?.dbg) { document.getElementById('cover').append(up); setTimeout(() => post('fine'), 1500); look(); } });
  setTimeout(async () => { if (!globalThis.GK?.dbg && document.readyState === 'complete') { await post('bad'); location.reload(); } }, 8000); // a game that never got going: back to the one before
})();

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
  const post = (p) => fetch(p, { method: 'POST' }).catch(() => ({})), HOST = { look: async () => (await fetch('update')).json(), check: () => post('check'), take: async () => (await post('update')).ok, fine: () => post('fine'), bad: () => post('bad'), exe: () => post('exe'), note: (k, v) => set.call(sessionStorage, k, v), flush: () => { clearTimeout(due); send(); return new Promise((r) => setTimeout(r, 300)); } };
/*UPDATES*/
})();

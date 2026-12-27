// Only in the phone and browser version: installing it, and keeping it up to date through the service worker (web/sw.js).
(() => {
  let reg = null, next = 0, how = 'checking', offer = null; const sw = navigator.serviceWorker, newest = async () => { try { return (await (await fetch('version.json?' + Date.now(), { cache: 'no-store' })).json()).v || 0; } catch (e) { return 0; } };
  const check = async () => { if (!reg) return; const v = await newest(); if (!v) { if (how !== 'ready') how = 'offline'; return; } if (v <= __VERSION__) { how = 'current'; return; } next = v; if (!reg.waiting) { how = 'getting'; try { await reg.update(); } catch (e) { how = 'offline'; } } };
  const HOST = {
    look: async () => { if (reg?.waiting && next) how = 'ready'; return { v: __VERSION__, how: sw ? how : 'off', next }; }, check, note: (k, v) => sessionStorage.setItem(k, v), flush: () => new Promise((r) => setTimeout(r, 300)),
    take: () => new Promise((done) => { if (!reg?.waiting) return done(false); sw.addEventListener('controllerchange', () => done(true), { once: true }); reg.waiting.postMessage('take'); setTimeout(() => done(true), 4000); }),
  };
  if (sw) sw.register('sw.js').then(async (r) => { reg = r; await check(); setInterval(check, 180000); }).catch(() => { how = 'offline'; }); addEventListener('online', check); document.addEventListener('visibilitychange', () => document.hidden || check());
  navigator.storage?.persist?.().catch(() => {});
  // On Android the first tap fills the screen and turns it sideways. An iPhone only does that for a game on the Home Screen.
  const app = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone, finger = matchMedia('(pointer:coarse)').matches, iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const wide = () => { if (!finger) return; const turn = () => screen.orientation?.lock?.('landscape').catch(() => {}); if (app || document.fullscreenElement) return turn(); document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).then(turn, () => {}); };
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); offer = e; tip(); });
  const box = document.createElement('div'); box.id = 'get'; const tip = () => { box.hidden = app || !finger || document.getElementById('cover').hidden; box.innerHTML = offer ? '<button>Install the game</button>' : iphone ? '<p>For full screen: tap Share, then <b>Add to Home Screen</b></p>' : ''; if (!box.innerHTML) box.hidden = true; };
  box.onclick = async (e) => { e.stopPropagation(); if (!offer) return; offer.prompt(); const r = await offer.userChoice; if (r.outcome === 'accepted') { offer = null; tip(); } };
  addEventListener('load', () => { document.getElementById('cover').append(box); tip(); document.getElementById('bS').addEventListener('click', wide); document.getElementById('bGo').addEventListener('click', wide); });
/*UPDATES*/
})();

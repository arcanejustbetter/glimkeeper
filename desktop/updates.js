// Shared by desktop/app.js and web/app.js, and put inside each by desktop/build.py.
  // Updates. They fetch themselves, in the program and on the phone alike; HOST is how each does it. Everybody has to have the same version, or some would see Glims and places the others do not have,
  // so there is no putting it off: a short count, save, restart, and back to the same spot and the same friends. Only a battle is allowed to finish first.
  const div = (id) => Object.assign(document.createElement('div'), { id, hidden: true }), up = div('up'), bar = div('upbar'), BACK = 'glim-back', COUNT = 8000; let at = 0, talk = 0, asked = 0, told = 0, going = false;
  const GL = (globalThis.GLIM = { v: __VERSION__, how: 'off', now: () => { if (Date.now() - asked < 4000) return; asked = Date.now(); HOST.check(); } });
  const go = async () => {
    going = true; bar.innerHTML = '<b>Updating</b>'; bar.hidden = GK.dbg.mode === 'title'; GK.keepNow(); try { HOST.note(BACK, JSON.stringify({ play: GK.dbg.mode !== 'title', game: GK.online.again() })); } catch (e) {}
    await HOST.flush(); if (await HOST.take()) return location.reload(); going = false; at = 0;
  };
  const look = async () => {
    try { Object.assign(GL, await HOST.look()); } catch (e) {} const v = String(GL.v).replace(/^(....)(..)(..)(....)$/, '$1.$2.$3.$4'), title = GK.dbg.mode === 'title', now = Date.now(); if (going) return void setTimeout(look, 1000);
    up.textContent = GL.how === 'ready' ? 'Updating' : `Version ${v}` + ({ checking: '. Looking for updates', current: '. Up to date', getting: '. Getting an update', exe: '. Get the new Glimkeeper.exe', offline: '. Could not look for updates' }[GL.how] || ''); up.classList.toggle('go', GL.how === 'exe'); up.hidden = !title;
    if (GL.how === 'ready') {
      if (told !== GL.next) { told = GL.next; GK.online.newer(GL.next); }
      const can = GK.pausable(); if (can === 'talk') talk ||= now; else talk = 0; if (!can || (can === 'talk' && now - talk < 45000)) at = 0; else at ||= now + (title ? 900 : GK.online.waits === 'us' ? 2000 : COUNT); // nobody holds everyone else up by leaving a conversation open
      if (at && now >= at) go(); else { bar.hidden = title && !!can; bar.innerHTML = at ? `<b>New update</b><span>${GK.net.friends.length ? 'Everyone restarts' : 'Restarting'} in ${Math.ceil((at - now) / 1000)}. You come back right here.</span>` : `<b>New update</b><span>${['battle', 'evolve'].includes(GK.dbg.mode) ? 'Restarts after this battle' : 'The game restarts as soon as you are done here.'}</span>`; }
    } else bar.hidden = true;
    setTimeout(look, GL.how === 'ready' ? 250 : title || GL.how === 'getting' || now - asked < 20000 ? 700 : 3000);
  };
  const back = () => { let b = null; try { b = JSON.parse(sessionStorage.getItem(BACK)); sessionStorage.removeItem(BACK); } catch (e) {} if (!b?.play || !GK.carryOn()) return; GK.tellAll('is up to date'); if (b.game) GK.online.back(b.game); };
  up.onclick = () => up.classList.contains('go') && HOST.exe?.();
  addEventListener('load', () => { if (globalThis.GK?.dbg) { document.getElementById('cover').append(up); document.getElementById('rig').append(bar); back(); HOST.fine?.(); look(); } });
  setTimeout(async () => { if (!globalThis.GK?.dbg && document.readyState === 'complete') { await HOST.bad?.(); location.reload(); } }, 8000); // a game that never got going: back to the one before

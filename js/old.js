// For a computer whose browser engine has not been updated for years (the PC version borrows Edge's). css/ui.css is written for engines from 2023 on: this reads it, puts
// the four things older ones do not understand in words that they do, and does nothing at all anywhere else. Tested back to version 92: tests/old.py
(() => {
  for (const A of [Array, String]) A.prototype.at ||= function (i) { i = Math.trunc(i) || 0; return this[i < 0 ? this.length + i : i]; };
  const can = (a, b) => CSS.supports(a, b), HAS = CSS.supports('selector(:has(a))'), MIX = can('color', 'color-mix(in srgb,red,blue)'), DVH = can('height', '1dvh'), TURN = can('rotate', '1deg');
  if (HAS && MIX && DVH && TURN) return;
  const close = (s, i) => { let n = 0; for (; i < s.length; i++) if (s[i] === '(') n++; else if (s[i] === ')' && !--n) return i; return -1; }, split = (s) => { const o = ['']; let n = 0; for (const c of s) { if (c === ',' && !n) { o.push(''); continue; } n += c === '(' ? 1 : c === ')' ? -1 : 0; o[o.length - 1] += c; } return o; };
  const mixes = [], tests = [];
  // color-mix(in srgb, var(--c) 32%, #17123a): worked out here for everything that is given a --c, and handed down beside it
  const hex = (h) => { h = h.trim().slice(1); if (h.length < 5) h = [...h].map((c) => c + c).join(''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
  const mixed = (c, [p, w]) => { const a = hex(c); if (w === 'transparent') return `rgba(${a},${p})`; const b = hex(w); return `rgb(${a.map((v, i) => Math.round(v * p + b[i] * (1 - p)))})`; }, all = (c) => mixes.map((m, i) => `--x${i}:${mixed(c, m)}`).join(';');
  const mix = (s) => { for (let i; (i = s.indexOf('color-mix(')) >= 0;) { const e = close(s, i), [, a, b] = split(s.slice(i + 10, e)).map((q) => q.trim()), m = [parseFloat(a.split(' ').pop()) / 100, b]; let n = mixes.findIndex((q) => q[0] === m[0] && q[1] === m[1]); if (n < 0) n = mixes.push(m) - 1; s = s.slice(0, i) + `var(--x${n})` + s.slice(e + 1); } return s.replace(/([;{])--c:(#[0-9a-f]+)/gi, (q, x, c) => `${q};${all(c)}`); };
  const tint = (e) => { const c = e.style?.getPropertyValue('--c').trim(); if (!c || c[0] !== '#' || e.xc === c) return; e.xc = c; mixes.forEach((m, i) => e.style.setProperty(`--x${i}`, mixed(c, m))); };
  // A:has(B): a class on A for as long as there is a B in it
  const has = (s) => { for (let i; (i = s.indexOf(':has(')) >= 0;) {
    const e = close(s, i), want = s.slice(i + 5, e); let j = i - 1, n = 0; for (; j >= 0; j--) { const c = s[j]; if (c === ')') n++; else if (c === '(') n && n--; else if (!n && /[\s>,{}]/.test(c)) break; }
    let host = s.slice(j + 1, i).match(/#[\w-]+/)?.[0]; if (!host) { const k = Math.max(s.lastIndexOf('}', i), s.lastIndexOf('{', i), s.lastIndexOf(',', i)); host = s.slice(k + 1, i).trim(); }
    let k = tests.findIndex((t) => t[0] === host && t[2] === want); if (k < 0) k = tests.push([host, split(want).map((q) => q.trim()), want]) - 1; s = s.slice(0, i) + `.has${k}` + (want.includes('#') ? ':not(#_)' : '') + s.slice(e + 1); } return s; };
  const look = () => { tests.forEach(([host, want], k) => { for (const e of document.querySelectorAll(host)) { const on = want.some((q) => (q[0] === '+' ? e.nextElementSibling?.matches(q.slice(1)) : e.querySelector(':scope ' + q))); if (e.classList.contains('has' + k) !== !!on) e.classList.toggle('has' + k, !!on); } }); };
  const fix = (s) => { s = s.replace(/\/\*[^]*?\*\//g, ''); if (!DVH) s = s.replace(/dvh/g, 'vh'); if (!TURN) s = s.replace(/left:50%;top:0;translate:-50% 0;/, 'left:0;right:0;margin:0 auto;top:0;').replace(/translate:none/g, 'right:auto;margin:0').replace(/([;{])rotate:none/g, '$1transform:none').replace(/([;{])rotate:([^;}]+)/g, '$1transform:rotate($2)'); if (!MIX) s = mix(s); if (!HAS) s = has(s); return s; };
  const links = [...document.querySelectorAll('link[rel=stylesheet]')].filter((l) => l.getAttribute('href').startsWith('css/'));
  Promise.all(links.map((l) => fetch(l.href).then((r) => r.text()))).then((t) => {
    t.forEach((s, i) => { const e = document.createElement('style'); e.textContent = fix(s); links[i].replaceWith(e); });
    const seen = (list) => { for (const m of list) if (!MIX) { if (m.type === 'attributes') m.attributeName === 'style' && tint(m.target); else for (const n of m.addedNodes) if (n.nodeType === 1) { tint(n); n.querySelectorAll('[style*="--c"]').forEach(tint); } } if (!HAS) look(); };
    if (!MIX) document.querySelectorAll('[style*="--c"]').forEach(tint); if (!HAS) look(); new MutationObserver(seen).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['style', 'class', 'hidden'] }); globalThis.GK && dispatchEvent(new Event('resize'));
  }).catch(() => {});
})();

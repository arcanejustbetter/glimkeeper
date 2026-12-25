// Is every instrument in tune across the notes the scores ask of it, and does it ring long enough? Run: node tests/tuning.cjs
const vm = require('vm'), fs = require('fs'), c = { console, Math, performance }; c.globalThis = c; vm.createContext(c); for (const f of ['mix', 'band', 'scores', 'scores2', 'scores3']) if (fs.existsSync(`js/${f}.js`)) vm.runInContext(fs.readFileSync(`js/${f}.js`, 'utf8'), c);
const B = c.GK.band, SR = 32000, hz = (n) => 440 * 2 ** ((n - 69) / 12), use = {}; for (const S of Object.values(c.GK.SCORES)) for (const k of B.compile(S).need) { const m = /^([a-z]+?)(\d+)$/.exec(k); if (m && !k.startsWith('kit')) (use[m[1]] ??= new Set()).add(+m[2]); }
let bad = 0; for (const [n, Z] of Object.entries(use)) { const row = []; for (const z of [...Z].sort((a, b) => a - b)) {
  const s = B.make(n, hz(z)), f = s.f, st = s.loop ? s.loop[0] : 0.03 * SR | 0, N = Math.min(s.d.length - st, SR * 0.7 | 0), p = (F) => { let a = 0, b = 0; for (let i = 0; i < N; i++) { const w = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N), x = s.d[st + i] * w, t = 2 * Math.PI * F * i / SR; a += x * Math.cos(t); b += x * Math.sin(t); } return a * a + b * b; };
  let best = 0, at = 0; for (let k = -60; k <= 60; k += 2) { let v = 0; for (const h of n === 'bell' ? [1, 2] : [1, 2, 3]) if (f * h < 14000) v += p(f * h * 2 ** (k / 1200)) ** 0.5; if (v > best) { best = v; at = k; } }
  let e0 = 0, t = s.d.length; for (let i = 0; i < s.d.length; i++) e0 = Math.max(e0, Math.abs(s.d[i])); if (!s.loop) { t = s.d.length; while (t > 0 && Math.abs(s.d[t - 1]) < e0 * 0.03) t--; }
  if (Math.abs(at) > 7) bad++; row.push(`${z}:${at > 0 ? '+' : ''}${at}${s.loop ? '' : '/' + (t / SR).toFixed(1) + 's'}`); }
  console.log(n.padEnd(9), row.join(' ')); }
console.log(bad, 'out of tune by more than 7 cents');

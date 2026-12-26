# Real turns at real speed: how smooth they are and whether the scene settles again. python3 tests/turn.py out/
import sys, http.server, threading, functools, io, base64
from playwright.sync_api import sync_playwright
out=sys.argv[1]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.')); threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(viewport={'width':1366,'height':768}); bad=[]; pg.on('pageerror',lambda e:bad.append(e.stack[:500])); pg.route('**/fonts.g*/**',lambda r:r.abort())
    pg.goto(f'http://127.0.0.1:{srv.server_port}/'); pg.wait_for_timeout(300)
    for me,foe in [('rushlin','pennip'),('barkhound','kettledrone'),('kilnossus','gloamaw')]:
        pg.evaluate("([a,f])=>{const G=GK;G.odds=()=>0;G.dbg.S={v:1,map:'saltmere',x:33,y:23,dir:'d',party:[G.make(a,30)],roost:[],bag:{},shells:0,flags:{starter:1},seen:{},got:{},been:{saltmere:1},home:'roost',tide:0};G.dbg.begin();G.dbg.battle([G.make(f,32)],'wild');window.F=[];let l=performance.now();const t=()=>{const n=performance.now();F.push(n-l);l=n;if(window.go!==0)requestAnimationFrame(t)};requestAnimationFrame(t);0}",[me,foe])
        pg.wait_for_selector('#moves button:not([disabled])',timeout=15000); pg.wait_for_timeout(600)
        for r in range(3):
            q=pg.query_selector_all('#moves button:not([disabled])')
            if not q: break
            q[r%len(q)].click(); 
            for s in range(4): pg.wait_for_timeout(330); pg.screenshot(path=f'{out}/turn_{me}_{r}_{s}.png')
            try: pg.wait_for_selector('#moves button:not([disabled])',timeout=9000)
            except Exception: break
        f=sorted(pg.evaluate('F')); st=pg.evaluate("()=>GK.dbg.scene?JSON.stringify({cast:!!GK.dbg.scene.cast,hits:GK.dbg.scene.hits.length,a:GK.dbg.scene.a.hurt,f:GK.dbg.scene.f.hurt}):'over'")
        print(me,foe,'frames',len(f),'middle',round(f[len(f)//2]),'ms, 95%',round(f[int(len(f)*.95)]),'ms, worst',round(f[-1]),'ms',st)
        pg.reload(); pg.wait_for_timeout(300)
    b.close(); print('errors',bad[:2])

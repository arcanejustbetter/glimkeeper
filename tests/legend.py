# A legendary that is awake shows on the little map, and the big one says where it is. Run: python3 tests/legend.py [out folder]
import http.server, threading, functools, sys
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.')); threading.Thread(target=srv.serve_forever,daemon=True).start()
out=sys.argv[1] if len(sys.argv)>1 else None; bad=0
def ok(n,v,x=''):
    global bad; print('ok  ' if v else 'FAIL',n,'' if v else x); bad+=not v
SET="""([m,x,y,odds,got])=>{const G=GK;G.odds=()=>odds;G.dbg.S={v:1,tale:{from:99},land:2,four:1,map:m,x,y,dir:'d',party:[G.make('kilnossus',60)],roost:[],bag:{lamp:9},shells:90,flags:Object.fromEntries(['starter','marsh','hollow','gale','end','sailed'].map(k=>[k,1])),seen:{},got:Object.fromEntries(got.map(k=>[k,1])),been:{saltmere:1,marsh:1},home:'roost',tide:0,lamps:1};G.dbg.begin();0}"""
CUT="""()=>{const s=document.querySelector('.side'),c=document.querySelector('#map canvas').getBoundingClientRect(),f=document.querySelector('#sheet footer').getBoundingClientRect(),r=document.querySelector('.oldie')?.getBoundingClientRect();return [s.scrollWidth>s.clientWidth+1,r&&(r.right>innerWidth||r.left<0),innerWidth>innerHeight&&c.bottom>(f.height?f.top:innerHeight)+1,c.right>innerWidth]}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for name,W,H in (('pc',1280,720),('ph',844,390),('small',667,375),('tall',390,844)):
        pg=b.new_page(viewport={'width':W,'height':H},has_touch=W<900); er=[]; pg.on('pageerror',lambda e:er.append((e.stack or '')[:300])); pg.route('**/fonts.g*/**',lambda r:r.abort()); pg.goto(f'http://127.0.0.1:{srv.server_port}/'); pg.wait_for_timeout(400); shot=lambda n:out and pg.screenshot(path=f'{out}/legend_{name}_{n}.png')
        text=lambda:pg.inner_text('.oldie'); wait=lambda:pg.wait_for_timeout(600)
        def map1(): pg.evaluate("document.getElementById('mini').onclick()"); wait(); return pg.evaluate("document.querySelector('#map canvas').dataset.old||''")
        shut=lambda:(pg.evaluate("GK.dbg.closeSheet()"),pg.wait_for_timeout(200))
        pg.evaluate(SET,['marsh',70,58,0,[]]); wait(); ok(f'{name}: nothing on the little map without one',not pg.evaluate("document.getElementById('mini').classList.contains('old')")); at=map1(); ok(f'{name}: the big map says there is none',at=='' and 'No legendary' in text(),text()); shut()
        pg.evaluate("GK.odds=()=>1"); pg.evaluate("GK.dbg.enter('marsh',70,58)"); wait(); wait(); ok(f'{name}: the little map shows there is one',pg.evaluate("document.getElementById('mini').classList.contains('old')")); shot('mini'); pg.wait_for_timeout(5500 if name=='pc' else 0)
        at=map1(); m=pg.evaluate("(()=>{const q=GK.dbg.motes.find(m=>m.rare);return [q.x,q.y,q.sp]})()"); X,Y=map(int,at.split(',')); cw,ch=pg.evaluate("[document.querySelector('#map canvas').width,document.querySelector('#map canvas').height]"); ok(f'{name}: the big map says where',0<=X<cw and 0<=Y<ch,(X,Y,cw,ch)); ok(f'{name}: without giving its name away','A legendary is here' in text(),text()); ok(f'{name}: nothing cut off',not any(pg.evaluate(CUT)),pg.evaluate(CUT)); shot('map'); shut()
        z=pg.evaluate("(()=>{const D=GK.dbg,q=D.motes.find(m=>m.rare),was=[D.S.x,D.S.y];q.x+=0;return 0})()")
        pg.evaluate("GK.dbg.S.seen.mirelune=1"); map1(); ok(f'{name}: once you have met it, by name','Mirelune is here' in text(),text()); shut()
        pg.evaluate("GK.dbg.S.got.mirelune=1;GK.dbg.enter('marsh',70,58)"); wait(); at=map1(); ok(f'{name}: and once it is yours, that is said',at=='' and 'You have caught Mirelune' in text(),text()); shut()
        pg.evaluate("GK.dbg.enter('moth',33,20)"); wait(); map1(); ok(f'{name}: a town says nothing about them',pg.locator('.oldie').count()==0); shut(); ok(f'{name}: no errors',not er,er[:2]); pg.close()
    b.close(); print(bad,'failed'); sys.exit(bad>0)

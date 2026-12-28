# Pixel crispness and frame cost at common screen sizes, plus the title. Run: python3 tests/phone.py out/
import sys, http.server, threading, functools
from playwright.sync_api import sync_playwright
out=sys.argv[1]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.')); threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for w,h,d in [(390,760,3),(360,700,3),(412,800,2.625),(375,600,2),(820,1100,2),(1280,800,1)]:
        pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=d); pg.on('pageerror',lambda e:print('ERR',e.stack[:300])); pg.route('**/fonts.g*/**',lambda r:r.abort()); pg.goto(f'http://127.0.0.1:{srv.server_port}/'); pg.wait_for_timeout(500)
        if w in (390,1280): pg.screenshot(path=f'{out}/title{w}.png')
        r=pg.evaluate("""()=>{const G=GK,D=G.dbg,c=document.getElementById('cv'),b=c.getBoundingClientRect();G.fast=true;G.odds=()=>0;D.S={v:1,map:'marsh',x:13,y:7,dir:'l',party:[G.make('kilnub',14)],roost:[],bag:{},shells:0,tale:{from:99},flags:{starter:1},seen:{},got:{},been:{},home:'roost',tide:0};D.begin();G.paused=true;const T=(m,x,y)=>{D.enter(m,x,y,1);for(let i=0;i<20;i++)D.tick(.016);const t=performance.now();for(let i=0;i<60;i++)D.tick(.016);return +((performance.now()-t)/60).toFixed(1)};const o={game:c.width+'x'+c.height,screenPixelsPerGamePixel:+(b.width*devicePixelRatio/c.width).toFixed(3),deckHeight:Math.round(innerHeight-b.bottom),overflow:document.documentElement.scrollWidth>innerWidth,ms:{marsh:T('marsh',13,7),town:T('saltmere',9,9),wood:T('wood',15,19),cave:T('hollow',12,9)}};
          G.fast=false;D.battle([G.make('cobblet',14)],'wild');const s=D.scene;for(let i=0;i<30;i++)D.tick(.016);const t=performance.now();for(let i=0;i<60;i++){s.cast??={w:'a',move:'cinder',t:0,end:1.5,sp:1,who:'kilnub'};D.tick(.016)}o.ms.fight=+((performance.now()-t)/60).toFixed(1);return o}"""); print(w,h,d,r)
        if w==390: # a cheap phone: the same work with the processor held to a quarter and a sixth of its speed
            cdp=pg.context.new_cdp_session(pg)
            for rate in (4,6):
                cdp.send('Emulation.setCPUThrottlingRate',{'rate':rate})
                for q in ('full','light'): print(f'  processor 1/{rate}, {q} lighting:',pg.evaluate('''q=>{const D=GK.dbg,o={};GK.paused=true;D.light=q;for(const [n,m,x,y] of [['marsh','marsh',13,7],['wood','wood',15,19],['room','roost',5,5]]){D.enter(m,x,y,1);D.setLight(q==='light');for(let i=0;i<20;i++)D.tick(.016);const t=performance.now();for(let i=0;i<40;i++)D.tick(.016);o[n]=+((performance.now()-t)/40).toFixed(1)}return o}''',q))
        pg.close()
    b.close()

# Milliseconds a frame takes on computer-sized windows, at full speed and with the processor slowed down. Under 16 is 60 frames a second. Run: python3 tests/speed.py
import http.server, threading, functools
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.')); threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for w,h in [(1366,657),(1920,940),(2560,1300)]:
        pg=b.new_page(viewport={'width':w,'height':h}); pg.on('pageerror',lambda e:print('ERR',e.stack[:300])); pg.route('**/fonts.g*/**',lambda r:r.abort()); pg.goto(f'http://127.0.0.1:{srv.server_port}/'); pg.wait_for_timeout(400)
        pg.evaluate("""()=>{const G=GK;G.fast=true;G.odds=()=>0;G.dbg.S={v:1,map:'marsh',x:13,y:7,dir:'l',party:[G.make('kilnub',14)],roost:[],bag:{},shells:0,tale:{from:99},flags:{starter:1},seen:{},got:{},been:{},home:'roost',tide:0};G.dbg.begin();G.paused=true}"""); cdp=pg.context.new_cdp_session(pg)
        for rate in (1,3):
            cdp.send('Emulation.setCPUThrottlingRate',{'rate':rate}); print(w,h,f'1/{rate} speed',pg.evaluate("""()=>{const D=GK.dbg,o={size:document.getElementById('cv').width+'x'+document.getElementById('cv').height};for(const [n,m,x,y] of [['marsh at night','marsh',13,7],['town','saltmere',9,9],['wood','wood',15,19],['city','brass',18,16],['room','roost',5,5]]){D.enter(m,x,y,1);for(let i=0;i<20;i++)D.tick(.016);const t=performance.now();for(let i=0;i<50;i++)D.tick(.016);o[n]=+((performance.now()-t)/50).toFixed(1)}return o}"""))
        pg.close()
    b.close()

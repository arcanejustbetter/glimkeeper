# Does every control stay on screen, walking, in the menu and in a fight, on small and odd screens? Run: python3 tests/fit.py
import http.server, threading, functools
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.')); threading.Thread(target=srv.serve_forever,daemon=True).start()
OFF="""()=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&b.getBoundingClientRect().width&&getComputedStyle(b).visibility!=='hidden'&&!b.closest('#body')).filter(b=>{const r=b.getBoundingClientRect();return r.bottom>innerHeight+1||r.right>innerWidth+1||r.top<0||r.left<0}).map(b=>b.textContent||b.id||b.ariaLabel)"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); bad=0
    for w,h,d in [(320,568,2),(360,640,3),(375,600,2),(360,700,3),(390,664,3),(390,760,3),(412,800,2.625),(430,850,3),(820,1100,2),(1024,700,1),(1100,600,1),(1280,640,1.5),(1366,657,1),(1536,730,1.25),(1920,960,1),(2560,1300,1),(3440,1300,1)]:
        pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=d); pg.on('pageerror',lambda e:print('ERR',e.stack[:300])); pg.route('**/fonts.g*/**',lambda r:r.abort()); pg.goto(f'http://127.0.0.1:{srv.server_port}/'); pg.wait_for_timeout(300); o={'title':pg.evaluate(OFF)}
        pg.evaluate("""()=>{const G=GK;G.fast=true;G.odds=()=>0;G.dbg.S={v:1,map:'gale',x:10,y:7,dir:'u',party:['vanehart','kilnossus','skytern','ricklord'].map(s=>G.make(s,45)),roost:[],bag:{},shells:90,flags:{starter:1,end:1,sailed:1},seen:{},got:{},been:{saltmere:1},home:'roost',tide:0};G.dbg.begin()}"""); o['walk']=pg.evaluate(OFF); pg.keyboard.press('Escape'); o['menu']=pg.evaluate(OFF); pg.keyboard.press('Escape')
        pg.evaluate("GK.dbg.battle([GK.make('epistrel',31)],'wild');0"); pg.wait_for_timeout(200); o['fight']=pg.evaluate(OFF); o['tools']=pg.locator('#tools button').count(); n=sum(len(v) for v in o.values() if isinstance(v,list)); bad+=n; print(w,h,'ok' if not n else o, o['tools']); pg.close()
    b.close(); print('controls off screen:',bad)

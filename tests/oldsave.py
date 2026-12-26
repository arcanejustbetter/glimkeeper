# A save from before the world grew: does it wake up at its Roost, keep its team, and meet keepers who have kept up?  Run: python3 tests/oldsave.py
import http.server, threading, functools
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.')); threading.Thread(target=srv.serve_forever,daemon=True).start(); U=f'http://127.0.0.1:{srv.server_port}/'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); er=[]; bad=0
    def ok(n,v):
        global bad; bad+=not v; print('ok  ' if v else 'FAIL',n)
    for m,x,y,home in [('toll',30,8,'brass_roost'),('saltmere',11,9,'roost'),('brass_shop',5,5,'brass_roost')]:
        pg=b.new_context(viewport={'width':1366,'height':768}).new_page(); pg.route('**/fonts.g*',lambda r:r.abort()); pg.on('pageerror',lambda e:er.append(str(e))); pg.goto(U); pg.wait_for_timeout(400) # a clean browser each time, since the game saves itself on the way out
        pg.evaluate("([m,x,y,home])=>localStorage.setItem('glimkeeper-save-1',JSON.stringify({v:1,map:m,x,y,dir:'d',party:[GK.make('kilnub',45)],roost:[],bag:{lamp:3},shells:500,flags:{starter:1,marsh:1,hollow:1,gale:1,end:1,sailed:1,k_tamsin:1},seen:{},got:{},been:{saltmere:1},home,tide:0,lamps:1}))",[m,x,y,home]); pg.reload(); pg.wait_for_timeout(500); pg.keyboard.press('Space'); pg.wait_for_timeout(300); pg.click('#bGo'); pg.wait_for_timeout(500)
        s=pg.evaluate("()=>{const S=GK.dbg.S,t=GK.dbg.tileAt(S.x,S.y);return {map:S.map,solid:GK.SOLID.has(t),lvl:S.party[0].lvl,shells:S.shells}}"); ok(f'{m} wakes at {s["map"]}',s['map']==(m if '_' in m else home) and not s['solid'] and s['lvl']==45 and s['shells']==500)
    pg.evaluate("GK.fast=true;GK.dbg.api.fight(GK.PEOPLE.find(p=>p.id==='odalys').team,'keeper','Warden Odalys',true);0"); pg.wait_for_timeout(600)
    ok('an old level 45 meets Odalys at level '+str(pg.evaluate("GK.dbg.B.foes.map(f=>f.lvl).join()")),pg.evaluate("Math.min(...GK.dbg.B.foes.map(f=>f.lvl))")>=40); ok('no errors '+str(er),not er); b.close()
print(bad,'failed')

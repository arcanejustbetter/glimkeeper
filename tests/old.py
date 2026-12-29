# Does the game look right in browser engines from years ago? Run: python3 tests/old.py <out.png> <name=browser> ...   (js/old.js is what makes it so)
# Old builds to try it on: npm i --ignore-scripts @sparticuz/chromium@92.0.0 (or 103, 106, 109), then unpack bin/chromium.br with brotli
import http.server, threading, functools, sys, io
from playwright.sync_api import sync_playwright
from PIL import Image, ImageChops
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.')); threading.Thread(target=srv.serve_forever,daemon=True).start()
W,H=1264,742; rows={}; bad=0
BOX="""()=>[...document.querySelectorAll('#rig,#stage,#cv,#start,#keys,#quest,#mini,#dlg,#pause,#list,#list button,#pt,#fight,#moves button,#tools button,.plate,#intent,#sheet,#body,#body button,#tabs button,#tip,#say,#info')].filter(e=>{const c=getComputedStyle(e);return e.offsetParent!==null||c.position==='fixed'}).map(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return [(e.id||e.className||e.textContent.slice(0,12)),Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height),c.visibility]}).filter(q=>q[3]&&q[5]!=='hidden')"""
with sync_playwright() as p:
    for a in sys.argv[2:]:
        n,exe=a.split('=',1); old=['--headless','--single-process','--no-zygote','--disable-gpu','--use-gl=swiftshader'] if 'oldc' in exe else []
        b=p.chromium.launch(executable_path=exe,args=['--no-sandbox']+old); pg=b.new_page(viewport={'width':W,'height':H}); er=[]; pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:240])); pg.route('**/fonts.g*/**',lambda r:r.abort()); pg.goto(f'http://127.0.0.1:{srv.server_port}/'); pg.wait_for_timeout(1500)
        row=[]
        def snap(k): row.append((k,Image.open(io.BytesIO(pg.screenshot())).convert('RGB'),pg.evaluate(BOX)))
        snap('title'); pg.evaluate("""()=>{const G=GK;G.fast=true;G.odds=()=>0;G.dbg.S={v:1,map:'gale',x:10,y:7,dir:'u',party:['vanehart','kilnossus','skytern','ricklord'].map(s=>G.make(s,45)),roost:[],bag:{lamp:5,salve:3},shells:90,flags:{starter:1,end:1,sailed:1},seen:Object.fromEntries(G.ORDER.slice(0,60).map(k=>[k,1])),got:{vanehart:1},been:{saltmere:1},home:'roost',tide:0};G.dbg.begin()}"""); pg.wait_for_timeout(900); snap('walk')
        pg.evaluate("void GK.dbg.api.say('Garnet','You have got one of the old ones with you. I can hear it from here.')"); pg.wait_for_timeout(1200); snap('talk'); [(pg.keyboard.press('Enter'),pg.wait_for_timeout(200)) for _ in range(3)]
        pg.keyboard.press('Escape'); pg.wait_for_timeout(600); snap('menu'); pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
        for t in ('Glims','Bag','Notes','Options'):
            pg.evaluate("t=>GK.dbg.menu(t)",t); pg.wait_for_timeout(700)
            if pg.evaluate("document.getElementById('sheet').hidden"): print(n,'no page called',t)
            snap(t); pg.evaluate("GK.dbg.closeSheet()"); pg.wait_for_timeout(200)
        pg.evaluate("GK.dbg.battle([GK.make('epistrel',31)],'wild');0"); pg.wait_for_timeout(1500); snap('battle'); b.close(); rows[n]=row; print(n,'errors',er[:3]); bad+=len(er)
first=next(iter(rows)); w=480; h=w*H//W
for n,row in rows.items():
    for (k,im,bx),(_,_,want) in zip(row,rows[first]):
        d=[(x,y) for x,y in zip(bx,want) if x[0]!=y[0] or any(abs(i-j)>6 for i,j in zip(x[1:5],y[1:5]))]
        if len(bx)!=len(want) or d: bad+=1; print('DIFFERENT',n,k,len(bx),'things, not',len(want),d[:3])
o=Image.new('RGB',(w*len(rows),h*len(rows[first]))); [o.paste(im.resize((w,h)),(c*w,r*h)) for c,row in enumerate(rows.values()) for r,(k,im,_) in enumerate(row)]; o.save(sys.argv[1]); print(bad,'failed')

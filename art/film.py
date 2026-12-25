# python3 art/film.py outdir me:foe:map:who:move ... : plays one move in a real battle with the clock stepped by hand and saves every frame (30 a second)
import sys, http.server, threading, functools, base64, os
from playwright.sync_api import sync_playwright
out=sys.argv[1]; os.makedirs(out,exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.')); threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(viewport={'width':960,'height':600}); bad=[]; pg.on('pageerror',lambda e:bad.append(e.stack[:400])); pg.route('**/fonts.g*/**',lambda r:r.abort())
    for job in sys.argv[2:]:
        me,foe,mp,who,mv=job.split(':'); pg.goto(f'http://127.0.0.1:{srv.server_port}/'); pg.wait_for_timeout(300)
        pg.evaluate("([a,f,m])=>{const G=GK;G.odds=()=>0;G.dbg.S={v:1,map:m,x:11,y:9,dir:'d',party:[G.make(a,30)],roost:[],bag:{},shells:0,flags:{starter:1},seen:{},got:{},been:{saltmere:1},home:'roost',tide:0};G.dbg.begin();G.dbg.battle([G.make(f,32)],'wild');0}",[me,foe,mp])
        pg.wait_for_selector('#moves button:not([disabled])',timeout=20000); pg.wait_for_timeout(300)
        n=pg.evaluate("""([w,mv,idle])=>{const G=GK,s=G.dbg.scene;G.paused=true;window.F=[];const cv=[...document.querySelectorAll('canvas')].sort((a,b)=>b.width*b.height-a.width*a.height)[0];const v=w==='a'?'f':'a',who=s[w].sp;if(mv==='sig')mv=G.SPECIES[who].sig[1];
          let hit=9,end=6;if(mv!=='idle'){const sc=G.script(mv),L=G.lead(who,mv);s.cast={w,move:mv,t:-L,end:Math.max(sc.end,G.recover(who,mv)),sp:1,who};hit=sc.hit+L;end=s.cast.end+L+.35}
          let done=false;for(let t=0;t<end;t+=1/30){if(!done&&t>=hit){done=true;if(G.MOVES[mv].pow){s[v].hurt=1;s[v].blow=1;s.hits.push({w:v,x:0,y:0,t:0,el:G.MOVES[mv].el,k:1});s.flash=.1;s.quake=3}}G.dbg.tick(1/30);F.push(cv.toDataURL('image/png'))}return F.length}""",[who,mv,0])
        tag=job.replace(':','_')
        for i in range(n): open(f'{out}/{tag}_{i:03d}.png','wb').write(base64.b64decode(pg.evaluate('i=>F[i]',i).split(',')[1]))
        print(tag,n)
    b.close(); print('errors',bad[:3])

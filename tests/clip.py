# A moving picture of attacks in the real battle scene. python3 tests/clip.py out.gif n=32 me:foe:move[:side] ... ; N frames each
import sys, http.server, threading, functools, io, base64, re
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
out=sys.argv[1]; N=int(re.sub(r'\D','',sys.argv[2])) if sys.argv[2].startswith('n=') else 8; jobs=[a.split(':') for a in sys.argv[2:] if not a.startswith('n=')]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.')); threading.Thread(target=srv.serve_forever,daemon=True).start()
JS="""async([me,foe,move,side,n])=>{const D=GK.dbg,c=document.getElementById('cv'),out=[],s=D.scene;s.mood='town';s.a.sp=side==='f'?foe:me;s.f.sp=side==='f'?me:foe;s.rank='';s.pops=[];s.hits=[];s.bits=[];for(const k of 'af')for(const q of ['in','gone','hurt','shine'])s[k][q]=0;if(move==='idle'){for(let i=0;i<n;i++){for(let j=0;j<4;j++)D.tick(.02);out.push(c.toDataURL())}return out}const S=GK.script(move),L=GK.lead(me,move),E=Math.max(S.end,GK.recover(me,move)),V=side==='f'?'a':'f';s.hits=[];s.cast={w:side||'a',move,t:-L,end:E,sp:1,who:me};let t=-L,hit=0;for(let f=0;f<n;f++){const T=-L+(f+.5)/n*(E+L)*1.04;while(t<T){D.tick(.015);t+=.015;if(!hit&&t>=S.hit&&GK.MOVES[move].pow){hit=1;s[V].hurt=1;s[V].blow=.8;s.stop=.08;s.quake=2;s.hits.push({w:V,t:0,el:GK.MOVES[move].el,k:.6,x:0,y:0,arc:GK.landed(me,move)});if(GK.MOVES[move].sig)s.flash=.13}}out.push(c.toDataURL())}s.cast=null;return out}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(viewport={'width':1280,'height':760}); pg.on('pageerror',lambda e:print('ERR',e.stack[:600])); pg.route('**/fonts.g*/**',lambda r:r.abort())
    pg.goto(f'http://127.0.0.1:{srv.server_port}/'); pg.wait_for_timeout(300)
    pg.evaluate("()=>{const G=GK;G.fast=true;G.odds=()=>0;G.dbg.S={v:1,map:'saltmere',x:33,y:23,dir:'d',party:[G.make('kilnub',30)],roost:[],bag:{},shells:0,flags:{starter:1},seen:{},got:{},been:{},home:'roost',tide:0};G.dbg.begin();G.dbg.battle([G.make('cobblet',30)],'wild');0}"); pg.wait_for_timeout(300); pg.evaluate("GK.paused=true;GK.fast=false")
    rows=[]
    for j in jobs:
        me,foe,mv=j[:3]; mv='sig_'+me if mv=='sig' else mv
        rows.append((':'.join(j),[Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB') for u in pg.evaluate(JS,[me,foe,mv,j[3] if len(j)>3 else 'a',N])]))
    b.close()

w,h=rows[0][1][0].size; cw=252; ch=h-62; x0=(w-cw)//2; Z=2; C=2; R=-(-len(rows)//C); fr=[]
for k in range(N):
    s=Image.new('RGB',(C*(cw+4)-4,R*(ch+4)-4),'#1b1226')
    for i,(n,F) in enumerate(rows): s.paste(F[k].crop((x0,0,x0+cw,ch)),((i%C)*(cw+4),(i//C)*(ch+4)))
    fr.append(s.resize((s.width*Z,s.height*Z),0))
st=Image.new('RGB',(fr[0].width,fr[0].height*3)); [st.paste(fr[int(N*q)],(0,j*fr[0].height)) for j,q in enumerate((.2,.5,.6))]; pal=st.quantize(255,dither=0); fr=[f.quantize(palette=pal,dither=0) for f in fr]; fr[0].save(out,save_all=True,append_images=fr[1:],duration=50,loop=0,disposal=1); import os; print(fr[0].size,os.path.getsize(out)//1024,'KB')

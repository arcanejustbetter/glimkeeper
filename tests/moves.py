# Plays every move in a real battle scene. Contact sheets for all, an animated picture for a few. Run: python3 tests/moves.py out/
import sys, http.server, threading, functools, io, base64
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
out=sys.argv[1]; SHOW=[('kilnub','kilnarch'),('barnemoth','cairnox'),('glassowary','stalagmole'),('lustern','nocturn'),('canopaw','anvilisk'),('mirelune','gloamaw'),('epistrel','barkhound'),('hourhare','jarling'),('saltamander','cactoad')]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.')); threading.Thread(target=srv.serve_forever,daemon=True).start()
PNG=lambda u:Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB')
JS="""async([me,foe,move,fr,mood])=>{const D=GK.dbg,c=document.getElementById('cv'),out=[],s=D.scene;s.mood=mood;s.a.sp=me;s.f.sp=foe;s.rank='';s.pops=[];s.bits=[];for(const k of 'af')for(const q of ['in','gone','hurt','shine'])s[k][q]=0;const S=GK.script(move);s.cast={w:'a',move,t:0,end:S.end,sp:1,who:me};let t=0;for(const f of fr){const T=f==='hit'?S.hit*.93:f*S.end;while(t<T){const dt=Math.min(.02,T-t);D.tick(dt);t+=dt}out.push(c.toDataURL())}return [out,S.end]}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(viewport={'width':480,'height':860}); bad=[]; pg.on('pageerror',lambda e:(bad.append(1),print('ERR',e.stack[:400]))); pg.route('**/fonts.g*/**',lambda r:r.abort())
    pg.goto(f'http://127.0.0.1:{srv.server_port}/'); pg.wait_for_timeout(300)
    pg.evaluate("()=>{const G=GK;G.fast=true;G.odds=()=>0;G.dbg.S={v:1,map:'saltmere',x:11,y:9,dir:'d',party:[G.make('kilnub',30)],roost:[],bag:{},shells:0,flags:{starter:1},seen:{},got:{},been:{},home:'roost',tide:0};G.dbg.begin();G.dbg.battle([G.make('cobblet',30)],'wild');0}"); pg.wait_for_timeout(200); pg.evaluate("GK.paused=true;GK.fast=false")
    MOOD=['town','cliff','meadow','salt','snow','wood','city','sea']; sp=pg.evaluate("GK.ORDER"); shared=pg.evaluate("Object.keys(GK.MOVES).filter(k=>!GK.MOVES[k].sig)"); names=pg.evaluate("Object.fromEntries(Object.keys(GK.MOVES).map(k=>[k,GK.MOVES[k].n]))")
    def sheet(jobs,cols,name):
        s=Image.new('RGB',(cols*246,-(-len(jobs)//cols)*228),'#1b1226'); d=ImageDraw.Draw(s)
        for i,(me,foe,mv) in enumerate(jobs):
            im=PNG(pg.evaluate(JS,[me,foe,mv,['hit'],MOOD[i%8]])[0][0]); x,y=(i%cols)*246+3,(i//cols)*228+3; s.paste(im,(x,y)); d.text((x+3,y+209),f'{me}: {names[mv]}',fill='#ffe27a')
        s.save(name)
    sheet([(k,'cobblet' if k!='cobblet' else 'rushlin','sig_'+k) for k in sp[:36]],6,out+'/own1.png'); sheet([(k,'cobblet','sig_'+k) for k in sp[36:]],6,out+'/own2.png'); sheet([(['pennyfox','octern','huskern','pagodern','skytern','lustern'][i%6],'cobblet',k) for i,k in enumerate(shared)],8,out+'/shared.png')
    N=30; clips=[]
    for i,(a,z) in enumerate(SHOW): clips.append([PNG(u) for u in pg.evaluate(JS,[a,z,'sig_'+a,[k/N for k in range(N)],['town','meadow','cave','vesper','wood','marsh','city','cliff','salt'][i]])[0]])
    fr=[]
    for k in range(N):
        s=Image.new('RGB',(3*246+6,3*214+6),'#1b1226'); [s.paste(c[k],((i%3)*246+6,(i//3)*214+6)) for i,c in enumerate(clips)]; fr.append(s)
    strip=Image.new('RGB',(240*3,208*3)); [strip.paste(im,((i%3)*240,(i//3)*208)) for i,im in enumerate([clips[c][12] for c in range(9)])]; pal=strip.quantize(255); fr=[f.quantize(palette=pal,dither=0) for f in fr]
    fr[0].save(out+'/Glimkeeper signature moves.gif',save_all=True,append_images=fr[1:],duration=65,loop=0); b.close(); print('moves drawn',len(sp)+len(shared),'errors',len(bad))

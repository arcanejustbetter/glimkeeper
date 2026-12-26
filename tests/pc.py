# The computer version, screen by screen, driven by the keyboard alone. Run: python3 tests/pc.py out/ [font folder]
import sys, os, http.server, threading, functools
from playwright.sync_api import sync_playwright
from PIL import Image
out=sys.argv[1]; F=sys.argv[2] if len(sys.argv)>2 else ''
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.')); threading.Thread(target=srv.serve_forever,daemon=True).start()
FF={'j.woff2':'jersey-10/files/jersey-10-latin-400-normal.woff2','a.woff2':'atkinson-hyperlegible/files/atkinson-hyperlegible-latin-400-normal.woff2','b.woff2':'atkinson-hyperlegible/files/atkinson-hyperlegible-latin-700-normal.woff2'}
CSS='@font-face{font-family:"Jersey 10";src:url(/f/j.woff2)}@font-face{font-family:"Atkinson Hyperlegible";src:url(/f/a.woff2)}@font-face{font-family:"Atkinson Hyperlegible";font-weight:700;src:url(/f/b.woff2)}'
SAVE="""()=>{const G=GK,on=l=>Object.fromEntries(l.split(' ').map(k=>[k,1])),P=[['vanehart',34,1],['kilnossus',32,.8],['scrivampire',30,.35],['eiderdrake',30,0]].map(([s,l,h])=>{const m=G.make(s,l);m.hp=Math.round(G.stats(m).hp*h);m.xp=G.need(l)*.4|0;return m});G.fast=true;G.odds=()=>0;
 G.dbg.S={v:1,map:'saltmere',x:33,y:23,dir:'d',party:P,roost:[],bag:{salve:4,deep:3,dawn:1,chime:2,oil:2,match:3},shells:1240,flags:on('starter end sailed marsh hollow gale brass wex fold posts q_match q_post l_wren l_w1 q_bells k_c1 k_c2 k_jory'),seen:on('kilnub kilnarch kilnossus rushlin puddlark pennip skytern blanktern quillbat scrivampire eiderdrake barkhound cobblet mirelune vanehart'),got:on('kilnub kilnarch kilnossus rushlin puddlark skytern blanktern quillbat scrivampire eiderdrake vanehart'),been:on('saltmere marsh hollow gale brass toll wex wood fold pass cairn'),home:'cairn_roost',tide:0,secs:5000};G.dbg.begin();G.fast=false}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); fs=[]
    for vw,vh in ([(1536,730)] if len(sys.argv)<4 else [tuple(map(int,sys.argv[3].split('x')))]):
        pg=b.new_page(viewport={'width':vw,'height':vh}); pg.on('pageerror',lambda e:print('ERR',e.stack[:400]))
        if F:
            pg.route('**/fonts.g*/**',lambda r:r.fulfill(content_type='text/css',body=CSS))
            for k,v in FF.items(): pg.route('**/f/'+k,functools.partial(lambda v,r:r.fulfill(path=os.path.join(F,v)),v))
        else: pg.route('**/fonts.g*/**',lambda r:r.abort())
        K=pg.keyboard.press; W=pg.wait_for_timeout
        def shot(n): W(350); f=f'{out}/pc_{n}.png'; pg.screenshot(path=f); fs.append(f)
        pg.goto(f'http://127.0.0.1:{srv.server_port}/'); W(1500); shot('title'); K('Space'); shot('start'); K('Enter'); W(600); shot('maker'); pg.click('[data-a=done]'); W(1500); shot('orla'); 
        pg.evaluate(SAVE); shot('town')
        x=pg.evaluate("GK.dbg.S.x"); pg.keyboard.down('d'); W(500); pg.keyboard.up('d'); assert pg.evaluate("GK.dbg.S.x")>x,'D walks right'
        K('Escape'); shot('list'); assert pg.evaluate("GK.dbg.pause")==0; K('Enter'); shot('glims'); K('ArrowDown'); K('Enter'); shot('glim'); K('Escape'); K('Escape')
        for n in ['bag','map','notes','keeper']: K('ArrowDown'); K('Enter'); shot(n); K('Escape')
        K('ArrowDown'); K('ArrowDown'); K('Enter'); shot('options'); K('Escape'); K('Escape'); assert pg.evaluate("GK.dbg.pause")==-1
        for m,x,y,n in [('brass',18,27,'brass'),('wood',46,56,'wood'),('brass_shop',5,5,'shop'),('pass',46,72,'pass')]: pg.evaluate("([m,x,y])=>GK.dbg.enter(m,x,y,1)",[m,x,y]); shot(n)
        pg.evaluate("GK.dbg.enter('gale',43,10,1);GK.dbg.battle([GK.make('barkhound',31)],'wild');0"); pg.wait_for_function("GK.dbg.mode==='battle'&&!document.getElementById('fight').classList.contains('hush')&&document.querySelectorAll('#tools button').length",timeout=15000); W(400); shot('fight'); foc=pg.evaluate("document.activeElement.dataset.m"); print('focused move:',foc); K('ArrowRight'); assert pg.evaluate("document.activeElement.dataset.m||'g'")!=foc,'arrows move between moves'
        pg.evaluate("GK.dbg.B.a.glow=5"); K('1'); W(300); pg.evaluate("GK.dbg.scene.cast={w:'a',move:'gyre',t:0,end:1.6,sp:1,who:'vanehart'}"); W(500); shot('cast')
        pg.reload(); W(700); pg.evaluate(SAVE.replace("['vanehart',34,1]","['scrivampire',30,1]")); pg.evaluate("GK.dbg.enter('hollow',77,10,1);GK.dbg.battle([GK.make('kilnossus',31)],'wild');0"); pg.wait_for_function("GK.dbg.mode==='battle'&&!document.getElementById('fight').classList.contains('hush')&&document.querySelectorAll('#tools button').length",timeout=15000); W(400); shot('cave'); pg.evaluate("GK.dbg.scene.cast={w:'f',move:'kilnblast',t:0,end:1.5,sp:1,who:'kilnossus'}"); W(420); shot('cave2')
        print(vw,vh,pg.evaluate("[document.getElementById('cv').width,document.getElementById('cv').height,document.documentElement.scrollWidth<=innerWidth]")); pg.close()
    b.close()
im=[Image.open(f).convert('RGB') for f in fs]; w,h=im[0].size; w2,h2=768,round(768*h/w); g=10; R=-(-len(im)//2)
for part in range(0,len(im),8): q=im[part:part+8]; s=Image.new('RGB',(2*(w2+g)+g,-(-len(q)//2)*(h2+g)+g),'#1b1226'); [s.paste(i.resize((w2,h2),Image.LANCZOS),(g+(k%2)*(w2+g),g+(k//2)*(h2+g))) for k,i in enumerate(q)]; s.save(f'{out}/pc_sheet{part//8}.png')

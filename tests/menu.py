# Pictures of every menu tab from a mid-game save. Run: python3 tests/menu.py out/ [font folder]
import sys, http.server, threading, functools, os
from playwright.sync_api import sync_playwright
from PIL import Image
out=sys.argv[1]; F=sys.argv[2] if len(sys.argv)>2 else ''
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.')); threading.Thread(target=srv.serve_forever,daemon=True).start()
FF={'j.woff2':'jersey-10/files/jersey-10-latin-400-normal.woff2','a.woff2':'atkinson-hyperlegible/files/atkinson-hyperlegible-latin-400-normal.woff2','b.woff2':'atkinson-hyperlegible/files/atkinson-hyperlegible-latin-700-normal.woff2'}
CSS='@font-face{font-family:"Jersey 10";src:url(/f/j.woff2)}@font-face{font-family:"Atkinson Hyperlegible";src:url(/f/a.woff2)}@font-face{font-family:"Atkinson Hyperlegible";font-weight:700;src:url(/f/b.woff2)}'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(viewport={'width':390,'height':760},device_scale_factor=2); pg.on('pageerror',lambda e:print('ERR',e.stack[:300]))
    if F:
        pg.route('**/fonts.g*/**',lambda r:r.fulfill(content_type='text/css',body=CSS))
        for k,v in FF.items(): pg.route('**/f/'+k,functools.partial(lambda v,r:r.fulfill(path=os.path.join(F,v)),v))
    else: pg.route('**/fonts.g*/**',lambda r:r.abort())
    pg.goto(f'http://127.0.0.1:{srv.server_port}/'); pg.wait_for_timeout(500)
    pg.evaluate("""()=>{const G=GK,on=l=>Object.fromEntries(l.split(' ').map(k=>[k,1])),P=[['kilnossus',32,.8],['skytern',31,1],['scrivampire',30,.35],['eiderdrake',30,0]].map(([s,l,h])=>{const m=G.make(s,l);m.hp=Math.round(G.stats(m).hp*h);m.xp=G.need(l)*.4|0;return m});G.fast=true;G.odds=()=>0;
      G.dbg.S={v:1,map:'cairn',x:15,y:13,dir:'d',party:P,roost:[],bag:{salve:4,deep:3,dawn:1,chime:2,oil:2,match:3},shells:1240,flags:on('starter end sailed marsh hollow gale brass wex fold posts q_match q_post l_wren l_w1 q_bells k_c1 k_c2'),seen:on('kilnub kilnarch kilnossus rushlin puddlark pennip skytern blanktern quillbat scrivampire eiderdrake barkhound cobblet mirelune'),got:on('kilnub kilnarch kilnossus rushlin puddlark skytern blanktern quillbat scrivampire eiderdrake'),been:on('saltmere marsh hollow gale brass toll wex wood fold pass cairn'),home:'cairn_roost',tide:0};G.dbg.begin();G.fast=false}""")
    pg.wait_for_timeout(300); fs=[]
    def shot(n): pg.wait_for_timeout(250); f=f'{out}/menu_{n}.png'; pg.screenshot(path=f); fs.append(f)
    pg.click('#bM'); shot('Glims'); pg.click('[data-k=m0]'); shot('Moves')
    for t in ['Bag','Map','Notes','Game']: pg.click(f'#tabs button:has-text("{t}")'); shot(t)
    print('body overflow', pg.evaluate("document.documentElement.scrollWidth")); b.close()
im=[Image.open(f).convert('RGB') for f in fs]; g=20; s=Image.new('RGB',(3*(780+g)+g,2*(1520+g)+g),'#1b1226'); [s.paste(q,(g+(k%3)*(780+g),g+(k//3)*(1520+g))) for k,q in enumerate(im)]; s.save(out+'/Glimkeeper menu.png')

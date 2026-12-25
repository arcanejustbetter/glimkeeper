# Two picture sheets, places and battles. Run: python3 tests/showcase.py out/ [font folder]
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
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(viewport={'width':480,'height':860}); pg.on('pageerror',lambda e:print('ERR',e.stack[:300]))
    if F:
        pg.route('**/fonts.g*/**',lambda r:r.fulfill(content_type='text/css',body=CSS))
        for k,v in FF.items(): pg.route('**/f/'+k,functools.partial(lambda v,r:r.fulfill(path=os.path.join(F,v)),v))
    else: pg.route('**/fonts.g*/**',lambda r:r.abort())
    pg.goto(f'http://127.0.0.1:{srv.server_port}/'); pg.wait_for_timeout(500)
    pg.evaluate("""()=>{const G=GK;G.fast=true;G.dbg.S={v:1,map:'saltmere',x:11,y:9,dir:'d',party:[G.make('kilnarch',14),G.make('brazern',30),G.make('skytern',30)],roost:[],bag:{salve:3},shells:90,flags:{starter:1,end:1,sailed:1,k_jory:1,brass:1,wex:1,posts:0},seen:{},got:{},been:{},home:'roost',tide:0};G.dbg.begin();G.fast=false;G.odds=()=>0}""")
    names=[('saltmere',9,9,'d'),('marsh',13,7,'l'),('brass',18,16,'d'),('wex',16,14,'u'),('wood',15,19,'l'),('pass',19,34,'u'),('salt',16,17,'r'),('dun',18,15,'d'),('mile',19,12,'l'),('vesper',21,18,'d'),('hollow',12,9,'u'),('gale',10,7,'u'),('saltmere',9,7,'l'),('fold',15,15,'d'),('cairn',16,13,'d'),('keeper',5,5,'u'),('glass',27,20,'l'),('lamp',6,7,'u')]
    shots=[]
    for i,(m,x,y,d) in enumerate(names):
        pg.evaluate("([m,x,y,d])=>{GK.dbg.enter(m,x,y,1);GK.dbg.S.dir=d;document.getElementById('place').classList.remove('on')}",[m,x,y,d]); pg.wait_for_timeout(420); f=f'{out}/p{i}.png'; pg.locator('#cv').screenshot(path=f); shots.append(f)
    def sheet(fs,cols,name):
        im=[Image.open(f).convert('RGB') for f in fs]; w,h=im[0].size; g=10; s=Image.new('RGB',(cols*(w+g)+g,-(-len(im)//cols)*(h+g)+g),'#1b1226'); [s.paste(q,(g+(k%cols)*(w+g),g+(k//cols)*(h+g))) for k,q in enumerate(im)]; s.save(name)
    sheet(shots,3,out+'/Glimkeeper places.png')
    fs=[]
    def fight(m,me,foe,lvl,rank,kind,act,ms,f):
        pg.evaluate("""([m,me,foe,lvl,rank,kind])=>{const D=GK.dbg;GK.fast=false;location.hash='';D.S.party=[GK.make(me,lvl),GK.make('huskern',lvl)];D.enter(m,D.S.x,D.S.y,1);D.battle([GK.make(foe,lvl)],kind,'Warden Brannoch',false,rank);0}""",[m,me,foe,lvl,rank,kind]); pg.wait_for_timeout(1700)
        if act: pg.evaluate("GK.dbg.B.intent={k:'guard'};GK.dbg.B.a.glow=5;0") if act!='attune' and act!='look' else None
        if act=='attune': pg.click('[data-t=attune]')
        elif act and act!='look': pg.evaluate("a=>GK.choose({move:a})",act)
        pg.wait_for_timeout(ms); pg.screenshot(path=f); fs.append(f)
    def fresh():
        s=pg.evaluate("JSON.stringify(GK.dbg.S)"); pg.reload(); pg.wait_for_timeout(400); pg.evaluate("s=>{GK.fast=true;GK.odds=()=>0;GK.dbg.S=JSON.parse(s);GK.dbg.begin();GK.fast=false}",s)
    fight('toll','kilnarch','drumbee',21,'','wild','look',200,out+'/b0.png'); fresh()
    fight('pass','brazern','skarnram',33,'','keeper','kilnblast',1330,out+'/b1.png'); fresh()
    fight('wood','skytern','barkhound',26,'','wild','attune',450,out+'/b2.png'); fresh()
    fight('marsh','octern','mirelune',30,'old','wild','look',200,out+'/b3.png')
    sheet(fs,4,out+'/Glimkeeper battles.png'); b.close()

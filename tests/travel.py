# Walks between places and films each change of scenery. Run: python3 tests/travel.py out/
import sys, os, io
from playwright.sync_api import sync_playwright
from PIL import Image
out=sys.argv[1]
# start map, x, y, key to hold, where it should end up
T=[('saltmere',4,15,'w','roost'),('roost',5,6,'s','saltmere'),('saltmere',2,9,'a','marsh'),('marsh',14,2,'w','hollow'),('hollow',12,13,'s','marsh'),('brass',32,14,'d','toll'),('wex',16,3,'w','wood'),('fold',15,3,'w','pass'),('brass',2,8,'a','mile'),('dun',18,2,'w','salt')]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(viewport={'width':1536,'height':730}); pg.on('pageerror',lambda e:print('ERR',e)); pg.goto('file://'+os.getcwd()+'/index.html'); pg.wait_for_timeout(500)
    pg.evaluate("""()=>{const G=GK;G.fast=true;G.odds=()=>0;G.dbg.S={v:1,map:'saltmere',x:10,y:9,dir:'u',party:[G.make('kilnub',30)],roost:[],bag:{},shells:0,flags:Object.fromEntries(['starter','sailed','marsh','hollow','gale','end','brass','wex','fold','cairn','dun','posts',...G.PEOPLE.map(p=>'k_'+p.id)].map(k=>[k,1])),seen:{},got:{},been:{},home:'roost',tide:0,lamps:1};G.dbg.begin();G.fast=false}""")
    rows=[]
    for m,x,y,k,to in T:
        pg.evaluate("([m,x,y])=>{GK.dbg.enter(m,x,y,1);GK.dbg.motes.length=0}",[m,x,y]); pg.wait_for_timeout(300); pg.keyboard.down(k); pg.wait_for_function("GK.dbg.shift",timeout=6000); pg.keyboard.up(k); F=[]; seen=None
        # stop the clock and step it, so each picture is an exact moment
        pg.evaluate("GK.paused=1"); n=0
        while n<60:
            q=pg.evaluate("GK.dbg.shift?GK.dbg.shift.p:9")
            if q>=9: break
            if len(F)<8 and q>=[.35,.62,.85,1.5,2.15,2.4,2.62,2.85][len(F)]: F.append(Image.open(io.BytesIO(pg.locator('#cv').screenshot())).convert('RGB').resize((384,182)))
            pg.evaluate("GK.dbg.tick(.033)"); pg.wait_for_timeout(25); n+=1
        pg.evaluate("GK.paused=0"); pg.wait_for_timeout(250); at=pg.evaluate("[GK.dbg.S.map,GK.dbg.busy]"); print(f'{m:9}-> {to:9}','ok' if at==[to,False] else f'FAIL {at}'); rows.append(F)
    s=Image.new('RGB',(384*8,182*len(rows))); [[s.paste(f,(i*384,j*182)) for i,f in enumerate(F)] for j,F in enumerate(rows)]; s.save(out+'/travel.png'); b.close()

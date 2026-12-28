# The character maker: draws hundreds of silly people, then makes one with the real buttons and walks, fights and saves as them. Run: python3 tests/me.py out/
import os, sys, json
from playwright.sync_api import sync_playwright
out=sys.argv[1]; os.makedirs(out,exist_ok=True); bad=0
def ok(n,c,x=''):
    global bad; bad+=not c; print('ok  ' if c else 'FAIL',n,x)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); err=[]
    def page(w,h,d=1):
        pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=d); pg.on('pageerror',lambda e:err.append(str(e))); pg.goto('file://'+os.getcwd()+'/index.html'); pg.wait_for_timeout(500); return pg
    pg=page(1366,768)
    r=pg.evaluate("""()=>{const G=GK,o={n:0,wide:0,tall:0,empty:0,fell:[]},solid=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0,edge=0;for(let i=3;i<d.length;i+=4)if(d[i]){n++;const x=(i>>2)%c.width,y=(i>>2)/c.width|0;if(x===0||x===c.width-1||y===0)edge++}return [n,edge]};
      const every=[...Object.values(G.me.SHAPES).map(s=>({...G.me.fresh(),...s})),...[-100,100].map(v=>({...G.me.fresh(),...Object.fromEntries(Object.keys(G.me.SLIDERS).map(k=>[k,v]))})),...Object.keys(G.me.SLIDERS).flatMap(k=>[-100,100].map(v=>({...G.me.fresh(),hat:0,[k]:v}))),...Array.from({length:140},(_,i)=>G.me.random(i%4))];
      for(const me of every){for(const back of [false,true]){const c=G.me.big(me,{back}),[n,e]=solid(c);o.n++;if(n<200)o.empty++;if(e>0)o.fell.push(['big',back,e,JSON.stringify(me)])}for(const d of 'dlur')for(const st of [0,1,2]){const s=G.me.small(me,d,st);o.n++;o.wide=Math.max(o.wide,s.img.width);o.tall=Math.max(o.tall,s.img.height);if(solid(s.img)[0]<30)o.empty++}}return o}""")
    ok(f"{r['n']} drawings, none empty, widest {r['wide']}, tallest {r['tall']}",not r['empty']); ok('nobody is cut off at the edge of the page',not r['fell'],(len(r['fell']),r['fell'][:2]))
    ok('rubbish in a save is cleaned up',pg.evaluate("()=>{const t=GK.me.tidy({skin:'red',legs:9999,hair:77,eye:'x',hat:4,belly:null});return t.skin===GK.me.fresh().skin&&t.legs===100&&t.hair===1&&t.eye===0&&t.hat===4&&t.belly===0}"))
    # the real thing, from the start screen
    pg.keyboard.press('Enter'); pg.wait_for_timeout(300); pg.click('#bNew'); pg.wait_for_selector('.mirror canvas'); pg.wait_for_timeout(400); pg.screenshot(path=out+'/maker1.png')
    pg.click('#sx'); pg.wait_for_timeout(200); ok('Back goes to the start screen',pg.locator('#bNew').is_visible() and not pg.locator('#sheet').is_visible() and pg.evaluate("GK.dbg.mode")=='title')
    pg.click('#bNew'); pg.wait_for_selector('.mirror canvas'); pg.click('[data-shape=Bobblehead]'); pg.locator('input[data-s=legs]').fill('100'); pg.click('[data-tab=Face]'); pg.click('[data-list=eye][data-v="2"]'); pg.click('[data-list=nos][data-v="5"]'); pg.wait_for_timeout(200); pg.screenshot(path=out+'/maker2.png')
    pg.click('[data-tab=Hair]'); pg.click('[data-list=hair][data-v="6"]'); pg.click('[data-dye=hairc][data-v="#58b848"]'); pg.wait_for_timeout(150); pg.screenshot(path=out+'/maker3.png'); pg.click('[data-tab=Clothes]'); pg.click('[data-list=hat][data-v="0"]'); pg.click('[data-list=top][data-v="2"]'); pg.wait_for_timeout(150); pg.screenshot(path=out+'/maker4.png')
    f=pg.evaluate("document.activeElement.dataset.list"); pg.keyboard.press('ArrowRight'); ok('arrow keys move between choices',f=='top' and pg.evaluate("document.activeElement.dataset.v")=='3')
    pg.fill('#mn','Noodle'); pg.evaluate("GK.fast=true"); pg.click('[data-a=done]'); pg.wait_for_timeout(500); s=pg.evaluate("GK.dbg.S"); ok('the game starts as them',s['me']['head']==100 and s['me']['legs']==100 and s['me']['hair']==6 and s['name']=='Noodle' and pg.evaluate("GK.dbg.mode")=='walk',s['name'])
    sv=json.loads(pg.evaluate("localStorage.getItem('glimkeeper-save-1')")); ok('and is saved',sv['me']['eye']==2); pg.wait_for_selector('#body [data-k]'); pg.locator('#body .pick').first.click(); pg.wait_for_function("GK.dbg.has('starter')"); pg.wait_for_timeout(400)
    old="()=>{const G=GK;G.fast=true;G.dbg.S={v:1,map:'saltmere',x:33,y:23,dir:'d',party:[G.make('kilnub',30)],roost:[],bag:{},shells:0,tale:{from:99},flags:{starter:1},seen:{},got:{},been:{saltmere:1},home:'roost',tide:0};G.dbg.begin();G.fast=false}"
    pg.evaluate(old); pg.wait_for_timeout(400); pg.screenshot(path=out+'/old.png'); ok('a save from before still walks about as the old keeper',not err,err[:2])
    # crowds of extremes out in the world and at the start of a fight
    from PIL import Image; import io
    W=[]; F=[]
    for i,(m,x,y,look) in enumerate([('saltmere',33,23,"G.me.SHAPES.Noodle"),('saltmere',31,26,"{...G.me.SHAPES.Bobblehead,hair:4,hat:0}"),('brass',18,27,"{...G.me.SHAPES.Meatball,hat:8}"),('marsh',60,55,"{...G.me.SHAPES.Gorilla,skin:'#4a9a58',hat:0,hair:6}"),('roost',5,5,"{...G.me.SHAPES.Clodhopper,nos:3,hair:4,hairc:'#f0702a',hat:5}"),('gale',10,7,"{...G.me.SHAPES.Tadpole,eye:2,hat:10}")]):
        pg.evaluate("([m,x,y,l,i])=>{const G=GK;G.fast=true;G.dbg.S.me=G.me.tidy(eval('('+l+')'));G.dbg.S.dir='dlur'[i%4];G.dbg.enter(m,x,y,true);G.fast=false}",[m,x,y,look,i]); pg.wait_for_timeout(450); W.append(Image.open(io.BytesIO(pg.screenshot())).convert('RGB').crop((383,134,983,634)))
        pg.evaluate("()=>{GK.odds=()=>0;GK.dbg.battle([GK.make('pennip',3)],'wild','');0}"); pg.wait_for_function("GK.dbg.scene&&GK.dbg.scene.op&&GK.dbg.scene.op.t>.95",timeout=9000); F.append(Image.open(io.BytesIO(pg.screenshot())).convert('RGB').resize((683,384),0)); pg.wait_for_function("GK.dbg.scene&&!GK.dbg.scene.op",timeout=15000); pg.wait_for_timeout(200); pg.evaluate("GK.fast=true;GK.choose({flee:1})"); pg.wait_for_function("GK.dbg.mode==='walk'",timeout=9000); pg.wait_for_timeout(100)
    for n,A,w,h in [('world',W,600,500),('fights',F,683,384)]:
        S=Image.new('RGB',(w*3,h*2)); [S.paste(q,(k%3*w,k//3*h)) for k,q in enumerate(A)]; S.save(f'{out}/{n}.png')
    # change it later, from the menu
    pg.evaluate("GK.fast=false"); pg.keyboard.press('Escape'); pg.wait_for_timeout(200); pg.locator('#list button').nth(5).click(timeout=4000); pg.wait_for_selector('#look'); pg.wait_for_timeout(200); pg.screenshot(path=out+'/keeper.png'); pg.click('#look'); pg.wait_for_selector('.mirror canvas'); pg.click('[data-a=silly]'); pg.click('[data-a=done]'); pg.wait_for_selector('#look'); ok('Change look from the menu',pg.evaluate("GK.dbg.S.me.size!==undefined")); pg.click('#sx'); pg.wait_for_timeout(200); ok('back to the menu after',pg.locator('#pause').is_visible())
    for n,w,h,d in [('phone',390,844,2),('small',1024,600,1),('wide',1920,1080,1),('land',844,390,2)]:
        q=page(w,h,d); q.keyboard.press('Enter'); q.wait_for_timeout(200); q.click('#bNew'); q.wait_for_selector('.mirror canvas'); q.click('[data-a=silly]'); q.wait_for_timeout(300); q.screenshot(path=f'{out}/maker_{n}.png'); bx=q.locator('[data-a=done]').bounding_box(); mk=q.locator('#mk').bounding_box(); ok(f'{w}x{h}: start button on screen, choices have room',bx['y']+bx['height']<=h and bx['x']>=0 and mk['height']>110,(round(bx['y']+bx['height']),round(mk['height']))); q.close()
    ok('no errors',not err,err[:3]); b.close()
print(bad,'failed'); sys.exit(bad>0)

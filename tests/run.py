# You can always run from a wild Glim, and never from another keeper. Presses the real buttons. Run: python3 tests/run.py [picture.png]
import os, sys
from playwright.sync_api import sync_playwright
bad=0
def ok(n,c,x=''):
    global bad; bad+=not c; print('ok  ' if c else 'FAIL',n,x)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(viewport={'width':1366,'height':768}); err=[]; pg.on('pageerror',lambda e:err.append(str(e))); pg.goto('file://'+os.getcwd()+'/index.html'); pg.wait_for_timeout(500)
    r=pg.evaluate("""()=>{const G=GK,out={n:0,stuck:[],keeper:0};for(const sp in G.SPECIES)for(const [kind,rank] of [['wild',''],['wild','old'],['wild','fable'],['boss','']])for(const down of [0,1]){const me=[G.make('pennip',2),G.make('kilnub',2)],B=new G.Battle({party:me,foes:[G.make(sp,60)],kind,rank});if(down){me[0].hp=0;B.mustSwap=true}B.turn({flee:1});out.n++;if(B.over!=='fled')out.stuck.push(sp+kind)}const K=new G.Battle({party:[G.make('kilnub',60)],foes:[G.make('pennip',2)],kind:'keeper'});K.turn({flee:1});out.keeper=K.over;return out}""")
    ok(f"{r['n']} wild meetings, level 2 against level 60, all escaped",not r['stuck'],r['stuck'][:5]); ok('a keeper holds you to it',r['keeper'] is None)
    pg.keyboard.press('Enter'); pg.wait_for_timeout(300)
    pg.evaluate("""()=>{const G=GK;G.fast=true;G.dbg.S={v:1,map:'gale',x:10,y:7,dir:'u',party:['kilnub','pennip'].map(s=>G.make(s,6)),roost:[],bag:{},shells:90,tale:{from:99},flags:{starter:1,sailed:1},seen:{},got:{},been:{saltmere:1},home:'roost',tide:0};G.dbg.begin();G.fast=false}"""); pg.wait_for_timeout(400)
    def fight(js,name,down=False):
        pg.evaluate(f"()=>{{window.R=null;GK.fast=true;{js}.then(r=>window.R=r);setTimeout(()=>GK.fast=false,400)}}"); pg.wait_for_function("document.querySelector('#tools button[data-t=flee]')&&!document.querySelector('#fight').classList.contains('hush')&&!!GK.choose",timeout=20000); pg.wait_for_timeout(700)
        q=pg.locator('#tools button[data-t=flee]'); return q
    for name,js in [('a wild Glim',"GK.dbg.battle([GK.make('stormantis' in GK.SPECIES?'stormantis':'griffluff',60)],'wild','')"),('an old light',"GK.dbg.battle([GK.make('leviathimble',60)],'wild','',false,'old')"),('a fable',"GK.dbg.battle([GK.make('hourhare',60)],'wild','',false,'fable')"),('Gloamaw',"GK.dbg.battle([GK.make('gloamaw',60)],'boss','Gloamaw')")]:
        q=fight(js,name); t=q.inner_text(); en=q.is_enabled()
        if name=='Gloamaw' and len(sys.argv)>1: pg.screenshot(path=sys.argv[1])
        if en: q.click()
        pg.wait_for_function("window.R",timeout=15000) if en else 0; ok(f'{name}: button says {t}, and works',en and pg.evaluate("window.R")=='fled',pg.evaluate("[window.R,GK.dbg.mode]")); pg.wait_for_timeout(300)
    # yours has fainted: the screen that asks who is next can be run from too
    q=fight("GK.dbg.battle([GK.make('griffluff',60)],'wild','')",''); pg.evaluate("GK.dbg.S.party[0].hp=1"); pg.wait_for_timeout(200)
    for _ in range(8):
        if pg.locator('#sheet [data-k=run]').count(): break
        pg.evaluate("GK.choose({guard:1})"); pg.wait_for_timeout(3500)
    pg.wait_for_selector('#sheet [data-k=run]',timeout=25000); pg.wait_for_timeout(300)
    if len(sys.argv)>1: pg.screenshot(path=sys.argv[1].replace('.png','2.png'))
    pg.keyboard.press('ArrowDown'); pg.click('#sheet [data-k=run]'); pg.wait_for_function("window.R",timeout=15000); ok('after a faint',pg.evaluate("window.R")=='fled')
    pg.evaluate("GK.dbg.S.party.forEach(m=>m.hp=GK.stats(m).hp)"); q=fight("GK.dbg.battle([GK.make('pennip',3)],'keeper','Mabry')",''); ok('another keeper: button is off',not q.is_enabled()); ok('no errors',not err,err[:2]); b.close()
print(bad,'failed'); sys.exit(bad>0)

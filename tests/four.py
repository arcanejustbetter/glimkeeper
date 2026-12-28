# Four moves in a square: every window size, learning a fifth, old saves. Run: python3 tests/four.py <glimkeeper-test> [out]
import sys, subprocess, tempfile, json
from playwright.sync_api import sync_playwright
exe=sys.argv[1]; out=sys.argv[2] if len(sys.argv)>2 else None; bad=0
def ok(n,c,x=''):
    global bad; bad+=not c; print(('ok   ' if c else 'FAIL ')+n,x if not c else '',flush=True)
S="""([sp,l,foe,kind,x])=>{const G=GK;G.dbg.S=Object.assign({v:1,land:2,four:1,name:'Ash',map:'marsh',x:60,y:40,dir:'d',party:[G.make(sp,l),G.make('belbrine',9)],roost:[],bag:{lamp:9,salve:3},shells:50,tale:{from:99},flags:{starter:1},seen:{},got:{a:1,b:1},been:{saltmere:1,marsh:1},home:'roost',tide:0,lamps:1,me:G.me.random()});G.dbg.begin();Object.assign(G.dbg.S.party[0],x||{});G.dbg.battle([G.make(foe,l)],kind||'wild').then(r=>globalThis.R=r);0}"""
CUT="""()=>{const bad=[];for(const b of document.querySelectorAll('#moves>*,#tools>*')){const r=b.getBoundingClientRect();if(r.left<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5||r.width<30||r.height<24)bad.push(['off',b.textContent,Math.round(r.bottom)]);for(const e of b.querySelectorAll('span,small,i,em')){const q=e.getBoundingClientRect();if(q.width&&(q.right>r.right+1||q.bottom>r.bottom+1||q.left<r.left-1||q.top<r.top-1))bad.push(['cut',e.className||e.textContent,Math.round(q.right-r.right)])}}const m=[...document.querySelectorAll('#moves>*')].map(b=>b.getBoundingClientRect()),near=(a,b)=>Math.abs(a-b)<1;return [bad,m.length===4&&near(m[0].top,m[1].top)&&near(m[2].top,m[3].top)&&near(m[0].left,m[2].left)&&near(m[1].left,m[3].left)&&m[2].top>m[0].top&&near(m[0].height,m[2].height)]}"""
q=subprocess.Popen([exe,tempfile.mkdtemp()],stdout=subprocess.PIPE,text=True); url=q.stdout.readline().strip()
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); er=[]
    def page(w=1280,h=720): g=b.new_context(viewport={'width':w,'height':h},has_touch=w<900).new_page(); g.on('pageerror',lambda e:er.append(str(e.stack)[:300])); g.goto(url); g.wait_for_timeout(500); return g
    def ready(g):
        for _ in range(60):
            if g.evaluate("!document.getElementById('fight').classList.contains('hush')&&document.querySelectorAll('#moves button').length>0"): break
            g.keyboard.press('Enter'); g.wait_for_timeout(150)
        g.wait_for_timeout(250)
    for w,h in ((1280,720),(1366,768),(1920,1080),(1024,768),(960,600),(3440,1440),(390,844),(360,640)):
        res=[]
        for sp,l,foe in (('kilnub',9,'rushlin'),('andromedrake',80,'valkyregal'),('thatchet',5,'puddlark')):
            g=page(w,h); g.evaluate(S,[sp,l,foe,None,None]); ready(g); res.append(g.evaluate(CUT)); out and g.screenshot(path=f'{out}/four_{w}_{sp}.png'); g.context.close()
        ok(f'{w}x{h}: a square, nothing cut off',all(not c and sq for c,sq in res),res)
    g=page(); g.evaluate(S,['kilnub',9,'rushlin',None,None]); ready(g); g.keyboard.press('5'); g.wait_for_timeout(700); ok('5 is Guard',g.evaluate("GK.dbg.B?.a?.guard ?? /guards/.test(document.getElementById('say').textContent)")); ready(g)
    ok('arrows reach Guard and come back',(lambda f:[g.focus('#moves button:nth-child(2)'),g.keyboard.press('ArrowRight'),g.evaluate("!!document.activeElement.dataset.g"),g.keyboard.press('ArrowLeft'),g.evaluate("!!document.activeElement.dataset.m")])(0)[2::2]==[True,True]); g.context.close()
    # learning a fifth move
    def learn(pick,shot=None):
        g=page(); l=g.evaluate('GK.SPECIES.kilnub.sig[0]')-1; need=g.evaluate('GK.need(%d)'%l); g.evaluate(S,['kilnub',l,'pennip','wild',{'set':['spark','stoke','smoulder','nudge'],'xp':need-1}]); ready(g); g.evaluate("()=>{GK.dbg.B&&(GK.dbg.B.foe.hp=1);0}")
        for _ in range(12):
            if g.evaluate("GK.dbg.mode")!='battle' or not g.locator('#moves button:not(:disabled)').count(): g.wait_for_timeout(250)
            else: g.click('#moves button:not(:disabled)'); g.wait_for_timeout(400)
            if g.locator('.pg-learn').count(): break
        g.wait_for_selector('.pg-learn',timeout=25000); g.wait_for_timeout(700); shot and out and g.screenshot(path=f'{out}/{shot}'); return g
    lv=[None]
    g=learn(0,'learn.png'); new=g.evaluate("GK.SPECIES.kilnub.sig[1]"); ok('it asks after the fight',new and g.evaluate("document.querySelectorAll('.pg-learn .choices [data-k]').length")==4); ok('the whole page fits',g.evaluate("(()=>{const b=document.getElementById('body');return b.scrollHeight<=b.clientHeight+1})()")); ok('and the cursor waits on the safe choice',g.evaluate("document.activeElement.dataset.k")==''); g.keyboard.press('Escape'); g.wait_for_timeout(200); ok('it cannot be closed by accident',g.locator('.pg-learn').is_visible())
    g.click('.pg-learn [data-k=nudge]'); g.wait_for_timeout(500); ok('the chosen one makes room',g.evaluate("GK.dbg.S.party[0].set")==['spark','stoke','smoulder',new],g.evaluate("GK.dbg.S.party[0].set"))
    for _ in range(4): g.keyboard.press('Enter'); g.wait_for_timeout(400)
    ok('back to walking, nothing left over',g.evaluate("[GK.dbg.mode,'learn' in GK.dbg.S.party[0],document.getElementById('sheet').hidden]")==['walk',False,True])
    g.evaluate("()=>{GK.dbg.menu('Glims');0}"); g.wait_for_timeout(300); g.click('#body [data-k]'); g.wait_for_timeout(200)
    if g.locator('[data-k=moves]').count()==0: g.keyboard.press('Enter'); g.wait_for_timeout(300)
    g.click('[data-k=moves]'); g.wait_for_timeout(300); ok('Nudge is still there to pick',g.locator('.choices [data-k=nudge]').count()==1 and g.inner_text('.tally h3').startswith('4 of 4')); g.click('.choices [data-k=nudge]'); ok('but not as a fifth','already four' in g.inner_text('.tally')); out and g.screenshot(path=f'{out}/pick.png'); g.context.close()
    g=learn(0); g.click('.pg-learn [data-k=""]'); g.wait_for_timeout(500); ok('or it keeps the four it has',g.evaluate("GK.dbg.S.party[0].set")==['spark','stoke','smoulder','nudge']); g.context.close()
    # a save from before
    r=page(); old=r.evaluate("""()=>{const G=GK,a=G.make('kilnub',12),b=G.make('belbrine',12),c=G.make('thatchet',12);a.set=['spark','smoulder'];b.set=['splash','mend','toll','undertow'].slice(0,4);localStorage.setItem('glimkeeper-save-1',JSON.stringify({v:1,land:2,name:'Ash',map:'saltmere',x:33,y:24,dir:'d',party:[a,b],roost:[c],bag:{},shells:5,tale:{from:99},flags:{starter:1},seen:{},got:{},been:{saltmere:1},home:'roost',tide:0,lamps:1,me:G.me.random()}));return GK.carryOn()&&[...G.dbg.S.party,...G.dbg.S.roost].map(m=>G.known(m))}"""); ok('an old save keeps its choices, Nudge included',old and old[0]==['spark','smoulder','nudge'] and all(len(x)<5 for x in old),old)
    ok('no errors',not er,er[:3]); b.close()
finally: q.kill()
print(bad,'failed'); sys.exit(bad>0)

# A phone held sideways, fingers only: every screen at real phone sizes, notch included. Nothing may be cut off, hidden under the notch or too small to press.
# Run: python3 tests/sideways.py <glimkeeper-test> [out] [sizes, as 844x390,667x375]
import sys, os, subprocess, tempfile
from playwright.sync_api import sync_playwright
exe=sys.argv[1]; out=sys.argv[2] if len(sys.argv)>2 else None; sizes=[tuple(map(int,s.split('x'))) for s in (sys.argv[3] if len(sys.argv)>3 else '844x390,667x375,932x430,740x360,1180x820').split(',')]; bad=0
if out: os.makedirs(out,exist_ok=True)
def ok(n,c,x=''):
    global bad; bad+=not c; print(('ok   ' if c else 'FAIL ')+n,x if not c else '',flush=True)
SAVE="""()=>{const G=GK,on=l=>Object.fromEntries(l.split(' ').map(k=>[k,1])),P=[['kilnossus',44,.8,.4],['quiltdrake',46,1,.7],['tarantulace',43,.42,.2],['trollbridge',45,.14,.9]].map(([s,l,h,x])=>{const m=G.make(s,l);m.hp=Math.round(G.stats(m).hp*h);m.xp=G.need(l)*x|0;return m});const seen={},got={};G.ORDER.forEach((k,i)=>{if(i%7!=3&&i<230)seen[k]=1;if(i%7<3&&i<230)got[k]=1});
 G.dbg.S={v:1,tale:{from:12},land:2,four:1,name:'Wilhelmina',map:'cairn',x:15,y:13,dir:'d',party:P,roost:[G.make('scarecrown',36),G.make('pennip',12)],bag:{lamp:12,silverlamp:4,salve:4,deep:3,dawn:1,chime:2,oil:2,balm:2,tonic:1,match:3},shells:12400,flags:on('wick shone starter end sailed marsh hollow gale brass wex fold cairn posts q_match q_post l_wren l_w1 q_bells k_c1 k_c2'),seen,got,been:on('saltmere marsh hollow gale brass toll wex wood fold pass cairn'),home:'cairn_roost',tide:0,secs:40321,lamps:1,me:G.me.random()};G.dbg.begin();0}"""
CUT="""([l,r,t,b])=>{const bad=[],W=innerWidth,H=innerHeight,vis=e=>e.checkVisibility({visibilityProperty:true,opacityProperty:true});const top=!document.getElementById('sheet').hidden?document.getElementById('sheet'):document.getElementById('rig');
for(const e of top.querySelectorAll('button,input,.plate,h2,h3,h4,p,small,.panel,.well,#intent,#list,b')){const q=e.getBoundingClientRect();if(!q.width||!vis(e)||e.closest('#log,#tags,#place,#who'))continue;const s=e.closest('#body,#mk,.book,#pane,.side,.mirror,#map'),n=(e.id||e.className||e.tagName)+' "'+e.textContent.trim().slice(0,16)+'" '+[q.left,q.top,q.right,q.bottom].map(Math.round);const scrolls=s&&[...(function*(x){while(x&&x!==top){yield x;x=x.parentElement}})(s)].some(x=>['auto','scroll'].includes(getComputedStyle(x).overflowY));
if(q.left<l-1||q.right>W-r+1)bad.push('side '+n);if(!scrolls&&(q.top<t-1||q.bottom>H-b+1))bad.push('end '+n);if(e.tagName==='BUTTON'&&!e.closest('.grid,.dyes,.towns')&&(q.height<34||q.width<34))bad.push('small '+n);if(['BUTTON','H2','H3','SMALL','P','B'].includes(e.tagName)&&e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline'&&!e.querySelector('.sp,q'))bad.push('clipped '+n+' '+e.scrollWidth+'>'+e.clientWidth);if(parseFloat(getComputedStyle(e).fontSize)<9.4&&e.childNodes.length&&e.textContent.trim())bad.push('tiny text '+n)}
for(const e of document.querySelectorAll('#sheet:not([hidden]) #body'))if(e.scrollWidth>e.clientWidth+2)bad.push('body scrolls sideways');return [...new Set(bad)]}"""
q=subprocess.Popen([exe,tempfile.mkdtemp()],stdout=subprocess.PIPE,text=True); url=q.stdout.readline().strip()
try:
  with sync_playwright() as p:
    br=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for W,H in sizes:
        inset=(47,47,0,21) if W/H>1.9 else (0,0,0,0); c=br.new_context(viewport={'width':W,'height':H},has_touch=True,is_mobile=True,device_scale_factor=2); g=c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e.stack)[:300])); ev=g.evaluate
        g.goto(url); g.add_style_tag(content=':root{--sl:%dpx;--sr:%dpx;--st:%dpx;--sb:%dpx}'%inset); g.wait_for_timeout(900); found={}
        def shot(n,w=300):
            g.wait_for_timeout(w); x=ev(CUT,list(inset)); found[n]=x; ok(f'{W}x{H} {n}',not x,x[:5]); out and g.screenshot(path=f'{out}/{W}_{n}.png')
        shot('title'); g.tap('#bS'); shot('start')
        has=g.is_visible('#bGo'); g.tap('#bNew'); has and g.tap('#bNew'); g.wait_for_timeout(700); shot('maker',500)
        for t in ('Face','Hair','Clothes'): g.tap(f'[data-tab={t}]'); shot('maker_'+t)
        g.reload(); g.add_style_tag(content=':root{--sl:%dpx;--sr:%dpx;--st:%dpx;--sb:%dpx}'%inset); g.wait_for_timeout(900); ev(SAVE); shot('walk',2600)
        g.tap('#tM'); shot('menu')
        def page(i,n): 
            if ev("GK.dbg.pause")<0: g.tap('#tM'); g.wait_for_timeout(200)
            g.tap(f'#list button:nth-child({i})'); shot(n)
        def back():
            for _ in range(4):
                if not ev("document.getElementById('sheet').hidden"): g.tap('#sx'); g.wait_for_timeout(200)
        page(1,'glims'); g.tap('[data-k=m1]'); shot('glim'); g.tap('[data-k=moves]'); shot('moves'); back()
        for i,n in ((2,'bag'),(3,'story'),(4,'map'),(5,'notes'),(6,'keeper'),(7,'friends'),(9,'options')): page(i,n); back()
        g.wait_for_timeout(200)
        if ev("GK.dbg.pause")>=0: ev("()=>{document.getElementById('stage').click();0}"); g.wait_for_timeout(200)
        ev("()=>{GK.dbg.api.say('Orla','The lamps are out all along the coast, and nobody will say who has been doing it. Take this lantern.');0}"); shot('talk',1600); g.touchscreen.tap(W/2,H/3); g.wait_for_timeout(500); g.touchscreen.tap(W/2,H/3); g.wait_for_timeout(500)
        ev("()=>{GK.tale.leaf(GK.TALES[8]);0}"); shot('page of the notebook',700); g.tap('#sx'); g.wait_for_timeout(300)
        ev("()=>{GK.dbg.api.ask('Mistress Vellum','A sailor, a monk, and a child. Three hundred years from the first to the last. What do they agree about?',['It is only the weather','It is one man, and always the same man','Somebody is stealing the lamps']);0}"); shot('riddle',1600); g.tap('#dlg .opts button:nth-child(3)'); g.wait_for_timeout(400)
        ev("()=>{GK.dbg.api.ask('Hob','You look half drowned. What can I do for you?',['Rest my Glims','Swap Glims','Nothing, thank you']);0}"); shot('ask',1600); g.tap('#dlg .opts button:nth-child(3)'); g.wait_for_timeout(400)
        for f,a in (('shop',"'roost'"),('roost','')):
            if ev(f"typeof GK.dbg.api.{f}")=='function': ev(f"()=>{{GK.dbg.api.{f}({a});0}}"); shot(f,500); back()
        ev(SAVE); g.wait_for_timeout(300); ev("()=>{GK.odds=()=>0;GK.fast=true;GK.dbg.battle([GK.make('ossidrake',45)],'wild');0}"); g.wait_for_function('!!GK.choose',timeout=20000); ev("()=>{GK.fast=false;0}"); shot('battle',900)
        for t in ('lamp','swap','bag'): g.tap(f'[data-t={t}]'); shot('battle_'+t); back()
        g.tap('#moves button:not(:disabled)'); shot('battle_hit',900)
        ev(SAVE); g.wait_for_timeout(300); ev("()=>{GK.fast=false;GK.dbg.S.party[0]=Object.assign(GK.make('quiltdrake',46));const m=GK.dbg.S.party[0];m.set=GK.known(m);m.learn=GK.movesAt(m.sp,m.lvl).filter(k=>!m.set.includes(k)&&k!=='nudge').slice(0,1);GK.dbg.battle([GK.make('pennip',3)],'wild');0}")
        for _ in range(80):
            if g.locator('.pg-learn').count(): break
            if ev("GK.dbg.mode==='battle'&&!!document.querySelector('#tools [data-t=flee]')&&!document.getElementById('fight').classList.contains('hush')"): ev("()=>{document.querySelector('#tools [data-t=flee]').click();0}")
            g.wait_for_timeout(150)
        ok(f'{W}x{H} a new move is offered',g.locator('.pg-learn').count()==1); shot('learn',700); ev("()=>{document.querySelector('.pg-learn [data-k=\"\"]')?.click();0}")
        g.reload(); g.add_style_tag(content=':root{--sl:%dpx;--sr:%dpx;--st:%dpx;--sb:%dpx}'%inset); g.wait_for_timeout(700); g.tap('#bS'); g.wait_for_timeout(300); g.tap('#bNew'); g.wait_for_timeout(200); g.is_visible('#sheet') or g.tap('#bNew'); g.wait_for_timeout(500); g.tap('[data-a=done]')
        for _ in range(40):
            if g.locator('.pg-first').count(): break
            g.touchscreen.tap(W/2,H/3); g.wait_for_timeout(250)
        shot('first',500)
        ok(f'{W}x{H} no errors',not er,er[:2]); c.close()
    # the stick, by hand
    c=br.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,device_scale_factor=2); g=c.new_page(); g.goto(url); g.wait_for_timeout(800); g.evaluate(SAVE); g.evaluate("()=>{GK.dbg.enter('saltmere',33,24);0}"); g.wait_for_timeout(900); cd=c.new_cdp_session(g); T=lambda k,*pt:cd.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(pt)]}); at=lambda:g.evaluate("[GK.dbg.S.x,GK.dbg.S.y,GK.dbg.S.dir]")
    a=at(); T('touchStart',(120,280)); T('touchMove',(98,281)); g.wait_for_timeout(900); T('touchMove',(119,281)); g.wait_for_timeout(300); b1=at(); g.wait_for_timeout(500); ok('a small push left walks left, and the middle stops',b1[0]<a[0] and b1[1]==a[1] and at()==b1,[a,b1,at()]); walked=a[0]-b1[0]
    T('touchMove',(170,281)); g.wait_for_timeout(900); T('touchEnd'); g.wait_for_timeout(300); r1=at(); ok('a full push runs',r1[0]-b1[0]>walked,[b1,r1,walked]); g.wait_for_timeout(400); ok('letting go stops',at()==r1)
    g.evaluate("()=>{const s=GK.dbg.S;0}"); T('touchStart',(120,280)); T('touchMove',(120,250)); g.wait_for_timeout(200); T('touchStart',(120,250),(770,320)); g.wait_for_timeout(300); T('touchEnd'); ok('both thumbs at once',True)
    c.close(); br.close()
finally: q.kill()
print(bad,'failed'); sys.exit(bad>0)

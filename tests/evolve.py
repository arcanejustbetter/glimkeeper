# Growing up: does it wait until the fight is over, play right through, show the numbers, skip when asked, and keep up? Run: python3 tests/evolve.py [out]
import os, sys, http.server, threading, functools
from playwright.sync_api import sync_playwright
bad=0; out=sys.argv[1] if len(sys.argv)>1 else None
def ok(n,v,x=''):
    global bad; bad+=not v; print('ok  ' if v else 'FAIL',n,x)
SET="""([l,foes,kind])=>{const G=GK;const P=l.map(([sp,lv,hp])=>{const m=G.make(sp,lv);m.xp=G.need(lv)-1;if(hp===0)m.hp=0;return m});G.dbg.S={v:1,land:2,name:'Ash',map:'gale',x:43,y:10,dir:'d',party:P,roost:[],bag:{lamp:3},shells:0,tale:{from:99},flags:{starter:1},seen:{},got:{},been:{},home:'roost',tide:0};for(const c of G.CAPS)G.dbg.S.flags[c[0]]=1;G.dbg.begin();G.odds=()=>0;G.fast=true;window.log=[];if(!window.t0){window.t0=G.evolve;G.evolve=o=>{const e=(window.E=t0(o)),d=e.draw;log.push([o.from,o.to,!!G.dbg.B&&!G.dbg.B.over]);window.ms=[];e.draw=(...a)=>{const t=performance.now();d(...a);ms.push(performance.now()-t)};return e}}window.R=0;G.dbg.battle(foes.map(([s,v])=>G.make(s,v)),kind,'Test').then(r=>window.R=r);0}"""
HIT="()=>{const B=GK.dbg.B;B.foes.forEach(f=>f.hp=Math.min(f.hp,1));B.ally.hp=GK.stats(B.ally).hp;GK.fast=false;GK.dbg.S.quick=1;const c=GK.choose;GK.choose=null;c({move:'nudge'})}"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); err=[]
    def page(w,h,d=1,**k): pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=d,**k); pg.on('pageerror',lambda e:err.append(str(e.stack)[:300])); pg.goto('file://'+os.getcwd()+'/index.html'); pg.wait_for_timeout(700); return pg
    pg=page(1366,768); ev=pg.evaluate; mode=lambda:ev("GK.dbg.mode")
    # two foes: it must not change until both are down
    ev(SET,[[['kilnub',11],['tussvole',15]],[['pennip',6],['pennip',6]],'keeper']); pg.wait_for_function('!!GK.choose'); ev(HIT); pg.wait_for_function('!!GK.choose',timeout=30000); ok('still itself with the fight half won',ev("GK.dbg.S.party[0].sp")=='kilnub' and ev("GK.dbg.S.party[0].lvl")>=12 and mode()=='battle',ev("GK.dbg.S.party.map(m=>m.sp+m.lvl)"))
    ev(HIT); pg.wait_for_function("window.log.length==1",timeout=30000); ok('it starts once the fight is over',mode()=='evolve' and ev("log[0]")[:2]==['kilnub','kilnarch'] and not ev("log[0][2]")); ok('its own music',ev("GK.audio.state().song")=='evolve'); pg.wait_for_function("E.t>4"); ok('the battle controls are gone',not pg.is_visible('#fight') and not pg.is_visible('#pf')); f0=ev("[ms.length,performance.now()]"); pg.wait_for_timeout(1500); f1=ev("[ms.length,performance.now()]"); ok('and it moves smoothly',(f1[0]-f0[0])/(f1[1]-f0[1])*1000>30,f"{(f1[0]-f0[0])/(f1[1]-f0[1])*1000:.0f} frames a second")
    pg.wait_for_selector('#grown',timeout=20000); ok('fanfare',ev("GK.audio.state().song")=='grown'); pg.wait_for_timeout(1400); t=pg.inner_text('#grown'); ok('the card says who and how much',all(x in t for x in ['Kilnarch','Health','+']),t.replace('\n',' ')); ok('inside the window',ev("()=>{const r=document.getElementById('grown').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight}")); 
    for _ in range(12):
        if ev("log.length")>1: break
        pg.keyboard.press('Enter'); pg.wait_for_timeout(350)
    ok('the second one follows',ev("log.length")==2 and ev("log[1][0]")=='tussvole'); pg.wait_for_function("E.t>1.5"); pg.keyboard.press('Enter'); pg.wait_for_timeout(120); ok('one press only asks','skip' in pg.inner_text('#dlg') and ev("E.t")<3); pg.keyboard.press('Enter'); pg.wait_for_timeout(150); ok('two presses skip',ev("E.t")>7,ev("E.t"))
    for _ in range(30):
        if ev("!!window.R"): break
        pg.keyboard.press('Enter'); pg.wait_for_timeout(350)
    pg.wait_for_timeout(700); ok('back on the road',mode()=='walk' and ev("R")=='win' and not pg.is_visible('#grown') and not pg.is_visible('#dlg'),(mode(),ev("R"))); ok('both grown, and in the notes',ev("GK.dbg.S.party.map(m=>m.sp)")==['kilnarch','grovole'] and ev("!!GK.dbg.S.got.grovole")); x=ev("GK.dbg.S.x"); [(pg.keyboard.down(k),pg.wait_for_timeout(400),pg.keyboard.up(k)) for k in 'da' if ev("GK.dbg.S.x")==x]; ok('and you can walk',ev("GK.dbg.S.x")!=x,(x,ev("GK.dbg.S.x")))
    # an old save with somebody who should have changed long ago, dimmed, twice over
    ev(SET,[[['kilnossus',40],['kilnub',35,0]],[['pennip',20]],'wild']); pg.wait_for_function('!!GK.choose'); ev(HIT); pg.wait_for_function("window.log.length==1",timeout=30000); ev("GK.fast=false"); 
    for _ in range(60):
        if ev("!!window.R"): break
        ev("()=>{if(window.E)E.t=Math.max(E.t,E.T.reveal)}") if mode()=='evolve' else 0; pg.keyboard.press('Enter'); pg.wait_for_timeout(250)
    ok('two steps at once, still dimmed',ev("log.map(l=>l[1])")==['kilnarch','kilnossus'] and ev("GK.dbg.S.party[1].hp")==0,ev("log"))
    ev(SET,[[['kilnub',11]],[['pennip',6]],'wild']); pg.wait_for_function('!!GK.choose'); ev("GK.choose({flee:1})"); pg.wait_for_function("!!window.R"); ok('running away changes nobody',ev("GK.dbg.S.party[0].sp")=='kilnub'); pg.close()
    for w,h,d,cpu,k in [(1920,1080,1,1,{}),(1920,1080,1,3,{}),(2560,1300,1,2,{}),(3440,1440,1,1,{}),(390,844,3,3,dict(has_touch=True,is_mobile=True)),(360,640,2,1,dict(has_touch=True,is_mobile=True))]:
        pg=page(w,h,d,**k); ev=pg.evaluate; ev(SET,[[['mimichest',51]],[['pennip',36]],'wild']); pg.wait_for_function('!!GK.choose'); ev(HIT); pg.wait_for_function("!!window.E",timeout=30000); cl=pg.context.new_cdp_session(pg); cl.send('Emulation.setCPUThrottlingRate',{'rate':cpu}); pg.wait_for_function("E.t>3",timeout=60000); ev("ms.length=0"); pg.wait_for_timeout(2500); q=ev("()=>{const a=ms.slice().sort((x,y)=>x-y);return [a[a.length>>1],a[a.length*.95|0]]}"); cl.send('Emulation.setCPUThrottlingRate',{'rate':1})
        if out: pg.screenshot(path=f'{out}/e{w}x{h}.png')
        ev("E.t=Math.max(E.t,E.T.burst)"); pg.wait_for_selector('#grown',timeout=20000); pg.wait_for_timeout(1800); r=ev("()=>{const r=document.getElementById('grown').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight}"); ok(f'{w}x{h} at 1/{cpu} speed: {q[0]:.1f} ms a frame, {q[1]:.1f} at worst, card fits',q[0]<14 and r)
        if out: pg.screenshot(path=f'{out}/g{w}x{h}.png')
        pg.close()
    c=b.new_context(viewport={'width':1366,'height':768},reduced_motion='reduce'); pg=c.new_page(); pg.on('pageerror',lambda e:err.append(str(e.stack)[:300])); pg.goto('file://'+os.getcwd()+'/index.html'); pg.wait_for_timeout(700); pg.evaluate(SET,[[['kilnub',11]],[['pennip',6]],'wild']); pg.wait_for_function('!!GK.choose'); pg.evaluate(HIT); pg.wait_for_selector('#grown',timeout=40000); ok('a calm version for people who ask for less motion',pg.evaluate("E.T.reveal")<2)
    ok('no errors',not err,err[:3]); b.close()
print(bad,'failed'); sys.exit(bad>0)

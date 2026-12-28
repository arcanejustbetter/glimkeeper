# Radiant forms in the real game, on a computer and on a phone held sideways: the stones are sold, found and won, the button is there when it should be and only then,
# the form lasts the fight and no longer, nothing is cut off, wardens do it too. python3 tests/radiant.py
import http.server, threading, functools
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    def end_headers(self): self.send_header('Access-Control-Allow-Origin','*'); super().end_headers()
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.')); threading.Thread(target=srv.serve_forever,daemon=True).start()
FONT=''.join("@font-face{font-family:'Jersey %d';src:url(http://127.0.0.1:%d/desktop/web/fonts/jersey-%d-latin-400-normal.woff2)}"%(n,srv.server_port,n) for n in (10,20))
bad=0
def ok(n,v,x=''):
    global bad; print('ok  ' if v else 'FAIL',n,x if not v else ''); bad+=not v
SET="""([lv,wick])=>{const G=GK;G.fast=true;G.odds=()=>0;const s={v:1,map:'saltmere',x:33,y:23,dir:'d',party:['kilnossus','dolmenox','leonova'].map(k=>G.make(k,lv)),roost:[],bag:{lamp:5,...(wick?{stone_kilnossus:1}:{})},shells:0,flags:{starter:1},seen:{},got:{},been:{saltmere:1},home:'roost',tide:0,lamps:1,land:2,four:1,types:3,tale:{from:G.TALES.length}};localStorage.setItem('glimkeeper-save-1',JSON.stringify(s));G.carryOn();}"""
CUT="""()=>[...document.querySelectorAll('#fight button,#fight button span,#fight button i')].filter(e=>e.offsetParent&&getComputedStyle(e).display!=='none').filter(e=>{const r=e.getBoundingClientRect();return r.right>innerWidth+1||r.bottom>innerHeight+1||r.left<-1||(e.tagName!=='I'&&e.scrollWidth>e.clientWidth+2)}).map(e=>e.className+':'+e.textContent.slice(0,24))"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for name,W,H,touch in (('pc',1280,720,False),('phone',740,360,True),('small pc',1024,600,False),('upright',390,844,True)):
        c=b.new_context(viewport={'width':W,'height':H},has_touch=touch,is_mobile=touch); pg=c.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(e.stack[:400])); pg.route('**/css2?*',lambda r:r.fulfill(content_type='text/css',body=FONT)); pg.goto(f'http://127.0.0.1:{srv.server_port}/'); pg.wait_for_timeout(500)
        ev=pg.evaluate; sp=lambda:ev("GK.dbg.S.party.map(m=>m.sp).join()")
        has=lambda:ev("!!document.querySelector('[data-t=shine]')")
        ev(SET,[70,0]); pg.wait_for_timeout(200)
        ev("()=>{GK.dbg.battle([GK.make('dolmenox',70)],'wild','')}"); pg.wait_for_timeout(300); ok(name+': no stone, no button',not has()); ev("GK.choose({flee:1})"); pg.wait_for_timeout(300)
        ev("()=>{const s=JSON.parse(localStorage.getItem('glimkeeper-save-1'));s.flags.wick=1;s.bag.everwick=1;s.flags.k_fennimore=1;localStorage.setItem('glimkeeper-save-1',JSON.stringify(s));GK.carryOn()}"); pg.wait_for_timeout(200)
        ok(name+': the old wick is gone, a beaten warden has paid up',ev("!GK.dbg.S.flags.wick&&!GK.dbg.S.bag.everwick&&GK.dbg.S.bag.stone_panthorn===1"))
        # Garnet: too dear, then bought, then not twice
        ev(SET,[70,0]); pg.wait_for_timeout(200); ev("()=>{GK.dbg.S.shells=2500;for(const k of GK.ORDER)GK.dbg.S.seen[k]=1;window.DONE=0;GK.dbg.api.stones().then(()=>{window.DONE=1})}"); pg.wait_for_timeout(500)
        ok(name+': all 40 are there',ev("document.querySelectorAll('.pg-stones .ware').length")==40); ok(name+': yours come first',ev("document.querySelector('.pg-stones [data-k]').dataset.k")in('stone_kilnossus','stone_leonova')); ok(name+': the dear ones wait',ev("document.querySelector('[data-k=stone_leonova]').disabled"))
        cut=ev("()=>[...document.querySelectorAll('.pg-stones .ware *')].filter(e=>e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline'||e.getBoundingClientRect().right>innerWidth+1).map(e=>e.className+e.textContent.slice(0,20)).slice(0,4)"); ok(name+': the shop fits',not cut,cut)
        pg.click('[data-k=stone_kilnossus]'); pg.wait_for_timeout(300); ok(name+': bought',ev("[GK.dbg.S.shells,GK.dbg.S.bag.stone_kilnossus,window.DONE].join()")=='500,1,1',ev("[GK.dbg.S.shells,GK.dbg.S.bag.stone_kilnossus,window.DONE].join()"))
        ev(SET,[44,1]); ev("()=>{GK.dbg.battle([GK.make('dolmenox',44)],'wild','')}"); pg.wait_for_timeout(300); ok(name+': too young, no button',not has()); ev("GK.choose({flee:1})"); pg.wait_for_timeout(300)
        ev(SET,[70,1]); ev("()=>{GK.dbg.battle([GK.make('dolmenox',70),GK.make('dolmenox',70)],'keeper','Somebody')}"); pg.wait_for_timeout(400); ok(name+': the button is there',has())
        cut=ev(CUT); ok(name+': nothing cut off',not cut,cut)
        pg.click('[data-t=shine]'); pg.wait_for_timeout(150); ok(name+': its big move shows',ev("document.querySelectorAll('#moves .lit').length")==1); cut=ev(CUT); ok(name+': nothing cut off, lit',not cut,cut)
        ok(name+': nothing has happened yet',sp()=='kilnossus,dolmenox,leonova'); pg.click('[data-t=shine]'); pg.wait_for_timeout(120); ok(name+': it can be put back',ev("document.querySelectorAll('#moves .lit').length")==0); pg.click('[data-t=shine]'); pg.wait_for_timeout(120)
        pg.click('#moves button:not(:disabled)'); pg.wait_for_timeout(300); ok(name+': it changes',sp()=='r_kilnossus,dolmenox,leonova',sp()); ok(name+': no second one',not has()); ok(name+': the plate says so',ev("document.getElementById('pa').classList.contains('radiant')"))
        ok(name+': a save in the middle is left alone',ev("JSON.parse(localStorage.getItem('glimkeeper-save-1')).party[0].sp")=='kilnossus')
        ev("GK.choose({swap:2})"); pg.wait_for_timeout(300); ok(name+': stays that way on the bench',sp().startswith('r_kilnossus')); ok(name+': the next one cannot',not has()); ev("()=>{for(const m of GK.dbg.B.foes)m.hp=1;GK.dbg.B.a.glow=5}")
        for _ in range(8):
            if ev("GK.dbg.mode")!='battle': break
            ev("()=>{const B=GK.dbg.B;if(!B)return;if(B.mustSwap)return GK.choose({swap:B.party.findIndex((m,i)=>i!==B.ai&&m.hp>0)});GK.choose({move:GK.known(B.ally).find(k=>GK.MOVES[k].pow&&GK.MOVES[k].cost<=B.a.glow&&GK.punch(B.ally.sp,k,B.foe.sp))})}"); pg.wait_for_timeout(250)
        ok(name+': back to itself afterwards',ev("GK.dbg.mode")=='walk' and sp()=='kilnossus,dolmenox,leonova' and not ev("GK.dbg.S.party.some(m=>m.lit||m.set?.some(k=>k.startsWith('sig_r_')))"),sp())
        ev("()=>{const s=JSON.parse(localStorage.getItem('glimkeeper-save-1'));GK.kindle(s.party[0]);localStorage.setItem('glimkeeper-save-1',JSON.stringify(s));GK.carryOn()}"); pg.wait_for_timeout(200); ok(name+': a save caught halfway is put right',sp().startswith('kilnossus'),sp())
        for k,z in (('fenrisk',5000),('parasable',5000)): # the old lights and the fables have one as well, and it is dearer
            ev(SET,[70,0]); ev("([k])=>{const S=GK.dbg.S;S.bag['stone_'+k]=1;S.party[0]=GK.make(k,70);GK.dbg.battle([GK.make('dolmenox',70)],'keeper','Somebody')}",[k]); pg.wait_for_timeout(400); pg.click('[data-t=shine]'); pg.wait_for_timeout(120); cut=ev(CUT); ok(f'{name}: {k}, nothing cut off',not cut,cut); pg.click('#moves button:not(:disabled)'); pg.wait_for_timeout(300)
            ok(f'{name}: {k} changes',sp().startswith('r_'+k),sp()); ok(f'{name}: its stone costs {z}',ev("k=>GK.ITEMS['stone_'+k].price",k)==z); ev("()=>{for(let i=0;i<40&&GK.dbg.mode==='battle';i++){const B=GK.dbg.B;B.foe.hp=1;B.a.glow=5;break}}"); ev("()=>GK.choose({move:GK.known(GK.dbg.B.ally).find(q=>GK.MOVES[q].pow&&GK.punch(GK.dbg.B.ally.sp,q,GK.dbg.B.foe.sp))})"); pg.wait_for_timeout(500); ok(f'{name}: {k} is itself afterwards',ev("GK.dbg.mode")=='walk' and sp().startswith(k),sp())
        if name=='pc':
            ev(SET,[80,0]); ev("()=>{GK.dbg.battle(GK.PEOPLE.find(p=>p.id==='porter').team.slice(4,5).map(q=>GK.make(...q)),'keeper','The Night Porter',true)}"); pg.wait_for_timeout(300); seen=False
            for _ in range(3): 
                if ev("GK.dbg.mode")!='battle' or ev("!!GK.dbg.B?.mustSwap"): break
                ev("GK.choose({guard:1})"); pg.wait_for_timeout(250); seen=seen or ev("GK.dbg.B?.foe.sp")=='r_leonova'
            ok('a warden does it too',seen)
        ok(name+': no errors',not errs,errs); c.close()
    b.close()
print('radiant:','clean' if not bad else f'{bad} problems'); raise SystemExit(bad>0)

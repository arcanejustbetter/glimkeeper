# The whole menu by keyboard alone: does the cursor always have somewhere to be, and does Back always go back? Run: python3 tests/keys.py
import os, sys
from playwright.sync_api import sync_playwright
bad=0
def ok(n,v,x=''):
    global bad; bad+=not v; print('ok  ' if v else 'FAIL',n,x)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(viewport={'width':1366,'height':768}); err=[]; pg.on('pageerror',lambda e:err.append(str(e.stack)[:300])); pg.goto('file://'+os.getcwd()+'/index.html'); pg.wait_for_timeout(700); ev=pg.evaluate
    def k(*a):
        for x in a: pg.keyboard.press(x); pg.wait_for_timeout(60)
    on=lambda:ev("()=>{const a=document.activeElement;return a.dataset.k||a.id||a.dataset.m||a.dataset.t||a.tagName}"); st=lambda:pg.inner_text('#st')
    ev("""()=>{const G=GK;G.dbg.S={v:1,name:'Ash',map:'saltmere',x:33,y:23,dir:'d',party:['kilnossus','quiltdrake','tarantulace'].map(s=>G.make(s,30)),roost:[G.make('pennip',5)],bag:{lamp:9,salve:3,oil:1},shells:500,tale:{from:99},flags:{starter:1},seen:{kilnub:1,pennip:1},got:{kilnub:1},been:{saltmere:1},home:'roost',tide:0};G.dbg.S.party[1].hp=5;G.dbg.begin()}"""); pg.wait_for_timeout(1200)
    k('Escape','Enter'); ok('Glims opens with the cursor on the first',on()=='m0' and st()=='Glims',on()); k('ArrowDown'); ok('down goes to the second',on()=='m1',on()); ok('and the big picture follows',"Quiltdrake" in pg.inner_text('#big')); k('Enter'); ok('Enter opens it',st()=='Quiltdrake'); k('Enter'); ok('and Enter opens its moves',"moves" in st(),st()); a=on(); k('Enter'); ok('the cursor stays put after a pick',on()==a,(a,on())); k('Escape'); ok('back to the creature',st()=='Quiltdrake'); k('Escape'); ok('back to the team, on the same one',on()=='m1',on())
    k('e'); ok('E turns to the bag',st()=='Bag',st()); k('ArrowDown'); ok('on the salve',on()=='salve',on()); k('Enter'); ok('asks who for','who for' in st(),(st(),on())); ok('only the hurt one can be picked',on()=='1',on()); k('Enter'); ok('it is healed',ev("GK.dbg.S.party[1].hp")>5 and ev("GK.dbg.S.bag.salve")==2); ok('back in the bag on the salve',st()=='Bag' and on()=='salve',(st(),on()))
    for t in ['Story','Map','Field notes','Ash','Friends','Options','Glims']: k('e'); ok('E: '+t,st()==t,(st(),on()))
    k('q'); ok('Q goes back round',st()=='Options'); s0=ev("!!GK.dbg.S.quick"); k('ArrowDown','Enter'); ok('an option flips and keeps the cursor',ev("!!GK.dbg.S.quick")!=s0 and on()=='quick',on()); k('Enter'); k('Escape'); ok('Escape lands on the same line of the menu',ev("GK.dbg.pause")==8,ev("GK.dbg.pause"))
    pg.mouse.move(300,300); pg.locator('#list button').nth(4).hover(); ok('the mouse moves the same cursor',ev("GK.dbg.pause")==4); k('Enter'); k('ArrowRight','ArrowDown','ArrowRight'); ok('notes: the page follows the cursor',len(on())>2 and ev("document.getElementById('pane').dataset.of")==on(),(on(),ev("document.getElementById('pane').dataset.of"))); k('Escape','Escape')
    ok('all the way out',ev("GK.dbg.pause")==-1 and not pg.is_visible('#sheet')); ev("()=>{GK.dbg.api.shop('roost');0}"); pg.wait_for_timeout(200); n=ev("GK.dbg.S.shells"); k('Enter'); ok('shop: Enter buys one',ev("GK.dbg.S.shells")<n and ev("GK.dbg.S.bag.lamp")==10,(n,ev("GK.dbg.S.shells"))); k('Escape')
    ev("()=>{GK.dbg.api.roost();0}"); pg.wait_for_timeout(200); k('ArrowRight'); ok('roost: right goes to the resting ones',on()=='r0',on()); k('Enter'); ok('and takes it along',ev("GK.dbg.S.party.length")==4 and ev("GK.dbg.S.roost.length")==0); k('Escape')
    ev("()=>{GK.odds=()=>0;GK.fast=true;GK.dbg.battle([GK.make('pennip',30)],'wild');0}"); pg.wait_for_function('!!GK.choose'); ev("GK.fast=false"); pg.wait_for_timeout(300); ok('battle: cursor on a move',on() in ev("GK.known(GK.dbg.B.ally)"),on()); k('ArrowRight','ArrowRight','ArrowRight'); ok('right reaches the tools',on() in ('lamp','bag','swap','flee'),on()); ev("()=>document.querySelector('[data-t=lamp]').focus()"); k('Enter'); ok('lamps open on a lamp',on()=='lamp' and pg.is_visible('.odds'),on()); k('Escape'); ok('and close back to the moves',on() in ev("GK.known(GK.dbg.B.ally)"),on())
    r=ev("()=>{const o=[];for(const n of document.querySelectorAll('#fight button,.plate,#intent')){const r=n.getBoundingClientRect();if(r.width&&(r.right>innerWidth||r.bottom>innerHeight||r.left<0||r.top<0))o.push(n.className||n.id)}return o}"); ok('nothing in the battle is off the screen',not r,r)
    ok('no errors',not err,err[:2]); b.close()
print(bad,'failed'); sys.exit(bad>0)

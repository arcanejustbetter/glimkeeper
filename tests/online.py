# The desktop program played online for real: several copies, a meeting server on this machine, and direct connections between them.
# Run: python3 tests/online.py <glimkeeper-test> <folder with node_modules/.bin/peerjs> [out]
import os, sys, subprocess, tempfile, time
from playwright.sync_api import sync_playwright
exe,pj=sys.argv[1:3]; out=sys.argv[3] if len(sys.argv)>3 else None; bad=0
def ok(n,v,x=''):
    global bad; bad+=not v; print('ok  ' if v else 'FAIL',n,x,flush=True)
SET="""([name,map,x,y])=>{const G=GK;G.dbg.S={v:1,land:2,name,map,x,y,dir:'d',party:[G.make('kilnossus',40)],roost:[],bag:{lamp:9},shells:50,tale:{from:99},flags:{starter:1,end:1},seen:{},got:{},been:{saltmere:1,marsh:1},home:'roost',tide:0,lamps:1,me:G.me.random(true)};G.dbg.begin();G.online.server={host:'127.0.0.1',port:9123,path:'/',secure:false,config:{iceServers:[]}};0}"""
srv=subprocess.Popen([pj+'/node_modules/.bin/peerjs','--port','9123','--path','/','--host','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); procs=[srv]; time.sleep(2)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-features=WebRtcHideLocalIpsWithMdns']); err=[]
    def play(name,x,y=24,m='saltmere'):
        q=subprocess.Popen([exe,tempfile.mkdtemp()],stdout=subprocess.PIPE,text=True); procs.append(q); url=q.stdout.readline().strip(); g=b.new_context(viewport={'width':1366,'height':768}).new_page(); g.on('pageerror',lambda e:err.append(str(e.stack)[:300])); g.goto(url); g.wait_for_timeout(800); g.evaluate(SET,[name,m,x,y]); g.wait_for_timeout(300); return g
    names=lambda g:sorted(g.evaluate("GK.net.friends.map(f=>f.name)")); friends=lambda g:(g.evaluate("()=>{GK.dbg.menu('Friends');0}"),g.wait_for_timeout(250)); snap=lambda g,n:out and g.screenshot(path=f'{out}/{n}.png')
    a=play('Ash',33); friends(a); ok('the page offers to host or join',a.is_visible('[data-k=host]') and a.is_visible('#code')); snap(a,'o1')
    a.fill('#code','zz'); a.keyboard.press('Enter'); a.wait_for_timeout(200); ok('a short code is explained','five letters' in a.inner_text('#body')); a.fill('#code','zzzzz'); a.keyboard.press('Enter'); a.wait_for_function("GK.online.state==='off'",timeout=25000); ok('a wrong code is explained','Nobody is hosting' in a.inner_text('#body'),a.evaluate("GK.online.why"))
    a.click('[data-k=host]'); a.wait_for_function("GK.online.state==='host'",timeout=20000); code=a.evaluate("GK.online.code"); ok('hosting gives a code',len(code)==5 and code in a.inner_text('#body'),code); snap(a,'o2')
    m=play('Maya',35); friends(m); m.fill('#code',code.lower()); m.keyboard.press('Enter'); m.wait_for_function("GK.online.state==='guest'",timeout=25000); m.wait_for_timeout(600); ok('Maya joins',names(a)==['Maya'] and names(m)==['Ash'],(names(a),names(m))); ok('and turns up on the open page by herself','Maya' in a.inner_text('#body')); snap(a,'o3'); a.keyboard.press('Escape'); m.keyboard.press('Escape')
    t=play('Theo',31); friends(t); t.fill('#code',' '+code[:2]+'-'+code[2:]); t.keyboard.press('Enter'); t.wait_for_function("GK.online.state==='guest'",timeout=25000); t.wait_for_timeout(700); t.keyboard.press('Escape'); ok('Theo joins, and the guests see each other too',names(a)==['Maya','Theo'] and names(m)==['Ash','Theo'] and names(t)==['Ash','Maya'],(names(a),names(m),names(t)))
    m.evaluate("GK.dbg.down('l')"); m.wait_for_timeout(600); m.evaluate("GK.dbg.up('l')"); m.wait_for_timeout(700); w=m.evaluate("[GK.dbg.S.x,GK.dbg.S.y]"); ok('everyone sees Maya walk',all(g.evaluate("(()=>{const f=GK.net.friends.find(f=>f.name==='Maya');return [f.px,f.py]})()")==w for g in (a,t)) and w[0]<35,w)
    m.keyboard.press('t'); m.keyboard.type('hello from maya'); m.keyboard.press('Enter'); a.wait_for_timeout(500); ok('and hears her','hello from maya' in a.inner_text('#tags') and 'hello from maya' in t.inner_text('#tags')); snap(a,'o4')
    # a guest cannot speak for somebody else, or flood
    t.evaluate("()=>{for(let i=0;i<400;i++)GK.net.say('spam '+i)}"); a.wait_for_timeout(600); ok('a flood does not bury anyone',a.locator('#log p').count()<=5 and names(a)==['Maya','Theo'])
    t.close(run_before_unload=True); a.wait_for_timeout(1200); ok('Theo leaves',names(a)==['Maya'] and names(m)==['Ash'],(names(a),names(m)))
    m.evaluate("GK.online.leave()"); a.wait_for_timeout(900); ok('Maya leaves too, and Ash still hosts',names(a)==[] and a.evaluate("GK.online.state")=='host'); m.evaluate("GK.online.join(%r)"%code); m.wait_for_function("GK.online.state==='guest'",timeout=25000)
    srv.terminate(); a.wait_for_timeout(1500); m.evaluate("GK.dbg.enter('saltmere',30,30)"); a.wait_for_timeout(600); ok('losing the meeting server does not end the game',names(a)==['Maya'] and a.evaluate("GK.net.friends[0].x")==30)
    friends(a); a.click('[data-k=leave]'); m.wait_for_timeout(1500); ok('the host leaves, and Maya keeps the game even without the meeting server',m.evaluate("GK.online.state")=='host' and names(m)==[] and names(a)==[]); friends(m); snap(m,'o5'); m.click('[data-k=leave]'); m.wait_for_timeout(300)
    m.click('[data-k=host]'); m.wait_for_function("GK.online.state==='off'",timeout=20000); ok('no meeting server is explained too','meeting server' in m.inner_text('#body'),m.evaluate("GK.online.why")); m.keyboard.press('Escape'); ok('and the game carries on',m.evaluate("GK.dbg.mode")=='walk' and not m.is_visible('#kT'))
    ok('no errors',not err,err[:3]); b.close()
finally:
    for q in procs: q.terminate()
print(bad,'failed'); sys.exit(bad>0)

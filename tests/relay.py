# Friends whose networks will not let the games talk directly: everything has to go through the relay.
# Run: python3 tests/relay.py <glimkeeper-test> <folder with peerjs, aedes and ws> [out]
import sys, os, subprocess, tempfile, time
from playwright.sync_api import sync_playwright
exe,pj=sys.argv[1:3]; out=sys.argv[3] if len(sys.argv)>3 else None; bad=0; T0=time.time(); here=os.path.dirname(os.path.abspath(__file__))
def ok(n,v,x=''):
    global bad; bad+=not v; print('ok  ' if v else 'FAIL',f'{time.time()-T0:4.0f}s',n,x,flush=True)
# BLOCK: a network that never lets a direct connection through
SET="""([name,x,block,relays])=>{const G=GK,n=G.net.news;globalThis.NEWS=[];G.net.news=(w,f)=>{NEWS.push(w+' '+(f?.name||''));n(w,f)};G.relay.SERVERS=relays.map(p=>'ws://127.0.0.1:'+p);
G.dbg.S={v:1,land:2,name,map:'saltmere',x,y:24,dir:'d',party:[G.make('kilnossus',40)],roost:[],bag:{lamp:9},shells:50,tale:{from:99},flags:{starter:1,end:1},seen:{},got:{},been:{saltmere:1,marsh:1},home:'roost',tide:0,lamps:1,me:G.me.random(true)};G.dbg.begin();G.online.server={host:'127.0.0.1',port:9134,path:'/',secure:false,config:{iceServers:[],...(block?{iceTransportPolicy:'relay'}:{})}};0}"""
procs=[]; run=lambda *a,**k:(procs.append(subprocess.Popen(a,**k)),procs[-1])[1]; log=open(tempfile.mktemp(),'w+')
run(pj+'/node_modules/.bin/peerjs','--port','9134','--path','/','--host','127.0.0.1',stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); brk=lambda p:run('node',here+'/broker.mjs',pj,str(p),stdout=log); b1=brk(9135); b2=brk(9136); time.sleep(2)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-features=WebRtcHideLocalIpsWithMdns']); err=[]; X=iter((33,35,31,37,29,39,34,36,33,35))
    def play(name,block=1,relays=(9135,9136)):
        q=run(exe,tempfile.mkdtemp(),stdout=subprocess.PIPE,text=True); g=b.new_context(viewport={'width':1366,'height':768}).new_page(); g.on('pageerror',lambda e:err.append(name+str(e.stack)[:300])); g.goto(q.stdout.readline().strip()); g.wait_for_timeout(800); g.evaluate(SET,[name,next(X),block,list(relays)]); g.nm=name; return g
    st=lambda g:g.evaluate("GK.online.state"); names=lambda g:sorted(g.evaluate("GK.net.friends.map(f=>f.name)")); why=lambda g:g.evaluate("GK.online.why")
    def join(g,secs=30,want='guest'):
        t=time.time(); g.evaluate("c=>GK.online.join(c)",code)
        try: g.wait_for_function("w=>GK.online.state===w",arg=want,timeout=secs*1000)
        except Exception: print('   ',g.nm,st(g),why(g))
        return st(g)==want and round(time.time()-t,1)
    def settled(gs,secs):
        want=sorted(g.nm for g in gs); t=time.time()
        while time.time()-t<secs:
            s=[st(g) for g in gs]
            if s.count('host')==1 and s.count('guest')==len(gs)-1 and all(sorted(names(g)+[g.nm])==want for g in gs) and next(g for g in gs if st(g)=='host').evaluate("GK.online.listed"): return max(.1,round(time.time()-t,1))
            gs[0].wait_for_timeout(100)
        print('   ',[(g.nm,st(g),names(g),why(g)) for g in gs]); return 0
    host=lambda gs:next(g for g in gs if st(g)=='host')
    def walks(gs):
        [g.evaluate("GK.dbg.enter('saltmere',%d,%d)"%(30+i,26)) for i,g in enumerate(gs)]; gs[0].wait_for_timeout(1300)
        return all(g.evaluate("n=>GK.net.friends.find(f=>f.name===n)?.x",h.nm)==30+i for g in gs for i,h in enumerate(gs) if h is not g)
    def go(g):
        g.evaluate("GK.online.host()"); g.wait_for_function("GK.online.state==='host'",timeout=20000); g.wait_for_timeout(1500); return g.evaluate("GK.online.code")
    a,m,t=[play(n) for n in ('Ash','Maya','Theo')]; code=go(a); m.evaluate("()=>{GK.dbg.menu('Friends');0}"); m.evaluate("c=>GK.online.join(c)",code)
    try: m.wait_for_function("GK.online.waits==='relay'",timeout=12000,polling=20); out and m.screenshot(path=out+'/r1.png')
    except Exception: pass
    m.wait_for_function("GK.online.state!=='joining'",timeout=30000); ok('direct is blocked, and Maya still gets in',st(m)=='guest',why(m)); m.keyboard.press('Escape'); r=join(t); ok('so does Theo',r,f'{r}s'); ok('all three see each other',settled([a,m,t],10)); ok('and see each other move',walks([a,m,t])); out and m.screenshot(path=out+'/r2.png')
    ms=m.evaluate("""async()=>{const s=performance.now();return s}"""); t0=time.time(); a.evaluate("GK.dbg.enter('saltmere',38,26)"); m.wait_for_function("GK.net.friends.find(f=>f.name==='Ash')?.x===38",timeout=5000,polling=10); ok('quickly',time.time()-t0<.6,f'{(time.time()-t0)*1000:.0f} ms')
    a.wait_for_timeout(16000); ok('and stay together while nothing happens',settled([a,m,t],1))
    log.flush(); text=open(log.name).read(); ok('the relay cannot read the code or the names',text and not any(w in text for w in (code,'Ash','Maya','Theo','saltmere','glimkeeper-v1')),f'{len(text.splitlines())} messages')
    a.evaluate("GK.online.leave()"); r=settled([m,t],25); ok('the host leaves, the others stay together',r,f'{r}s, {r and host([m,t]).nm} hosts'); r=join(a); ok('Ash comes back with the same code',r and settled([a,m,t],10),f'{r}s'); ok('and moves',walks([a,m,t]))
    h=host([a,m,t]); rest=[g for g in (a,m,t) if g is not h]
    try: h.goto('chrome://crash',timeout=3000)
    except Exception: pass
    r=settled(rest,60); ok(f"{h.nm}'s game crashes, and the rest carry on",r,f'{r}s, {r and host(rest).nm} hosts')
    k=play('Kit'); r=join(k); G=rest+[k]; ok('somebody new joins',r and settled(G,10),f'{r}s'); ok('and moves',walks(G))
    b1.terminate(); b1.wait(); r=settled(G,60); time.sleep(1); r=settled(G,60); ok('one relay goes down, and the other takes over',r and walks(G),f'{r}s')
    [g.evaluate("GK.online.leave()") for g in G]
    # some direct, some not
    d,e,f=play('Dot',0),play('Eli',0),play('Fox',1); code=go(d); r=join(e); ok('without a block Eli connects directly',r and r<4,f'{r}s'); ok('while Fox comes through the relay',join(f) and settled([d,e,f],10)); ok('and they all move',walks([d,e,f])); d.evaluate("GK.online.leave()"); r=settled([e,f],40); ok('and survive the host leaving',r,f'{r}s')
    [g.evaluate("GK.online.leave()") for g in (e,f)]
    # a relay that cannot be reached
    code=go(d); r=join(f); ok('(joined once more)',r); f.evaluate("GK.online.leave()"); z=play('Zoe',1,(9199,)); r=join(z,40,'off'); ok('no relay either: she is told so',r and 'neither straight nor through' in why(z),f'{r}s: {why(z)}')
    code='ZZZZZ'; r=join(f,20,'off'); ok('a wrong code is still told apart quickly',r and r<16 and 'Nobody' in why(f),f'{r}s: {why(f)}')
    ok('no errors',not err,err[:3]); b.close()
finally:
    for q in procs: q.terminate()
print(bad,'failed'); sys.exit(bad>0)

# When the host goes, the game goes on: goodbyes, crashes, closed windows, hiccups and frozen computers, with several real copies.
# Run: python3 tests/handover.py <glimkeeper-test> <folder with node_modules/.bin/peerjs> [out]
import sys, subprocess, tempfile, time
from playwright.sync_api import sync_playwright
exe,pj=sys.argv[1:3]; out=sys.argv[3] if len(sys.argv)>3 else None; bad=0; T0=time.time()
def ok(n,v,x=''):
    global bad; bad+=not v; print('ok  ' if v else 'FAIL',f'{time.time()-T0:4.0f}s',n,x,flush=True)
SET="""([name,x])=>{const G=GK,P=globalThis.Peer;globalThis.PEERS=[];globalThis.Peer=class extends P{constructor(...a){super(...a);PEERS.push(this)}};const n=G.net.news;globalThis.NEWS=[];G.net.news=(w,f)=>{NEWS.push(w+' '+(f?.name||''));n(w,f)};
G.dbg.S={v:1,land:2,name,map:'saltmere',x,y:24,dir:'d',party:[G.make('kilnossus',40)],roost:[],bag:{lamp:9},shells:50,tale:{from:99},flags:{starter:1,end:1},seen:{},got:{},been:{saltmere:1,marsh:1},home:'roost',tide:0,lamps:1,me:G.me.random(true)};G.dbg.begin();G.online.server={host:'127.0.0.1',port:9124,path:'/',secure:false,config:{iceServers:[]}};0}"""
srv=subprocess.Popen([pj+'/node_modules/.bin/peerjs','--port','9124','--path','/','--host','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); procs=[srv]; time.sleep(2)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-features=WebRtcHideLocalIpsWithMdns']); err=[]; X=iter((33,35,31,37,29,39,34,36))
    def play(name):
        q=subprocess.Popen([exe,tempfile.mkdtemp()],stdout=subprocess.PIPE,text=True); procs.append(q); g=b.new_context(viewport={'width':1366,'height':768}).new_page(); g.on('pageerror',lambda e:err.append(name+str(e.stack)[:300])); g.goto(q.stdout.readline().strip()); g.wait_for_timeout(800); g.evaluate(SET,[name,next(X)]); g.nm=name; return g
    st=lambda g:g.evaluate("GK.online.state"); names=lambda g:sorted(g.evaluate("GK.net.friends.map(f=>f.name)"))
    def join(g): g.evaluate("c=>GK.online.join(c)",code); g.wait_for_function("GK.online.state==='guest'",timeout=30000)
    def settled(gs,secs):
        want=sorted(g.nm for g in gs); t=time.time()
        while time.time()-t<secs:
            s=[st(g) for g in gs]
            if s.count('host')==1 and s.count('guest')==len(gs)-1 and all(sorted(names(g)+[g.nm])==want for g in gs) and next(g for g in gs if st(g)=='host').evaluate("GK.online.listed"): return max(.1,round(time.time()-t,1))
            gs[0].wait_for_timeout(100)
        print('   ',[(g.nm,st(g),names(g),g.evaluate("[GK.online.code,GK.online.listed,GK.online.why]")) for g in gs]); return 0
    host=lambda gs:next(g for g in gs if st(g)=='host'); codes=lambda gs:{g.evaluate("GK.online.code") for g in gs}; fresh=lambda gs:[g.evaluate("NEWS.length=0") for g in gs]; news=lambda gs:[g.evaluate("[...NEWS]") for g in gs]
    walks=lambda gs:[(g.evaluate("GK.dbg.enter('saltmere',%d,%d)"%(30+i,26)),0) for i,g in enumerate(gs)] and (gs[0].wait_for_timeout(900) or all(g.evaluate("n=>GK.net.friends.find(f=>f.name===n)?.x",h.nm)==30+i for g in gs for i,h in enumerate(gs) if h is not g))
    a,m,t,z=[play(n) for n in ('Ash','Maya','Theo','Zoe')]; a.evaluate("GK.online.host()"); a.wait_for_function("GK.online.state==='host'",timeout=20000); code=a.evaluate("GK.online.code"); [join(g) for g in (m,t,z)]; ok('four play together',settled([a,m,t,z],8),code)
    fresh([m,t,z]); m.evaluate("()=>{GK.dbg.menu('Friends');0}"); a.evaluate("()=>{GK.dbg.menu('Friends');0}"); a.wait_for_timeout(300); out and a.screenshot(path=out+'/h1.png'); a.click('[data-k=leave]'); r=settled([m,t,z],15); m.wait_for_timeout(300); out and m.screenshot(path=out+'/h2.png'); m.keyboard.press('Escape')
    ok('the host leaves, the others stay together',r and st(a)=='off',f'{r}s'); ok('Maya, who came first, is the host, and the code is the same',host([m,t,z]) is m and codes([m,t,z])=={code}); n=news([m,t,z]); ok('only Ash is said to have left',all([q for q in l if 'host' not in q]==['left Ash'] for l in n) and all(any('host' in q for q in l) for l in n),n); ok('and they still see each other move',walks([m,t,z])); out and t.screenshot(path=out+'/h3.png')
    join(a); ok('Ash can come back with the same code',settled([a,m,t,z],10)); k=play('Kit'); join(k); ok('and somebody new can join with it',settled([a,m,t,z,k],10)); ok('everyone moves',walks([a,m,t,z,k]))
    # one guest's line drops for a moment
    cut="()=>{for(const p of PEERS)for(const l of Object.values(p.connections))l.forEach(c=>c.close())}"; fresh([m]); z.evaluate(cut); m.wait_for_timeout(500); ok('a guest whose line drops gets back in by itself',settled([a,m,t,z,k],15) and host([a,m,t,z,k]) is m)
    f=[g for g in (a,t,z,k) if g.evaluate("PEERS[0].id")==m.evaluate("[...PEERS].map(p=>Object.values(p.connections).flat()).flat().map(c=>c.peer)[0]")]; g0=(f or [t])[0]; g0.evaluate(cut); m.wait_for_timeout(500); ok('even the one who is next in line',settled([a,m,t,z,k],15) and host([a,m,t,z,k]) is m,g0.nm)
    m.evaluate(cut); m.wait_for_timeout(500); r=settled([a,m,t,z,k],60); ok('the host drops everybody at once, and they all find each other again',r,f'{r}s, {r and host([a,m,t,z,k]).nm} hosts'); ok('and move',walks([a,m,t,z,k]))
    G=[a,m,t,z,k]; h=host(G); G.remove(h)
    try: h.goto('chrome://crash',timeout=3000)
    except Exception: pass
    r=settled(G,60); ok(f"{h.nm}'s game crashes, and the rest carry on",r and codes(G)=={code},f'{r}s, {r and host(G).nm} hosts'); ok('and move',walks(G))
    h=host(G); G.remove(h); h.close(run_before_unload=True); r=settled(G,60); ok(f'{h.nm} closes the window, and the rest carry on',r and codes(G)=={code},f'{r}s, {r and host(G).nm} hosts')
    j=play('Juno'); join(j); G.append(j); ok('the code still works after three hosts',settled(G,10)); ok('and move',walks(G))
    # two leave in the same breath, one of them next in line
    s=play('Sol'); join(s); G.append(s); settled(G,10); h=host(G); nx=h.evaluate("PEERS.map(p=>Object.values(p.connections).flat()).flat().filter(c=>c.open).map(c=>c.peer)"); nxt=min((g for g in G if g is not h),key=lambda g:0 if g.evaluate("NEWS.length")<0 else ('Ash','Maya','Theo','Zoe','Kit','Juno','Sol').index(g.nm)); h.evaluate("GK.online.leave()"); nxt.evaluate("GK.online.leave()"); G.remove(h); G.remove(nxt); r=settled(G,60); ok(f'{h.nm} and {nxt.nm} leave together',r and codes(G)=={code},f'{r}s, {r and host(G).nm} hosts')
    # the host's computer freezes for a while, then wakes to find the others went on
    w=play('Wren') if len(G)<3 else None
    if w: join(w); G.append(w)
    settled(G,10); h=host(G); rest=[g for g in G if g is not h]; h.evaluate("()=>{setTimeout(()=>{const e=Date.now()+45000;while(Date.now()<e);},50);0}"); time.sleep(.5); r=settled_rest=0; t1=time.time()
    while time.time()-t1<44 and not r:
        S=[st(g) for g in rest]; r=S.count('host')==1 and S.count('guest')==len(rest)-1 and round(time.time()-t1,1); rest[0].wait_for_timeout(200)
    ok(f"{h.nm}'s computer freezes, and the rest carry on",r,f'{r}s'); time.sleep(max(0,46-(time.time()-t1))); r=settled(G,90); ok('it wakes up and joins them again, in the same game',r and len(codes(G))==1,f'{r}s, {r and host(G).nm} hosts, {codes(G)}')
    ok('no errors',not err,err[:3]); b.close()
finally:
    for q in procs: q.terminate()
print(bad,'failed'); sys.exit(bad>0)

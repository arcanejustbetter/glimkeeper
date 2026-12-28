# An update goes out while friends are playing: everybody restarts and finds each other again, and two versions never mix.
# Run: python3 tests/together.py <build folder with build.mod> <folder with node_modules/.bin/peerjs> [out]
import hashlib, http.server, json, os, subprocess, sys, tempfile, threading, time, zipfile
from playwright.sync_api import sync_playwright
out,pj=map(os.path.abspath,sys.argv[1:3]); pic=sys.argv[3] if len(sys.argv)>3 else None; root=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); bad=0; T=tempfile.mkdtemp(); FILES={}; T0=time.time()
def ok(n,c,x=''):
    global bad; bad+=not c; print('ok  ' if c else 'FAIL',f'{time.time()-T0:4.0f}s',n,x,flush=True)
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(s): b=FILES.get(s.path); s.send_response(200 if b else 404); s.send_header('Content-Length',str(len(b or b''))); s.end_headers(); s.wfile.write(b or b'')
    def log_message(*a): pass
web=http.server.ThreadingHTTPServer(('127.0.0.1',0),H); threading.Thread(target=web.serve_forever,daemon=True).start(); BASE=f'http://127.0.0.1:{web.server_port}/'
libs=json.loads(subprocess.run(['go','mod','edit','-json',out+'/build.mod'],capture_output=True,text=True).stdout)['Replace'][0]['New']['Path'].rsplit('/',1)[0]
def build(v,what): subprocess.run([sys.executable,root+'/desktop/build.py',libs,T,what],check=True,env={**os.environ,'GLIM_VERSION':str(v),'GLIM_REPO':'a/b'},stdout=subprocess.DEVNULL)
V=[202601010000+i for i in range(6)]; build(V[1],'test'); exe=T+'/glimkeeper-test'; build(V[1],'pack')
def release(v):
    p=T+f'/{v}.zip'
    with zipfile.ZipFile(T+'/game.zip') as a, zipfile.ZipFile(p,'w',zipfile.ZIP_DEFLATED) as z:
        for n in a.namelist(): z.writestr(n,json.dumps({'v':v,'shell':1,'from':'a/b'}) if n=='version.json' else a.read(n))
    b=open(p,'rb').read(); FILES[f'/download/v{v}/game.zip']=b; FILES['/latest/download/latest.json']=json.dumps({'v':v,'shell':1,'sha256':hashlib.sha256(b).hexdigest()}).encode()
procs=[subprocess.Popen([pj+'/node_modules/.bin/peerjs','--port','9125','--path','/','--host','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)]; time.sleep(2)
INIT="addEventListener('load',()=>{GK.online.server={host:'127.0.0.1',port:9125,path:'/',secure:false,config:{iceServers:[]}}},true)"
SET="""([name,x])=>{const G=GK;G.dbg.S={v:1,land:2,name,map:'saltmere',x,y:24,dir:'d',party:[G.make('kilnossus',40)],roost:[],bag:{lamp:9},shells:50,tale:{from:99},flags:{starter:1,end:1},seen:{},got:{},been:{saltmere:1,marsh:1},home:'roost',tide:0,lamps:1,me:G.me.random(true)};G.dbg.begin();0}"""
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-proxy-server','--disable-features=WebRtcHideLocalIpsWithMdns']); err=[]
    def play(name,x,base=BASE):
        q=subprocess.Popen([exe,tempfile.mkdtemp()],stdout=subprocess.PIPE,text=True,env={**os.environ,'GLIM_UPDATES':base}); procs.append(q); c=b.new_context(viewport={'width':1366,'height':768}); c.add_init_script(INIT); g=c.new_page(); g.on('pageerror',lambda e:err.append(name+str(e.stack)[:300])); g.goto(q.stdout.readline().strip()); g.wait_for_timeout(1000); g.evaluate(SET,[name,x]); g.nm=name; g.x=x; return g
    def see(g):
        try: return g.evaluate("({v:globalThis.GLIM.v,how:GLIM.how,st:GK.online.state,w:GK.online.waits,why:GK.online.why,code:GK.online.code,names:GK.net.friends.map(f=>f.name).sort(),mode:GK.dbg.mode,x:GK.dbg.S?.x})")
        except Exception: return {}
    def together(gs,v,secs):
        t=time.time()
        while time.time()-t<secs:
            s=[see(g) for g in gs]
            if all(q.get('v')==v and q.get('mode')=='walk' and q['x']==g.x and q['code']==code and sorted(q['names']+[g.nm])==sorted(h.nm for h in gs) for q,g in zip(s,gs)) and [q['st'] for q in s].count('host')==1: return max(.1,round(time.time()-t,1))
            gs[0].wait_for_timeout(150)
        for g in gs: print('    ',g.nm,see(g))
        return 0
    a,m,t=[play(*q) for q in (('Ash',33),('Maya',35),('Theo',31))]; a.evaluate("GK.online.host()"); a.wait_for_function("GK.online.state==='host'",timeout=20000); code=a.evaluate("GK.online.code")
    def join(g): g.evaluate("c=>GK.online.join(c)",code)
    join(m); join(t); ok('three friends together',together([a,m,t],V[1],20),code)
    release(V[2]); t.evaluate("GLIM.now()"); m.wait_for_selector('#upbar:not([hidden])',timeout=10000); pic and m.screenshot(path=pic+'/t1.png'); r=together([a,m,t],V[2],90); ok('one of them gets an update: everybody restarts, on the same spot, in the same game',r,f'{r}s')
    # somebody new comes with a newer version than everybody
    release(V[3]); z=play('Zoe',37); z.wait_for_timeout(300); r=0
    z.wait_for_function(f"globalThis.GLIM?.v==={V[3]}",timeout=40000); z.wait_for_function("!!globalThis.GK?.dbg",timeout=30000); z.wait_for_timeout(1500); z.evaluate("GK.dbg.mode==='title'") and z.evaluate(SET,['Zoe',37]); z.wait_for_function("globalThis.GK?.dbg?.mode==='walk'",timeout=20000); join(z); z.wait_for_function("GK.online.waits==='them'",timeout=20000); z.evaluate("()=>{GK.dbg.menu('Friends');0}"); z.wait_for_timeout(300); ok('a newcomer who is ahead waits for the others','updating' in z.inner_text('#body')); pic and z.screenshot(path=pic+'/t2.png'); z.keyboard.press('Escape'); r=together([a,m,t,z],V[3],120); ok('they all update at once, and she is in',r,f'{r}s')
    # somebody who is behind
    FILES2=dict(FILES); FILES.clear(); k=play('Kit',29); k.wait_for_timeout(1500); FILES.update(FILES2); join(k); k.wait_for_function("GK.online.waits==='us'",timeout=20000); k.evaluate("()=>{GK.dbg.menu('Friends');0}"); k.wait_for_timeout(200); pic and k.screenshot(path=pic+'/t3.png'); r=together([a,m,t,z,k],V[3],60); ok('a newcomer who is behind updates and gets in without doing anything',r,f'{r}s')
    # one is in a battle when the update comes
    m.evaluate("()=>{GK.dbg.battle([GK.make('rushlin',5)],'wild');0}"); m.wait_for_function("GK.dbg.mode==='battle'"); release(V[4]); a.evaluate("GLIM.now()"); rest=[a,t,z,k]; r=together(rest,V[4],60); ok('the others do not have to wait for her',r,f'{r}s'); s=see(m); ok('Maya may finish her battle',s['v']==V[3] and s['mode']=='battle',s); m.click('#tools [data-t=flee]'); r=together([a,m,t,z,k],V[4],120); ok('and then finds everybody again',r,f'{r}s')
    j=play('Juno',39,base='http://127.0.0.1:9/'); join(j); j.wait_for_function("GK.online.state==='off'",timeout=90000); ok('somebody who cannot get the update is told why, and mixes with nobody','different versions' in j.evaluate("GK.online.why") and together([a,m,t,z,k],V[4],10),j.evaluate("GK.online.why"))
    ok('no errors',not err,err[:3]); b.close()
finally:
    for q in procs: q.kill()
print(bad,'failed'); sys.exit(bad>0)

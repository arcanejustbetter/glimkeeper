# The phone version as a site: opens without a connection, updates itself mid-game, and plays with the Windows version.
# Run: python3 tests/web.py <build folder with build.mod> <folder with node_modules/.bin/peerjs> [out]
import functools, http.server, json, os, shutil, subprocess, sys, tempfile, threading, time
from playwright.sync_api import sync_playwright
out,pj=map(os.path.abspath,sys.argv[1:3]); pic=sys.argv[3] if len(sys.argv)>3 else None; root=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); bad=0; T=tempfile.mkdtemp(); os.makedirs(T+'/www'); DOWN=[0]
def ok(n,c,x=''):
    global bad; bad+=not c; print(('ok   ' if c else 'FAIL ')+n,x if not c else '',flush=True)
libs=json.loads(subprocess.run(['go','mod','edit','-json',out+'/build.mod'],capture_output=True,text=True).stdout)['Replace'][0]['New']['Path'].rsplit('/',1)[0]
def build(v,what): subprocess.run([sys.executable,root+'/desktop/build.py',libs,T,what],check=True,env={**os.environ,'GLIM_VERSION':str(v),'GLIM_REPO':'a/glimkeeper'},stdout=subprocess.DEVNULL)
def put(v): build(v,'web'); shutil.rmtree(T+'/www/glimkeeper',ignore_errors=True); shutil.copytree(T+'/site',T+'/www/glimkeeper')
class H(http.server.SimpleHTTPRequestHandler):
    def do_GET(s): 
        if DOWN[0]: s.close_connection=True; return
        super().do_GET()
    def end_headers(s): s.send_header('Cache-Control','max-age=600'); super().end_headers() # as GitHub Pages does
    def log_message(*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=T+'/www')); threading.Thread(target=srv.serve_forever,daemon=True).start(); URL=f'http://127.0.0.1:{srv.server_port}/glimkeeper/'
V=[202601010000+i for i in range(5)]; put(V[1]); build(V[2],'test'); exe=T+'/glimkeeper-test'
procs=[subprocess.Popen([pj+'/node_modules/.bin/peerjs','--port','9126','--path','/','--host','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)]; time.sleep(2)
INIT="addEventListener('load',()=>{GK.online.server={host:'127.0.0.1',port:9126,path:'/',secure:false,config:{iceServers:[]}}},true)"
SET="""([name,x])=>{const G=GK;G.dbg.S={v:1,land:2,four:1,name,map:'saltmere',x,y:24,dir:'d',party:[G.make('kilnossus',40)],roost:[],bag:{lamp:9},shells:50,tale:{from:99},flags:{starter:1,end:1},seen:{},got:{},been:{saltmere:1},home:'roost',tide:0,lamps:1,me:G.me.random()};G.dbg.begin();0}"""
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-proxy-server','--disable-features=WebRtcHideLocalIpsWithMdns']); err=[]
    c=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,device_scale_factor=2,user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1'); c.add_init_script(INIT); g=c.new_page(); g.on('pageerror',lambda e:err.append(str(e.stack)[:300]))
    look=lambda:g.evaluate("[globalThis.GLIM?.v,GLIM.how]")
    def until(js,s=20):
        t=time.time()
        while time.time()-t<s:
            try:
                if g.evaluate(js): return True
            except Exception: pass
            time.sleep(.1)
        return False
    g.goto(URL); ok('it opens and is up to date',until(f"GLIM.v==={V[1]}&&GLIM.how==='current'"),look()); ok('an iPhone is told how to install it',g.is_visible('#get') and 'Home Screen' in g.inner_text('#get')); pic and g.screenshot(path=pic+'/w1.png')
    m=c.request.get(URL+'manifest.webmanifest').json(); ok('it installs, sideways, full screen',m['orientation']=='landscape' and m['display']=='fullscreen' and all(c.request.get(URL+i['src']).ok for i in m['icons'])); ok('fonts come with it',until("document.fonts.check('16px \"Jersey 10\"')"))
    ok('the whole game is kept on the phone',until("navigator.serviceWorker.getRegistration().then(r=>!!r.active&&caches.keys()).then(k=>k.length===1)",25)); g.evaluate(SET,['Ash',33]); g.evaluate("()=>{GK.keepNow();0}"); DOWN[0]=1; g.reload(); ok('it opens with no connection, save and all',until("!!GK.dbg&&!!localStorage.getItem('glimkeeper-save-1')")); g.tap('#bS'); g.wait_for_timeout(300); g.tap('#bGo'); ok('and plays',until("GK.dbg.mode==='walk'")); DOWN[0]=0
    # a PC hosts, one version ahead
    q=subprocess.Popen([exe,tempfile.mkdtemp()],stdout=subprocess.PIPE,text=True,env={**os.environ,'GLIM_UPDATES':'http://127.0.0.1:9/'}); procs.append(q); k=b.new_context(viewport={'width':1366,'height':768}); k.add_init_script(INIT); pc=k.new_page(); pc.on('pageerror',lambda e:err.append('PC '+str(e.stack)[:300])); pc.goto(q.stdout.readline().strip()); pc.wait_for_timeout(1000); pc.evaluate(SET,['Maya',35]); pc.evaluate("GK.online.host()"); pc.wait_for_function("GK.online.state==='host'",timeout=20000); code=pc.evaluate("GK.online.code")
    put(V[2]); g.evaluate("()=>{GLIM.now&&0}"); g.evaluate("()=>{GK.dbg.menu('Friends');0}"); g.wait_for_timeout(500); pic and g.screenshot(path=pic+'/w2.png'); g.tap('#code'); g.fill('#code',code.lower()); g.tap('#joining button'); ok('a phone that is behind updates, restarts and joins the PC by itself',until(f"GLIM.v==={V[2]}&&GK.online.state==='guest'&&GK.net.friends[0]?.name==='Maya'&&GK.dbg.mode==='walk'",50),g.evaluate("[GLIM.v,GLIM.how,GK.online.state,GK.online.why,GK.online.waits]"))
    pc.wait_for_timeout(1200); ok('they see each other',pc.evaluate("GK.net.friends.map(f=>f.name)")==['Ash']); g.wait_for_timeout(600); pic and g.screenshot(path=pic+'/w3.png'); ok('only the new version is kept',until("caches.keys().then(k=>k.length===1&&k[0].endsWith('%d'))"%V[2]))
    # an update while walking: the count, then the same spot
    pc.evaluate("GK.online.leave()"); g.evaluate("()=>{GK.online.leave();GK.dbg.enter('saltmere',30,26);0}"); put(V[3]); g.evaluate("()=>{GLIM.now();0}"); ok('playing: it counts down',until("!document.getElementById('upbar').hidden",20)); g.wait_for_timeout(300); pic and g.screenshot(path=pic+'/w4.png'); ok('and comes back to the same spot',until(f"GLIM.v==={V[3]}&&GK.dbg.mode==='walk'&&GK.dbg.S.x===30&&GK.dbg.S.y===26",25))
    # half a version on the server (GitHub in the middle of putting it up)
    put(V[4]); os.remove(T+'/www/glimkeeper/js/game.js'); g.evaluate("()=>{GLIM.now();0}"); g.wait_for_timeout(5000); ok('a half-finished version is not taken',g.evaluate("GLIM.v")==V[3] and g.evaluate("GK.dbg.mode")=='walk')
    ok('no errors',not err,err[:3]); b.close()
finally:
    for q in procs: q.kill()
print(bad,'failed'); sys.exit(bad>0)

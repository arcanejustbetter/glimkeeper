# Updates, end to end, with a small web server standing in for GitHub: python3 tests/update.py <folder to build in, holding build.mod from a test build>
import hashlib, http.server, json, os, shutil, subprocess, sys, tempfile, threading, time, zipfile
from playwright.sync_api import sync_playwright
out=os.path.abspath(sys.argv[1]); root=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); bad=0; T=tempfile.mkdtemp(); FILES={}; HITS=[]; SLOW=[0]
def ok(n,c,x=''):
    global bad; bad+=not c; print(('ok   ' if c else 'FAIL ')+n,x if not c else '',flush=True)
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(s):
        HITS.append(s.path); time.sleep(SLOW[0] if 'zip' in s.path else 0); b=FILES.get(s.path); s.send_response(200 if b else 404); s.send_header('Content-Length',str(len(b or b''))); s.end_headers(); s.wfile.write(b or b'')
    def log_message(*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H); threading.Thread(target=srv.serve_forever,daemon=True).start(); BASE=f'http://127.0.0.1:{srv.server_port}/'
def build(v,what): subprocess.run([sys.executable,root+'/desktop/build.py',os.environ.get('GLIM_LIBS') or json.loads(subprocess.run(['go','mod','edit','-json',out+'/build.mod'],capture_output=True,text=True).stdout)['Replace'][0]['New']['Path'].rsplit('/',1)[0],T,what],check=True,env={**os.environ,'GLIM_VERSION':str(v),'GLIM_REPO':'a/b'},stdout=subprocess.DEVNULL)
V=[202601010000+i for i in range(9)]; build(V[1],'test'); exe=T+'/glimkeeper-test'; build(V[1],'pack'); BASEZIP=open(T+'/game.zip','rb').read()
def release(v,js=lambda s:s,shell=1,sha=None,cut=None,drop=()):
    p=T+f'/{v}.zip'
    with zipfile.ZipFile(T+'/game.zip') as a, zipfile.ZipFile(p,'w',zipfile.ZIP_DEFLATED) as z:
        for n in a.namelist():
            b=a.read(n)
            if n in drop: continue
            if n=='version.json': b=json.dumps({'v':v,'shell':shell,'from':'a/b'}).encode()
            if n=='js/game.js': b=js(b.decode()).encode()
            z.writestr(n,b)
    b=open(p,'rb').read(); FILES[f'/download/v{v}/game.zip']=b[:cut] if cut else b; FILES['/latest/download/latest.json']=json.dumps({'v':v,'shell':shell,'sha256':sha or hashlib.sha256(b).hexdigest()}).encode()
mark=lambda n:(lambda s:s+f'\nglobalThis.MARK={n};')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-proxy-server']); d=tempfile.mkdtemp()+'/Glimkeeper'; live=[]
    def play(d=d,base=BASE):
        q=subprocess.Popen([exe,d],stdout=subprocess.PIPE,text=True,env={**os.environ,'GLIM_UPDATES':base}); live.append(q); g=b.new_context(viewport={'width':1280,'height':744}).new_page(); g.q=q; g.goto(q.stdout.readline().strip()); return g
    def quit(g): g.close(run_before_unload=True); time.sleep(.3); g.q.kill(); g.q.wait()
    on=lambda g:g.evaluate("[globalThis.GLIM?.v,globalThis.GLIM?.how,globalThis.MARK||0]")
    def until(g,v,how='current',s=20):
        t=time.time()
        while time.time()-t<s:
            try:
                if on(g)[:2]==[v,how]: return True
            except Exception: pass
            time.sleep(.1)
        print('    ',on(g)); return False
    state=lambda d=d:json.load(open(d+'/update/state.json'))
    try:
        g=play(); ok('nothing out yet: it plays what it came with',until(g,V[1],'offline')); g.evaluate("localStorage.setItem('glimkeeper-save-1',JSON.stringify({probe:'mine'}))"); g.wait_for_timeout(300); quit(g)
        g=play(base='http://127.0.0.1:9/'); ok('no internet: the same',until(g,V[1],'offline') and g.is_visible('#up') and 'Could not' in g.inner_text('#up')); quit(g)
        release(V[2],mark(2)); g=play(); ok('a new version is picked up on the title screen',until(g,V[2]) and on(g)[2]==2); ok('the save is still there',g.evaluate("JSON.parse(localStorage.getItem('glimkeeper-save-1')).probe")=='mine'); ok('and the corner says so','2026.01.01.0002. Up to date' in g.inner_text('#up'),g.inner_text('#up')); g.wait_for_timeout(2000); ok('it is known to work',state()['fine']); g.screenshot(path='/tmp/exe/up.png' if os.path.isdir('/tmp/exe') else T+'/up.png'); quit(g)
        HITS.clear(); g=play(); ok('next time it opens straight into it',until(g,V[2]) and on(g)[2]==2 and not [h for h in HITS if 'zip' in h],HITS); quit(g)
        # an update that arrives in the middle of a game: a short count, then back to the same spot
        PLAY="()=>{const G=GK;G.dbg.S={v:1,land:2,name:'Ash',map:'saltmere',x:33,y:24,dir:'d',party:[G.make('kilnub',9)],roost:[],bag:{lamp:3},shells:5,tale:{from:99},flags:{starter:1},seen:{},got:{},been:{saltmere:1},home:'roost',tide:0,lamps:0,me:G.me.random()};G.dbg.begin();0}"
        release(V[3],mark(3)); SLOW[0]=2.5; g=play(); g.wait_for_timeout(700); g.evaluate(PLAY); SLOW[0]=0; g.wait_for_selector('#upbar:not([hidden])',timeout=15000); g.wait_for_timeout(700); ok('playing: everyone is told',on(g)[:2]==[V[2],'ready'] and 'Restarting in' in g.inner_text('#upbar'),g.inner_text('#upbar')); g.screenshot(path=T+'/bar.png'); g.evaluate("GK.dbg.enter('saltmere',30,26)"); ok('then it restarts by itself',until(g,V[3]) and on(g)[2]==3)
        ok('straight back to the same spot',g.evaluate("[GK.dbg.mode,GK.dbg.S.map,GK.dbg.S.x,GK.dbg.S.y,GK.dbg.S.shells]")==['walk','saltmere',30,26,5] and not g.is_visible('#cover'),g.evaluate("[GK.dbg.mode,GK.dbg.S?.x]")); g.wait_for_timeout(2000)
        # a battle may finish first
        g.evaluate("()=>{GK.fast=false;GK.dbg.battle([GK.make('rushlin',5)],'wild').then(r=>globalThis.OVER=r);0}"); g.wait_for_function("GK.dbg.mode==='battle'"); release(V[4],mark(4)); g.evaluate("GLIM.now()"); g.wait_for_selector('#upbar:not([hidden])',timeout=15000); g.wait_for_timeout(11000); ok('in a battle it waits',on(g)[:2]==[V[3],'ready'] and 'after this battle' in g.inner_text('#upbar') and g.evaluate("GK.dbg.mode")=='battle'); ok('the notice covers nothing',g.evaluate("(()=>{const r=e=>document.querySelector(e).getBoundingClientRect(),a=r('#upbar');return ['#pf','#pa','#intent'].every(e=>{const b=r(e);return a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top})})()")); g.screenshot(path=T+'/bar2.png')
        g.click('#tools [data-t=flee]'); ok('and restarts when it is over',until(g,V[4]) and on(g)[2]==4); quit(g); V[3],V[4]=V[4],V[4]+0
        V[4:]=[v+1 for v in V[4:]]; import shutil as _s; _s.copy(T+'/bar.png',T+'/bar2.png') if not os.path.exists(T+'/bar2.png') else 0
        if os.path.isdir('/tmp/exe'): _s.copy(T+'/bar.png','/tmp/exe/bar.png'); _s.copy(T+'/bar2.png','/tmp/exe/bar2.png')
        # damaged on the way, and other nonsense
        for n,k in (('a download that does not match',{'sha':'0'*64}),('a download cut short',{'cut':5000}),('a game with a piece missing',{'drop':('js/game.js',)})): release(V[4],mark(4),**k); g=play(); ok(n+' is refused',until(g,V[3],'offline') and on(g)[2]==4); quit(g)
        release(V[2],mark(2)); g=play(); ok('it never goes backwards',until(g,V[3]) and on(g)[2]==4); quit(g)
        # an update that does not start
        release(V[5],lambda s:'nonsense('+s); g=play(); ok('an update that will not start is undone by itself',until(g,V[3],s=30) and on(g)[2]==4,on(g)); ok('and not tried again',V[5] in state()['bad']); g.wait_for_timeout(1500); quit(g); g=play(); ok('nor the next time',until(g,V[3])); quit(g)
        release(V[6],mark(6)); g=play(); until(g,V[6]); quit(g)
        for _ in range(4): g=play(); quit(g)
        g=play(); ok('a repaired one is taken',until(g,V[6]) and on(g)[2]==6); g.wait_for_timeout(2000); quit(g)
        release(V[7],mark(7),shell=99); g=play(); ok('one that needs a new program says so',until(g,V[6],'exe') and 'Get the new' in g.inner_text('#up')); g.click('#up'); ok('and opens the page for it',g.q.stdout.readline().strip()=='BROWSE '+BASE+'latest'); quit(g)
        # a file damaged on this computer, and a newer program over an older update
        open(d+'/update/game.zip','wb').write(b'PK junk'); FILES.clear(); g=play(); ok('a damaged file here falls back to the one inside',until(g,V[1],'offline') and on(g)[2]==0); ok('with the save',g.evaluate("JSON.parse(localStorage.getItem('glimkeeper-save-1'))!==null")); quit(g)
        for x in ('game.zip','state.json'): shutil.copy(T+f'/{V[2]}.zip',d+'/update/game.zip') if x=='game.zip' else os.remove(d+'/update/state.json')
        build(V[8],'test'); g=play(); ok('a newer program does not use an older update',until(g,V[8],'offline')); quit(g)
        build(V[8],'pack'); FILES['/latest/download/latest.json']=open(T+'/latest.json','rb').read().replace(str(V[8]).encode(),str(V[8]+5).encode()); ok('build.py makes both files',json.load(open(T+'/latest.json'))['sha256']==hashlib.sha256(open(T+'/game.zip','rb').read()).hexdigest() and 'index.html' in zipfile.ZipFile(T+'/game.zip').namelist())
    finally:
        for q in live: q.kill()
        b.close()
print(bad,'failed'); sys.exit(bad>0)

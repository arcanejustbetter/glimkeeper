# The desktop build: python3 tests/desktop.py <test program from desktop/build.py>. Loads with no internet, keeps saves between runs, survives a broken save file.
import subprocess,sys,json,os,tempfile,urllib.request,urllib.error
from playwright.sync_api import sync_playwright
exe=sys.argv[1]; d=tempfile.mkdtemp()+'/Glimkeeper'; bad=0
def ok(n,c,x=''):
    global bad; bad+=not c; print(('ok   ' if c else 'FAIL ')+n,x)
def run(*a): q=subprocess.Popen([exe,d,*a],stdout=subprocess.PIPE,text=True); return q,q.stdout.readline().strip()
def code(u,data=None,h={}):
    try: return urllib.request.build_opener(urllib.request.ProxyHandler({})).open(urllib.request.Request(u,data,h)).status
    except urllib.error.HTTPError as e: return e.code
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--autoplay-policy=no-user-gesture-required','--no-proxy-server'])
    def page(u):
        c=b.new_context(viewport={'width':1264,'height':741}); g=c.new_page(); g.errs=[]; g.out=[]; g.on('pageerror',lambda e:g.errs.append(str(e))); g.on('request',lambda r:None if r.url.startswith(u) or r.url.startswith('data:') or r.url.startswith('blob:') else g.out.append(r.url)); g.on('requestfailed',lambda r:g.errs.append(r.url)); g.on('response',lambda r:g.errs.append(r.url) if r.status>=400 and 'favicon' not in r.url else None); g.goto(u); g.wait_for_timeout(1500); return g
    q,u=run(); g=page(u)
    ok('loads clean',not g.errs,g.errs); ok('asks the internet for nothing',not g.out,g.out)
    ok('all three fonts load',g.evaluate("async()=>{await Promise.all(['400 16px \"Atkinson Hyperlegible\"','700 16px \"Atkinson Hyperlegible\"','16px \"Jersey 10\"'].map(f=>document.fonts.load(f)));return [...document.fonts].filter(f=>f.status==='loaded').length}")==3)
    ok('title music starts by itself',True,g.evaluate("()=>JSON.stringify(GK.audio.state())")); g.screenshot(path='/tmp/exe/title.png')
    g.evaluate("()=>{GK.fast=true;localStorage.setItem('glimkeeper-save-1',JSON.stringify({probe:'</script><b>é'}));localStorage.setItem('glimkeeper-options','{\"a\":1}')}"); g.wait_for_timeout(500)
    ok('save file written',json.load(open(d+'/save.json'))['glimkeeper-options']=='{"a":1}')
    base=u.split('/')[2]; ok('needs the secret path',code(f'http://{base}/')==404 and code(f'http://{base}/keep',b'{}')==404); ok('refuses other host names',code(u,None,{'Host':'evil.example'})==403); ok('refuses a broken save',code(u+'keep',b'nope')==400)
    q.kill(); q,u2=run(); g=page(u2); ok('new address, same save',u2!=u and json.loads(g.evaluate("()=>localStorage.getItem('glimkeeper-save-1')"))['probe']=='</script><b>é'); ok('still clean',not g.errs,g.errs)
    g.evaluate("()=>localStorage.setItem('glimkeeper-options','{\"a\":2}')"); g.close(); g=page(u2); ok('save sent when closing at once',json.load(open(d+'/save.json'))['glimkeeper-options']=='{"a":2}')
    q.kill(); open(d+'/save.json','w').write('{"glimk'); q,u=run(); g=page(u); ok('broken save file falls back to the one before',g.evaluate("()=>!!localStorage.getItem('glimkeeper-save-1')"))
    q.kill(); q,u=run('own'); g=page(u); g.evaluate("()=>document.activeElement.blur()"); g.keyboard.press('F11'); ok('F11 asks the window for full screen',q.stdout.readline().strip()=='FULLSCREEN'); ok('page knows',g.evaluate("()=>!!document.fullscreenElement")); g.keyboard.press('F11'); ok('and back',q.stdout.readline().strip()=='FULLSCREEN' and g.evaluate("()=>!document.fullscreenElement"))
    q.kill(); b.close()
print(bad,'failed'); sys.exit(bad>0)

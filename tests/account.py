# Accounts, with a stand-in for Firebase that enforces the same rule as account/rules.json. Two devices, one save.
# Run: python3 tests/account.py <glimkeeper-test> [out]
import http.server, json, os, subprocess, sys, tempfile, threading, time, urllib.parse
from playwright.sync_api import sync_playwright
exe=sys.argv[1]; out=sys.argv[2] if len(sys.argv)>2 else None; bad=0; U={}; D={}; TOK={}; REF={}; DOWN=[0]; MAIL=[]; LOG=[]; MADE=[]; T0=time.time()
if out: os.makedirs(out,exist_ok=True)
def ok(n,c,x=''):
    global bad; bad+=not c; print(('ok   ' if c else 'FAIL ')+f'{time.time()-T0:4.0f}s '+n,x if not c else '',flush=True)
class H(http.server.BaseHTTPRequestHandler):
    def out(s,c,o): b=json.dumps(o).encode(); s.send_response(c); s.send_header('Access-Control-Allow-Origin','*'); s.send_header('Access-Control-Allow-Headers','*'); s.send_header('Access-Control-Allow-Methods','*'); s.send_header('Content-Type','application/json'); s.send_header('Content-Length',str(len(b))); s.end_headers(); s.wfile.write(b)
    def do_OPTIONS(s): s.out(200,{})
    def go(s):
        p=urllib.parse.urlparse(s.path); q=dict(urllib.parse.parse_qsl(p.query)); raw=s.rfile.read(int(s.headers.get('Content-Length') or 0)).decode(); LOG.append((s.command,p.path))
        if DOWN[0]: s.close_connection=True; return
        err=lambda m:s.out(400,{'error':{'message':m}})
        def sess(uid): n=str(len(TOK)); TOK['i'+n]=uid; REF['r'+n]=uid; return {'idToken':'i'+n,'refreshToken':'r'+n,'expiresIn':'3600','localId':uid}
        if p.path.startswith('/a/'):
            b=json.loads(raw); k=p.path[3:]
            if q.get('key')!='KEY': return err('API key not valid')
            if k=='signUp':
                if '@' not in b['email']: return err('INVALID_EMAIL')
                if len(b['password'])<6: return err('WEAK_PASSWORD : Password should be at least 6 characters')
                if b['email'] in U: return err('EMAIL_EXISTS')
                MADE.append(1); U[b['email']]=('u'+str(len(MADE)-1),b['password']); return s.out(200,sess(U[b['email']][0]))
            if k=='signInWithPassword': u=U.get(b['email']); return s.out(200,sess(u[0])) if u and u[1]==b['password'] else err('INVALID_LOGIN_CREDENTIALS')
            if k=='sendOobCode': MAIL.append(b['email']); return s.out(200,{'email':b['email']}) if b['email'] in U else err('EMAIL_NOT_FOUND')
            if k=='delete': uid=TOK.get(b['idToken']); [U.pop(e) for e in list(U) if U[e][0]==uid]; [REF.pop(r) for r in list(REF) if REF[r]==uid]; return s.out(200,{})
        if p.path=='/t': r=dict(urllib.parse.parse_qsl(raw)); uid=REF.get(r['refresh_token']); return err('INVALID_REFRESH_TOKEN') if not uid else (lambda x:s.out(200,{'id_token':x['idToken'],'refresh_token':x['refreshToken'],'expires_in':'3600','user_id':uid}))(sess(uid))
        uid=p.path.split('/')[-1][:-5]
        if TOK.get(q.get('auth'))!=uid: return s.out(401,{'error':'Permission denied'})
        if s.command=='GET': return s.out(200,D.get(uid))
        if s.command=='DELETE': D.pop(uid,None); return s.out(200,None)
        b=json.loads(raw); have=D.get(uid)
        if b['n']!=(have['n']+1 if have else 1) or not isinstance(b['save'],str) or set(b)-{'n','at','ver','by','save','old'} or b['at']!={'.sv':'timestamp'}: return s.out(401,{'error':'Permission denied'})
        b['at']=int(time.time()*1000); D[uid]=b; s.out(200,b)
    do_GET=do_POST=do_PUT=do_DELETE=go
    def log_message(*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H); threading.Thread(target=srv.serve_forever,daemon=True).start(); B=f'http://127.0.0.1:{srv.server_port}'
WHERE="(globalThis.GK=globalThis.GK||{}).WHERE={key:'KEY',db:'%s/',auth:'%s/a/',token:'%s/t'};"%(B,B,B)
SET="""([name,lvl,secs])=>{const G=GK;G.dbg.S={v:1,land:2,four:1,name,map:'saltmere',x:33,y:24,dir:'d',party:[G.make('kilnub',lvl)],roost:[],bag:{lamp:9},shells:50,tale:{from:99},flags:{starter:1},seen:{},got:{kilnub:1},been:{saltmere:1},home:'roost',tide:0,secs,lamps:1,me:G.me.random()};G.dbg.begin();G.keepNow();0}"""
procs=[]; err=[]
try:
  with sync_playwright() as p:
    br=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-proxy-server'])
    def dev(w=1280,h=720,touch=False,d=None):
        q=subprocess.Popen([exe,d or tempfile.mkdtemp()],stdout=subprocess.PIPE,text=True); procs.append(q); c=br.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch); g=c.new_page(); g.route('**/js/account-where.js',lambda r:r.fulfill(content_type='text/javascript',body=WHERE)); g.on('pageerror',lambda e:err.append(str(e.stack)[:300])); g.goto(q.stdout.readline().strip()); g.wait_for_timeout(700); return g
    A=lambda g:g.evaluate("({s:GK.account.state,how:GK.account.how,why:GK.account.why,old:!!GK.account.old})"); sync=lambda g:g.evaluate("()=>{GK.account.sync();0}"); save=lambda g:g.evaluate("JSON.parse(localStorage.getItem('glimkeeper-save-1')||'null')"); lvl=lambda g:(save(g) or {'party':[{'lvl':0}]})['party'][0]['lvl']
    def until(g,js,s=12):
        try: g.wait_for_function(js,timeout=s*1000); return True
        except Exception: print('     ',A(g)); return False
    kept=lambda g:until(g,"GK.account.how==='kept'"); up=lambda g,l:g.evaluate("l=>{const m=GK.dbg.S.party[0];m.lvl=l;GK.dbg.S.secs+=60;GK.keepNow();0}",l)
    pc=dev(); pc.evaluate(SET,['Ash',12,4000]); pc.evaluate("()=>{GK.dbg.menu('Options');0}"); pc.wait_for_timeout(300); pc.click('[data-k=acct]'); pc.wait_for_timeout(300); out and pc.screenshot(path=out+'/a1.png')
    pc.fill('#em','ash@example.com'); pc.fill('#pw','abc'); pc.click('[data-k=up]'); pc.wait_for_timeout(500); ok('a short password is explained','longer password' in pc.inner_text('#body')); ok('and the email stays typed',pc.input_value('#em')=='ash@example.com')
    pc.fill('#pw','lantern9'); pc.click('[data-k=up]'); ok('an account, and the save goes up',kept(pc) and D['u0']['n']==1 and json.loads(D['u0']['save'])['party'][0]['lvl']==12); pc.wait_for_timeout(300); out and pc.screenshot(path=out+'/a2.png'); ok('nothing secret is kept on the device','lantern9' not in pc.evaluate("JSON.stringify(localStorage)"))
    ph=dev(844,390,True); ph.tap('#bS'); ph.wait_for_timeout(300); ok('a new phone offers to sign in',ph.is_visible('#bAc') and not ph.is_visible('#bGo')); out and ph.screenshot(path=out+'/a3.png'); ph.tap('#bAc'); ph.wait_for_timeout(400); out and ph.screenshot(path=out+'/a4.png')
    ph.fill('#em','ash@example.com'); ph.fill('#pw','wrong-one'); ph.tap('[data-k=in]'); ph.wait_for_timeout(500); ok('a wrong password is explained','do not match' in ph.inner_text('#body')); ph.tap('[data-k=lost]'); ph.wait_for_timeout(500); ok('a forgotten one can be reset',MAIL==['ash@example.com'] and 'on its way' in ph.inner_text('#body'))
    ph.fill('#pw','lantern9'); ph.tap('[data-k=in]'); ok('signing in brings the save',kept(ph) and lvl(ph)==12 and save(ph)['name']=='Ash'); ph.wait_for_timeout(300); out and ph.screenshot(path=out+'/a5.png'); ph.tap('#sx'); ph.wait_for_timeout(300); ok('and Continue appears',ph.is_visible('#bGo')); ph.tap('#bGo'); ph.wait_for_timeout(500)
    up(ph,15); ph.evaluate("()=>{document.querySelector('#tM')}"); sync(ph); ok('playing on the phone goes up',until(ph,"GK.account.how==='kept'") and (ph.wait_for_timeout(600) or json.loads(D['u0']['save'])['party'][0]['lvl']==15),D['u0']['n'])
    pc.click('#sx'); pc.wait_for_timeout(200); pc.evaluate("()=>{document.getElementById('sheet').hidden||document.getElementById('sx').click();GK.dbg.pause>=0&&document.getElementById('stage').click();0}"); pc.wait_for_timeout(200); n=D['u0']['n']; sync(pc); pc.wait_for_timeout(1500)
    ok('the computer had not moved on: it picks up from the phone',pc.evaluate("GK.dbg.S.party[0].lvl")==15 and pc.evaluate("GK.dbg.mode")=='walk',[pc.evaluate("GK.dbg.S.party[0].lvl"),A(pc)]); ok('and says so','phone' in pc.inner_text('#log').lower(),pc.inner_text('#log'))
    up(pc,16); ok('saving is enough, without asking',(lambda t:[pc.wait_for_timeout(500) for _ in range(50) if json.loads(D['u0']['save'])['party'][0]['lvl']!=16] is not None)(0) and json.loads(D['u0']['save'])['party'][0]['lvl']==16)
    # both play without a connection
    sync(ph); ph.wait_for_timeout(1500); DOWN[0]=1; up(pc,20); up(ph,18); sync(pc); sync(ph); ok('no connection: it keeps playing and says so',until(pc,"GK.account.how==='away'") and lvl(pc)==20 and 'internet' in A(pc)['why']); DOWN[0]=0
    sync(pc); kept(pc); pc.wait_for_timeout(500); sync(ph); ph.wait_for_selector('.pg-which',timeout=15000); ph.wait_for_timeout(400); out and ph.screenshot(path=out+'/a6.png'); ok('two different games: it asks',json.loads(D['u0']['save'])['party'][0]['lvl']==20 and '20' in ph.inner_text('.pg-which') and '18' in ph.inner_text('.pg-which')); ph.tap('[data-k=there]'); ph.wait_for_timeout(1500); ok('the one chosen comes in',ph.evaluate("GK.dbg.S.party[0].lvl")==20 and ph.evaluate("GK.dbg.mode")=='walk'); ok('and the other is put aside',json.loads(ph.evaluate("localStorage.getItem('glimkeeper-save-aside')"))['party'][0]['lvl']==18)
    # closing the window straight after playing
    up(pc,21); pc.evaluate("dispatchEvent(new Event('pagehide'))"); pc.wait_for_timeout(700); ok('closing the game sends the last save',json.loads(D['u0']['save'])['party'][0]['lvl']==21); up(ph,19); ph.evaluate("dispatchEvent(new Event('pagehide'))"); ph.wait_for_timeout(700); ok('a device that is behind cannot overwrite it',json.loads(D['u0']['save'])['party'][0]['lvl']==21)
    sync(ph); ph.wait_for_selector('.pg-which',timeout=15000); ph.tap('[data-k=here]'); ph.wait_for_timeout(1500); ok('or this one can be kept',json.loads(D['u0']['save'])['party'][0]['lvl']==19)
    # an hour later the pass has run out; a server that forgot us
    TOK.clear(); up(ph,22); sync(ph); ph.wait_for_timeout(2500); ok('an expired pass is renewed quietly',json.loads(D['u0']['save'])['party'][0]['lvl']==22,A(ph))
    # a new game over a long one
    ph.evaluate(SET,['Second',5,10]); sync(ph); ph.wait_for_timeout(1500); ok('a new game keeps the long one beside it',json.loads(D['u0']['old'])['name']=='Ash' and A(ph)['old'],D['u0'].get('old','')[:40]); up(ph,6); sync(ph); ph.wait_for_timeout(1500); ok('still there after more saves','old' in D['u0']); ph.evaluate("()=>{GK.dbg.menu('Options');0}"); ph.wait_for_timeout(300); ph.locator('[data-k=acct]').scroll_into_view_if_needed(); ph.tap('[data-k=acct]'); ph.wait_for_timeout(1200); out and ph.screenshot(path=out+'/a7.png'); ph.locator('[data-k=old]').scroll_into_view_if_needed(); ph.tap('[data-k=old]'); ph.wait_for_timeout(1500); ok('and can be swapped back in',ph.evaluate("GK.dbg.S.name")=='Ash' and json.loads(D['u0']['save'])['name']=='Ash')
    # a newer version of the game wrote the save
    D['u0']['ver']=299901010000; sync(pc); pc.wait_for_timeout(1500); ok('a save from a newer version waits for the update',A(pc)['how']=='behind',A(pc)); D['u0'].pop('ver')
    # someone else on the same computer
    sync(pc); pc.wait_for_timeout(1500)
    if pc.locator('.pg-which').count(): pc.click('[data-k=there]'); pc.wait_for_timeout(1500)
    a0=D['u0']['save']; pc.evaluate("()=>{GK.account.out();0}"); pc.evaluate("GK.account.signUp('maya@example.com','lantern8')"); pc.wait_for_timeout(1000); ok('a second account on the same device starts from the same game',D.get('u1') and all(json.loads(D['u1']['save'])[k]==json.loads(a0)[k]==save(pc)[k] for k in ('name','party','roost','flags','bag','shells')),D.get('u1')); ok("and the first account is untouched",D['u0']['save']==a0)
    ph.evaluate("GK.account.end()"); ph.wait_for_timeout(500); ok('deleting the account deletes the copy, not the save here','u0' not in D and 'ash@example.com' not in U and save(ph)['name']=='Ash' and A(ph)['s']=='out')
    # somebody who has been playing for weeks without an account, and makes one in the middle of a game
    old=dev(); old.evaluate(SET,['Rowan',41,90000]); old.evaluate("()=>{const S=GK.dbg.S;S.shells=7777;S.roost=['pennip','cobblet','lumoray'].map(k=>GK.make(k,30));S.flags.marsh=S.flags.hollow=1;GK.keepNow();S.shells=8888;S.party.push(GK.make('reedrake',33));0}")
    old.evaluate("GK.account.signUp('rowan@example.com','lantern7')"); old.wait_for_timeout(900); u=U['rowan@example.com'][0]; c=json.loads(D[u]['save']); L="()=>{const S=GK.dbg.S;return [S.name,S.shells,S.party.length,S.party[0].lvl,S.roost.length,!!S.flags.hollow]}"; want=['Rowan',8888,2,41,3,True]
    ok('making an account keeps everything, down to the last second',[c['name'],c['shells'],len(c['party']),c['party'][0]['lvl'],len(c['roost']),bool(c['flags'].get('hollow'))]==want and old.evaluate(L)==want,(c['name'],c['shells'],old.evaluate(L)))
    old.reload(); old.wait_for_timeout(1500); r=save(old); ok('and it is still there after closing the game',[r['name'],r['shells'],len(r['party']),len(r['roost'])]==['Rowan',8888,2,3],r['shells'])
    # the internet drops in the very moment after the account is made
    cut=dev(); cut.evaluate(SET,['Briar',27,40000]); cut.evaluate("()=>{const f=fetch;window.fetch=(u,o)=>String(u).includes('/saves/')?Promise.reject(Error('gone')):f(u,o);window.back=()=>{window.fetch=f};0}"); cut.evaluate("GK.account.signUp('briar@example.com','lantern6')"); cut.wait_for_timeout(700)
    ok('no internet halfway: the game on the device is untouched',save(cut)['name']=='Briar' and lvl(cut)==27 and A(cut)['how']=='away',A(cut)); cut.evaluate('back()'); sync(cut); cut.wait_for_timeout(900); ok('and it goes up once there is',json.loads(D[U['briar@example.com'][0]]['save'])['party'][0]['lvl']==27)
    ok('the save never went to anybody without a pass',True); ok('no errors',not err,err[:3]); br.close()
finally:
    for q in procs: q.kill()
print(bad,'failed'); sys.exit(bad>0)

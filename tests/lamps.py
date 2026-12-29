# The three lamps that wardens hand over: winning them, the shop before and after, the odds, and saves from before they existed.
# Run: python3 tests/lamps.py <glimkeeper-test> [out]
import sys, subprocess, tempfile
from playwright.sync_api import sync_playwright
exe=sys.argv[1]; out=sys.argv[2] if len(sys.argv)>2 else None; bad=0
def ok(n,c,x=''):
    global bad; bad+=not c; print(('ok   ' if c else 'FAIL ')+n,x,flush=True)
SET="""([map,x,y,flags,bag])=>{const G=GK;G.dbg.S={v:1,tale:{from:99},land:2,four:1,name:'Ash',map,x,y,dir:'d',party:['kilnossus','andromedrake','valkyregal'].map(s=>G.make(s,100)),roost:[],bag,shells:900,flags:Object.fromEntries(flags.map(f=>[f,1])),seen:{},got:{a:1,b:1},been:{saltmere:1,marsh:1},home:'roost',tide:0,lamps:1,me:G.me.random()};G.dbg.begin();0}"""
CUT="""()=>{const B=document.getElementById('body'),bad=[];if(B.scrollHeight>B.clientHeight+2)bad.push(['scrolls',B.scrollHeight,B.clientHeight]);for(const e of B.querySelectorAll('h3,.luck,.line span,.lead,button,.won .it')){const q=e.getBoundingClientRect();if(q.left<0||q.right>innerWidth||q.top<0||q.bottom>innerHeight)bad.push([e.className||e.tagName,Math.round(q.top),Math.round(q.bottom),Math.round(q.left),Math.round(q.right)])}return bad}"""
q=subprocess.Popen([exe,tempfile.mkdtemp()],stdout=subprocess.PIPE,text=True); url=q.stdout.readline().strip()
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); er=[]
    def page(w=1280,h=720): g=b.new_context(viewport={'width':w,'height':h},has_touch=w<900).new_page(); g.on('pageerror',lambda e:er.append(str(e.stack)[:300])); g.goto(url); g.wait_for_timeout(600); return g
    bag=lambda g:g.evaluate("({...GK.dbg.S.bag})"); shot=lambda g,n:out and g.screenshot(path=f'{out}/lamps_{n}.png')
    LV=['starter','marsh','hollow','gale','end','sailed','k_c4']
    for who,lamp,x,flags in (('tamsin','brasslamp',1.25,LV[:1]),('odalys','silverlamp',1.75,LV+['k_tamsin','z_brasslamp']),('safiya','starlamp',2.5,LV+['k_tamsin','k_odalys','z_brasslamp','z_silverlamp'])):
        g=page(); g.evaluate(SET,['saltmere',33,24,flags,{'lamp':3}])
        g.evaluate("id=>{globalThis.DONE=0;GK.PEOPLE.find(p=>p.id===id).talk(GK.dbg.api).then(()=>DONE=1);0}",who); seen=None
        for _ in range(900): # a slow machine needs longer
            if g.evaluate("DONE") : break
            if g.locator('#body.pg-prize').count() and g.is_visible('#sheet'):
                g.wait_for_timeout(500); seen=g.inner_text('#body'); ok(f'{who}: nothing cut off',not g.evaluate(CUT),g.evaluate(CUT)); shot(g,who); g.keyboard.press('Enter'); g.wait_for_timeout(300); continue
            if g.evaluate("GK.dbg.mode")=='battle': g.evaluate("()=>{const B=GK.dbg.B;if(B)for(const f of B.foes||[B.foe])f.hp=Math.min(f.hp,1);0}")
            g.keyboard.press('Enter'); g.wait_for_timeout(140)
        if not seen: print('   ',g.evaluate("[GK.dbg.mode,DONE,GK.dbg.B?.over,GK.dbg.S.flags,document.getElementById('dlg').textContent.slice(0,200),GK.dbg.B?.foe?.sp,GK.dbg.B?.foe?.hp]"))
        ok(f'{who} hands over five of {lamp}',seen and f'{x}×' in seen and bag(g).get(lamp)==5,(seen or '').replace('\n',' | ')); ok('  and they go on sale',lamp in g.evaluate("GK.sold(GK.dbg.has)"))
        g.evaluate("id=>{globalThis.DONE=0;GK.PEOPLE.find(p=>p.id===id).talk(GK.dbg.api).then(()=>DONE=1);0}",who); g.wait_for_timeout(200); g.keyboard.press('Enter'); g.wait_for_timeout(300); g.keyboard.press('Enter'); g.wait_for_timeout(200); ok('  only once',bag(g).get(lamp)==5); g.context.close()
    # other sizes
    for w,h in ((1920,1080),(960,600),(844,390),(667,375),(390,844)):
        g=page(w,h); g.evaluate(SET,['saltmere',33,24,LV+['k_tamsin','k_odalys'],{}]); g.evaluate("()=>{GK.dbg.api.prize('silverlamp');0}"); g.wait_for_timeout(700); c=g.evaluate(CUT); ok(f'{w}x{h}: nothing cut off',not c,c); shot(g,f'{w}'); g.context.close()
    # the shop
    for name,flags,buys,note in (('start',['starter'],['lamp'],'Beat Warden Tamsin in Reedmarsh'),('one',['starter','k_tamsin','z_brasslamp'],['lamp','brasslamp'],'Beat Warden Odalys in Brasswick'),('all',LV+['k_tamsin','k_odalys','k_safiya'],['lamp','brasslamp','silverlamp','starlamp'],None)):
        for w,h in ((1280,720),(844,390)):
            g=page(w,h); g.evaluate(SET,['saltmere',33,24,flags,{}]); g.evaluate("()=>{GK.dbg.api.shop('roost');0}"); g.wait_for_timeout(500); t=g.inner_text('#body'); k=g.evaluate("[...new Set([...document.querySelectorAll('#body [data-k]')].map(e=>e.dataset.k))].filter(k=>GK.ITEMS[k].lamp)"); ok(f'shop, {name}, {w}',k==buys and (note in t if note else 'unlock' not in t),k); shot(g,f'shop_{name}_{w}'); g.context.close()
    # the odds, and throwing each
    g=page(); g.evaluate(SET,['marsh',60,40,LV+['k_tamsin'],{'lamp':9,'brasslamp':9,'silverlamp':9,'starlamp':9}]); g.evaluate("()=>{GK.dbg.battle([GK.make('kelpaladin',40)],'wild');0}")
    for _ in range(60):
        if g.evaluate("!document.getElementById('fight').classList.contains('hush')&&document.querySelectorAll('#moves button').length>0"): break
        g.keyboard.press('Enter'); g.wait_for_timeout(150)
    r=g.evaluate("['lamp','brasslamp','silverlamp','starlamp'].map(k=>GK.dbg.B.odds(k)/GK.dbg.B.odds('lamp'))"); ok('the odds are what it says',[round(v,3) for v in r]==[1,1.25,1.75,2.5],r); g.wait_for_timeout(300); g.click('#tools [data-t=lamp]'); g.wait_for_timeout(500); shot(g,'pick'); ok('the picker says so too','1.25× catch rate' in g.inner_text('#body')); g.context.close()
    g=page(); g.evaluate(SET,['marsh',60,40,['starter'],{}]); g.evaluate("""()=>{const G=GK,c=document.createElement('canvas');c.id='Z';c.width=480;c.height=200;c.style.cssText='position:fixed;inset:0;z-index:99;width:1280px;image-rendering:pixelated;background:#5a9a68';document.body.append(c);const x=c.getContext('2d'),r=(a,b,w,h,k)=>{x.fillStyle=k;x.fillRect(a,b,w,h)};x.imageSmoothingEnabled=false;['lamp','brasslamp','silverlamp','starlamp'].forEach((k,i)=>{const X=20+i*115;const im=new Image;im.src=G.itemURL(k);im.onload=()=>x.drawImage(im,X,10,48,48);for(const [t,dx,dy] of [[.3,0,0],[.37,0,0]]){const s=G.snare(3,k);s.t=t;s.draw(r,X+90,96,1,'#ffb070',true,X,96)}const s=G.snare(3,k);s.t=1.3;s.draw(r,X+45,190,1,'#ffb070',true)});0}"""); g.wait_for_timeout(300); out and g.locator('#Z').screenshot(path=out+'/lamps_art.png'); g.context.close()
    # a save from before, played from the plain page
    import http.server, threading, functools, os
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self,*a): pass
    srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))); threading.Thread(target=srv.serve_forever,daemon=True).start()
    g=b.new_context(viewport={'width':1280,'height':720}).new_page(); g.route('**/fonts.g*',lambda r:r.abort()); g.goto(f'http://127.0.0.1:{srv.server_port}/'); g.wait_for_timeout(500)
    old=lambda:(g.keyboard.press('Space'),g.wait_for_timeout(300),g.click('#bGo'),g.wait_for_timeout(500),g.evaluate("GK.dbg.S.bag"))[-1]
    g.evaluate("()=>localStorage.setItem('glimkeeper-save-1',JSON.stringify({v:1,map:'roost',x:5,y:5,dir:'d',party:[GK.make('kilnub',45)],roost:[],bag:{lamp:3,silverlamp:2},shells:500,tale:{from:99},flags:{starter:1,marsh:1,k_tamsin:1,k_odalys:1},seen:{},got:{},been:{saltmere:1},home:'roost',tide:0,lamps:1}))"); g.reload(); g.wait_for_timeout(600)
    B=old(); ok('older saves get what they have already won',(B.get('brasslamp'),B.get('silverlamp'),B.get('starlamp'))==(5,7,None),B); g.evaluate("GK.dbg.closeSheet()"); g.reload(); g.wait_for_timeout(600); B=old(); ok('and only once',(B.get('brasslamp'),B.get('silverlamp'))==(5,7),B)
    ok('no errors',not er,er[:3]); b.close()
finally: q.terminate()
print(bad,'failed'); sys.exit(bad>0)

# The parts of the story that happen in real time, played in real time: being seen, being struck, running out of breath, playing a tune back,
# losing a fight and trying again, picking a game up half way through. Run: python3 tests/hands.py
import http.server, threading, functools, sys
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.')); threading.Thread(target=srv.serve_forever,daemon=True).start()
SAVE="""([i,k,m,x,y,dir,lead])=>{const G=GK;const s={v:1,map:m,x,y,dir:dir||'d',party:[['hedgemony',60],['kelpaladin',60]].map(q=>G.make(...q)),roost:[],bag:{lamp:9,salve:5},shells:400,flags:{starter:1,wick:1},seen:{},got:{},been:{saltmere:1},home:'roost',tide:0,lamps:1,land:2,four:1,types:2,quick:true};if(i!==null)s.tale={from:i};for(let j=0;j<(i??0);j++)for(const [f] of G.TALES[j].then||[])s.flags[f]=1;if(s.flags.end)s.flags.sailed=1;for(const f of ['lib_open','home_open','ball_open'])s.flags[f]=1;if(i!==null)s.flags['t_'+G.TALES[i].id]=k;Object.assign(s.flags,lead||{});localStorage.setItem('glimkeeper-save-1',JSON.stringify(s));G.carryOn();}"""
bad=0
def ok(n,v):
    global bad; print(('ok   ' if v else 'FAIL ')+n); bad+=not v
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    def page():
        pg=b.new_page(viewport={'width':900,'height':560}); pg.route('**/fonts.g*',lambda r:r.abort()); pg.on('pageerror',lambda e:ok('no errors: '+e.stack[:300],False)); pg.goto(f'http://127.0.0.1:{srv.server_port}/'); pg.wait_for_timeout(500); return pg
    st=lambda pg:pg.evaluate("()=>{const D=GK.dbg,S=D.S;return {m:S.map,x:S.x,y:S.y,busy:D.busy,mode:D.mode,f:S.flags,tale:S.tale,dlg:document.getElementById('dlg').hidden?'':document.getElementById('dlg').innerText,sheet:!document.getElementById('sheet').hidden}}")
    def talk(pg,until,n=90): # keep pressing until something is true
        for _ in range(n):
            s=st(pg)
            if until(s): return s
            pg.keyboard.press('Escape' if s['sheet'] else 'Space'); pg.wait_for_timeout(160)
        return st(pg)
    pg=page()
    # somebody who had already played: Jory catches them up, once
    pg.evaluate(SAVE,[None,0,'fold',30,22,'d',dict(marsh=1,k_tamsin=1,hollow=1,k_ignace=1,gale=1,k_wren=1,end=1,sailed=1,brass=1,k_odalys=1,k_thorne=1,wex=1,posts=1)]); pg.wait_for_timeout(5200); s=st(pg)
    ok('Jory finds you: '+s['dlg'][:40].replace('\n',' '),'Jory' in s['dlg']); s=talk(pg,lambda s:not s['busy'],150); ok(f"joined at chapter {s['tale']['from']+1}, free to walk",s['tale']['from']==8 and not s['busy'])
    ok('the card says '+pg.inner_text('#quest').replace('\n',' | ')[:80],'Library' in pg.inner_text('#quest')); pg.evaluate("()=>GK.keepNow()"); pg.reload(); pg.wait_for_timeout(500); pg.evaluate("()=>GK.carryOn()"); pg.wait_for_timeout(4000); s=st(pg); ok('he does not do it twice',not s['busy'] and s['tale']['from']==8)
    # seen by a guard, and walked back to the door
    pg.evaluate(SAVE,[4,2,'brass_shed',15,7,'l']); s=None
    for _ in range(60):
        pg.wait_for_timeout(200); s=st(pg)
        if s['busy']: break
    ok('a guard sees you',s['busy']); s=talk(pg,lambda s:not s['busy']); ok(f"and you are back at the door {s['x']},{s['y']}",(s['x'],s['y'])==(2,9)); ok('and the step is still to do',s['f']['t_brass']==2)
    pg.wait_for_timeout(2500); ok('the door is a safe place to stand',not st(pg)['busy'])
    # lightning
    pg.evaluate(SAVE,[22,2,'storm',60,60,'d']); pg.evaluate("()=>{const G=GK,D=G.dbg,c=G.TALES[22],q=c.steps[2].spots[0];D.enter('storm',q.x,q.y+4,true)}")
    for d in ['Left','Right','Left']: pg.keyboard.down('Arrow'+d); pg.wait_for_timeout(260); pg.keyboard.up('Arrow'+d); pg.wait_for_timeout(100)
    hit=False
    for _ in range(80):
        pg.wait_for_timeout(200)
        if st(pg)['busy']: hit=True; break
    ok('standing still in a storm gets you struck',hit); s=talk(pg,lambda s:not s['busy']); ok('and you get up again',not s['busy'])
    # breath
    pg.evaluate(SAVE,[19,2,'court_deep',11,14,'d']); pg.wait_for_timeout(700)
    for i in range(20):
        k='ArrowLeft' if i%2 else 'ArrowRight'; pg.keyboard.down(k); pg.wait_for_timeout(330); pg.keyboard.up(k); pg.wait_for_timeout(30)
        if st(pg)['busy']: break
    ok('air runs out',st(pg)['busy']); s=talk(pg,lambda s:not s['busy']); ok(f"and you start again from the steps {s['x']},{s['y']}",(s['x'],s['y'])==(2,15))
    # the tune: wrong, then right
    pg.evaluate(SAVE,[15,1,'mile',98,11,'u']); pg.evaluate("()=>{const q=GK.TALES[15].steps[1].spots[0];GK.dbg.enter('mile',q.x,q.y+1,true);GK.dbg.S.dir='u'}"); pg.wait_for_timeout(500); pg.keyboard.press('Space'); talk(pg,lambda s:'Listen' in s['dlg'] or 'Now you' in s['dlg'])
    pg.wait_for_function("()=>document.getElementById('dlg').innerText.includes('Now you')"); n=pg.locator('#dlg .bells button'); n.nth(3).click(); pg.wait_for_timeout(700); s=st(pg); ok('a wrong note is noticed: '+s['dlg'][:12],'Not quite' in s['dlg'])
    talk(pg,lambda s:'Listen' in s['dlg'] or 'Now you' in s['dlg']); pg.wait_for_function("()=>document.getElementById('dlg').innerText.includes('Now you')")
    for i in [0,2,1]: n.nth(i).click(); pg.wait_for_timeout(120)
    s=talk(pg,lambda s:not s['busy']); ok('the right notes count',any(k.startswith('t_mile_1_') for k in s['f']))
    # losing a story fight leaves the step where it was
    pg.evaluate(SAVE,[7,2,'wood_heart',9,6,'u']); pg.evaluate("()=>{GK.dbg.S.party.forEach(m=>{m.lvl=5;m.hp=9})}"); pg.wait_for_timeout(500); pg.keyboard.press('Space')
    for _ in range(60):
        s=st(pg)
        if s['mode']=='battle': break
        o=pg.locator('#dlg .opts button'); (o.nth(1).click() if o.count() else pg.keyboard.press('Space')); pg.wait_for_timeout(200)
    ok('the tree wants to play',s['mode']=='battle')
    for _ in range(200):
        s=st(pg)
        if s['mode']!='battle' and not s['busy']: break
        pg.keyboard.press('Enter'); pg.wait_for_timeout(180)
    ok(f"beaten, you wake up at {s['m']} with the step still to do",s['f']['t_wood']==2 and s['m']!='wood_heart'); ok('and the arrow points back to the gap',pg.evaluate("()=>{GK.dbg.enter('wood',20,80,true);const a=GK.tale.aim(),o=GK.TALES[7].doors[0];return a&&a[1]===o.x&&a[2]===o.y}"))
    # a scene that runs from beginning to end with people walking about in it
    pg.evaluate(SAVE,[25,0,'last',60,60,'u',{'T_last':1,'dawn':1}]); pg.evaluate("()=>{const q=GK.PEOPLE.find(q=>q.id==='last10');const D=GK.dbg;for(const [a,b,d] of [[0,1,'u'],[0,-1,'d'],[-1,0,'r']])if(!D.blocked(q.x+a,q.y+b)){D.enter('last',q.x+a,q.y+b,true);D.S.dir=d;break}}"); pg.wait_for_timeout(600); pg.keyboard.press('Space'); s=talk(pg,lambda s:not s['busy'],160); ok('the brothers meet',s['f'].get('t_home')==1)
    b.close()
print('hands: '+('all fine' if not bad else f'{bad} failed')); sys.exit(bool(bad))

# Playing together, with a stand-in for the room: several windows of the game telling each other things. Run: python3 tests/friends.py [out]
import os, sys, http.server, threading, functools, queue
ears=[]
from playwright.sync_api import sync_playwright
bad=0; out=sys.argv[1] if len(sys.argv)>1 else None
def ok(n,v,x=''):
    global bad; bad+=not v; print('ok  ' if v else 'FAIL',n,x)
ROOM="""(()=>{const id='p'+Math.random().toString(36).slice(2,12),ch={postMessage:(m)=>{const d=40+Math.random()*50;setTimeout(()=>fetch('/room',{method:'POST',body:JSON.stringify(m),keepalive:true}).catch(()=>{}),m.bye?0:Math.max(d,(window.after||0)-performance.now()+1));window.after=performance.now()+d}},all=new Map([[id,{peer:id,by:null,isMe:true,sameTab:true,kind:'viewer',guest:false,presence:{},updatedAt:0}]]);let fns=[],due=0,cons=[];
const fire=()=>{if(due)return;due=1;setTimeout(()=>{due=0;const peers=Object.freeze([...all.values()]);fns.forEach(f=>f({peers,joined:[],left:[],updated:[]}))},16)},send=()=>{window.sent=(window.sent||0)+1;ch.postMessage({id,p:all.get(id).presence})};let t=0;
ch.onmessage=(e)=>{const m=e.data;if(m.bye){all.delete(m.id);return fire()}const fresh=!all.has(m.id);if(m.p)all.set(m.id,Object.freeze({peer:m.id,by:null,isMe:false,sameTab:false,kind:m.kind||'viewer',guest:true,presence:Object.freeze(m.p),updatedAt:Date.now()}));if(fresh||m.hi)send();fire()};
const room={presence:async(patch)=>{const me=all.get(id),p={...me.presence,...patch};for(const k in p)if(p[k]===null)delete p[k];if(JSON.stringify(p).length>4096)throw {code:'invalid_argument'};window.most=Math.max(window.most||0,JSON.stringify(p).length);all.set(id,{...me,presence:p});if(!t)t=setTimeout(()=>{t=0;send()},33);fire()},onPeers:(f)=>{fns.push(f);fire();return()=>{}},onConnection:(f)=>{cons.push(f);setTimeout(()=>f(true),0);return()=>{}},connected:()=>true,peers:()=>[...all.values()]};
window.mine=()=>all.get(id).presence;window.cut=(v)=>cons.forEach(f=>f(v));new EventSource('/room').onmessage=(e)=>{const d=JSON.parse(e.data);if(d.id!==id)ch.onmessage({data:d})};addEventListener('pagehide',()=>ch.postMessage({id,bye:1}));setTimeout(()=>ch.postMessage({id,hi:1,p:{}}),50);window.claude={use:async(n)=>n==='room'?room:null};window.fake=(p,o)=>ch.postMessage({id:o||'evil',p})})()"""
SET="""([name,map,x,y,been,silly])=>{const G=GK;const S={v:1,land:2,name,map,x,y,dir:'d',party:[G.make('kilnossus',40),G.make('snowtorious',46)],roost:[],bag:{lamp:9},shells:50,tale:{from:99},flags:{starter:1,end:1},seen:{},got:{},been,home:'roost',tide:0,lamps:1};if(silly)S.me=G.me.random(silly>1);G.dbg.S=S;G.dbg.begin();G.audio.on&&0;0}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); err=[]; dress=lambda c:0
    if out and os.path.exists('/tmp/ui.py'):
        src=open('/tmp/ui.py').read(); ns={'sys':sys}; exec(src[src.index("R='/home"):src.index('SAVE=')],ns); CSS,F=ns['CSS'],ns['F']; dress=lambda c:(c.route('**/fonts.g*/**',lambda r:r.fulfill(content_type='text/css',body=CSS)),c.route('https://x.test/*',lambda r:r.fulfill(path=F+r.request.url.split('/')[-1],headers={'access-control-allow-origin':'*'})))
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self,*a): pass
        def do_POST(self):
            d=self.rfile.read(int(self.headers['content-length'])); self.send_response(204); self.end_headers(); [q.put(d) for q in list(ears)]
        def do_GET(self):
            if self.path!='/room': return super().do_GET()
            self.send_response(200); self.send_header('content-type','text/event-stream'); self.end_headers(); q=queue.Queue(); ears.append(q)
            try:
                while True: self.wfile.write(b'data: '+q.get()+b'\n\n'); self.wfile.flush()
            except OSError: ears.remove(q)
    srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=os.getcwd())); threading.Thread(target=srv.serve_forever,daemon=True).start(); url=f'http://127.0.0.1:{srv.server_port}/index.html'
    def page(): c=b.new_context(viewport={'width':1366,'height':768}); c.add_init_script(ROOM); dress(c); g=c.new_page(); g.on('pageerror',lambda e:err.append(str(e.stack)[:400])); g.goto(url); g.wait_for_timeout(700); return g
    a=page(); ok('nobody is shown while you are on the title',a.evaluate("GK.net.friends.length")==0); a.evaluate(SET,['Ash','saltmere',33,24,{'saltmere':1,'marsh':1},1]); a.wait_for_timeout(500); x,y=a.evaluate("[GK.dbg.S.x,GK.dbg.S.y]")
    a.keyboard.press('Escape'); ok('the menu has a Friends line',a.locator('#list button').nth(6).inner_text()=='Friends'); a.keyboard.press('Escape')
    m=page(); m.evaluate(SET,['Maya','saltmere',35,24,{'saltmere':1,'marsh':1,'gale':1},2]); a.wait_for_timeout(900)
    f=lambda g:g.evaluate("GK.net.friends.map(f=>({n:f.name,m:f.map,x:f.x,y:f.y,px:f.px,py:f.py,look:!!f.look,team:f.team.length,d:f.doing}))")
    ok('they see each other',[q['n'] for q in f(a)]==['Maya'] and [q['n'] for q in f(m)]==['Ash'],f(a)); ok('with looks and teams',f(a)[0]['look'] and f(a)[0]['team']==2); ok('and are told so','Maya' in a.inner_text('#log') or 'Maya' in a.inner_text('#who')); ok('a name over the head','Maya' in a.inner_text('#tags'))
    if out: a.screenshot(path=out+'/f1.png')
    # walking: the path it takes on the other screen
    m.evaluate("GK.dbg.down('l')"); tr=[]
    for _ in range(26): m.wait_for_timeout(40); tr.append(a.evaluate("[GK.net.friends[0].px,GK.net.friends[0].py]"))
    m.evaluate("GK.dbg.up('l')"); m.wait_for_timeout(700); a.wait_for_timeout(300); q=f(a)[0]; w=m.evaluate("[GK.dbg.S.x,GK.dbg.S.y]"); st=[abs(tr[i+1][0]-tr[i][0])+abs(tr[i+1][1]-tr[i][1]) for i in range(len(tr)-1)]; ok('ends on the same tile',[q['px'],q['py']]==w and w[0]<35,(w,q['px'],q['py'])); ok('glides there',max(st)<1.6 and sum(1 for s in st if 0<s<0.95)>3,f'longest hop {max(st):.2f} tiles')
    # talking
    a.keyboard.press('t'); ok('T opens the box',a.is_visible('#chat') and a.evaluate("document.activeElement.id")=='said'); x0=a.evaluate("GK.dbg.S.x"); a.keyboard.type('wasd <b>hi</b> & meet at the lamp');
    if out: a.screenshot(path=out+'/f2.png')
    a.keyboard.press('Enter'); m.wait_for_timeout(500); ok('typing does not walk you',a.evaluate("GK.dbg.S.x")==x0); ok('they hear it, as plain words','<b>hi</b> & meet' in m.inner_text('#tags') and m.evaluate("document.querySelectorAll('#tags p b,#log p b b').length")==0,m.inner_text('#tags')); m.keyboard.press('2'); m.wait_for_timeout(200); a.wait_for_timeout(400); ok('a heart arrives',a.evaluate("!!document.querySelector('#tags p img')"))
    if out: a.screenshot(path=out+'/f3.png')
    a.keyboard.press('t'); a.keyboard.press('Escape'); ok('Escape closes it and nothing else',not a.is_visible('#chat') and a.evaluate("GK.dbg.pause")==-1)
    # a friend far off, and one somewhere else
    m.evaluate("GK.dbg.enter('saltmere',50,40)"); a.wait_for_timeout(500); ok('off the screen they get a pointer',a.evaluate("!!document.querySelector('#tags .far')")); 
    if out: a.screenshot(path=out+'/f4.png')
    m.evaluate("()=>{const e=Object.values(GK.MAPS.saltmere.exits).find(e=>e[0]==='gale');GK.dbg.enter(...e.slice(0,3))}"); a.wait_for_timeout(900); ok('a place you have not been is not named','somewhere new' in a.inner_text('#who') and 'Gale' not in a.inner_text('#who'),a.inner_text('#who')); a.evaluate("()=>{GK.dbg.menu('Friends');0}"); a.wait_for_timeout(300); ok('and you cannot jump there',a.locator('[data-k^="go:"]').is_disabled()); a.keyboard.press('Escape')
    m.evaluate("()=>{const e=Object.values(GK.MAPS.saltmere.exits).find(e=>e[0]==='marsh');GK.dbg.enter(...e.slice(0,3))}"); a.wait_for_timeout(400); a.evaluate("()=>{GK.dbg.menu('Friends');0}"); a.wait_for_timeout(400)
    if out: a.screenshot(path=out+'/f5.png')
    a.click('[data-k^="go:"]'); a.wait_for_function("GK.dbg.S.map==='marsh'&&!GK.dbg.busy",timeout=9000); ok('go to them',a.evaluate("!GK.dbg.blocked(GK.dbg.S.x,GK.dbg.S.y)"),a.evaluate("[GK.dbg.S.x,GK.dbg.S.y]")); a.wait_for_timeout(300); ok('and there they are',a.evaluate("GK.net.here('marsh').length")==1)
    # every way in anyone can be offered is somewhere you can stand
    r=a.evaluate("""()=>{const G=GK,M=G.MAPS,S={map:'x',been:{}},o=[];for(const m in M)if(!M[m].inside)S.been[m]=1;for(const m in M){const w=G.net.way({map:m,x:1,y:1},S,()=>true);if(!w){if(!M[m].inside&&!M[m].exact)o.push('no way to '+m);continue}G.dbg.S.map=w[0];if(G.dbg.blocked(w[1],w[2]))o.push(m+' lands in a wall '+w)}G.dbg.S.map='marsh';return o}"""); ok('every meeting place can be stood on',not r,r)
    # a battle
    m.evaluate("()=>{GK.odds=()=>0;GK.fast=true;GK.dbg.battle([GK.make('pennip',20)],'wild');0}"); a.wait_for_timeout(500); ok('you can see they are in a battle',f(a)[0]['d']=='battle')
    # rubbish from a stranger
    for i,j in enumerate(['{at:["constructor",1,1,"d"]}','{at:["marsh",1e9,-4,"d"]}','{at:["marsh",5,5,"dl"],name:"<img src=x onerror=window.pwn=1>",look:{hair:"x",skin:"url(x)",__proto__:{a:1}},team:[["toString",5],["pennip",1e9],5,null],doing:{},say:{n:1,t:{}},lit:"9"}','{at:["marsh",6,5,7],name:{},look:"x".repeat(3000),team:"no",say:[]}','{at:"marsh"}','{at:["marsh",5,5,"d"],name:"\\u202e\\u0000\\n",say:{n:2,t:"x".repeat(900)}}']): a.evaluate(f"()=>{{window.claude&&0}}"); m.evaluate(f"()=>fake({j},'evil{i}')")
    a.wait_for_timeout(500); a.evaluate("()=>{GK.dbg.menu('Friends');0}"); a.wait_for_timeout(300); l=a.evaluate("GK.net.friends.map(f=>[f.name,f.map,f.x,f.y,f.team.length,f.said.length])"); ok('rubbish is thrown out or trimmed',len(l)==4 and all(len(q[0])<=10 and q[4]<=2 and q[5]<=60 for q in l) and not a.evaluate("window.pwn||document.querySelectorAll('#body img[src=x],#tags img[src=x]').length"),l); a.keyboard.press('Escape')
    # a crowd
    m.evaluate("()=>{for(let i=0;i<14;i++)fake({at:['marsh',60+i%7,40+(i/7|0),'d'],name:'P'+i,look:GK.me.random(true),team:[]},'crowd'+i)}"); a.evaluate("()=>{const G=GK;G.dbg.S.x=GK.net.friends[1].x;}"); a.wait_for_timeout(1500); n=a.evaluate("async()=>{let n=0,go=1;const t=performance.now();const f=()=>{n++;go&&requestAnimationFrame(f)};f();await new Promise(r=>setTimeout(r,1500));go=0;return n/1.5}"); ok('a crowd still runs smoothly',n>30,f'{n:.0f} frames a second'); ok('what you send stays small',a.evaluate("window.most")<2000,a.evaluate("window.most"))
    # leaving, losing the line
    m.close(run_before_unload=True); a.wait_for_timeout(900); ok('gone when they close it','Maya' not in [q['n'] for q in f(a)]); a.evaluate("cut(false)"); a.wait_for_timeout(100); a.keyboard.press('t'); ok('no line, no chat box',not a.is_visible('#chat')); a.evaluate("cut(true)")
    a.evaluate("()=>{GK.dbg.toTitle();0}"); a.wait_for_timeout(300); ok('leaving for the title takes you out of the world',a.evaluate("!('at' in mine())"),a.evaluate("mine().at")); a.close()
    d=b.new_page(); d.on('pageerror',lambda e:err.append(str(e.stack)[:300])); d.goto(url); d.wait_for_timeout(700); d.evaluate(SET,['Solo','saltmere',33,24,{'saltmere':1},0]); d.wait_for_timeout(300); d.keyboard.press('Escape'); ok('without a room it is the same game as before',d.locator('#list button').count()==10 and not d.is_visible('#kT') and not d.is_visible('#who'))
    ok('no errors',not err,err[:3]); b.close()
print(bad,'failed'); sys.exit(bad>0)

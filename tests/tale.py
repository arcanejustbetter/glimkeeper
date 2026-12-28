# Plays the story by itself, every chapter in order, by jumping from place to place. Run: python3 tests/tale.py
# The long way round, on foot and against everybody, is tests/play.py.
import os, sys, http.server, threading, functools
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.')); threading.Thread(target=srv.serve_forever,daemon=True).start()
BOT="""async (from)=>{
 const G=GK,D=G.dbg,T=G.tale,Z=()=>new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=()=>r();c.port2.postMessage(0)}),$=i=>document.getElementById(i),V={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]}; G.fast=true;G.paused=true; let fights=0,sheets=0; 
 const boot=()=>{D.S.party=['hedgemony','kelpaladin','cerberupt','stormpede'].map(k=>G.make(k,G.TOP))};
 const settle=async()=>{for(let n=0;n<60000;n++){await Z(); if(D.mode==='battle'&&D.B&&G.choose){const b=D.B;if(b.over)continue;if(!b.mustSwap&&!$('moves').children.length)continue;const c=G.choose;G.choose=null;fights++;b.foes.forEach(f=>{if(f.hp>0)f.hp=1});if(b.mustSwap){c({swap:b.party.findIndex(m=>m.hp>0)});continue}const k=G.known(b.ally).filter(k=>G.MOVES[k].pow&&G.MOVES[k].cost<=b.a.glow&&b.guess('a',k)>0).sort((x,y)=>b.guess('a',y)-b.guess('a',x))[0];if(!k){const i=b.party.findIndex((m,i)=>m.hp>0&&i!==b.ai);if(b.a.glow>3&&i>=0){c({swap:i});continue}}c(k?{move:k}:{guard:1});continue}
   if(!$('dlg').hidden){const o=$('dlg').querySelector('.opts button');if(o){o.click();continue}} if(!$('sheet').hidden){sheets++;const k=document.querySelector('#body [data-k=kilnub]');if(k&&!D.has('starter')){k.click();continue} if(!$('sx').hidden){$('sx').click();continue}} if(D.busy)continue; if(D.walking){D.tick(.05);continue} return} throw Error('stuck in '+D.S.map+' '+D.S.x+','+D.S.y)};
 const free=(x,y)=>!D.blocked(x,y)&&!G.MAPS[D.S.map].exits[x+','+y];
 const goTo=async([m,x,y])=>{D.S.party.forEach(q=>q.hp=G.stats(q).hp); for(const [d,[a,b]] of Object.entries(V)){D.S.map=m;if(!free(x-a,y-b))continue;D.enter(m,x-a,y-b);D.pump();await settle();if(D.S.map!==m)return 0;D.S.dir=d;return 1} for(const [d,[a,b]] of Object.entries(V)){D.S.map=m;if(D.tileAt(x-a,y-b)==='T'&&free(x-2*a,y-2*b)){D.enter(m,x-2*a,y-2*b);await settle();D.S.dir=d;return 1}} throw Error('cannot stand by '+[m,x,y])};
 $('bNew').click(); await settle(); D.S.me=G.me.random(true); boot(); if(from!==null){delete D.S.tale;}
 const flags=(c)=>{for(const [f] of c.then||[]){D.S.flags[f]=1;if(f==='end')D.S.flags.sailed=1}};
 const done=[]; if(from!==null){for(let i=0;i<from;i++)flags(G.TALES[i]);D.S.been={};const b={start:'marsh',dun:'glass',toll:'wex',wood:'fold',pass:'cairn',under:'salt',salt:'dun',mile:'vesper',briar:'moth',cinder:'wyrm',storm:'hook'};for(let i=0;i<from;i++){const c=G.TALES[i];if(b[c.id])D.S.been[b[c.id]]=1;}D.enter('saltmere',30,20);D.pump();await settle();if(D.S.tale.from!==from)throw Error('joined at '+D.S.tale.from+', not '+from)}
 const extra=window.EXTRAS,first=extra?0:D.S.tale.from,last=extra?D.S.tale.from:G.TALES.length;for(let i=first;i<last;i++){const c=G.TALES[i];if(extra&&!T.open(c))throw Error('the extra '+c.id+' is shut');if(!extra&&T.main()!==c)throw Error('main is '+T.main()?.id+' not '+c.id);let was='';
  for(let n=0;!T.done(c);n++){if(n>70)throw Error(c.id+' step '+T.stage(c)+' will not move on: '+c.steps[T.stage(c)].t);const at=T.stage(c),st=c.steps[at]; if(!st)break; if(st.need&&!D.has(st.need))for(const [f] of c.then)if(f===st.need)D.S.flags[f]=1;
   console.log('TALE '+c.id+' '+at+' '+D.S.map); let a=T.aim(true,c); if(!a)throw Error(c.id+' step '+at+' points nowhere'); 
   if(st.paces){D.enter(st.on,a[1],a[2]+1);T.walked=99;D.pump();await settle();continue}
   if(st.go){const m=[].concat(st.go)[0];if(G.MAPS[m].t[a[2]]&&a[0]===m){D.enter(m,...(G.MAPS[m].in||a.slice(1)));D.pump();await settle();continue}}
   if(st.chase||st.near||st.warm){D.S.map=a[0];D.enter(a[0],a[1],a[2]);D.pump();await settle();continue}
   if(st.dig){D.enter(a[0],a[1],a[2]);D.act();await settle();continue}
   if(st.spots?.some(o=>o.m==='wood_heart')){D.enter('wood_maze',11,9);for(const d of ['u','r','u','l']){const [x,y]={u:[11,1],r:[21,9],l:[1,9]}[d];D.S.x=x;D.S.y=y;D.down(d);D.tick(.02);D.up(d);await settle()}if(D.S.map!=='wood_heart')throw Error('the maze led to '+D.S.map);a=['wood_heart',9,5]}
   if(!(await goTo(a)))continue; D.act();await settle();}
  done.push(c.id);flags(c);if(!c.steps.every((s)=>s.t))throw Error('x');}
 const card=extra?0:T.card();if(card)throw Error('still says '+card.t);
 return {done:done.length,fights,sheets,shells:D.S.shells,team:D.S.party.length+D.S.roost.length,flags:Object.keys(D.S.flags).filter(k=>k.startsWith('T_')).length}}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); bad=0
    for f in ([None if a=='new' else a if a=='extras' else int(a) for a in sys.argv[1:]] if len(sys.argv)>1 else [None,*range(1,26),'extras']):
        pg=b.new_page(viewport={'width':900,'height':600}); pg.route('**/fonts.g*',lambda r:r.abort()); errs=[]; os.environ.get('SAY') and pg.on('console',lambda m:m.text.startswith('TALE') and print(m.text,flush=True)); pg.on('pageerror',lambda e:errs.append(e.stack[:400])); pg.goto(f'http://127.0.0.1:{srv.server_port}/'); pg.wait_for_timeout(150)
        if f=='extras': pg.evaluate('()=>{window.EXTRAS=1}') # everything before the end, by somebody who had already been past it all
        try: r=pg.evaluate(BOT,25 if f=='extras' else f); print('from the start' if f is None else f'joined at {f}',r,'ERRORS '+str(errs) if errs else ''); bad+=bool(errs)
        except Exception as e: bad+=1; print('FAILED','start' if f is None else f,str(e)[:300],errs[:2])
        pg.close()
    b.close(); print('story: '+('all fine' if not bad else f'{bad} failed')); sys.exit(bool(bad))

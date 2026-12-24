# Plays the whole game with a bot, start to credits. Run: python3 tests/play.py [starter]
import sys, http.server, threading, functools
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.')); threading.Thread(target=srv.serve_forever,daemon=True).start()
BOT="""async (starter)=>{
 const G=GK,D=G.dbg,log=[],Z=()=>new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=()=>r();c.port2.postMessage(0)}),$=i=>document.getElementById(i); G.fast=true;G.paused=true; let fights=0,losses=0,turns=0,guard=0;
 const V={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]};
 const settle=async()=>{for(let n=0;n<60000;n++){ await Z();
   if(D.mode==='battle'&&D.B&&G.choose){const b=D.B; if(b.over)continue;
     if(b.mustSwap){const i=b.party.findIndex(m=>m.hp>0);const c=G.choose;G.choose=null;c({swap:i});continue}
     if(!$('moves').children.length)continue; turns++; const c=G.choose;G.choose=null;const mx=G.stats(b.ally).hp,I=b.intent;
     if(I.k==='move'&&G.MOVES[I.move].cost>=3&&!b.f.daze){c({guard:1});continue}
     if(D.S.bag.salve>0&&b.ally.hp<mx*.35){D.S.bag.salve--;c({item:'salve',target:b.ai});continue}
     if(b.kind==='wild'&&D.S.party.length<4&&!D.S.got[b.foe.sp]&&b.foe.hp<G.stats(b.foe).hp*.6){c({attune:3});continue}
     const mv=G.movesAt(b.ally.sp,b.ally.lvl).filter(k=>G.MOVES[k].cost<=b.a.glow),sc=k=>{const m=G.MOVES[k];return m.heal?(b.ally.hp<mx*.4?200:0):(m.pow||0)*G.eff(m.el,G.SPECIES[b.foe.sp].el)};
     c({move:mv.sort((x,y)=>sc(y)-sc(x))[0]});continue}
   if(!$('dlg').hidden){const o=$('dlg').querySelector('.opts button');if(o){o.click();continue}}
   if(!$('sheet').hidden){const k=document.querySelector('#body [data-k='+starter+']');if(k&&!D.has('starter')){k.click();continue} if(!$('sx').hidden){$('sx').click();continue}}
   if(D.busy){continue} if(D.walking){D.tick(.05);continue} return}
   throw Error('stuck in '+D.S.map+' '+D.S.x+','+D.S.y+' mode '+D.mode)};
 const path=(tx,ty,near)=>{const S=D.S,q=[[S.x,S.y]],pr={[S.x+','+S.y]:null},ex=G.MAPS[S.map].exits;while(q.length){const [x,y]=q.shift();if(near?Math.abs(x-tx)+Math.abs(y-ty)===1:x===tx&&y===ty){const r=[];let k=x+','+y;while(pr[k]){r.unshift(pr[k][1]);k=pr[k][0]}return r}
   for(const d in V){const a=x+V[d][0],b=y+V[d][1],k=a+','+b;if(k in pr||D.blocked(a,b)||(ex[k]&&!(a===tx&&b===ty))||G.PICKUPS.some(i=>i[0]===S.map&&i[1]===a&&i[2]===b&&!D.has('i_'+i.slice(0,3))))continue;pr[k]=[x+','+y,d];q.push([a,b])}}return null};
 const walk1=async d=>{D.down(d);D.tick(.02);D.up(d);await settle()};
 const go=async(tx,ty,near)=>{const m=D.S.map;for(let n=0;n<400;n++){if(D.S.map!==m)return;const p=path(tx,ty,near);if(!p)throw Error('no path to '+tx+','+ty+' on '+D.S.map+' from '+D.S.x+','+D.S.y);if(!p.length)return;await walk1(p[0])}throw Error('walk loop')};
 const use=async(tx,ty)=>{await go(tx,ty,1);D.S.dir=Object.keys(V).find(d=>D.S.x+V[d][0]===tx&&D.S.y+V[d][1]===ty);D.act();await settle()};
 const to=async map=>{const R={};const q=[D.S.map];R[D.S.map]=null;while(q.length){const c=q.shift();for(const [k,e] of Object.entries(G.MAPS[c].exits))if(!(e[0] in R)){R[e[0]]=[c,k];q.push(e[0])}}const st=[];let c=map;while(R[c]){st.unshift(R[c][1]);c=R[c][0]}for(const k of st){const [x,y]=k.split(',').map(Number);await go(x,y);if(D.S.map==='roost')return to(map)}};
 const lead=()=>D.S.party[0].lvl, note=t=>console.log('BOT '+t+' | party '+D.S.party.map(m=>m.sp+m.lvl).join(' ')+' | shells '+D.S.shells+' | battle turns '+turns);
 const train=async(map,l)=>{for(let n=0;n<60&&(lead()<l);n++){await to(map);if(D.S.party[0].hp<G.stats(D.S.party[0]).hp*.5){const o=D.S.map;await to('roost');await use(5,1);continue}const m=D.motes.filter(m=>path(m.x,m.y))[0];if(!m){D.enter(map,D.S.x,D.S.y);continue}fights++;D.motes.splice(D.motes.indexOf(m),1);D.motes.push(m);D.meet(m);await settle()}};
 const person=async id=>{for(let n=0;n<8&&!D.has('k_'+id);n++){const P=G.PEOPLE.find(p=>p.id===id);await to(P.m);await use(P.x,P.y);if(!D.has('k_'+id)){losses++;await to('roost');await use(5,1);await train({tamsin:'marsh',ignace:'hollow',wren:'gale'}[id]||P.m,lead()+1)}}};
 const S0=D; D.begin&&0; $('bNew').click(); await settle(); note('chose starter');
 await to('shop'); await use(4,3); await to('cottage'); await use(4,4);
 await person('jory'); await train('marsh',7); note('trained'); await person('tamsin'); await use(3,6); note('marsh lit '+D.has('marsh'));
 await to('hollow'); await train('hollow',11); await person('ignace'); await use(12,1); note('hollow lit '+D.has('hollow'));
 await train('gale',15); await person('wren'); await use(5,6); note('gale lit '+D.has('gale'));
 let tries=0; while(!D.has('end')&&tries++<8){await to('roost');await use(5,1);await to('lamp');if(D.S.map==='lamp'&&!D.has('end'))await go(6,5);await settle();if(!D.has('end'))await train('gale',lead()+1)}
 note('ending '+D.has('end')+' after '+tries+' tries');
 await to('keeper'); await use(4,3); for(const i of G.PICKUPS){await to(i[0]);if(!D.has('i_'+i.slice(0,3)))await use(i[1],i[2])} note('pickups all taken');
 await to('saltmere');
 return {log,wildTrainingFights:fights,wardenLosses:losses,turns,saved:!!localStorage.getItem('glimkeeper-save-1')}}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); errs=0
    for st in (sys.argv[1:] or ['kilnub','belbrine','thatchet']):
        pg=b.new_page(viewport={'width':390,'height':760}); pg.route('**/fonts.g*',lambda r:r.abort())
        pg.on('pageerror',lambda e:print('PAGE ERROR',e.stack[:500],flush=True)); pg.on('console',lambda m:m.text.startswith('BOT') and print(m.text,flush=True)); pg.goto(f'http://127.0.0.1:{srv.server_port}/'); pg.wait_for_timeout(200)
        try:
            r=pg.evaluate(BOT,st); print('\n'.join(r.pop('log'))); print(st,r)
        except Exception as e: errs=1; print(st,'FAILED',str(e)[:400])
    b.close()
sys.exit(errs)

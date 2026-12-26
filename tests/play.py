# Plays the whole game with a bot, start to credits. Run: python3 tests/play.py [starter]
import sys, http.server, threading, functools
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.')); threading.Thread(target=srv.serve_forever,daemon=True).start()
BOT="""async (starter)=>{
 const G=GK,D=G.dbg,log=[],Z=()=>new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=()=>r();c.port2.postMessage(0)}),$=i=>document.getElementById(i); G.fast=true;G.paused=true; let fights=0,losses=0,turns=0,guard=0;
 const V={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]};
 const settle=async()=>{for(let n=0;n<90000;n++){ await Z();
   if(D.mode==='battle'&&D.B&&G.choose){const b=D.B; if(b.over)continue;
     if(b.mustSwap){const i=b.party.findIndex(m=>m.hp>0);const c=G.choose;G.choose=null;c({swap:i});continue}
     if(!$('moves').children.length)continue; turns++; const c=G.choose;G.choose=null;const mx=G.stats(b.ally).hp,I=b.intent;
     if(I.k==='move'&&G.MOVES[I.move].cost>=3&&!b.f.daze){c({guard:1});continue}
     if(D.S.bag.salve>0&&b.ally.hp<mx*.35){D.S.bag.salve--;c({item:'salve',target:b.ai});continue}
     if(D.S.bag.deep>0&&b.ally.hp<mx*.35){D.S.bag.deep--;c({item:'deep',target:b.ai});continue}
     if(b.kind==='wild'&&!D.S.got[b.foe.sp]&&b.foe.hp<G.stats(b.foe).hp*.6){if(!D.S.bag.lamp&&D.S.shells>=10){D.S.shells-=10;D.S.bag.lamp=1;D.spent=(D.spent||0)+10} if(D.S.bag.lamp>0){D.S.bag.lamp--;c({lamp:'lamp'});continue}}
     const mv=G.known(b.ally).filter(k=>G.MOVES[k].cost<=b.a.glow),sc=k=>{const m=G.MOVES[k];return m.heal?(b.ally.hp<mx*.4?200:0):(m.pow||0)*(m.hits||1)*G.eff(m.el,G.SPECIES[b.foe.sp].el)};
     c({move:mv.sort((x,y)=>sc(y)-sc(x))[0]});continue}
   if(!$('dlg').hidden){const o=$('dlg').querySelector('.opts button');if(o){o.click();continue}}
   if(!$('sheet').hidden){const k=document.querySelector('#body [data-k='+starter+']');if(k&&!D.has('starter')){k.click();continue} if(!$('sx').hidden){$('sx').click();continue}}
   if(D.busy){continue} if(D.walking){D.tick(.05);continue} return}
   throw Error('stuck in '+D.S.map+' '+D.S.x+','+D.S.y+' mode '+D.mode)};
 const path=(tx,ty,near)=>{const S=D.S,q=[[S.x,S.y]],pr={[S.x+','+S.y]:null},ex=G.MAPS[S.map].exits;while(q.length){const [x,y]=q.shift();if(near?Math.abs(x-tx)+Math.abs(y-ty)===1:x===tx&&y===ty){const r=[];let k=x+','+y;while(pr[k]){r.unshift(pr[k][1]);k=pr[k][0]}return r}
   for(const d in V){const a=x+V[d][0],b=y+V[d][1],k=a+','+b;if(k in pr||D.blocked(a,b)||(ex[k]&&!(a===tx&&b===ty))||G.PICKUPS.some(i=>i[0]===S.map&&i[1]===a&&i[2]===b&&!D.has('i_'+i.slice(0,3))))continue;pr[k]=[x+','+y,d];q.push([a,b])}}return null};
 const walk1=async d=>{D.down(d);D.tick(.02);D.up(d);await settle()};
 const go=async(tx,ty,near)=>{const m=D.S.map;for(let n=0;n<900;n++){if(D.S.map!==m)return;let p=path(tx,ty,near);
   if(!p&&m==='mile'){ // search over position and tide together
     const S=D.S,t0=S.tide,q=[[S.x,S.y,t0]],pr={[[S.x,S.y,t0]]:null};let hit=null;
     while(q.length&&!hit){const [x,y,t]=q.shift();if(near?Math.abs(x-tx)+Math.abs(y-ty)===1:x===tx&&y===ty){hit=[x,y,t];break}S.tide=t;
       for(const d in V){const a=x+V[d][0],b=y+V[d][1];if(D.tileAt(a,b)==='J'&&!([x,y,t^1] in pr)&&D.tileAt(x,y)!=='~'){pr[[x,y,t^1]]=[[x,y,t],'ring',d];q.push([x,y,t^1])}if(D.blocked(a,b)||[a,b,t] in pr||(G.MAPS.mile.exits[a+','+b]&&!(a===tx&&b===ty)))continue;pr[[a,b,t]]=[[x,y,t],'walk',d];q.push([a,b,t])}}
     S.tide=t0;if(!hit)throw Error('tide puzzle has no answer from '+S.x+','+S.y+' tide '+t0+' to '+tx+','+ty);let k=hit,step=null;while(pr[k]){step=pr[k];k=pr[k][0]}
     if(!step)return;if(step[1]==='ring'){S.dir=step[2];D.act();await settle()}else await walk1(step[2]);continue}
   if(!p)throw Error('no path to '+tx+','+ty+' on '+D.S.map+' from '+D.S.x+','+D.S.y);if(!p.length)return;await walk1(p[0])}throw Error('walk loop')};
 const use=async(tx,ty)=>{const M0=D.S.map;for(let n=0;n<12;n++){await go(tx,ty,1);if(D.S.map===M0)break;losses++;D.S.party.forEach(m=>m.hp=G.stats(m).hp);await to(M0)}D.S.dir=Object.keys(V).find(d=>D.S.x+V[d][0]===tx&&D.S.y+V[d][1]===ty);D.act();await settle()};
 const hop=map=>{const R={},q=[D.S.map];R[D.S.map]=null;while(q.length){const c=q.shift();for(const [k,e] of Object.entries(G.MAPS[c].exits))if(!(e[0] in R)){R[e[0]]=[c,k];q.push(e[0])}}let c=map,k=null;while(R[c]){k=R[c][1];c=R[c][0]}return k};
 const to=async map=>{for(let n=0;n<60&&D.S.map!==map;n++){const k=hop(map);if(!k){const t=['marsh','hollow','gale','saltmere','keeper','shop','roost','cottage','lamp'].includes(map)?'saltmere':'brass';D.enter(t,...G.MAPS[t].arrive);continue}const was=D.S.map,[x,y]=k.split(',').map(Number);await go(x,y);if(/roost$/.test(D.S.map)&&!/roost$/.test(map))D.S.party.forEach(m=>m.hp=G.stats(m).hp);if(D.S.map===was)throw Error('exit '+k+' on '+was+' shut, heading for '+map)}};
 const lead=()=>D.S.party[0].lvl, note=t=>console.log('BOT '+t+' | party '+D.S.party.map(m=>m.sp+m.lvl).join(' ')+' | shells '+D.S.shells+' | battle turns '+turns);
 const train=async(map,l)=>{for(let n=0;n<90&&(lead()<l);n++){await to(map);if(D.S.party[0].hp<G.stats(D.S.party[0]).hp*.5){const o=D.S.map;await to('roost');await use(5,3);continue}const m=D.motes.filter(m=>path(m.x,m.y))[0];if(!m){D.enter(map,D.S.x,D.S.y);continue}fights++;D.motes.splice(D.motes.indexOf(m),1);D.motes.push(m);D.meet(m);await settle()}};
 const person=async id=>{for(let n=0;n<8&&!D.has('k_'+id);n++){const P=G.PEOPLE.find(p=>p.id===id);await to(P.m);await use(P.x,P.y);if(!D.has('k_'+id)){losses++;await to('roost');await use(5,3);await train({tamsin:'marsh',ignace:'hollow',wren:'gale'}[id]||P.m,lead()+1)}}};
 const S0=D; D.begin&&0; $('bNew').click(); await settle(); D.S.me=GK.me.random(true); note('chose starter');
 await to('shop'); await use(4,3); await to('cottage'); await use(4,4);
 await person('jory'); await train('marsh',7); note('trained'); await person('tamsin'); await use(3,6); note('marsh lit '+D.has('marsh'));
 await to('hollow'); await train('hollow',11); await person('ignace'); await use(12,1); note('hollow lit '+D.has('hollow'));
 await train('gale',15); await person('wren'); await use(5,6); note('gale lit '+D.has('gale'));
 let tries=0; while(!D.has('end')&&tries++<8){await to('roost');await use(5,3);await to('lamp');if(D.S.map==='lamp'&&!D.has('end'))await go(6,5);await settle();if(!D.has('end'))await train('gale',lead()+1)}
 note('ending '+D.has('end')+' after '+tries+' tries');
 await to('keeper'); await use(4,3); for(const i of G.PICKUPS.slice(0,10)){await to(i[0]);if(!D.has('i_'+i.slice(0,3)))await use(i[1],i[2])} note('pickups all taken');
 await to('saltmere'); if(1){
 const fight1=async(id,map,lvlUp)=>{for(let n=0;n<14&&!D.has('k_'+id);n++){const P=G.PEOPLE.find(p=>p.id===id);await to(P.m);await use(P.x,P.y);if(!D.has('k_'+id)){losses++;await to(town+'_roost');await use(5,3);await train(map,lead()+1)}}}; let town='brass';
 const buy=()=>{while(D.S.shells>65&&(D.S.bag.deep||0)<6){D.S.shells-=65;D.S.bag.deep=(D.S.bag.deep||0)+1}};
 const team=()=>{const all=D.S.party.concat(D.S.roost).sort((a,b)=>b.lvl-a.lvl||G.SPECIES[b.sp].s[1]-G.SPECIES[a.sp].s[1]);D.S.party=all.slice(0,4);D.S.roost=all.slice(4);buy()};
 const T0=train; 
 const roostOf=async()=>{D.api.rest&&(D.S.party.concat(D.S.roost).forEach(m=>m.hp=G.stats(m).hp))};
 const grind=async(map,l,catchAll)=>{const kinds=G.MAPS[map].wild.map(w=>w[0]);for(let n=0;n<90;n++){if(D.S.map!==map)await to(map);const need=kinds.filter(k=>!D.S.got[k]);if(lead()>=l&&(!catchAll||!need.length))break;await roostOf();const ms=D.motes.filter(m=>path(m.x,m.y)&&(lead()<l||need.includes(m.sp)));if(!ms.length){D.enter(map,D.S.x,D.S.y);continue}const m=ms[0];fights++;D.meet(m);await settle();team()}};
 await use(1,14).catch(()=>{}); D.S.map==='saltmere'||await to('saltmere');
 await use(13,7); await use(20,9); note('sailed to '+D.S.map); town='brass';
 await grindPre();
 async function grindPre(){}
 await fight1('odalys','gale'); await to('brass'); await use(20,12); note('brass lit '+D.has('brass')); await to('brass_post'); await use(4,3); await to('brass');
 await grind('toll',25,1); town='wex'; await fight1('thorne','toll'); await to('wex'); await use(17,10); await to('wex_h1'); await use(5,4); note('wex lit '+D.has('wex'));
 await to('wood'); for(const [x,y] of [[5,7],[28,25],[4,23]])await use(x,y); await grind('wood',30,1); town='fold'; await to('fold'); await fight1('isaura','wood'); await to('fold'); await use(17,11); await to('fold_h1'); await use(5,4); note('fold lit '+D.has('fold')+' posts '+D.has('posts'));
 await grind('pass',34,1); town='cairn'; await to('cairn'); await fight1('brannoch','pass'); await to('cairn'); await use(17,10); await to('cairn_h1'); await use(5,4); await to('cairn_h2'); await use(5,4); await grind('under',34,1); await fight1('c3','under'); note('cairn lit '+D.has('cairn'));
 const fly=m=>D.enter(m,...G.MAPS[m].arrive); fly('brass'); await settle(); await to('salt'); await grind('salt',36,1); town='dun'; await to('dun_h1'); await use(5,4); await to('dun_hall'); await use(5,2); if(D.has('k_safiya'))throw Error('safiya skipped the gate');
 await to('glass'); await fight1('c4','glass'); await grind('glass',38,1); await to('dun'); await fight1('safiya','glass'); await to('dun'); await use(20,12); note('dun lit '+D.has('dun'));
 fly('brass'); await settle(); await grind('mile',44,1); town='vesper'; await to('vesper'); note('reached vesper'); await fight1('ashby','mile'); note('vesper free '+D.has('vesper'));
 // the four fables
 const fable=async(sp,f)=>{for(let n=0;n<12&&!D.has('m_'+sp);n++){await roostOf();await f()}note('fable '+sp+' '+D.has('m_'+sp))};
 fly('saltmere'); await settle(); for(const i of G.PICKUPS.filter(i=>i[3]==='match'&&i[0]!=='brass')){await to(i[0]);await use(i[1],i[2])} await to('gale'); await use(8,6);
 fly('brass'); await settle(); await use(10,27); fly('saltmere'); await settle(); await fable('matchkin',()=>use(19,16));
 fly('brass'); await settle(); await use(16,26); if(D.S.flags.b_seq)throw Error('bell order'); await fable('hourhare',async()=>{for(const [x,y] of [[32,12],[16,26],[7,12],[17,2]])await use(x,y)});
 await to('brass_post'); await fable('epistrel',()=>use(4,3)); fly('cairn'); await settle(); await to('under'); await fable('parasable',()=>use(33,20));
 for(const m of ['brass','wex','fold','cairn','dun','vesper']){fly(m);await settle();for(const [r] of G.MAPS[m].doors){await to(m+'_'+r);for(const p of G.PEOPLE.filter(p=>p.m===m+'_'+r))await use(p.x,p.y);await to(m)}for(const p of G.PEOPLE.filter(p=>p.m===m&&p.id!=='cassb'))await use(p.x,p.y)}
 // every road keeper and pickup
 for(const p of G.PEOPLE.filter(p=>p.foe&&!p.mon&&!D.has('k_'+p.id))){await roostOf();await to(p.m);for(let n=0;n<9&&!D.has('k_'+p.id);n++){await roostOf();await to(p.m);await use(p.x,p.y)}}
 let miss=[];for(const i of G.PICKUPS)if(!D.has('i_'+i.slice(0,3))){if(i[0]!==D.S.map){const t={toll:'brass',wood:'wex',pass:'fold',under:'cairn',salt:'dun',glass:'dun',mile:'vesper'}[i[0]]||i[0];fly(t);await settle();await to(i[0])}try{await use(i[1],i[2])}catch(e){}if(!D.has('i_'+i.slice(0,3)))miss.push(i.slice(0,3).join())} note('pickups missed: '+(miss.join(' ')||'none'));
 // an old light, forced to appear, befriended through the normal path
 for(const m of Object.keys(G.MAPS).filter(m=>G.MAPS[m].rare)){const o=G.odds;G.odds=()=>1;D.enter(m,D.S.x,D.S.y);G.odds=o;for(let n=0;n<9&&!D.S.got[G.MAPS[m].rare];n++){await roostOf();D.enter(m,D.S.x,D.S.y);const q=D.motes.find(q=>q.rare);if(!q)throw Error('old light did not stay on '+m);D.meet(q);await settle()}} note('old lights '+Object.keys(D.S.got).filter(k=>G.SPECIES[k].rank==='old').length+' of 7, kinds '+Object.keys(D.S.got).length+' of '+G.ORDER.length);
 for(const t of ['Glims','Bag','Map','Notes','Keeper','Options']){D.menu(t);await Z();if(!$('body').textContent)throw Error('empty tab '+t);D.closeSheet()}
 }
 return {log,wildTrainingFights:fights,wardenLosses:losses,turns,spentOnLamps:D.spent||0,saved:!!localStorage.getItem('glimkeeper-save-1')}}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); errs=0
    for st in (sys.argv[1:] or ['kilnub','belbrine','thatchet']):
        pg=b.new_page(viewport={'width':390,'height':760}); pg.route('**/fonts.g*',lambda r:r.abort())
        pg.on('pageerror',lambda e:print('PAGE ERROR',e.stack[:500],flush=True)); pg.on('console',lambda m:m.text.startswith('BOT') and print(m.text,flush=True)); pg.goto(f'http://127.0.0.1:{srv.server_port}/'); pg.wait_for_timeout(200)
        try:
            pg.evaluate("()=>{const o=GK.Battle.prototype.odds;GK.Battle.prototype.odds=function(){return this.rank?1:o.call(this)}}") # rare ones are certain here, to keep the run short; tests/hunt.cjs measures them
            r=pg.evaluate(BOT,st); print('\n'.join(r.pop('log'))); print(st,r)
        except Exception as e: errs=1; print(st,'FAILED',str(e)[:400])
    b.close()
sys.exit(errs)

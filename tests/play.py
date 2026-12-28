# Plays the whole game with a bot, start to credits. Run: python3 tests/play.py [starter]
import os, sys, http.server, threading, functools
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.')); threading.Thread(target=srv.serve_forever,daemon=True).start()
BOT="""async ([starter,SKIP])=>{
 const G=GK,D=G.dbg,log=[],Z=()=>new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=()=>r();c.port2.postMessage(0)}),$=i=>document.getElementById(i); G.fast=true;G.paused=true; let turns=0,fights=0,steps=0,buyers=0; const lost={},wins={},T0=performance.now();
 const V={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]},ACT1=['marsh','hollow','gale','saltmere','keeper','shop','roost','cottage','lamp'];
 // the steady player from tests/road.cjs
 const eff=(m,t)=>Math.max(...G.known(m).filter(k=>G.MOVES[k].pow).map(k=>G.eff(G.MOVES[k].el,G.SPECIES[t.sp].el)));
 const healer=()=>['salve','deep','sun'].filter(k=>D.S.bag[k]>0);
 const think=b=>{const me=b.ally,max=G.stats(me).hp,I=b.intent,can=G.known(me).filter(k=>G.MOVES[k].cost<=b.a.glow),live=b.party.map((m,i)=>[m,i]).filter(([m,i])=>i!==b.ai&&m.hp>0),val=k=>b.guess('a',k);if(!b.mustSwap&&!can.length)return {guard:1};
  if(b.mustSwap)return{swap:live.sort((x,y)=>b.match(y[0],b.foe)-b.match(x[0],b.foe)||y[0].hp-x[0].hp)[0][1]};
  if(b.kind==='wild'&&D.skip&&!(b.rank)&&D.S.got[b.foe.sp])return{flee:1};
  const heavy=I.k==='move'&&G.MOVES[I.move],coming=heavy&&!b.f.daze?b.guess('f',I.move):0,best=can.slice().sort((x,y)=>val(y)-val(x))[0],dmg=val(best),h=healer();
  if(b.kind==='wild'&&!D.S.got[b.foe.sp]&&b.foe.hp<G.stats(b.foe).hp*.6){const l=['starlamp','silverlamp','brasslamp','lamp'].find(k=>D.S.bag[k]>0);if(l){D.S.bag[l]--;return{lamp:l}}if(D.S.shells>=10){D.S.shells-=10;return{lamp:'lamp'}}}
  if(h.length&&b.items>0&&b.kind!=='wild'&&me.hp<max*.4&&dmg<b.foe.hp&&coming*1.1<me.hp+max*.5){const k=h[h.length-1];D.S.bag[k]--;return{item:k,target:b.ai}}
  if(dmg*.9>=b.foe.hp)return{move:can.filter(k=>val(k)*.9>=b.foe.hp).sort((x,y)=>G.MOVES[x].cost-G.MOVES[y].cost)[0]};
  if(heavy&&heavy.cost>=3&&!b.f.daze){const z=can.find(k=>G.MOVES[k].daze);if(z&&!b.f.calm)return{move:z};if(coming>max*.25)return{guard:1}}
  const here=b.match(me,b.foe),alt=live.filter(([m])=>m.hp>G.stats(m).hp*.4).sort((x,y)=>b.match(y[0],b.foe)-b.match(x[0],b.foe))[0];
  if(alt&&here<-.2&&b.match(alt[0],b.foe)>here+.9&&coming<G.stats(alt[0]).hp*.45)return{swap:alt[1]};
  if(b.a.glow<3&&I.k!=='move'&&b.kind!=='wild')return{guard:1};return{move:best}};
 const settle=async()=>{for(let n=0;n<200000;n++){ await Z();
   if(D.mode==='battle'&&D.B&&G.choose){const b=D.B;if(b.over)continue;if(!b.mustSwap&&!$('moves').children.length)continue;if(b.turnNo>400)throw Error('endless battle with '+b.foes.map(f=>f.sp+f.lvl));const c=G.choose;G.choose=null;turns++;c(think(b));continue}
   if(!$('dlg').hidden){const o=$('dlg').querySelector('.opts button');if(o){o.click();continue}}
   if(!$('sheet').hidden){const k=document.querySelector('#body [data-k='+starter+']');if(k&&!D.has('starter')){k.click();continue} if(!$('sx').hidden){$('sx').click();continue}}
   if(D.busy){continue} if(D.walking){D.tick(.05);continue} return}
   throw Error('stuck in '+D.S.map+' '+D.S.x+','+D.S.y+' mode '+D.mode)};
 // between fights: patch everybody up out of the bag, and fill the bag when there is a counter to buy at
 const patch=(at)=>{const S=D.S;if(/roost$/.test(S.map)||S.map==='shop'||at){S.party.concat(S.roost).forEach(m=>m.hp=G.stats(m).hp);for(const k of ['sun','deep','salve'])if(G.sold(D.has).includes(k)){while(S.shells>=G.ITEMS[k].price+40&&(S.bag[k]||0)<10){S.shells-=G.ITEMS[k].price;S.bag[k]=(S.bag[k]||0)+1;buyers++}break}while(S.shells>=60&&(S.bag.lamp||0)<6){S.shells-=10;S.bag.lamp=(S.bag.lamp||0)+1}}
   for(const m of S.party){const mx=G.stats(m).hp;while(m.hp>0&&m.hp<mx*.55){const k=healer()[0];if(!k)break;S.bag[k]--;m.hp=Math.min(mx,m.hp+G.ITEMS[k].heal)}if(m.hp<=0){const k=['rekindle','dawn'].find(k=>S.bag[k]>0);if(k){S.bag[k]--;m.hp=Math.round(mx*.6)}}}};
 const path=(tx,ty,near)=>{const S=D.S,q=[[S.x,S.y]],pr={[S.x+','+S.y]:null},ex=G.MAPS[S.map].exits,no=new Set(G.PICKUPS.filter(i=>i[0]===S.map&&!D.has('i_'+i.slice(0,3))).map(i=>i[1]+','+i[2]));D.folk().forEach(p=>no.add(p.x+','+p.y));for(let y=0;y<G.MAPS[S.map].t.length;y++)for(let x=0;x<G.MAPS[S.map].t[0].length;x++)if(G.tale.solid(x,y))no.add(x+','+y);for(let n=0;n<q.length;n++){const [x,y]=q[n];if(near?Math.abs(x-tx)+Math.abs(y-ty)===1:x===tx&&y===ty){const r=[];let k=x+','+y;while(pr[k]){r.unshift(pr[k][1]);k=pr[k][0]}return r}
   for(const d in V){const a=x+V[d][0],b=y+V[d][1],k=a+','+b;if(k in pr||no.has(k)||(ex[k]&&!(a===tx&&b===ty)))continue;const c=D.tileAt(a,b);if(!c||G.SOLID.has(c))continue;pr[k]=[x+','+y,d];q.push([a,b])}}return null};
 const walk1=async d=>{steps++;D.down(d);D.tick(.02);D.up(d);await settle();if(D.S.party.some(m=>m.hp<G.stats(m).hp*.55))patch()};
 const go=async(tx,ty,near)=>{const m=D.S.map;for(let n=0;n<400;n++){if(D.S.map!==m)return;let p=path(tx,ty,near);
   if(!p&&m==='mile'){ // search over position and tide together
     const S=D.S,t0=S.tide,q=[[S.x,S.y,t0]],pr={[[S.x,S.y,t0]]:null},men=new Set(D.folk().map(p=>p.x+','+p.y).concat(G.PICKUPS.filter(i=>i[0]===m&&!D.has('i_'+i.slice(0,3))).map(i=>i[1]+','+i[2])));let hit=null;
     for(let i=0;i<q.length&&!hit;i++){const [x,y,t]=q[i];if(near?Math.abs(x-tx)+Math.abs(y-ty)===1:x===tx&&y===ty){hit=[x,y,t];break}S.tide=t;
       for(const d in V){const a=x+V[d][0],b=y+V[d][1],c=D.tileAt(a,b);if(c==='J'&&!([x,y,t^1] in pr)&&D.tileAt(x,y)!=='~'){pr[[x,y,t^1]]=[[x,y,t],'ring',d];q.push([x,y,t^1])}if(!c||G.SOLID.has(c)||men.has(a+','+b)||[a,b,t] in pr||(G.MAPS.mile.exits[a+','+b]&&!(a===tx&&b===ty)))continue;pr[[a,b,t]]=[[x,y,t],'walk',d];q.push([a,b,t])}}
     S.tide=t0;if(!hit)throw Error('tide puzzle has no answer from '+S.x+','+S.y+' tide '+t0+' to '+tx+','+ty);let k=hit;const plan=[];while(pr[k]){plan.unshift([pr[k][1],pr[k][2],pr[k][0]]);k=pr[k][0]}
     for(const [w,d,from] of plan){if(D.S.map!==m||D.S.x!==from[0]||D.S.y!==from[1])break;if(w==='ring'){S.dir=d;D.act();await settle()}else await walk1(d)}if(D.S.map===m&&(near?Math.abs(D.S.x-tx)+Math.abs(D.S.y-ty)===1:D.S.x===tx&&D.S.y===ty))return;continue}
   if(!p)throw Error('no path to '+tx+','+ty+' on '+D.S.map+' from '+D.S.x+','+D.S.y);if(!p.length)return;let x=D.S.x,y=D.S.y;for(const d of p){await walk1(d);x+=V[d][0];y+=V[d][1];if(D.S.map!==m||D.S.x!==x||D.S.y!==y)break}}throw Error('walk loop on '+m+' at '+D.S.x+','+D.S.y+' for '+tx+','+ty+' tide '+D.S.tide+' '+D.doing)};
 const use=async(tx,ty)=>{const M0=D.S.map;for(let n=0;n<40;n++){await go(tx,ty,1);if(D.S.map===M0)break;patch();await to(M0)}if(D.S.map!==M0)throw Error('never reached '+tx+','+ty+' on '+M0);D.S.dir=Object.keys(V).find(d=>D.S.x+V[d][0]===tx&&D.S.y+V[d][1]===ty);D.act();await settle()};
 const hop=map=>{const R={},q=[D.S.map];R[D.S.map]=null;while(q.length){const c=q.shift();for(const [k,e] of Object.entries(G.MAPS[c].exits))if(!(e[0] in R)){R[e[0]]=[c,k];q.push(e[0])}}let c=map,k=null;while(R[c]){k=R[c][1];c=R[c][0]}return k};
 const inn=async map=>{const m=D.S.map,r=m==='saltmere'?'roost':m+'_roost';if(!G.MAPS[r]||D.S.home===r||G.MAPS[m].inside||m===map&&0)return;const k=Object.entries(G.MAPS[m].exits).find(([,e])=>e[0]===r)[0].split(',').map(Number);if(m!=='mile'&&!path(...k))return;await go(...k);if(D.S.map!==r)return;await use(5,2);patch();const e=Object.keys(G.MAPS[r].exits)[0].split(',').map(Number);await go(...e)};
 const to=async map=>{for(let n=0;n<160&&D.S.map!==map;n++){await inn(map);const k=hop(map);if(!k){const t=ACT1.includes(map)?'saltmere':G.MAPS[map.split('_')[0]].far?'moth':'brass';D.enter(t,...G.MAPS[t].arrive);continue}const was=D.S.map,[x,y]=k.split(',').map(Number);await go(x,y);if(/roost$/.test(D.S.map))patch()}if(D.S.map!==map)throw Error('never got to '+map)};
 const lead=()=>D.S.party[0].lvl,low=()=>Math.min(...D.S.party.map(m=>m.lvl)),note=t=>console.log('BOT '+Math.round((performance.now()-T0)/1000)+'s '+t+' | party '+D.S.party.map(m=>m.sp+m.lvl).join(' ')+' | shells '+D.S.shells+' | lost '+Object.entries(lost).map(e=>e.join(':')).join(' ')+' | steps '+steps+' turns '+turns);
 const team=()=>{const all=D.S.party.concat(D.S.roost).sort((a,b)=>b.lvl-a.lvl||G.SPECIES[b.sp].s.reduce((x,y)=>x+y)-G.SPECIES[a.sp].s.reduce((x,y)=>x+y));const mine=[],els={};for(const m of all){const e=G.SPECIES[m.sp].el;if(mine.length<4&&!els[e]&&(m.lvl>=all[0].lvl-6)){els[e]=1;mine.push(m)}}for(const m of all)if(mine.length<4&&!mine.includes(m))mine.push(m);D.S.party=mine;D.S.roost=all.filter(m=>!mine.includes(m))};
 const find=(m,c)=>{const r=[];G.MAPS[m].t.forEach((q,y)=>[...q].forEach((t,x)=>t===c&&r.push([x,y])));return r}, who=id=>G.PEOPLE.find(p=>p.id===id);
 const chat=async id=>{const p=who(id);await to(p.m);await use(...(p.moved&&D.has('k_'+id)?p.moved:[p.x,p.y]))}, touch=async(m,c,i=0)=>{await to(m);await use(...find(m,c)[i])};
 // meet wild ones on the map you are on until the weakest is level l, then go on. all: catch one of everything
 const grind=async(map,l,all)=>{D.doing='grind '+map;const kinds=G.MAPS[map].wild.map(w=>w[0]);D.skip=0;for(let n=0;n<160;n++){const need=all?kinds.filter(k=>!D.S.got[k]):[];if(low()>=Math.min(l,G.cap())&&!need.length)break;if(D.S.map!==map)await to(map);D.S.party.forEach(m=>m.hp=G.stats(m).hp);const ms=D.motes.filter(m=>(low()<l||need.includes(m.sp)));if(!ms.length){D.enter(map,D.S.x,D.S.y);continue}fights++;D.meet(ms[0]);await settle();if(!D.keepTeam)team()}D.skip=1};
 const earn=async map=>{D.doing='earn on '+map;await to(map);D.skip=0;for(let n=0;n<14&&D.S.shells<450;n++){if(D.S.map!==map)await to(map);patch();const m=D.motes[0];if(!m){D.enter(map,D.S.x,D.S.y);continue}fights++;D.meet(m);await settle()}D.skip=1;await inn(map)};
 // after a second loss, do what a person would: sit down at the Roost and think about who to bring
 const rethink=(id)=>{const p=who(id),all=D.S.party.concat(D.S.roost).sort((a,b)=>b.lvl-a.lvl).slice(0,14),bag=D.S.bag,cap=G.cap();if(all.length<5)return;let best=null,top=-1;for(let n=0;n<70;n++){const pick=n?all.slice().sort(()=>Math.random()-.5).slice(0,4):D.S.party;let w=0;for(let i=0;i<5;i++){D.S.bag={...bag};const b=new G.Battle({party:pick.map(m=>{const c=G.make(m.sp,Math.max(m.lvl,cap-1));if(m.set)c.set=m.set;return c}),foes:p.team.map(t=>G.make(...t)),kind:'keeper',smart:p.warden?2:1});let k=0;while(!b.over&&k++<200)b.turn(think(b));w+=b.over==='win'}if(w>top){top=w;best=pick}}D.S.bag=bag;const rest=all.concat(D.S.party,D.S.roost).filter((m,i,a)=>a.indexOf(m)===i&&!best.includes(m));D.S.party=best.slice();D.S.roost=rest;D.keepTeam=1};
 // the story, on foot: whatever chapter is open, until it wants a warden or a lamp first
 const T=G.tale,tale=async()=>{let c;while((c=T.main())){let was='',tries=0,W=0;for(let n=0;T.main()===c&&!T.done(c);n++){if(n>260)throw Error('story stuck in '+c.id+' step '+T.stage(c)+' at '+D.S.map+' '+D.S.x+','+D.S.y);const st=T.step(c);if(!st)return;const key=c.id+' '+T.stage(c);D.doing='story '+key;const a=T.aim(true);if(!a)throw Error('story points nowhere: '+key);const home=D.S.home;
   if(st.spots?.some(o=>o.m==='wood_heart')&&D.S.map==='wood_maze'){for(const d of ['u','r','u','l']){const [x,y]={u:[11,0],r:[22,9],l:[0,9]}[d];for(const q of path(x,y))await walk1(q)}if(D.S.map!=='wood_heart')throw Error('maze led to '+D.S.map);await use(9,5)}
   else{if(D.S.map!==a[0])await to(a[0]);if(T.stage(c)+c.id!==key.split(' ')[1]+c.id&&T.main()!==c)break;if(st.dig){await go(a[1],a[2]);D.act();await settle()}else if(st.chase||st.near||st.warm||st.paces){try{await go(a[1],a[2],1)}catch(e){if(D.S.map===a[0]&&T.step(c)===st)throw e}}else{try{await use(a[1],a[2])}catch(e){if(!/never reached/.test(e))throw e}}}
   patch();if(/roost$/.test(D.S.map)){W++;lost['story:'+c.id]=(lost['story:'+c.id]||0)+1;patch(1);team();if(W%3===2){const m=G.MAPS[c.home]?.wild?.length?c.home:null;if(m&&low()<G.cap())await grind(m,Math.min(G.cap(),low()+1),0)}if(W>14)throw Error('cannot win the story fight in '+key+' with '+D.S.party.map(m=>m.sp+m.lvl))}}
   note('chapter '+c.id+' done, lead '+lead())}};
 const beat=async(id,map)=>{if(who(id).warden||id==='c4')await tale();D.doing='beat '+id;for(let n=0;n<30&&!D.has('k_'+id);n++){const p=who(id);await to(p.m);if(D.has('k_'+id))break;await use(p.x,p.y);if(D.has('k_'+id)){wins[id]=n+1;D.keepTeam=0;break}lost[id]=(lost[id]||0)+1;patch();if(n%3===1)rethink(id);if(map&&D.S.shells<250)await earn(map);if(map&&n%3===2)await grind(map,Math.min(G.cap(),low()+1),0)}if(!D.has('k_'+id))throw Error('cannot beat '+id+' with '+D.S.party.map(m=>m.sp+m.lvl))};
 const o0=G.Battle.prototype.turn;void o0;
 const fly=async m=>{D.enter(m,...G.MAPS[m].arrive);await settle()};
 $('bNew').click(); await settle(); D.S.me=GK.me.random(true); note('chose starter'); const beatT=setInterval(()=>note('... '+D.S.map+' '+D.S.x+','+D.S.y+' '+D.mode+' '+D.doing),30000); if(!SKIP){
 await to('shop'); await use(4,3); await to('cottage'); await use(4,4); for(const p of G.PEOPLE.filter(p=>/^saltmere_h/.test(p.m)))await chat(p.id);
 await beat('jory'); await grind('marsh',8,0); note('trained'); await beat('tamsin','marsh'); await touch('marsh','L'); note('marsh lit '+D.has('marsh'));
 await to('hollow'); await grind('hollow',14,0); await beat('ignace','hollow'); await touch('hollow','L'); note('hollow lit '+D.has('hollow'));
 await to('gale'); await grind('gale',20,0); await beat('wren','gale'); await touch('gale','L'); note('gale lit '+D.has('gale'));
 let tries=0; while(!D.has('end')&&tries++<25){await to('roost');patch();await to('lamp');if(D.S.map==='lamp'&&!D.has('end'))await go(6,5);await settle();if(!D.has('end'))lost.gloamaw=(lost.gloamaw||0)+1} note('ending '+D.has('end')+' after '+tries+' tries'); if(!D.has('end'))throw Error('no ending');
 await to('keeper'); await use(4,3); for(const i of G.PICKUPS.filter(i=>ACT1.includes(i[0])&&!i[5])){await to(i[0]);if(!D.has('i_'+i.slice(0,3)))await use(i[1],i[2])} note('old coast searched');
 await chat('nan'); await chat('fisher'); note('sailed to '+D.S.map); if(D.S.map!=='brass')throw Error('no boat');
 }else if(SKIP!=='mile'&&SKIP!=='far'){for(const f of ['q_match','starter','marsh','hollow','gale','end','sailed','k_jory','k_tamsin','k_ignace','k_wren'])D.S.flags[f]=1;D.S.party=[[starter,24],['geodger',23],['huffin',23],['beaconda',23]].map(x=>{const m=G.make(...x);for(let q=0;q<2;q++){const g=G.SPECIES[m.sp].grow;if(g&&m.lvl>=g[1])m.sp=g[0]}return m});D.S.shells=700;D.S.home='brass_roost';D.S.tale={from:T.join(D.S)};D.enter('brass',18,29);await settle()}
 if(SKIP!=='mile'&&SKIP!=='far'){for(const k of ['brass1','brass2','brass3','brass4'])await beat(k); await beat('odalys'); await touch('brass','L'); note('brass lit '+D.has('brass')); await to('brass_post'); await use(4,3);
 await to('toll'); await grind('toll',31,1); await beat('thorne','toll'); await touch('wex','L'); await to('wex_h1'); await use(5,4); note('wex lit '+D.has('wex'));
 await to('wood'); await grind('wood',36,1); for(let i=0;i<find('wood','P').length;i++)await touch('wood','P',i); await beat('isaura','wood'); await touch('fold','L'); await to('fold_h1'); await use(5,4); note('fold lit '+D.has('fold')+' posts '+D.has('posts'));
 await to('pass'); await grind('pass',41,1); await beat('brannoch','pass'); await touch('cairn','L'); await to('cairn_h1'); await use(5,4); await to('cairn_h2'); await use(5,4); await to('under'); await grind('under',44,1); await beat('c3','under'); note('cairn lit '+D.has('cairn'));
 await fly('brass'); await to('salt'); await grind('salt',46,1); await to('dun_h1'); await use(5,4); await to('dun_hall'); await use(5,2); if(D.has('k_safiya'))throw Error('safiya skipped the gate');
 await to('glass'); await grind('glass',48,1); await beat('c4','glass'); await beat('safiya','glass'); await touch('dun','L'); note('dun lit '+D.has('dun'));
 }else{for(const f of ['starter','marsh','hollow','gale','end','sailed','brass','wex','posts','fold','cairn','dun','k_jory','k_tamsin','k_ignace','k_wren','k_odalys','k_thorne','k_isaura','k_brannoch','k_c4','k_safiya','q_match','q_post','q_bells','q_dark','l_w1','l_c5','l_d1'])D.S.flags[f]=1;D.S.party=[[starter,51],['geckiln',50],['ossikit',50],['djinnger',50]].map(x=>{const m=G.make(...x);for(let q=0;q<2;q++){const g=G.SPECIES[m.sp].grow;if(g&&m.lvl>=g[1])m.sp=g[0]}return m});D.S.shells=3000;for(const k of ['quillbat','jarling'])D.S.got[k]=1;D.S.been={...D.S.been,wex:1,fold:1,cairn:1,salt:1,dun:1,glass:1};D.S.tale={from:T.join(D.S)}}
 if(SKIP==='far'){for(const f of ['vesper','k_ashby','m_matchkin','m_hourhare','m_epistrel','m_parasable','i_far'])D.S.flags[f]=1;for(const m of D.S.party)m.lvl+=5;D.S.tale={from:T.join(D.S)}}else{ await fly('brass'); await to('mile'); await grind('mile',53,1); await to('vesper'); note('reached vesper'); await beat('ashby','mile'); note('vesper free '+D.has('vesper'))}
 await fly('vesper'); await chat('obol'); note('ferried to '+D.S.map); if(D.S.map!=='briar')throw Error('no ferry');
 for(const [w,l,t,b] of [['briar',60,'moth','fennimore'],['court',64,'court','marisol'],['cinder',69,'wyrm','hrothmund'],['storm',73,'hook','ione']]){await to(w); await grind(w,l,1); if(w==='court'){await chat('pearl');patch(1)} await beat(b,w); await touch(t,'L'); note(t+' lit '+D.has(t)); if(!D.has(t))throw Error('no light at '+t)}
 await to('last'); await grind('last',78,1); await chat('ashby3'); await beat('porter','last'); await touch('last','L'); note('morning '+D.has('dawn')); if(!D.has('dawn'))throw Error('no morning');
 if(SKIP!=='far'){
 // the four fables
 const fable=async(sp,f)=>{for(let n=0;n<16&&!D.has('m_'+sp);n++){patch();D.S.party.forEach(m=>m.hp=G.stats(m).hp);await f()}if(!D.has('m_'+sp))throw Error('no '+sp);note('fable '+sp)};
 await fly('saltmere'); for(const i of G.PICKUPS.filter(i=>i[3]==='match'&&i[0]!=='brass')){await to(i[0]);await use(i[1],i[2])} await chat('wren'); const m5=G.PICKUPS.find(i=>i[3]==='match'&&i[0]==='brass');
 await fly('brass'); await use(m5[1],m5[2]); await fly('saltmere'); await fable('matchkin',()=>touch('saltmere','U'));
 await fly('brass'); await use(16,37); if(D.S.flags.b_seq)throw Error('bell order'); await fable('hourhare',async()=>{for(const [x,y] of [[32,23],[16,37],[7,23],[17,13]])await use(x,y)});
 await to('brass_post'); await fable('epistrel',()=>use(4,3)); await fly('cairn'); await fable('parasable',()=>touch('under','Z'));}
 for(const m of [...(SKIP==='far'?[]:['brass','wex','fold','cairn','dun','vesper']),'moth','wyrm','hook']){await fly(m);for(const [r] of G.MAPS[m].doors){await to(m+'_'+r);for(const p of G.PEOPLE.filter(p=>p.m===m+'_'+r&&!p.hide?.(D.has)))await use(p.x,p.y);await to(m)}for(const p of G.PEOPLE.filter(p=>p.m===m&&p.id!=='cassb'&&p.id!=='obol'&&!p.hide?.(D.has)))await use(p.x,p.y)} note('every door knocked on');
 for(const p of G.PEOPLE.filter(p=>p.foe&&!p.mon&&!D.has('k_'+p.id)&&(SKIP!=='far'||G.MAPS[p.m].far)))await beat(p.id); note('every keeper beaten');
 await tale(); note('the story: '+G.TALES.filter(c=>T.done(c)).length+' of '+G.TALES.length+', joined at '+D.S.tale.from+', extras '+G.TALES.filter((c,i)=>i<D.S.tale.from&&T.done(c)).map(c=>c.id)); let miss=[];for(const i of G.PICKUPS)if((SKIP!=='far'||G.MAPS[i[0]].far)&&!D.has('i_'+i.slice(0,3))){if(i[0]!==D.S.map){const t={toll:'brass',wood:'wex',pass:'fold',under:'cairn',salt:'dun',glass:'dun',mile:'vesper',marsh:'saltmere',hollow:'saltmere',gale:'saltmere',briar:'moth',court:'moth',cinder:'wyrm',storm:'wyrm',last:'hook'}[i[0]]||i[0];await fly(t);await to(i[0])}try{await use(i[1],i[2])}catch(e){}if(!D.has('i_'+i.slice(0,3)))miss.push(i.slice(0,3).join())} note('pickups missed: '+(miss.join(' ')||'none'));
 for(const m of Object.keys(G.MAPS).filter(m=>G.MAPS[m].rare)){const o=G.odds;G.odds=()=>1;D.enter(m,...Object.values(G.LANDS[m].arrive)[0]);G.odds=o;for(let n=0;n<9&&!D.S.got[G.MAPS[m].rare];n++){D.S.party.forEach(m=>m.hp=G.stats(m).hp);D.enter(m,...Object.values(G.LANDS[m].arrive)[0]);const q=D.motes.find(q=>q.rare);if(!q)throw Error('old light did not stay on '+m);D.meet(q);await settle()}} note('old lights '+Object.keys(D.S.got).filter(k=>G.SPECIES[k].rank==='old').length+' of 12, kinds '+Object.keys(D.S.got).length+' of '+G.ORDER.length);
 for(const t of ['Glims','Bag','Map','Notes','Keeper','Options']){D.menu(t);await Z();if(!$('body').textContent)throw Error('empty tab '+t);D.closeSheet()}
 return {log,wildFights:fights,lost,keepers:Object.keys(D.S.flags).filter(k=>k.startsWith('k_')).length,turns,steps,bought:buyers,saved:!!localStorage.getItem('glimkeeper-save-1')}}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); errs=0
    for st in (sys.argv[1:] or ['kilnub','belbrine','thatchet']):
        pg=b.new_page(viewport={'width':390,'height':760}); pg.route('**/fonts.g*',lambda r:r.abort())
        pg.on('pageerror',lambda e:print('PAGE ERROR',e.stack[:500],flush=True)); pg.on('console',lambda m:m.text.startswith('BOT') and print(m.text,flush=True)); pg.goto(f'http://127.0.0.1:{srv.server_port}/'); pg.wait_for_timeout(200)
        try:
            pg.evaluate("()=>{const o=GK.Battle.prototype.odds;GK.Battle.prototype.odds=function(){return this.rank?1:o.call(this)}}") # rare ones are certain here, to keep the run short; tests/hunt.cjs measures them
            r=pg.evaluate(BOT,[st,os.environ.get('SKIP','')]); print('\n'.join(r.pop('log'))); print(st,r)
        except Exception as e: errs=1; print(st,'FAILED',str(e)[:400])
    b.close()
sys.exit(errs)

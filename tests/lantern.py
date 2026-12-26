# Blanktern: every flame, the level gate, the gift, and a picture of the family. Run: python3 tests/lantern.py out/
import sys, http.server, threading, functools
from playwright.sync_api import sync_playwright
out=sys.argv[1]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.')); threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(viewport={'width':390,'height':760})
    pg.route('**/fonts.g*',lambda r:r.abort()); pg.on('pageerror',lambda e:print('ERR',e.stack[:300])); pg.goto(f'http://127.0.0.1:{srv.server_port}/')
    print(pg.evaluate("""async()=>{const G=GK,D=G.dbg,$=i=>document.getElementById(i),W=ms=>new Promise(r=>setTimeout(r,ms)),out=[];G.fast=true;
      D.S={v:1,map:'fold',x:18,y:15,dir:'r',party:[G.make('kilnub',5)],roost:[],bag:{},shells:0,flags:{starter:1,end:1,sailed:1,...Object.fromEntries(['marsh','hollow','gale','brass','wex','fold','cairn','dun'].map(k=>[k,1]))},seen:{},got:{},been:{},home:'roost',tide:0};
      D.begin();await W(50);D.enter('fold',18,15);D.S.dir='r';D.act();await W(80);out.push('gift: '+D.S.party.map(m=>m.sp+m.lvl));
      for(const m in G.FLAMES){const t=G.MAPS[m].t;let L;t.forEach((r,y)=>{const x=r.indexOf('L');if(x>=0)L=[x,y]});
        for(const lvl of [21,30]){D.S.party=[G.make('blanktern',lvl)];D.enter(m,L[0],L[1]+1);D.S.dir='u';D.act();await W(40);const o=$('dlg').querySelector('.opts button');if(o&&!$('dlg').hidden)o.click();await W(40);out.push(m+' L'+lvl+' -> '+D.S.party[0].sp);if(!$('sheet').hidden&&!(m==='gale'&&lvl===30&&0))D.closeSheet();await W(20)}}
      // choosing not to
      D.S.party=[G.make('blanktern',30)];D.S.dir='u';D.act();await W(40);[...$('dlg').querySelectorAll('.opts button')].pop().click();await W(40);out.push('declined -> '+D.S.party[0].sp+' busy '+D.busy);
      // round robin at level 35: each form against each other
      const F=Object.values(G.FLAMES),res={};for(const a of F){let w=0,n=0;for(const c of F)if(a!==c)for(let i=0;i<120;i++){const B=new G.Battle({party:[G.make(a,35)],foes:[G.make(c,35)],kind:'keeper',smart:1});B.salves=0;while(!B.over){const ks=G.known(B.ally).filter(k=>G.MOVES[k].cost<=B.a.glow&&G.MOVES[k].pow),I=B.intent;B.turn(I.k==='move'&&G.MOVES[I.move].cost>=3?{guard:1}:{move:ks.sort((x,y)=>G.MOVES[y].pow*G.eff(G.MOVES[y].el,G.SPECIES[c].el)-G.MOVES[x].pow*G.eff(G.MOVES[x].el,G.SPECIES[c].el))[0]})}n++;w+=B.over==='win'}res[a]=Math.round(w/n*100)+'%'}
      return out.join('\\n')+'\\nwin rate v the other six: '+JSON.stringify(res)}"""))
    pg.evaluate("GK.fast=false;GK.dbg.S.party=[GK.make('blanktern',30)];(()=>{let L;GK.MAPS.gale.t.forEach((r,y)=>{const x=r.indexOf('L');if(x>=0)L=[x,y]});GK.dbg.enter('gale',L[0],L[1]+1)})();GK.dbg.S.dir='u';GK.dbg.act();0"); pg.wait_for_timeout(200); pg.screenshot(path=out+'/ask.png'); pg.click('.opts button'); pg.wait_for_timeout(1500); pg.screenshot(path=out+'/kindle.png')
    pg.set_viewport_size({'width':900,'height':1000}); pg.evaluate('GK.paused=true')
    pg.evaluate("""()=>{const G=GK,F=['blanktern','brazern','huskern','pagodern','skytern','octern','lustern','nocturn'],L={brazern:'Kiln Hollow',octern:'Brasswick',huskern:'Wexmoor',pagodern:'Highcairn',skytern:'Galehead',lustern:'Dunmarrow',nocturn:'Lanternfold'};
      document.body.style.cssText='margin:0;overflow:auto;background:#241a38;height:auto';document.body.innerHTML='<div id=fam style="width:900px;padding:28px 24px;display:grid;grid-template-columns:repeat(4,1fr);gap:18px;color:#fff;font:17px Verdana,sans-serif;text-align:center;box-sizing:border-box">'+F.map(k=>{const s=G.SPECIES[k],c=G.EL[s.el].c;return `<div style="background:${G.mix(c,'#241a38',.72)};border-radius:14px;padding:16px 8px"><img src="${G.spriteURL(k)}" style="width:160px;image-rendering:pixelated"><div style="font-weight:700;font-size:21px;margin-top:8px">${s.n}</div><div style="color:${c}">${G.EL[s.el].name}</div><div style="font-size:14px;opacity:.85">${L[k]?'Lit at '+L[k]:'Unlit'}</div></div>`}).join('')+'</div>'}"""); pg.locator('#fam').screenshot(path=out+'/Blanktern family.png'); b.close()

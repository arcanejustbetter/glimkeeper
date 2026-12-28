# Types: the chart, both types counting, nothing at all, own-type bonus, poison, old saves, and that every page fits.
# Run: python3 tests/kinds.py <glimkeeper-test> [out]
import sys, subprocess, tempfile
from playwright.sync_api import sync_playwright
exe=sys.argv[1]; out=sys.argv[2] if len(sys.argv)>2 else None; bad=0
def ok(n,c,x=''):
    global bad; bad+=not c; print(('ok   ' if c else 'FAIL ')+n,x if not c else '',flush=True)
SET="""([party,types])=>{const G=GK;G.dbg.S={v:1,land:2,four:1,types,name:'Ash',map:'marsh',x:60,y:40,dir:'d',party:party.map(([s,l,set])=>Object.assign(G.make(s,l),set?{set}:{})),roost:[],bag:{lamp:9,salve:3},shells:50,tale:{from:99},flags:{starter:1},seen:Object.fromEntries(G.ORDER.map(k=>[k,1])),got:Object.fromEntries(G.ORDER.map(k=>[k,1])),been:{saltmere:1,marsh:1},home:'roost',tide:0,lamps:1,me:G.me.random()};G.dbg.begin();0}"""
CUT="""(sel)=>{const bad=[];for(const e of document.querySelectorAll(sel)){const r=e.getBoundingClientRect();if(!r.width)continue;if(r.left<-.5||r.right>innerWidth+.5||e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline')bad.push([e.className||e.tagName,e.textContent.slice(0,20),e.scrollWidth,e.clientWidth])}return bad}"""
q=subprocess.Popen([exe,tempfile.mkdtemp()],stdout=subprocess.PIPE,text=True); url=q.stdout.readline().strip()
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); er=[]
    def page(w=1366,h=768): g=b.new_context(viewport={'width':w,'height':h},has_touch=w<900).new_page(); g.on('pageerror',lambda e:er.append(str(e.stack)[:300])); g.goto(url); g.wait_for_timeout(600); return g
    def fight(g,foe,l):
        g.evaluate("([s,l])=>{GK.dbg.battle([GK.make(s,l)],'wild');0}",[foe,l])
        for _ in range(70):
            if g.evaluate("!document.getElementById('fight').classList.contains('hush')&&document.querySelectorAll('#moves button').length>0"): break
            g.keyboard.press('Enter'); g.wait_for_timeout(150)
        g.wait_for_timeout(300)
    g=page(); R=g.evaluate("""()=>{const G=GK,e=G.eff,B=(a,f,m,n=60)=>{let s=0;for(let i=0;i<n;i++){const b=new G.Battle({party:[Object.assign(G.make(a,40),{set:[m]})],foes:[G.make(f,40)]});b.f.guard=false;b.log=[];const h=b.foe.hp;b.a.glow=5;b.useMove('a',m);s+=h-b.foe.hp}return s/n},
      water=G.ORDER.filter(k=>G.SPECIES[k].el==='tide'&&!G.types(k).includes('ember'));
      const pois=(f)=>{const b=new G.Battle({party:[Object.assign(G.make('scorchion',60),{set:['slowpoison']})],foes:[G.make(f,60)]});b.log=[];b.a.glow=5;b.useMove('a','slowpoison');return [b.f.burn,b.f.rot,b.log.map(x=>x.text).join('|')]};
      return {two:e('frost',['drake','gale']),none:e('bolt',['tide','earth']),types:Object.keys(G.EL).length,dual:G.ORDER.filter(k=>G.SPECIES[k].el2).length,all:G.ORDER.length,ice:water.filter(k=>G.SPECIES[k].m.some(x=>x[1]==='frostbeam')).length,water:water.length,off:G.ORDER.filter(k=>k!=='gloamaw'&&!G.SPECIES[k].m.some(x=>!G.types(k).includes(G.MOVES[x[1]].el)&&x[1]!=='nudge'&&!x[1].startsWith('sig_'))),
        zero:B('eelumen','muddlin','forkline'),own:B('puddlark','drumbee','sluice')/B('pennip','drumbee','sluice'),p1:pois('puddlark'),p2:pois('anchorite'),kinds:Object.fromEntries(G.TYPES.map(t=>[t,G.ORDER.filter(k=>G.types(k).includes(t)).length]))}}""")
    ok('nineteen types, about half the Glims have two',R['types']==19 and .4<R['dual']/R['all']<.66,(R['types'],R['dual'],R['all']))
    # the official table since the sixth generation. attacker:strong/weak/nothing
    P='normal plain fire ember water tide grass moss electric bolt ice frost fighting brawl poison venom ground earth flying gale psychic dream bug swarm rock stone ghost spirit dragon drake dark gloam steel iron fairy fey'.split(); N=dict(zip(P[::2],P[1::2]))
    OFF='''normal:/rock steel/ghost|fighting:normal ice rock dark steel/poison flying psychic bug fairy/ghost|poison:grass fairy/poison ground rock ghost/steel|ground:fire electric poison rock steel/grass bug/flying|flying:grass fighting bug/electric rock steel/|bug:grass psychic dark/fire fighting poison flying ghost steel fairy/|ghost:psychic ghost/dark/normal|fire:grass ice bug steel/fire water rock dragon/|water:fire ground rock/water grass dragon/|grass:water ground rock/fire grass poison flying bug dragon steel/|electric:water flying/electric grass dragon/ground|psychic:fighting poison/psychic steel/dark|ice:grass ground flying dragon/fire water ice steel/|rock:fire ice flying bug/fighting ground steel/|dragon:dragon/steel/fairy|dark:psychic ghost/fighting dark fairy/|steel:ice rock fairy/fire water electric steel/|fairy:fighting dragon dark/fire poison steel/'''
    want={}
    for l in OFF.split('|'):
        a,q3=l.split(':')
        for v,ks in zip((1.6,.6,0),q3.split('/')):
            for k in ks.split(): want[(N[a],N[k])]=v
    got=[x for x in g.evaluate("GK.TYPES.flatMap(a=>GK.TYPES.map(d=>[a,d,GK.eff(a,d)]))") if 'lumen' not in x[:2]]; off=[x for x in got if x[2]!=want.get((x[0],x[1]),1)]; ok('all 324 matchups are the ones Pokemon has',len(want)==120 and len(got)==324 and not off,(len(want),len(got),off[:6]))
    ok('both types count',abs(R['two']-2.56)<.01 and R['none']==0,R); ok('every tide Glim can learn Frostbeam',R['ice']==R['water'],(R['ice'],R['water'])); ok('everyone learns something from outside its types',not R['off'],R['off'][:5]); ok('no effect means no damage',R['zero']==0,R['zero']); ok('poison takes, but not on iron',R['p1'][0]==4 and R['p1'][1] and not R['p2'][0],(R['p1'],R['p2'])); print('     ',R['dual'],'of',R['all'],'have two types:',R['kinds'])
    # old saves: moves carried over
    g.evaluate(SET,[[['rimewyrm',50,['splash','sluice','undertow','sig_rimewyrm']],['kilnub',11,['nudge','spark','stoke','smoulder']],['duskerie',60,None]],0]); g.context.close()
    g=page(); r=g.evaluate("""()=>{const m=Object.assign(GK.make('rimewyrm',50),{set:['splash','sluice','undertow','sig_rimewyrm']}),k=Object.assign(GK.make('kilnub',11),{set:['nudge','spark','stoke','smoulder']});GK.retype(m);GK.retype(k);return [m.set,GK.known(m),k.set]}"""); ok('a Glim whose type changed keeps four moves it knows',len(r[1])==4 and r[0]==r[1] and 'sig_rimewyrm' in r[0] and 'snarl' in r[0],r); ok('and one that did not change keeps its own',r[2]==['nudge','spark','stoke','smoulder'],r[2]); g.context.close()
    P=[['carillobster',44,None],['kilnossus',44,None],['rimewyrm',44,None],['stalagmoloch',44,None]]
    for w,h in ((1366,768),(1920,1080),(844,390),(667,375),(390,844)):
        g=page(w,h); g.evaluate(SET,[P,1]); c=[]
        g.evaluate("GK.dbg.menu('Notes');0"); g.wait_for_timeout(300); g.click('[data-k=types]'); g.wait_for_timeout(200)
        for t in ('ember','brawl','iron','fey'): g.click(f'.kinds [data-k={t}]'); g.wait_for_timeout(80); c+=g.evaluate(CUT,'.kinds button,.kinds span,.ty,.sides .tag,.sides h4,.sides h5'); c+=[['pane',t]] if w>h and g.evaluate("(()=>{const p=document.getElementById('pane');return p.scrollHeight>p.clientHeight+2})()") else []
        out and g.screenshot(path=f'{out}/ty_{w}.png'); g.evaluate("GK.dbg.closeSheet(true)"); g.evaluate("GK.dbg.menu('Glims');0"); g.wait_for_timeout(300); c+=g.evaluate(CUT,'.slot b,.slot b>span,.tag'); out and g.screenshot(path=f'{out}/tg_{w}.png'); g.click('[data-k=m0]'); g.wait_for_timeout(300); c+=g.evaluate(CUT,'.duel,.duel>span,.tag'); out and g.screenshot(path=f'{out}/ti_{w}.png'); g.evaluate("GK.dbg.closeSheet(true)")
        fight(g,'quagwyrm',40); c+=g.evaluate(CUT,'.mvb small,.plate h3,.pe'); out and g.screenshot(path=f'{out}/tb_{w}.png'); ok(f'{w}x{h}: nothing cut off',not c,c[:6]); g.context.close()
    ok('no errors',not er,er[:3]); b.close()
finally: q.terminate()
print(bad,'failed'); sys.exit(bad>0)

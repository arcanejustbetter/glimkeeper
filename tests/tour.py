# Screenshots of the mainland, the odds of an old light, and loading a version-one save. Run: python3 tests/tour.py out/
import sys, http.server, threading, functools, json
from playwright.sync_api import sync_playwright
out=sys.argv[1]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.')); threading.Thread(target=srv.serve_forever,daemon=True).start()
OLD={"v":1,"map":"gale","x":10,"y":11,"dir":"u","party":[{"id":"a","sp":"kilnarch","lvl":17,"xp":30,"hp":50}],"roost":[],"bag":{"salve":3},"shells":500,"flags":{"starter":1,"marsh":1,"hollow":1,"gale":1,"end":1,"k_wren":1},"seen":{"kilnub":1},"got":{"kilnub":1}}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(viewport={'width':390,'height':760})
    pg.route('**/fonts.g*',lambda r:r.abort()); pg.on('pageerror',lambda e:print('ERR',e.stack[:300]))
    u=f'http://127.0.0.1:{srv.server_port}/'; pg.goto(u); pg.evaluate("s=>localStorage.setItem('glimkeeper-save-1',s)",json.dumps(OLD)); pg.reload(); pg.wait_for_timeout(300)
    pg.click('#bS'); pg.click('#bGo'); pg.wait_for_timeout(300); print('old save loads:',pg.evaluate("[GK.dbg.mode,GK.dbg.S.map,GK.dbg.S.party[0].sp,Object.keys(GK.dbg.S.been).join()]"))
    print('odds:',pg.evaluate("""()=>{const D=GK.dbg;GK.fast=true;const run=(got)=>{let r=0,n=0;D.S.got=got;for(let i=0;i<60000;i++){D.motes.length=0;delete D.S.flags.aw_gale;D.spawn(7);n+=D.motes.length;r+=D.motes.filter(m=>m.rare).length}return (r/n*100).toFixed(3)+'%'};const a=run({}),c=run({ocarowl:1,surfleece:1,heathhog:1,pennip:1});delete D.S.flags.aw_gale;D.S.got={kilnub:1};return [a,'with the region complete '+c]}"""))
    pg.wait_for_timeout(300); pg.evaluate("GK.fast=false;Object.assign(GK.dbg.S.flags,{sailed:1,q_post:1})")
    for i,(m,x,y,f) in enumerate([('brass',18,27,''),('wex',16,14,'wex'),('toll',24,9,''),('wood',46,56,''),('fold',15,15,''),('pass',14,22,''),('cairn',15,13,''),('under',14,6,''),('salt',16,17,''),('dun',18,14,'dun'),('glass',24,20,''),('mile',19,12,''),('vesper',21,19,''),('vesper',21,10,'vesper'),('brass_hall',5,4,''),('saltmere',18,16,'')]):
        pg.evaluate("([m,x,y,f])=>{if(f)GK.dbg.S.flags[f]=1;GK.dbg.enter(m,x,y,1)}",[m,x,y,f]); pg.wait_for_timeout(250); pg.locator('#stage').screenshot(path=f'{out}/m{i:02}.png')
    pg.evaluate("GK.odds=()=>1;GK.dbg.enter('gale',11,10)"); pg.wait_for_timeout(2600); pg.locator('#stage').screenshot(path=out+'/m16.png'); pg.evaluate("GK.odds=()=>0;GK.dbg.enter('brass',18,18)")
    for m in ['wex','fold','toll','wood','pass','cairn','salt','dun','under']: pg.evaluate("m=>GK.dbg.S.been[m]=1",m)
    pg.evaluate("GK.dbg.S.party=[GK.make('barnemoth',38),GK.make('scrivampire',36),GK.make('glassowary',36)];for(const m of GK.dbg.S.party)GK.dbg.S.got[m.sp]=GK.dbg.S.seen[m.sp]=1;0"); pg.wait_for_timeout(1900)
    for t in ['Glims','Map','Notes']: pg.evaluate("t=>GK.dbg.menu(t)",t); pg.wait_for_timeout(150); pg.screenshot(path=f'{out}/t{t}.png'); (t=='Glims') and (pg.click('[data-k=m0]'),pg.click('[data-k=moves]'),pg.screenshot(path=f'{out}/tMoves.png')); pg.evaluate("GK.dbg.closeSheet()")
    pg.evaluate("GK.dbg.enter('salt',22,8);GK.dbg.battle([GK.make('mirazelle',42)],'wild','',false,'old');0"); pg.wait_for_timeout(1700); pg.screenshot(path=out+'/tFight.png')
    pg.click('[data-m=coil]') if pg.locator('[data-m=coil]:not([disabled])').count() else pg.click('[data-m=nudge]'); pg.wait_for_timeout(520); pg.screenshot(path=out+'/tHit.png')
    b.close()
from PIL import Image
o=lambda n:Image.open(f'{out}/{n}.png').convert('RGB'); a=[o(f'm{i:02}') for i in range(17)]; w,h=a[0].size
s=Image.new('RGB',(w*6,h*3)); [s.paste(i,((k%6)*w,(k//6)*h)) for k,i in enumerate(a)]; s.save(out+'/maps.png')
s=Image.new('RGB',(390*6,760)); [s.paste(o(n),(k*390,0)) for k,n in enumerate(['tGlims','tMoves','tMap','tNotes','tFight','tHit'])]; s.save(out+'/tabs.png')

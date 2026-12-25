import sys, http.server, threading, functools
from playwright.sync_api import sync_playwright
out=sys.argv[1]
h=functools.partial(http.server.SimpleHTTPRequestHandler,directory='.'); http.server.SimpleHTTPRequestHandler.log_message=lambda *a:None
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8123),h); threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(viewport={'width':390,'height':760},device_scale_factor=1)
    pg.route('**/fonts.g*',lambda r:r.fulfill(content_type='text/css',body='@font-face{font-family:"Jersey 10";src:url(/f/j.woff2)}@font-face{font-family:"Atkinson Hyperlegible";src:url(/f/a.woff2)}@font-face{font-family:"Atkinson Hyperlegible";font-weight:700;src:url(/f/b.woff2)}')); F='/tmp/f/node_modules/@fontsource/'; [pg.route('**/f/'+k,functools.partial(lambda v,r:r.fulfill(path=F+v),v)) for k,v in {'j.woff2':'jersey-10/files/jersey-10-latin-400-normal.woff2','a.woff2':'atkinson-hyperlegible/files/atkinson-hyperlegible-latin-400-normal.woff2','b.woff2':'atkinson-hyperlegible/files/atkinson-hyperlegible-latin-700-normal.woff2'}.items()]
    pg.on('pageerror',lambda e:print('ERR',e)); pg.on('console',lambda m:m.type=='error' and 'ERR_FAILED' not in m.text and print('CON',m.text))
    pg.goto('http://127.0.0.1:8123/'); pg.wait_for_timeout(600); pg.screenshot(path=out+'/1title.png')
    pg.evaluate("GK.fast=true"); pg.click('#bS'); pg.click('#bNew'); pg.wait_for_timeout(300); pg.screenshot(path=out+'/2pick.png')
    pg.click('[data-k=kilnub]'); pg.wait_for_timeout(300); pg.screenshot(path=out+'/3house.png')
    for i,(m,x,y,fl) in enumerate([('saltmere',10,10,''),('marsh',15,8,''),('marsh',4,8,'marsh'),('hollow',13,9,''),('gale',11,10,''),('lamp',6,7,'')]):
        pg.evaluate("([m,x,y,f])=>{if(f)GK.dbg.S.flags[f]=1;GK.dbg.enter(m,x,y)}",[m,x,y,fl]); pg.wait_for_timeout(500); pg.screenshot(path=f'{out}/4map{i}.png')
    pg.evaluate("GK.fast=false;GK.dbg.S.party=[GK.make('kilnarch',14),GK.make('ocarowl',14)];GK.dbg.enter('marsh',15,8);GK.dbg.battle([GK.make('rushlin',14)],'wild');0"); pg.wait_for_timeout(1900); pg.screenshot(path=out+'/5fight.png')
    pg.click('[data-t=attune]'); pg.wait_for_timeout(500); pg.screenshot(path=out+'/6ring.png')
    # strike all three notes on time, through the real button, in real time
    print('ring', pg.evaluate('''async()=>{const D=GK.dbg;for(let i=0;i<3000&&D.ring&&!D.ring.over;i++){const r=D.ring;if(Math.abs(((r.a-r.z+1.5)%1)-.5)<r.w/3)document.getElementById('ring').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));await new Promise(requestAnimationFrame)}return [D.B&&D.B.over,D.ring&&D.ring.notes]}''')); pg.wait_for_timeout(3500); print('after', pg.evaluate("[GK.dbg.mode,GK.dbg.S.party.map(m=>m.sp).join()]"))
    pg.evaluate("GK.dbg.enter('marsh',5,7);0"); pg.wait_for_timeout(100)
    pg.evaluate("GK.dbg.S.dir='l';GK.dbg.act();0"); pg.wait_for_timeout(1500); pg.screenshot(path=out+'/6talk.png')
    pg.evaluate("GK.fast=true"); pg.click('#dlg'); pg.wait_for_timeout(300); pg.evaluate("GK.dbg.B&&0")
    d=b.new_page(viewport={'width':1200,'height':800}); d.route('**/fonts.g*',lambda r:r.abort()); d.goto('http://127.0.0.1:8123/'); d.wait_for_timeout(500); d.screenshot(path=out+'/8desk.png'); d.close()
    # contact sheet of every creature
    pg.evaluate("""()=>{document.body.innerHTML='<div style="display:flex;flex-wrap:wrap;background:#6f9a86;height:100%">'+Object.keys(GK.SPECIES).map(k=>`<div style="text-align:center;color:#fff;font-size:12px"><img src="${GK.spriteURL(k)}" style="width:${GK.SPECIES[k].big?168:120}px;image-rendering:pixelated"><br>${k}</div>`).join('')+'</div>'}"""); pg.set_viewport_size({'width':760,'height':620}); pg.wait_for_timeout(200); pg.screenshot(path=out+'/7all.png')
    b.close()

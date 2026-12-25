# Films the start of five kinds of battle as contact sheets. Run: python3 tests/opening.py out/ [WxH]
import sys, os, io
from playwright.sync_api import sync_playwright
from PIL import Image
out=sys.argv[1]; w,h=map(int,(sys.argv[2] if len(sys.argv)>2 else '1536x730').split('x'))
CASES=[('wild','marsh','kilnub',"D.battle([GK.make('rushlin',9)],'wild','')"),('cave','hollow','thatchet',"D.battle([GK.make('geodger',12)],'wild','')"),('keeper','KEEPER','belbrine',"D.battle([GK.make('pennyfox',14),GK.make('drumbee',14)],'keeper',P.n)"),('warden','brass','kilnarch',"D.battle([GK.make('milestoat',20),GK.make('kettledrone',21),GK.make('knellcrab',22)],'keeper','Warden Odalys',true)"),('old','gale','ricklord',"D.battle([GK.make('vanehart',30)],'wild','',false,'old')"),('boss','lamp','carillobster',"D.battle([GK.make('gloamaw',20)],'boss','Gloamaw')")]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for name,m,me,go in CASES:
        if len(sys.argv)>3 and name not in sys.argv[3]: continue
        pg=b.new_page(viewport={'width':w,'height':h}); pg.on('pageerror',lambda e:print('ERR',name,e)); pg.goto('file://'+os.getcwd()+'/index.html'); pg.wait_for_timeout(400)
        pg.evaluate("""([m,me,go])=>{const G=GK,W=window;G.fast=true;G.odds=()=>0;let P=null;if(m==='KEEPER'){P=G.PEOPLE.find(p=>p.look&&/^[a-z]+\\d$/.test(p.id)&&!G.MAPS[p.m].inside);m=P.m}if(m==='brass'){P=G.PEOPLE.find(p=>p.id==='odalys');m=P.m}G.dbg.S={v:1,map:m,x:P?P.x:14,y:P?P.y+1:14,dir:'u',party:[G.make(me,24)],roost:[],bag:{salve:2},shells:0,flags:{starter:1},seen:{},got:{},been:{},home:'roost',tide:0};G.dbg.begin();G.fast=false;W.go=()=>{const D=G.dbg;eval(go);0}}""",[m,me,go]); pg.wait_for_timeout(500)
        # step the clock by hand so every picture is the same moment every run
        F=[]; pg.evaluate("go();0"); t=0
        for i in range(48): F.append(Image.open(io.BytesIO(pg.screenshot())).convert('RGB').resize((w//4,h//4))); pg.wait_for_timeout(45)
        S=Image.new('RGB',(w//4*6,h//4*8)); [S.paste(f,(i%6*(w//4),i//6*(h//4))) for i,f in enumerate(F)]; S.save(f'{out}/open_{name}.png'); print(name,'mode',pg.evaluate("[GK.dbg.mode,!!GK.dbg.scene?.op,GK.dbg.scene?.op?.t]")); pg.close()
    b.close()

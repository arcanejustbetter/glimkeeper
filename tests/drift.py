# Fireflies, leaves and snow must keep their place on the ground while the camera moves. Run: python3 tests/drift.py
import os
from playwright.sync_api import sync_playwright
fail=0
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(viewport={'width':1536,'height':730}); pg.on('pageerror',lambda e:print('ERR',e)); pg.goto('file://'+os.getcwd()+'/index.html'); pg.wait_for_timeout(500)
    pg.evaluate("""()=>{const G=GK;G.fast=true;G.odds=()=>0;G.dbg.S={v:1,map:'marsh',x:11,y:20,dir:'u',party:[G.make('kilnub',30)],roost:[],bag:{},shells:0,flags:{starter:1,sailed:1},seen:{},got:{},been:{},home:'roost',tide:0};G.dbg.begin();
      const R=CanvasRenderingContext2D.prototype,f=R.fillRect,t=R.translate;window.now=[];window.cam=[0,0];let fresh=0;R.translate=function(x,y){if(this.canvas.id==='cv'&&fresh){fresh=0;window.cam=[-x,-y]}return t.call(this,x,y)};R.fillRect=function(x,y,w,h){if(this.canvas.id==='cv'&&x===0&&y===0&&w>200){fresh=1;window.last=window.now;window.now=[]}if(this.canvas.id==='cv'&&(w===1&&h===1||w===2&&h===2)&&this.fillStyle===window.want)window.now.push([x,y]);return f.call(this,x,y,w,h)}}""")
    grab=lambda:pg.evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r({cam:[...cam],now:[...(now.length?now:last)]}))))")
    for mood,col in [('marsh','#ffe27a'),('town','#ffe27a'),('meadow','#ffe9a0'),('snow','#ffffff'),('wood','#a8d890'),('cliff','#ffffff')]:
        k=pg.evaluate("""([m,c])=>{window.want=c;const k=Object.keys(GK.MAPS).find(q=>GK.MAPS[q].mood===m&&!GK.MAPS[q].inside);GK.dbg.enter(k,14,Math.round(GK.MAPS[k].rows?.length/2||20),1);return k}""",[mood,col]); pg.wait_for_timeout(300)
        for y in range(4,60): # somewhere the camera is free to scroll
            pg.evaluate("y=>{GK.dbg.S.y=y}",y); c0=grab()['cam'][1]; pg.evaluate("GK.dbg.S.y-=1"); c1=grab()['cam'][1]
            if c0-c1==16: pg.evaluate("GK.dbg.S.y+=1"); break
        S=[]; moved=0
        for i in range(6):
            a=grab(); pg.evaluate("GK.dbg.S.y-=1"); c=grab(); pg.evaluate("GK.dbg.S.y+=1")
            moved=abs(a['cam'][1]-c['cam'][1])
            if not moved: continue
            S+=[min(max(abs(x-u),abs(y-v)) for u,v in c['now']) for x,y in a['now']] if c['now'] else []; pg.wait_for_timeout(350)
        S.sort(); mid=S[len(S)//2] if S else None; ok=mid is not None and mid<=3; fail+=not ok; print(f'{mood:7}{k:10} camera moved {moved}, on the ground they moved {mid} px ({len(S)} checked)','ok' if ok else 'FAIL')
    b.close()
print('failed:',fail)

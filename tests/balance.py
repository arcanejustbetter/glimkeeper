# Mixing desk. Measures how far the tune stands above the band, section by section, in decibels, where the ear is keenest (300 Hz to 5 kHz). The title theme is the yardstick. Run: python3 tests/balance.py [song ...], or with `write` to set every section's tune to +3 and save js/mix.js
import sys, os, json
from playwright.sync_api import sync_playwright
JS="""async([id])=>{const G=GK,sr=22050,part=async(which)=>{let ac,marks;if(id==='title'){const T=G.theme,keep=T.song.map(b=>[b.tune,b.h,b.b]);ac=new OfflineAudioContext(1,T.bars*T.bar*sr|0,sr);const f=ac.createBiquadFilter();f.type='highpass';f.frequency.value=300;f.connect(ac.destination);const b=T.room(ac,f);T.song.forEach(x=>{if(!which)x.tune=[]});try{for(let i=0;i<T.bars;i++)T.play(ac,b,i,.02+i*T.bar)}catch(e){}T.song.forEach((x,i)=>[x.tune,x.h,x.b]=keep[i]);marks=[4,12,20,28].map(i=>['bars'+i,i*T.bar,(i+(i<28?8:4))*T.bar])}
else{const S={...G.SCORES[id],air:0,echo:0};delete S.done;const C=G.band.compile(S);C.bars.forEach(b=>b.ev=b.ev.filter(e=>!!e.lead===which));G.band.ready(S);ac=new OfflineAudioContext(1,C.bars.length*C.len*sr|0,sr);const f=ac.createBiquadFilter();f.type='highpass';f.frequency.value=300;f.connect(ac.destination);const st=G.band.stage(ac,f,S);G.band.play(st,S,0,.02);for(let i=1;i<C.bars.length;i++)ac.suspend(i*C.len-.2).then(()=>{G.band.play(st,S,i,.02+i*C.len);ac.resume()});const n=S.form.split(' ');marks=C.starts.map((s,i)=>[n[i],s*C.len,(C.starts[i+1]??C.bars.length)*C.len])}
const d=(await ac.startRendering()).getChannelData(0);return marks.map(([n,a,b])=>{let s=0;for(let i=a*sr|0;i<Math.min(d.length,b*sr);i++)s+=d[i]*d[i];return [n,s/((b-a)*sr)]})};
const a=await part(true),b=await part(false);return a.map((x,i)=>[x[0],10*Math.log10((id==='title'?x[1]-b[i][1]:x[1])/b[i][1])])}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(); pg.on('pageerror',lambda e:print('ERR',e)); pg.goto('file://'+os.getcwd()+'/index.html'); pg.wait_for_timeout(300)
    write='write' in sys.argv; want=[a for a in sys.argv[1:] if a!='write'] or ['title']+pg.evaluate("Object.keys(GK.SCORES)"); mix=pg.evaluate("GK.MIX||{}")
    for i in want:
        r=pg.evaluate(JS,[i]); print(i.ljust(10),' '.join(f'{n}{v:+.0f}' for n,v in r),flush=True)
        if write and i!='title':
            m=mix.setdefault(i,{'vol':1})
            for n,v in r: goal=-1 if n=='I' and v<0 else max(3,min(v,5)); m[n]=round(max(.6,min(2.6,m.get(n,1)*10**((goal-v)/20))),2)
    b.close()
if write: open('js/mix.js','w').write('// The mixing desk: how loud each score is, and how far its tune is pushed up in each section. Written by tests/balance.py and tests/band.py, which measure it.\n(globalThis.GK = globalThis.GK || {}).MIX = '+json.dumps(mix).replace('}, ','},\n  ')+';\n')

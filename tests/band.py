# Plays scores into sound files and measures them against the title theme: loudness, peaks, brightness, bass, how alive they are. Run: python3 tests/band.py out/ [song ...], or with `write` to set each score's loudness in js/mix.js
import json, sys, os, base64, wave, subprocess, re, time
import numpy as np
from playwright.sync_api import sync_playwright
out=sys.argv[1]; want=[a for a in sys.argv[2:] if a!='write']; write='write' in sys.argv; GOAL={'fight':-20.5,'keeper':-20.5,'collector':-20.5,'warden':-19.8,'ashby':-19.8,'fable':-19.5,'bossfight':-19.5,'porter':-19.5,'won':-21.5,'evolve':-20.5,'grown':-20,'roost':-23.5,'shop':-23.5,'lamp':-23}; os.makedirs(out,exist_ok=True); SR=44100
JS="""async([id,sr])=>{const G=GK;let bars,L,play,ac,C;if(id==='title'){const T=G.theme;L=T.bars*T.bar+3;ac=new OfflineAudioContext(2,Math.ceil(L*sr),sr);const b=T.room(ac,ac.destination);for(let i=0;i<T.bars;i++)T.play(ac,b,i,.05+i*T.bar)}
else{const S=G.SCORES[id],t0=performance.now();S.id=id;C=G.band.compile(S);G.band.ready(S);var made=performance.now()-t0;L=C.bars.length*C.len+3;ac=new OfflineAudioContext(2,Math.ceil(L*sr),sr);const st=G.band.stage(ac,ac.destination,S);G.band.play(st,S,0,.05);for(let i=1;i<C.bars.length;i++)ac.suspend(.05+i*C.len-.3).then(()=>{G.band.play(st,S,i,.05+i*C.len);ac.resume()})}
const t=performance.now(),r=await ac.startRendering(),a=r.getChannelData(0),b=r.getChannelData(1),o=new Int16Array(a.length*2);let pk=0;for(let i=0;i<a.length;i++){pk=Math.max(pk,Math.abs(a[i]),Math.abs(b[i]));o[2*i]=Math.max(-1,Math.min(1,a[i]))*32767;o[2*i+1]=Math.max(-1,Math.min(1,b[i]))*32767}let s='';const u=new Uint8Array(o.buffer);for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return {s:btoa(s),pk,L,made:made||0,cost:(performance.now()-t)/1000/L,secs:C?C.starts.map((x,i)=>[G.SCORES[id].form.split(' ')[i],x*C.len]):[]}}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(); pg.on('pageerror',lambda e:print('ERR',e)); pg.goto('file://'+os.getcwd()+'/index.html'); pg.wait_for_timeout(400)
    ids=want or ['title']+pg.evaluate("Object.keys(GK.SCORES)")
    mix=pg.evaluate('GK.MIX||{}')
    for i in ids:
        d=pg.evaluate(JS,[i,SR]); raw=base64.b64decode(d['s']); f=f'{out}/{i}.wav'; w=wave.open(f,'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(raw); w.close()
        a=np.frombuffer(raw,np.int16).reshape(-1,2).astype(np.float32)/32767; m=a.mean(1); e=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr; I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',e)[-1]); R=float(re.findall(r'LRA:\s+(-?[\d.]+) LU',e)[-1])
        n=4096; F=np.array([np.abs(np.fft.rfft(m[k:k+n]*np.hanning(n)))**2 for k in range(0,len(m)-n,n*4)]).mean(0); fr=np.fft.rfftfreq(n,1/SR); T=F.sum(); band=lambda x,y:10*np.log10(F[(fr>=x)&(fr<y)].sum()/T+1e-9); side=np.sqrt(np.mean((a[:,0]-a[:,1])**2)/np.mean((a[:,0]+a[:,1])**2))
        sec=[(s,round(float(20*np.log10(np.sqrt(np.mean(m[int(t*SR):int((d['secs'][k+1][1] if k+1<len(d['secs']) else d['L']-3)*SR)]**2))+1e-9)),1)) for k,(s,t) in enumerate(d['secs'])]
        print(f"{i:9} {d['L']-3:5.0f}s {I:6.1f} LUFS range {R:4.1f} peak {d['pk']:.2f} | <120 {band(20,120):5.1f} 120-400 {band(120,400):5.1f} 400-1k {band(400,1000):5.1f} 1-3k {band(1000,3000):5.1f} 3-8k {band(3000,8000):5.1f} 8k+ {band(8000,20000):5.1f} | width {side:.2f} | sounds {d['made']:.0f}ms, cpu {d['cost']*100:.1f}% |",' '.join(f'{s}{v}' for s,v in sec),flush=True)
        if write and i!='title': m=mix.setdefault(i,{}); m['vol']=round(m.get('vol',1)*10**((GOAL.get(i,-22.5)-I)/20),3)
    b.close()
if write: f=open('js/mix.js').read(); open('js/mix.js','w').write(f[:f.index('.MIX = ')+7]+json.dumps(mix).replace('}, ','},\n  ')+';\n')

# Renders the title theme to a sound file and checks it: levels, silence, and that the notes written are the notes played. Run: python3 tests/music.py out/
import sys, os, base64, wave
import numpy as np
from playwright.sync_api import sync_playwright
out=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(); pg.on('pageerror',lambda e:print('ERR',e)); pg.goto('file://'+os.getcwd()+'/index.html'); pg.wait_for_timeout(400)
    d=pg.evaluate("""async()=>{const T=GK.theme,sr=32000,L=T.bars*T.bar+5,ac=new OfflineAudioContext(1,Math.ceil(L*sr),sr),bus=T.room(ac,ac.destination);for(let i=0;i<T.bars;i++)T.play(ac,bus,i,.05+i*T.bar);const r=(await ac.startRendering()).getChannelData(0),o=new Int16Array(r.length);let pk=0;for(let i=0;i<r.length;i++){pk=Math.max(pk,Math.abs(r[i]));o[i]=Math.max(-1,Math.min(1,r[i]))*32767}let s='';const u=new Uint8Array(o.buffer);for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return {s:btoa(s),pk,bar:T.bar,song:T.song.map(b=>b.tune)}}"""); b.close()
a=np.frombuffer(base64.b64decode(d['s']),np.int16).astype(float)/32767; sr=32000; w=wave.open(out+'/theme.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((a*32767/max(1,d['pk'])).astype(np.int16).tobytes()); w.close()
print(f"{len(a)/sr:.0f}s, peak {d['pk']:.2f}, loudness by section",[round(float(np.sqrt(np.mean(a[int(i*d['bar']*sr):int((i+4)*d['bar']*sr)]**2))),3) for i in range(0,32,4)])
ok=n=0
for i,t in enumerate(d['song']):
    for m,at,ln in t: # is the written note stronger just after it starts than its neighbours a semitone either side?
        s=int((.05+i*d['bar']+at*d['bar']/8+.03)*sr); q=a[s:s+int(.42*sr)]*np.hanning(int(.42*sr)); F=np.abs(np.fft.rfft(q,1<<16)); g=lambda k:F[int(round(440*2**((k-69)/12)*(1<<16)/sr))]; n+=1; ok+=g(m)>1.5*max(g(m-1),g(m+1))
print('notes sounding as written',ok,'of',n)

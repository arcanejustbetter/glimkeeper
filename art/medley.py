# One sound file with a taste of the soundtrack. Needs the files tests/band.py makes. Run: python3 art/medley.py <that folder> out.mp3
import sys, json, subprocess, wave
import numpy as np
src,out=sys.argv[1:]; SR=44100
J="""const vm=require('vm'),fs=require('fs');const c={console,Math,performance};c.globalThis=c;vm.createContext(c);for(const f of ['mix','band','scores','scores2','scores3'])vm.runInContext(fs.readFileSync('js/'+f+'.js','utf8'),c);const G=c.GK,o={};for(const k in G.SCORES){const S=G.SCORES[k],C=G.band.compile(S);o[k]={len:C.len,at:Object.fromEntries(S.form.split(' ').map((n,i)=>[n,C.starts[i]*C.len]))}}console.log(JSON.stringify(o))"""
M=json.loads(subprocess.run(['node','--input-type=commonjs','-e',J],capture_output=True,text=True).stdout)
LIST=[('saltmere','Saltmere','A2',16),('toll','The Tollroad','A2',13),('brass','Brasswick','A2',13),('fold','Lanternfold','A2',16),('gale','Galehead','A2',14),('fight','Wild Glim','I',18),('won','Victory','I',9),('dun','Dunmarrow','A2',14),('vesper','Vesper','A2',15),('pass','Snowmelt Pass','B',15),('mile','The Drowned Mile','A2',16),('collector','Collector','A2',12),('warden','Warden','I',18),('bossfight','Gloamaw','I',20)]
parts=[]; t=0; X=int(.7*SR)
total=np.zeros((0,2),np.float32)
for k,n,s,d in LIST:
    w=wave.open(f'{src}/{k}.wav'); a=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,2).astype(np.float32)/32767; L=M[k]['len']; d=max(1,round(d/L))*L; i=int((M[k]['at'][s]+.04)*SR); x=a[i:i+int(d*SR)+X*2].copy(); x[:200]*=np.linspace(0,1,200)[:,None]; x[-X*2:]*=(np.linspace(1,0,X*2)**1.5)[:,None]
    st=max(0,len(total)-X); print(f'{int(st/SR)//60}:{int(st/SR)%60:02d} {n}'); y=np.zeros((st+len(x),2),np.float32); y[:len(total)]=total; y[st:]+=x; total=y
total*=.89/np.abs(total).max(); w=wave.open('/tmp/medley.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((total*32767).astype(np.int16).tobytes()); w.close()
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/medley.wav','-b:a','192k','-metadata','title=Glimkeeper soundtrack','-metadata','artist=Glimkeeper',out],check=True)

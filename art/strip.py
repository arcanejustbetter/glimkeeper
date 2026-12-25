# look.json as tight rows: strip.py zoom columns out.png
import json,sys
from PIL import Image
z=int(sys.argv[1]);C=int(sys.argv[2]);A=json.load(open('/tmp/one/look.json'));rows=[A[i:i+C] for i in range(0,len(A),C)];R=[]
for r in rows:
    I=[]
    for a in r:
        S=a['S'];im=Image.new('RGBA',(S,S));px=im.load()
        for i,v in enumerate(a['g']):
            if v: px[i%S,i//S]=tuple(int(v[k:k+2],16) for k in(1,3,5))+(255,)
        I.append(im)
    b=[im.getbbox() or (0,0,1,1) for im in I];x0=min(q[0] for q in b);x1=max(q[2] for q in b);y0=min(q[1] for q in b);R.append([im.crop((x0,y0,x1,im.height)) for im in I])
W=max(sum(i.width+3 for i in r) for r in R);H=sum(r[0].height+4 for r in R);s=Image.new('RGB',(W,H),'white');y=0
for r in R:
    x=0
    for i in r: s.paste(i,(x,y),i);x+=i.width+3
    y+=r[0].height+4
s.resize((W*z,H*z),0).save(sys.argv[3]);print(s.size)

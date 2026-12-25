import json,sys
from PIL import Image,ImageDraw
z=int(sys.argv[1]);cols=int(sys.argv[2]);A=json.load(open('/tmp/one/look.json'));T=[]
for a in A:
    S=a['S'];im=Image.new('RGBA',(S,S));px=im.load()
    edge=[]
    for i,v in enumerate(a['g']):
        if v:
            px[i%S,i//S]=tuple(int(v[k:k+2],16) for k in(1,3,5))+(255,)
            if i%S in(0,S-1) or i<S: edge.append(1)
    b=im.getbbox() or (0,0,1,1);T.append((im,a['n'],a['c'],b,len(edge)))
cell=max(t[0].width for t in T)
print(' '.join(f"{n}:{c}c {b[2]-b[0]}x{b[3]-b[1]}{' EDGE' if e else ''}" for _,n,c,b,e in T))
H=max(t[3][3]-t[3][1] for t in T)+3;rows=(len(T)+cols-1)//cols;s=Image.new('RGB',(cols*cell*z,rows*(H*z+14)),'white');d=ImageDraw.Draw(s)
for i,(im,n,c,b,e) in enumerate(T):
    q=im.crop((0,b[3]-H+1 if b[3]-H+1>0 else 0,im.width,b[3]));q=q.resize((q.width*z,q.height*z),0);x=(i%cols)*cell*z;y=(i//cols)*(H*z+14);s.paste(q,(x+(cell*z-q.width)//2,y+(H*z-q.height)),q);d.text((x+4,y+H*z+1),n,fill='black')
s.save('/tmp/one/look.png')

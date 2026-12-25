# python3 art/show.py out.png [zoom]: a sheet from art/show.cjs, one creature to a row
import json,sys
from PIL import Image,ImageDraw,ImageOps
A=json.load(open('/tmp/one/show.json'));z=int(sys.argv[2]) if len(sys.argv)>2 else 2;W,H=160,118;n=10
s=Image.new('RGB',(W*n*z,H*z*(len(A)//n)),(150,178,150));d=ImageDraw.Draw(s)
for i,a in enumerate(A):
    S=a['S'];im=Image.new('RGBA',(S,S));px=im.load()
    for k,v in enumerate(a['g'].split(',')):
        if v: px[k%S,k//S]=tuple(int(v[j:j+2],16) for j in(1,3,5))+(255,)
    if a['flip']: im=ImageOps.mirror(im)
    im=im.crop(((S-W)//2-10,S-H+4,(S-W)//2-10+W,S)); c,r=i%n,i//n
    if a['fade']>.6: continue
    q=im.resize((W*z,(H-4)*z),0); s.paste(q,(c*W*z,r*H*z),q)
    if c==0: d.text((4,r*H*z+2),a['n'],fill=(20,20,60))
    if c in (3,7): d.line([(c*W*z,r*H*z),(c*W*z,(r+1)*H*z)],fill=(90,110,90),width=2)
s.save(sys.argv[1]);print(s.size)

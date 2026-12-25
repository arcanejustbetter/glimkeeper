import json,sys
from PIL import Image
z=int(sys.argv[1]); fs=sys.argv[2:]; ims=[]
for f in fs:
    d=json.load(open(f'/tmp/one/{f}.json')); im=Image.new('RGBA',(d['w'],d['h']))
    for i,c in enumerate(d['g']):
        if c: im.putpixel((i%d['w'],i//d['w']),tuple(int(c[j:j+2],16) for j in (1,3,5))+(255,))
    im.save(f'/tmp/one/{f}.png'); print(f,len(set(c for c in d['g'] if c)),'colours',im.getbbox()); ims.append(im)
s=Image.new('RGB',(sum(i.width*z+10 for i in ims),max(i.height for i in ims)*z),'#ffffff'); X=0
for i in ims: b=i.resize((i.width*z,i.height*z),0); s.paste(b,(X,s.height-b.height),b); X+=b.width+10
s.save('/tmp/one/sheet.png')

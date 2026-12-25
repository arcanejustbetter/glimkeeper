import glob
from PIL import Image,ImageDraw,ImageFont
f=ImageFont.truetype(glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf',recursive=True)[0],30)
s=Image.new('RGB',(1640,640),'#ffffff'); d=ImageDraw.Draw(s)
for i,k in enumerate(['kilnub','belbrine','thatchet']):
    n=Image.open(f'/tmp/one/{k}2.png').convert('RGBA'); n=n.crop(n.getbbox()); n=n.resize((n.width*8,n.height*8),0); c=[250,810,1370][i]
    s.paste(n,(c-n.width//2,550-n.height),n); d.text((c,595),k.capitalize(),fill='#181020',font=f,anchor='mm')
s.save('/home/claude/Starters new concepts.png')

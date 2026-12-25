import glob
from PIL import Image,ImageDraw,ImageFont
f=ImageFont.truetype(glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf',recursive=True)[0],30)
R=[['kilnub','kilnarch','kilnossus'],['belbrine','knellcrab','carillobster'],['thatchet','ricklord','barnemoth']]
s=Image.new('RGB',(1640,1680),'#ffffff'); d=ImageDraw.Draw(s)
for j,row in enumerate(R):
    for i,k in enumerate(row):
        n=Image.open(f'/tmp/one/{k}.png').convert('RGBA'); n=n.crop(n.getbbox()); n=n.resize((n.width*7,n.height*7),0); c=280+i*540; y=490+j*550
        s.paste(n,(c-n.width//2,y-n.height),n); d.text((c,y+32),k.capitalize(),fill='#181020',font=f,anchor='mm')
s.save('/home/claude/Starter families redesigned.png')
s.crop((0,560,1640,1110)).save('/tmp/one/water.png')

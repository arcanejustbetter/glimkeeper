# An animated sheet of idle loops. Run: python3 tests/motion.py out/
import sys, os, io, base64
from playwright.sync_api import sync_playwright
from PIL import Image
out=sys.argv[1]; PICK='kilnub brazern candelabeetle matchkin slagsnail sootmoth pennyfox octern lustern knellusa quillbat glacetus'.split()
open('m.html','w').write('<script src="js/data.js"></script><script src="js/data2.js"></script><script src="js/sprites.js"></script><script src="js/scenery.js"></script><script src="js/light.js"></script><script src="js/title.js"></script><script src="js/glims.js"></script><script src="js/glims1.js"></script><script src="js/glims2.js"></script><script src="js/glims3.js"></script><script src="js/glims4.js"></script><script src="js/signature.js"></script><script src="js/fx.js"></script>')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(); pg.on('pageerror',lambda e:print('ERR',e)); pg.goto('file://'+os.getcwd()+'/m.html')
    r=pg.evaluate("""(P)=>{const out=[];for(let f=0;f<16;f++){const c=document.createElement('canvas');c.width=4*66;c.height=3*66;const x=c.getContext('2d');x.fillStyle='#7ba58c';x.fillRect(0,0,c.width,c.height);P.forEach((k,i)=>{x.fillStyle='#6b957c';x.beginPath();x.ellipse((i%4)*66+33,(i/4|0)*66+60,22,4,0,0,7);x.fill();const s=GK.frame(k,f%8,f===(i*5)%16);x.drawImage(s,(i%4)*66+33-s.width/2|0,(i/4|0)*66+62-s.height+3)});out.push(c.toDataURL())}
      const t0=performance.now();for(const k of GK.ORDER)for(let f=0;f<8;f++)GK.frame(k,f);out.push((performance.now()-t0)/GK.ORDER.length/8);return out}""",PICK)
    print('ms per frame',round(r.pop(),2)); b.close()
os.remove('m.html')
im=[Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').resize((264*3,198*3),0) for u in r]
pal=im[0].quantize(255); im=[i.quantize(palette=pal,dither=0) for i in im]
im[0].save(out+'/Glimkeeper idle animations.gif',save_all=True,append_images=im[1:],duration=140,loop=0)
s=Image.new('RGB',(792*3,594)); [s.paste(im[k].convert('RGB'),(n*792,0)) for n,k in enumerate((0,2,6))]; s.save(out+'/frames.png')

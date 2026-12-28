# Two sheets of every creature: a still one, and one with the idle loops running. Run: python3 tests/motion.py out/
import sys, os, io, base64
from playwright.sync_api import sync_playwright
from PIL import Image
out=sys.argv[1]; Z=2; C=10; J='data data2 data4 data3 data5 data6 grow types battle sprites scenery light title ink kit kit2 beasts1 beasts2 beasts3 beasts4 beasts5 beasts_marsh beasts_hollow beasts_gale beasts_toll beasts_wood beasts_pass beasts_under beasts_salt beasts_glass beasts_mile beasts_briar beasts_court beasts_cinder beasts_storm beasts_last signature fx moments dance'.split()
open('m.html','w').write('<body>'+''.join(f'<script src="js/{j}.js"></script>' for j in J))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(); pg.on('pageerror',lambda e:print('ERR',e)); pg.goto('file://'+os.getcwd()+'/m.html')
    r=pg.evaluate("""([C])=>{const G=GK,P=G.ORDER,small=P.filter(k=>!G.INKBIG.has(k)),big=P.filter(k=>G.INKBIG.has(k)),A=88,B=126,W=C*A,R=Math.ceil(small.length/C),R2=Math.ceil(big.length/7),out=[];
      const t0=performance.now();for(const k of P)for(let f=0;f<8;f+=.5)G.frame(k,f);const ms=(performance.now()-t0)/P.length/16;
      for(let f=0;f<48;f++){const c=document.createElement('canvas');c.width=W;c.height=R*92+R2*132+6;const x=c.getContext('2d');x.fillStyle='#f4f0e4';x.fillRect(0,0,c.width,c.height);
        const put=(k,cx,gy,i)=>{x.fillStyle='#dcd6c4';x.beginPath();x.ellipse(cx,gy-1,G.INKBIG.has(k)?40:27,4,0,0,7);x.fill();const u=(f/16+i*.31)%3,s=u<2?G.frame(k,(u%1)*8-((u%1)*8)%.5,f===(i*5)%48):G.actFrame(k,'own',u-2);x.drawImage(s,cx-s.width/2|0,gy-s.height+6);x.fillStyle='#3a3048';x.font='7px sans-serif';x.textAlign='center';x.fillText(G.SPECIES[k].n,cx,gy+10)};
        small.forEach((k,i)=>put(k,(i%C)*A+A/2,(i/C|0)*92+80,i));big.forEach((k,i)=>put(k,(i%7)*(W/7)+W/14,R*92+(i/7|0)*132+122,i));out.push(c.toDataURL())}out.push(ms);return out}""",[C])
    print('ms per frame',round(r.pop(),2)); b.close()
os.remove('m.html')
F=[Image.open(io.BytesIO(base64.b64decode(q.split(',')[1]))).convert('RGB') for q in r]; F[0].resize((F[0].width*Z,F[0].height*Z),0).save(out+'/Glimkeeper creatures.png')
F=[f.resize((f.width*Z,f.height*Z),0) for f in F]; q=F[0].quantize(255,dither=0); F=[f.quantize(palette=q,dither=0) for f in F]; F[0].save(out+'/Glimkeeper animations.gif',save_all=True,append_images=F[1:],duration=95,loop=0,disposal=1); print(F[0].size,os.path.getsize(out+'/Glimkeeper animations.gif')//1024,'KB')

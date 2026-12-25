# Plays the game's music live, the way walking about and fighting does, and listens to what comes out: silence, clipping, late notes, songs that do not come back where they left off. Run: python3 tests/jukebox.py
import os
from playwright.sync_api import sync_playwright
TAP="""(()=>{const c=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d,...r){if(d instanceof AudioDestinationNode&&!(this.context instanceof OfflineAudioContext)){const a=this.context.createAnalyser();a.fftSize=8192;window.EAR=a;c.call(this,a)}return c.call(this,d,...r)}})()"""
HEAR="""async(ms)=>{const b=new Float32Array(8192),t0=performance.now();let pk=0,s=0,n=0,quiet=0,worst=0,last=performance.now(),frame=()=>{const q=performance.now();worst=Math.max(worst,q-last);last=q;if(q-t0<ms)requestAnimationFrame(frame)};requestAnimationFrame(frame);while(performance.now()-t0<ms){await new Promise(r=>setTimeout(r,120));EAR.getFloatTimeDomainData(b);let e=0;for(const x of b){pk=Math.max(pk,Math.abs(x));e+=x*x}e=Math.sqrt(e/8192);s+=e;n++;if(e<.0005)quiet++}return {peak:+pk.toFixed(2),level:+(s/n).toFixed(4),quiet:+(quiet/n).toFixed(2),frame:Math.round(worst),...GK.audio.state()}}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--autoplay-policy=no-user-gesture-required']); pg=b.new_page(viewport={'width':1366,'height':768}); err=[]; pg.on('pageerror',lambda e:err.append(str(e))); pg.add_init_script(TAP); pg.goto('file://'+os.getcwd()+'/index.html'); pg.wait_for_timeout(500); pg.keyboard.press('Enter')
    step=lambda n,js,ms:(pg.evaluate(js),print(n.ljust(34),pg.evaluate(HEAR,ms)))
    step('title','0',3000)
    for m in ['saltmere','keeper','saltmere','roost','marsh']: step('walk to '+m,f"GK.audio.place('{m}')",3500)
    step('a wild Glim',"GK.audio.play('fight',.56);GK.audio.fx('meet')",5000)
    step('won',"GK.audio.play('won')",1500)
    step('back to the marsh, fanfare first',"GK.audio.place('marsh')",1000)
    step('and then the marsh again',"0",5000)
    for m in ['vesper','vesper_shop','vesper_h1','glass']: step('walk to '+m,f"GK.audio.place('{m}')",3000)
    for m in ['bossfight','fable','warden']: step(m,f"GK.audio.play('{m}',.56)",4000)
    print('errors',err); b.close()

// hand-drawing kit: flat shapes, hand-placed shade shapes, coloured line on the lit side, black only underneath, lines that stop at the joints
const fs=require('fs');
let OX=0,OY=0;const curve=(str,shut=true)=>{const P=str.trim().split(/\s+/).map(t=>{const[x,y]=t.replace('*','').split(',').map(Number);return[x+OX,y+OY,t.endsWith('*')]}),n=P.length,out=[],at=i=>shut?P[(i+n)%n]:P[Math.max(0,Math.min(n-1,i))];
 for(let i=0;i<(shut?n:n-1);i++){const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2),m1=b[2]?[(c[0]-b[0])*.4,(c[1]-b[1])*.4]:[(c[0]-a[0])*.5,(c[1]-a[1])*.5],m2=c[2]?[(c[0]-b[0])*.4,(c[1]-b[1])*.4]:[(d[0]-b[0])*.5,(d[1]-b[1])*.5];for(let j=0;j<10;j++){const t=j/10,t2=t*t,t3=t2*t;out.push([0,1].map(k=>(2*t3-3*t2+1)*b[k]+(t3-2*t2+t)*m1[k]+(-2*t3+3*t2)*c[k]+(t3-t2)*m2[k]))}}if(!shut)out.push(P[n-1]);return out};
class Pen{constructor(w,h,ox=0,oy=0){OX=ox;OY=oy;this.w=w;this.h=h;this.g=new Array(w*h).fill(null)}
 mask(str){const P=curve(str),{w,h}=this,m=new Uint8Array(w*h),c=new Float32Array(w*h);for(let y=0;y<h;y++)for(let k=0;k<4;k++){const Y=y+(k+.5)/4,xs=[];for(let i=0,j=P.length-1;i<P.length;j=i++){const[ax,ay]=P[i],[bx,by]=P[j];if(ay>Y!==by>Y)xs.push([(bx-ax)*(Y-ay)/(by-ay)+ax,by>ay?1:-1])}xs.sort((p,q)=>p[0]-q[0]);let n=0;for(let i=0;i+1<xs.length;i++){n+=xs[i][1];if(!n)continue;const L=xs[i][0],R=xs[i+1][0];for(let x=Math.max(0,Math.floor(L));x<=Math.min(w-1,Math.floor(R));x++)c[y*w+x]+=Math.max(0,Math.min(R,x+1)-Math.max(L,x))/4}}for(let i=0;i<m.length;i++)m[i]=c[i]>=.5?1:0;return m}
 // r: [line, dark, shade, base, light, shine]. o.s: shade shapes [tone, points, 'd' for a checkered edge]. o.open: joints with no line. o.base: tone to start from
 part(r,str,o={}){const{w,h,g}=this,m=this.mask(str),b=o.base??3,t=new Int8Array(w*h).fill(-1);for(let i=0;i<m.length;i++)if(m[i])t[i]=b;
  for(const[tone,s,d]of o.s||[]){const k=this.mask(s);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!k[i]||!m[i])continue;if(d==='d'&&(x+y)%2)continue;t[i]=tone}}
  const on=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&m[y*w+x];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!m[i])continue;g[i]=r[t[i]];const L=on(x-1,y),R=on(x+1,y),U=on(x,y-1),D=on(x,y+1);if(L&&R&&U&&D||o.noline)continue;if((o.open||[]).some(([X,Y,q])=>Math.hypot(x-X-OX,y-Y-OY)<q))continue;
   let nx=0,ny=0;for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++)if(!on(x+k,y+j)){nx+=k;ny+=j}const lit=(-nx*.45-ny*.9)/(Math.hypot(nx,ny)||1);g[i]=lit>(o.lit??.1)?r[1]:r[0]}return this}
 line(c,str,w=1){const P=curve(str,false),s=[];for(let i=0;i+1<P.length;i++){const[a,b]=P[i],[d,e]=P[i+1],n=Math.max(Math.abs(d-a),Math.abs(e-b),.01)*3;for(let j=0;j<n;j++){const X=Math.floor(a+(d-a)*j/n),Y=Math.floor(b+(e-b)*j/n),q=s[s.length-1];if(!q||q[0]!==X||q[1]!==Y)s.push([X,Y])}}for(let i=1;i+1<s.length;i++){const[a,b,c2]=[s[i-1],s[i],s[i+1]];if((a[0]===b[0]||a[1]===b[1])&&(c2[0]===b[0]||c2[1]===b[1])&&a[0]!==c2[0]&&a[1]!==c2[1]){s.splice(i,1);i--}}for(const[x,y]of s)for(let j=0;j<w;j++)for(let k=0;k<w;k++)this.dot(x+k,y+j,c);return this}
 dot(x,y,c){if(x>=0&&y>=0&&x<this.w&&y<this.h)this.g[y*this.w+x]=c;return this}
 px(x,y,rows,pal){x+=OX;y+=OY;rows.split('/').forEach((r,j)=>[...r].forEach((q,i)=>{if(pal[q]!==undefined)pal[q]===null?this.g[(y+j)*this.w+x+i]=null:this.dot(x+i,y+j,pal[q])}));return this}
 save(f){fs.writeFileSync(f,JSON.stringify({w:this.w,h:this.h,g:this.g}))}}
module.exports={Pen};

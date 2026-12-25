// jointed crab arms: shoulder, elbow, wrist, then a pincer with a hinged finger
const n=v=>v.toFixed(1);
const seg=(p,r,a,b,ra,rb,s)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),u=[dx/l,dy/l],v=[-u[1],u[0]],q=(c,k,w)=>`${n(c[0]+u[0]*k+v[0]*w)},${n(c[1]+u[1]*k+v[1]*w)}`;
 const d=v[0]*.45+v[1]*.9>0?1:-1;
 p.part(r,[q(a,-ra*.7,0),q(a,0,-ra),q(b,0,-rb),q(b,rb*.7,0),q(b,0,rb),q(a,0,ra)].join(' '),{s:s?[[2,[q(a,-9,d*.6),q(b,9,d*.6),q(b,9,d*9),q(a,-9,d*9)].join(' ')]]:[]})};
const pincer=(p,r,K,X,w,deg,k,m=1)=>{const a=deg*Math.PI/180,U=[Math.sin(a),-Math.cos(a)],V=[Math.cos(a)*m,Math.sin(a)*m],d=V[0]*.45+V[1]*.9>=0?1:-1,at=(v,u)=>[w[0]+(U[0]*u+V[0]*v)*k,w[1]+(U[1]*u+V[1]*v)*k];
 const f=(s,e=1)=>s.split(' ').map(t=>{const[x,y]=t.replace('*','').split(',').map(Number);return at(x*e,y).map(n).join(',')+(t.endsWith('*')?'*':'')}).join(' ');
 p.part(r,f('-2,-1 -6,3 -8,9 -7,16 -1,24* -2,17 0,12* 3,16 4,21* 8,15 8,8 6,3 2,-1'),{s:[[2,f('1,-3 3,6 2,14 2,26 14,26 14,-3',d)],[4,f('-7,8 -4,7 -4,13 -5,17 -7,14',d)]]});
 p.line(r[1],f('0,12 4,10 8,11'));};
module.exports={seg,pincer};

// node art/show.cjs name ... : ten drawings of each creature (idle show, strike, cast), for art/show.py. Options: back
const vm=require('vm'),fs=require('fs'),J=__dirname+'/../js/';for(const f of ['data','data2','data3','battle','ink','kit','beasts1','beasts2','beasts3','beasts4','beasts5','beasts_marsh','beasts_hollow','beasts_gale','beasts_toll','beasts_wood','beasts_pass','beasts_under','beasts_salt','beasts_glass','beasts_mile','sprites','fx','moments','dance','signature'])vm.runInThisContext(fs.readFileSync(J+f+'.js','utf8'),f);
const G=GK,out=[];let N=process.argv.slice(2);const back=N.includes('back');N=N.filter(n=>n!=='back');if(N[0]==='all')N=G.ORDER.slice(+N[1],+N[2]);
const Q={own:[.3,.5,.7],strike:[.22,.42,.53,.62],cast:[.3,.55,.7]};
for(const n of N)for(const a in Q)for(const q of Q[a]){const act=G.ACT[a](q,1,n);act.q=q;if(a!=='own')act.swing=(ph)=>G.ACT[a](Math.max(0,Math.min(1,q+ph*.55)),1,n).sw||0;const p=G.plotBeast(n,{f:q*16%8,back,act,open:!back&&act.open,shut:!back&&act.shut});out.push({n,q,a,S:p.S,g:p.g.join(','),y:act.y||0,flip:!!act.flip,sink:act.sink||0,fade:act.fade||0})}
fs.writeFileSync('/tmp/one/show.json',JSON.stringify(out));

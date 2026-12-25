// node look.cjs name name ... : draws creatures without a browser. Options: f=2 back shut open
const vm=require('vm'),fs=require('fs'),path=require('path');const J=path.join(__dirname,'../js/');vm.runInThisContext(fs.readFileSync(J+'ink.js','utf8'));for(const f of fs.readdirSync(J).filter(f=>/^beasts/.test(f)).sort())vm.runInThisContext(fs.readFileSync(J+f,'utf8'));
const out=[],err=[];const o={};let names=process.argv.slice(2).filter(a=>{if(/^f=/.test(a)){o.fs=a.slice(2).split(',').map(Number);return false}if(/^z=/.test(a)){o.z=+a.slice(2);return false}if(['back','shut','open'].includes(a)){o[a]=true;return false}return true});if(names[0]==='all')names=Object.keys(GK.BEAST);
for(const n of names)for(const f of o.fs||[0]){try{const p=GK.plotBeast(n,{f,...o});out.push({n:n+(o.fs?' '+f:''),S:p.S,g:p.g,c:new Set(p.g.filter(Boolean)).size})}catch(e){err.push(n+': '+e.message)}}
fs.writeFileSync('/tmp/one/look.json',JSON.stringify(out));if(err.length)console.log(err.join('\n'));

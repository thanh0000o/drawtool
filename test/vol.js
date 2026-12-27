// Geeft elk penseel iets terug als het een vorm met een gat vult? (woorden in de tab Tekst)
// node test/vol.js [deel] [aantal delen]
const fs=require('fs'),src=['engine.js','letters.js','stempel.js','werker.js'].map(f=>fs.readFileSync(__dirname+'/../src/'+f,'utf8').replace(/\nif \(typeof module.*\n?$/,'\n')).join('\n');
const M=new Function('zelf',src+'\nreturn { K, BR, NEUTRAAL, letterStreken, bouw }')({postMessage(){}}),[deel,van]=[+(process.argv[2]||0),+(process.argv[3]||1)];
const ring=(a,b,k)=>Array.from({length:80},(_,i)=>{const t=k*i/80*6.2832;return[a*Math.cos(t),b*Math.sin(t),0,1]}),loops=[ring(.5,.4,1),ring(.25,.18,-1)];M.K.cell=.012;let fout=0,n=0;
Object.keys(M.BR).forEach((pen,i)=>{if(i%van!=deel)return;n++;const B=M.BR[pen],set={...M.NEUTRAAL,metaal:B.mat[0],ruw:B.mat[1],korrel:B.mat[2],begin:'rond',einde:'rond',top:1,om:0,...B.set};let q=0,x='';try{q=M.bouw(M.letterStreken({loops,lijnen:[]},{pen,kleur:B.kleur,kleur2:B.kleur2||'#ffffff',set,stempel:'ster',doe:'vol'})).reduce((s,p)=>s+p.f.reduce((t,v)=>t+(v<0),0),0)}catch(e){x=e.message}if(q<200){fout++;console.log('FOUT',pen,q,x)}});
console.log(fout?fout+' FOUT':'alles vult '+n);process.exitCode=fout?1:0;

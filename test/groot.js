// Grote, dikke tekeningen mogen nooit geweigerd worden: Kneed gaat dan over op een grover raster en terug brengt het fijne raster weer.
const fs=require('fs'),src=['engine.js','letters.js','vervorm.js','huid.js','stempel.js','werker.js'].map(f=>fs.readFileSync(__dirname+'/../src/'+f,'utf8').replace(/\nif \(typeof module.*\n?$/,'\n')).join('\n');
const uit=[],M=new Function('zelf',src+'\nK.cell=.008; K.max=6e7; ruimte=7e8; return { K, BR, BIJ, parts: () => parts }')({postMessage:m=>uit.push(m)});
const zend=(t,d={})=>{uit.length=0;const a=performance.now();M.BIJ[t](d);return{ms:performance.now()-a|0,f:uit.find(m=>m.t=='fout'),s:uit.find(m=>m.t=='stand')}},E1={a:1,b:0,c:0,d:1,x:0,y:0};
const lijn=(k,R)=>Array.from({length:50},(_,i)=>{const t=i/49*2-1;return k?[t*R,Math.sin(t*4+k)*R*.8,0,1]:[Math.sin(t*4)*R*.8,t*R,0,1]});
const o=(k,R,x={})=>({pen:['klei','chroom','folie','verf'][k%4],vul:'lijn',stapel:'samen',pts:lijn(k,R),dicht:false,vast:false,kleur:'#cc4422',kleur2:'#ffffff',seed:3+k,leg:true,laag:1,set:{...M.BR.klei.set,...M.BR[['klei','chroom','folie','verf'][k%4]].set,size:.4,begin:'rond',einde:'rond'},...x});
let ok=true;const zeg=(n,r)=>{const g=!r.f&&M.parts().length>0&&M.parts().every(p=>p.nq>0);if(!g)ok=false;console.log(n.padEnd(34),r.ms+' ms','raster',M.K.cell.toFixed(4),'delen',M.parts().length,g?'':'FOUT '+(r.f?.tekst||'leeg').slice(0,90))};
zeg('fijne streek',zend('streek',{o:o(0,.5,{set:{...o(0,1).set,size:.05}}),Ts:[E1]}));const c0=M.K.cell,nq=M.parts()[0].nq;
zeg('dikke streek van 4 bij 4',zend('streek',{o:o(1,2),Ts:[E1]}));
zeg('dikke streek van 7 bij 7',zend('streek',{o:o(2,3.5),Ts:[E1]}));
zeg('nog een erop',zend('streek',{o:o(3,3.5),Ts:[E1]}));
zeg('erop, gespiegeld',zend('streek',{o:o(1,3.5,{stapel:'los'}),Ts:[E1,{...E1,a:-1}]}));
let n=0;while(uit.find(m=>m.t=='stand')?.terug>1&&n++<9)zend('terug');const terug=M.K.cell==c0&&M.parts().length==1&&M.parts()[0].nq==nq;
console.log('terug naar het begin'.padEnd(34),terug?'zelfde raster en vorm':'(oudste stappen vergeten, raster '+M.K.cell+')');console.log(ok?'alles klopt':'FOUT');process.exit(ok?0:1);

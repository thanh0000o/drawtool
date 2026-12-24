// Draait de werker zonder browser: tekent, haalt terug, doet opnieuw en kijkt of alles klopt.
const fs=require('fs'),src=['engine.js','werker.js'].map(f=>fs.readFileSync(__dirname+'/../src/'+f,'utf8').replace(/\nif \(typeof module.*\n?$/,'\n')).join('\n');
const uit=[],zelf={postMessage:m=>uit.push(m)};const M=new Function('zelf',src+'\nreturn { K, BR, mesh, parts: () => parts, undoL: () => undoL, sw: swatch }')(zelf);
const zend=(t,d={})=>{uit.length=0;const a=performance.now();zelf.onmessage({data:{t,...d}});return{ms:performance.now()-a,s:uit.find(m=>m.t=='stand'),f:uit.find(m=>m.t=='fout')}};
const som=()=>M.parts().map(p=>{let a=0,b=0;for(let i=0;i<p.f.length;i++){a+=p.f[i]*((i%97)+1);b+=p.c[i]*((i%31)+1)+p.cm[i]}return[p.n.join('x'),a.toFixed(2),b,p.nq].join()}).sort().join('|');
const heelGelijk=()=>M.parts().every(p=>M.mesh(p).nq==p.nq);
const S=(x,y,l,h)=>Array.from({length:40},(_,i)=>[x+l*i/39,y+h*Math.sin(i/6),0,1]);
const o=(pen,pts,x={})=>({pen,vul:'lijn',stapel:'samen',pts,dicht:false,vast:false,kleur:M.BR[pen].kleur,kleur2:M.BR[pen].kleur2||'#ffffff',seed:3,leg:true,laag:1,set:{...M.BR[pen].set,begin:'rond',einde:'spits'},...x});
const E1={a:1,b:0,c:0,d:1,x:0,y:0};let H=[som()],n=0,ok=true;const stap=(naam,r)=>{H.push(som());n++;const g=heelGelijk();if(!g||r.f)ok=false;console.log(naam.padEnd(26),(r.ms|0)+' ms','delen',M.parts().length,'nieuwe tegels',r.s?.nieuw.length,g?'':'NET KLOPT NIET',r.f?r.f.tekst:'')};
stap('klei',zend('streek',{o:o('klei',S(-1.6,0,3.2,.2)),Ts:[E1]}));stap('chroom erover',zend('streek',{o:o('chroom',S(-1,-.6,.4,1.2)),Ts:[E1]}));stap('sticker los',zend('streek',{o:o('sticker',S(-.5,.3,1.5,.2),{stapel:'los'}),Ts:[E1]}));
stap('groef',zend('streek',{o:o('klei',S(-1.4,0,2.8,.1),{stapel:'druk',set:{...M.BR.klei.set,size:.05}}),Ts:[E1]}));stap('gat',zend('streek',{o:o('klei',S(.8,-.3,.1,.5),{stapel:'snij',set:{...M.BR.klei.set,size:.05}}),Ts:[E1]}));
stap('gespiegeld los van elkaar',zend('streek',{o:o('lak',S(1.4,1,.6,.1)),Ts:[E1,{...E1,a:-1}]}));stap('rondom 8',zend('streek',{o:o('doorn',S(0,-1.2,.7,.1)),Ts:Array.from({length:8},(_,i)=>{const c=Math.cos(i*Math.PI/4),s=Math.sin(i*Math.PI/4);return{a:c,b:s,c:-s,d:c,x:0,y:-1.2*(1-c)-1.2*0*s,...(i?{x:-1.2*s,y:-1.2+1.2*c}:{x:0,y:0})}})}));
stap('laag 2',zend('streek',{o:o('parel',S(-1,.1,2,.3),{laag:2}),Ts:[E1]}));for(let i=0;i<6;i++)stap('klei '+i,zend('streek',{o:o('klei',S(-1.6+i*.2,-.5+i*.2,2,.15)),Ts:[E1]}));
stap('schuif',zend('schuif',{id:M.parts()[0].id,d:[5,3,2]}));stap('draai',zend('deel',{id:M.parts()[0].id,wat:'links'}));
let g=0;for(let i=n-1;i>=0;i--){zend('terug');if(som()!=H[i]){g++;console.log('TERUG KLOPT NIET',i)}}for(let i=1;i<=n;i++){zend('opnieuw');if(som()!=H[i]){g++;console.log('OPNIEUW KLOPT NIET',i)}}
console.log(ok&&!g?'alles klopt':'FOUT',n,'stappen terug en opnieuw');process.exit(ok&&!g?0:1);

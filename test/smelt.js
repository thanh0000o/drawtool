// Smelt moet echt één geheel geven: kruisende, rakende en bijna rakende streken worden één deel, zonder zwarte naad dwars door een 2D-lijn.
// node test/smelt.js [deel] [aantal delen]
const fs=require('fs'),src=['engine.js','letters.js','vervorm.js','huid.js','stempel.js','werker.js'].map(f=>fs.readFileSync(__dirname+'/../src/'+f,'utf8').replace(/\nif \(typeof module.*\n?$/,'\n')).join('\n');
const uit=[],zelf={postMessage:m=>uit.push(m)},M=new Function('zelf',src+'\nreturn { K, BR, touches, parts: () => parts }')(zelf),zend=(t,d={})=>{uit.length=0;zelf.onmessage({data:{t,...d}})};
const [deel,van]=[+(process.argv[2]||0),+(process.argv[3]||1)],E1={a:1,b:0,c:0,d:1,x:0,y:0},lijn=(a,b)=>Array.from({length:30},(_,i)=>[a[0]+(b[0]-a[0])*i/29,a[1]+(b[1]-a[1])*i/29,0,1]);
const stukken=()=>{const Q=M.parts().slice();let n=0;while(Q.length){n++;const q=[Q.pop()];while(q.length){const a=q.pop();for(let i=Q.length;i--;)if(M.touches(Q[i],a))q.push(...Q.splice(i,1))}}return n};
const rand=q=>{const [w,h,l]=q.n,R=new Map,t=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&q.hm[y*w+x]>-1e8;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(t(x,y)&&!(t(x-1,y)&&t(x+1,y)&&t(x,y-1)&&t(x,y+1))){let z=l-1;while(q.f[(z*h+y)*w+x]>=0)z--;R.set((x+q.o[0])+','+(y+q.o[1]),M.K.sw[q.c[(z*h+y)*w+x]].hex==M.BR.omlijn.kleur2)}return R}; // buitenste vakjes: zwart of niet
let fout=0,n=0;Object.keys(M.BR).forEach((b,i)=>{if(i%van!=deel)return;const B=M.BR[b],los=B.spuit||B.noppen||B.bubbel||B.stempel||B.ketting||/spat|spetter|sikkel|kabel|schets/.test(B.werk||'')||B.twijg&&B.gaten||B.gaten==2,s=B.set.size;
  const st=(pts)=>zend('streek',{o:{pen:b,vul:'lijn',stapel:'samen',pts,dicht:false,vast:false,kleur:B.kleur,kleur2:B.kleur2||'#ffffff',seed:3,leg:true,laag:1,set:{...B.set,begin:'rond',einde:'rond'}},Ts:[E1]});
  for(const [naam,L] of [['kruis',[[[-.6,0],[.6,0]],[[0,-.6],[0,.6]]]],['T',[[[-.6,0],[.6,0]],[[0,.6],[0,0]]]],['bijna',[[[-.6,0],[.6,0]],[[0,.7],[0,'rand']]]]]){
    zend('nieuw',{cell:.008});let voor=null;for(const [a,c] of L){if(M.parts().length&&B.tint=='omlijn')voor=rand(M.parts()[0]);if(c[1]=='rand'){const q=M.parts()[0],i=-q.o[0];let y=0;for(let j=0;j<q.n[1];j++)if(q.hm[j*q.n[0]+i]>-1e8)y=(q.o[1]+j)*M.K.cell;c[1]=y+s+.02}st(lijn(a,c))}n++;const p=M.parts(),d=p.length;let naad=0;
    if(B.vlak&&B.tint=='omlijn'&&!B.gaten&&!B.twijg&&!B.werk&&naam!='bijna'&&d==1){const q=p[0],c=M.K.cell;for(let x=-s*1.3;x<s*1.3;x+=c)for(let y=-s*.55;y<s*.55;y+=c){const i=Math.round(x/c)-q.o[0],j=Math.round(y/c)-q.o[1];if(M.K.sw[q.c[(-q.o[2]*q.n[1]+j)*q.n[0]+i]].hex==B.kleur2)naad++}}
    let gat=0;if(voor&&d==1){const na=rand(p[0]);for(const [k,v] of voor)if(v&&na.get(k)===false)gat++} // wat zwarte rand was en nog altijd buitenkant is, moet zwart blijven
    const fijn=B.vlak&&s*.7<.02&&naam=='bijna'; // een dunne platte lijn die er .02 naast stopt, blijft daar
    if(!los&&!fijn&&d>1||naad||gat>(B.gaten==2?8:4)){ // een gerafeld penseel mag wat meer schuiven
     fout++;console.log('FOUT',b,naam,'delen',d,'stukken',stukken(),'naad',naad,'gaten in rand',gat)}}});
console.log(fout?fout+' fouten':'alles smelt',n);process.exitCode=fout?1:0;

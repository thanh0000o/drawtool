// Een vloeiende naad: kleur en glans gaan zonder sprong in elkaar over, de penselen blijven verderop zuiver, en terug, bewaren, draaien en kneden houden ze heel.
const fs=require('fs'),src=['engine.js','vervorm.js','huid.js','stempel.js','werker.js'].map(f=>fs.readFileSync(__dirname+'/../src/'+f,'utf8').replace(/\nif \(typeof module.*\n?$/,'\n')).join('\n');
const zelf={postMessage(){}},M=new Function('zelf',src+'\nruimte = 2e9; return { K, BR, mesh, pack, unpack, xform, grover, sample, parts: () => parts }')(zelf),zend=(t,d={})=>zelf.onmessage({data:{t,...d}});
const E1={a:1,b:0,c:0,d:1,x:0,y:0},lijn=(a,b)=>Array.from({length:30},(_,i)=>[a[0]+(b[0]-a[0])*i/29,a[1]+(b[1]-a[1])*i/29,0,1]);let fout=0;const eis=(ok,naam,w='')=>{if(!ok)fout++;console.log((ok?'goed ':'FOUT ')+naam,w)};
const streek=(pen,a,b,vloei,x={})=>zend('streek',{o:{pen,vul:'lijn',stapel:'samen',vloei,pts:lijn(a,b),dicht:false,vast:false,kleur:M.BR[pen].kleur,kleur2:M.BR[pen].kleur2||'#ffffff',seed:3,leg:true,laag:1,set:{...M.BR[pen].set,size:.13,chaos:0,deuk:0,begin:'rond',einde:'rond',...x}},Ts:[E1]});
const sprong=p=>{const m=M.mesh(p),r=m.r;let top=0,n=0;const z=r.zk.length,kl=i=>{const s=z?r.zk[i*4]/65535:0,ms=z?r.zm:0;return[0,1,2].map(k=>r.C[i*4+k]/65535*(1-s)+(z?r.zk[i*4+1+k]/65535:0)*s).concat(r.M[i*4]/256*(1-s)+(z?ms[i*4]/255*s:0),r.M[i*4+1]/256*(1-s)+(z?ms[i*4+1]/255*s:0))};
  for(let t=0;t<m.nq*2;t++){const a=m.I[t*3],b=m.I[t*3+1],A=kl(a),B=kl(b);let d=0;for(let k=0;k<5;k++)d=Math.max(d,Math.abs(A[k]-B[k]));if(d>top)top=d;if(d>.25)n++}return{top,n,z}};
const som=()=>M.parts().map(p=>{let a=0;for(const k of['f','c','c2','cm','vk','vm'])if(p[k])for(let i=0;i<p[k].length;i++)a=(a*31+Math.round(p[k][i]*(k=='f'?1e5:1)))%2147483647;return p.n.join('x')+':'+a+':'+!!p.vk}).join('|');
for(const [a,b] of [['klei','chroom'],['lak','brei'],['warmte','contour']]){
  zend('nieuw',{cell:.008});streek(a,[-.6,0],[.6,0],false);streek(b,[0,-.5],[0,.5],false);const h=sprong(M.parts()[0]);
  zend('nieuw',{cell:.008});streek(a,[-.6,0],[.6,0],false);const H0=som();streek(b,[0,-.5],[0,.5],true);const p=M.parts()[0],z=sprong(p),H1=som();
  if(a!='warmte')eis(z.top<.32&&h.top>z.top*2,`${a} en ${b} lopen over`,`grootste sprong scherp ${h.top.toFixed(2)}, vloeiend ${z.top.toFixed(2)}`);else eis(z.z>0,'ook met patronen');
  const op=(x,y)=>{const c=M.K.cell,i=Math.round(x/c)-p.o[0],j=Math.round(y/c)-p.o[1];for(let k=p.n[2]-1;k>=0;k--){const q=(k*p.n[1]+j)*p.n[0]+i;if(p.f[q]<0)return p.vk[q]>>>24}return -1};
  eis(op(-.5,0)==0&&op(0,.42)==0,'ver van de naad blijft alles zuiver',[op(-.5,0),op(0,.42)].join());
  zend('terug');eis(som()==H0&&!M.parts()[0].vk,'terug');zend('opnieuw');eis(som()==H1,'opnieuw');streek('snoep',[-.5,-.2],[.5,.2],true);const H2=som();zend('terug');eis(som()==H1,'terug na een derde penseel');zend('opnieuw');eis(som()==H2,'opnieuw na een derde penseel')}
(async()=>{zend('nieuw',{cell:.008});streek('klei',[-.6,0],[.6,0],false);streek('chroom',[0,-.5],[0,.5],true);const p=M.parts()[0],u=(await M.unpack(await M.pack([p],{}))).parts[0];eis(p.vk.every((v,i)=>v==u.vk[i])&&p.vm.every((v,i)=>v==u.vm[i]),'bewaren en openen');
  const g=M.grover(p,.012);{const c=M.K.cell;M.K.cell=.012;eis(sprong({...g}).top<.4,'grover raster',sprong({...g}).top.toFixed(2));M.K.cell=c}
  zend('deel',{id:p.id,wat:'links'});eis(sprong(M.parts()[0]).top<.35,'draaien',sprong(M.parts()[0]).top.toFixed(2));zend('deel',{id:M.parts()[0].id,wat:'verf',pen:'lak',kleur:'#2338c4'});eis(M.parts()[0].vk&&sprong(M.parts()[0]).z>0,'andere kleur');
  streek('klei',[-.6,-.6],[.6,-.6],false);eis(M.parts().every(p=>p.nq),'scherp verder tekenen');console.log(fout?fout+' fouten':'vloeit');process.exitCode=fout?1:0})();

// Doet elk kneedgereedschap wat het belooft, blijft de vorm dicht, en brengt terug alles precies terug?
const fs=require('fs'),src=['engine.js','letters.js','vervorm.js','werker.js'].map(f=>fs.readFileSync(__dirname+'/../src/'+f,'utf8').replace(/\nif \(typeof module.*\n?$/,'\n')).join('\n');
const UIT=[],M=new Function('zelf',src+'\nreturn { WARP, K, BR, NEUTRAAL, BIJ, mesh, deel: () => parts, undo: () => undoL.length }')({postMessage:m=>UIT.push(m)});let fout=0;const goed=(n,ok,x='')=>{if(!ok){fout++;console.log('FOUT',n,x)}else console.log('goed',n,x)};
M.K.cell=+process.argv[4]||.012;const o={pen:'klei',vul:'lijn',vorm:'vrij',stapel:'samen',kleur:'#dd3311',kleur2:'#ffffff',seed:1,kant:'voor',laag:1,leg:true,set:{...M.NEUTRAAL,...M.BR.klei.set,size:.15,chaos:0,rand:0,deuk:0},pts:Array.from({length:41},(_,i)=>[-1+i*.05,0,0,1])};
const EEN={a:1,b:0,c:0,d:1,x:0,y:0},SP={a:-1,b:0,c:0,d:1,x:0,y:0},maat=()=>{const p=M.deel()[0];let v=0,s=0;for(let i=0;i<p.f.length;i++){if(p.f[i]<0)v++;s=(s*31+(p.f[i]*1e4|0)+p.c[i])|0}return{lo:p.lo.map(x=>+x.toFixed(2)),hi:p.hi.map(x=>+x.toFixed(2)),v,s,p}};
const dicht=p=>{const e=new Map(),m=M.mesh(p),k=(a,b)=>a<b?a+'_'+b:b+'_'+a,Q=m.Q;for(let i=0;i<m.nq;i++)for(let j=0;j<4;j++){const s=k(Q[i*4+j],Q[i*4+(j+1)%4]);e.set(s,(e.get(s)||0)+1)}let los=0;for(const n of e.values())if(n%2)los++;return los};
const S={h:.1,e:2},proef=(naam,stappen,test,m={kant:'voor'},Ts=[EEN])=>{M.BIJ.nieuw({});M.BIJ.streek({o,Ts:[EEN]});const a=maat(),t=performance.now();stappen.forEach((s,i)=>M.BIJ.kneed({S:s.map(x=>({...S,...x})),m,Ts,laag:1,kneed:i+1,beurt:7}));const ms=Math.round(performance.now()-t),b=maat();goed(naam,test(a,b),`${ms} ms, hoogte ${a.hi[1]} > ${b.hi[1]}, breed ${a.hi[0]} > ${b.hi[0]}, volume ${a.v} > ${b.v}`);goed(naam+' dicht',!dicht(b.p),dicht(b.p)+' open randen');M.BIJ.terug();const c=maat();goed(naam+' terug',c.s==a.s&&c.v==a.v);M.BIJ.opnieuw();goed(naam+' opnieuw',maat().s==b.s)};
proef('trekken',[[{t:7,c:[0,.05,0],R:.3,d:[0,.7,0]}]],(a,b)=>b.hi[1]>.75&&b.hi[1]<.95&&b.lo[1]<=-.1);
const haak=Array.from({length:24},(_,i)=>({t:0,c:[0,.1+i*.04,0],R:.2*Math.exp(-i*.04),d:[0,.04,0]}));proef('haak in stukjes',[haak.slice(0,12),haak.slice(12)],(a,b)=>b.hi[1]>.95&&b.hi[1]<1.35);
proef('draaien',[[{t:1,c:[0,0,0],R:.6,d:[1.2]}]],(a,b)=>b.hi[1]>a.hi[1]+.08&&Math.abs(b.v/a.v-1)<.05);
proef('knijpen',[Array.from({length:6},()=>({t:2,c:[0,0,0],R:.4,d:[.08]}))],(a,b)=>b.v<a.v*.99);
proef('opblazen',[Array.from({length:6},(_,i)=>({t:3,c:[-.1+i*.04,0,0],R:.3,d:[.02]})),Array.from({length:6},()=>({t:3,c:[0,0,0],R:.3,d:[.02]}))],(a,b)=>b.hi[1]>a.hi[1]+.05&&b.hi[2]>a.hi[2]+.1);
proef('slinken',[[{t:3,c:[0,0,0],R:.3,d:[-.06]}]],(a,b)=>b.v<a.v*.95);
proef('plat',[[{t:4,c:[0,0,0],R:.5,d:[0,0,1],k:1,o:.05}]],(a,b)=>b.v<a.v*.95);
proef('glad',[[{t:5,c:[1,0,0],R:.3,k:1}]],(a,b)=>b.v<a.v&&b.v>a.v*.9);
proef('rekken',[[{t:6,c:[0,0,0],R:.4,d:[0,.8,0]}]],(a,b)=>b.hi[1]>a.hi[1]*1.4&&b.lo[1]<a.lo[1]*1.4);
proef('trekken gespiegeld',[[{t:7,c:[.6,.05,0],R:.25,d:[.1,.5,0]}]],(a,b)=>{const p=b.p,w=x=>{let h=-9;for(let j=0;j<p.n[1];j++){const i=Math.round(x/M.K.cell)-p.o[0];if(p.hm[j*p.n[0]+i]>-1e8)h=(j+p.o[1])*M.K.cell}return h};return w(.65)>.4&&Math.abs(w(.65)-w(-.65))<.04},{kant:'voor'},[EEN,SP]);
proef('trekken van boven',[[{t:7,c:[0,0,0],R:.3,d:[0,.5,0]}]],(a,b)=>b.lo[2]<a.lo[2]-.35,{kant:'boven'});
const q=Math.SQRT1_2;proef('trekken in 3D',[[{t:7,c:[0,0,.1],R:.3,d:[.4,0,0]}]],(a,b)=>b.hi[2]>a.hi[2]+.1||b.lo[2]<a.lo[2]-.1,{as:[[q,0,-q],[0,1,0],[q,0,q]]});
M.BIJ.nieuw({});M.BIJ.streek({o,Ts:[EEN]});const n0=M.undo();M.BIJ.kneed({S:[{...S,t:7,c:[5,5,0],R:.2,d:[.1,0,0]}],m:{kant:'voor'},Ts:[EEN],laag:1,kneed:99,beurt:9});goed('mis is geen stap',M.undo()==n0&&UIT[UIT.length-1].kneed==99);
for(const s of Object.keys(M.WARP)){M.BIJ.nieuw({});M.BIJ.streek({o,Ts:[EEN]});const a=maat();M.BIJ.deel({id:a.p.id,wat:'warp',s,k:.6,kant:'voor'});const b=maat(),los=dicht(b.p);M.BIJ.terug({});const c=maat();goed('warp '+s,M.deel().length==1&&b.s!=a.s&&b.v>a.v*.5&&b.v<a.v*2&&!los&&c.s==a.s,`volume ${a.v} > ${b.v}, open randen ${los}`)}
console.log(fout?fout+' FOUT':'kneden goed');process.exit(fout?1:0);

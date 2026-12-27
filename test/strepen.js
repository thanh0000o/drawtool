// De zachte schaduw op een gladde vorm moet zelf ook glad zijn: geen donkere lijnen langs de omtrek, ook niet na rekken of kneden.
const {M,V,zend,lijf}=require('./vormmaat.js');let fout=0;
function sprong(p){const m=M.mesh(p),c=M.K.cell,R=6*c,B=new Map(),k=(...v)=>v.join();for(let i=0;i<m.nv;i++){const q=k(...[0,1,2].map(a=>Math.floor(m.V[i*3+a]/R)));(B.get(q)||B.set(q,[]).get(q)).push(i)}const S=[];
  for(let i=0;i<m.nv;i+=Math.max(1,m.nv/3000|0)){const v=[0,1,2].map(a=>m.V[i*3+a]);let t=0,s=0;for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++)for(const j of B.get(k(...[x,y,z].map((d,a)=>Math.floor(v[a]/R)+d)))||[])if(Math.hypot(...v.map((q,a)=>m.V[j*3+a]-q))<R){t++;s+=m.r.sf[j*4]}S.push(Math.abs(m.r.sf[i*4]-s/t))}
  return S.sort((a,b)=>a-b)[S.length*.95|0]}
const E={a:1,b:0,c:0,d:1,x:0,y:0},rek=S=>zend('deel',{id:lijf().id,wat:'rek',S,c:[0,0,0],kant:'voor'}),trek=()=>zend('kneed',{S:[{t:0,c:[0,.1,0],R:.5,d:[0,.25,0],h:.1,e:2}],m:{kant:'voor'},Ts:[E],laag:1,kneed:1,beurt:1});
for(const [n,k,f] of [['ei','ei'],['uitgerekt ei','ei',()=>rek([1.3,1.9,.8])],['platte bol','bol',()=>rek([1,1,.4])],['getrokken capsule','capsule',trek]]){zend('nieuw');zend('bouw',{stappen:V.BIB[k][2](),x:0,y:0,laag:1,diepte:0});f?.();const s=sprong(lijf());if(!(s<2.5)){fout++;console.log('FOUT strepen op '+n+': '+s.toFixed(1))}}
console.log(fout?fout+' FOUT':'geen strepen');process.exitCode=fout?1:0;

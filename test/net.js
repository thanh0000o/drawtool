const e=require('../src/engine.js'),fs=require('fs');const {K,BR}=e;
const S=[];for(let i=0;i<=40;i++){const t=i/40;S.push([-0.9+1.8*t,.35*Math.sin(t*6.28),0,1])}
const heart=[];for(let i=0;i<60;i++){const t=i/60*6.283;heart.push([.045*16*Math.sin(t)**3,.045*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t)),0,1])}
const all=[],[deel,van]=[+(process.argv[2]||0),+(process.argv[3]||1)]; // node test/net.js 0 4 doet het eerste kwart van de penselen
for(const b of Object.keys(BR).filter((_,i)=>i%van==deel))for(const fill of ['lijn','kussen','blok']){
 const st={brush:b,fill,pts:fill=='lijn'?S:heart,closed:fill!='lijn',vast:fill!='lijn',set:{...BR[b].set,bol:fill=='kussen'?.6:1,begin:'rond',einde:'spits'},seed:3};
 const c=BR[b].kleur;st.sw=b=='sticker'?[e.swatch('#000000',b,1),e.swatch('#ffffff',b,1),e.swatch(BR[b].kleur2,b),e.swatch(c,b)]:b=='graffiti'?[e.swatch(BR[b].kleur2,b,1),e.swatch(c,b)]:b=='regenboog'?['#ff0000','#00ff00','#0000ff','#ffff00','#ff00ff','#00ffff'].map(h=>e.swatch(h,b)):BR[b].twee&&BR[b].pat?[e.swatch(c,b),e.swatch(BR[b].kleur2,b)]:[e.swatch(c,b)];
 let t0=performance.now();const m=e.buildMaps(st,K.cell);const t1=performance.now();const p=e.raster(st,m);const t2=performance.now();const g=e.mesh(p);const t3=performance.now();
 // edge check
 const E=new Map();for(let i=0;i<g.nq;i++)for(let k=0;k<4;k++){const a=g.Q[i*4+k],b=g.Q[i*4+(k+1)%4];const key=a<b?a*1e7+b:b*1e7+a;E.set(key,(E.get(key)||0)+(a<b?1:-1)+ 1000)}
 let open=0,nm=0;for(const v of E.values()){const n=Math.round(v/1000);if(n%2)open++;if(n!=2)nm++}
 let vol=0;for(let i=0;i<g.nq*2;i++){const a=g.I[i*3]*3,b=g.I[i*3+1]*3,c=g.I[i*3+2]*3,V=g.V;vol+=(V[a]*(V[b+1]*V[c+2]-V[b+2]*V[c+1])-V[a+1]*(V[b]*V[c+2]-V[b+2]*V[c])+V[a+2]*(V[b]*V[c+1]-V[b+1]*V[c]))/6}
 console.log(b,fill,'cells',p.f.length,'v',g.nv,'open',open,'nonman',nm,'vol',vol.toFixed(4),'ms',(t1-t0|0),(t2-t1|0),(t3-t2|0));
 all.push([b,fill,g]);
}

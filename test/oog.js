// Een lijn of vorm even uitzetten met haar oogje: ze is echt weg, de rest blijft precies staan, en aanzetten geeft precies terug wat er was. Zonder browser.
const fs=require('fs'),src=['engine.js','letters.js','vervorm.js','huid.js','stempel.js','werker.js'].map(f=>fs.readFileSync(__dirname+'/../src/'+f,'utf8').replace(/\nif \(typeof module.*\n?$/,'\n')).join('\n');
const maak=()=>{const uit=[],M=new Function('zelf','setTimeout',src+'\nK.cell=.02;return{K,BR,NEUTRAAL,BIJ,pack,laad,recKort,zicht,strekenIn,parts:()=>parts,zet:L=>parts=L}')({postMessage:m=>uit.push(m)},()=>1);M.uit=uit;return M};
let ok=0,fout=0;const eis=(n,g)=>{g?ok++:fout++;if(!g)console.log('FOUT '+n)};
const M=maak(),E1={a:1,b:0,c:0,d:1,x:0,y:0},SP={a:-1,b:0,c:0,d:1,x:0,y:0},doe=(t,d={})=>{M.uit.length=0;const r=M.BIJ[t](d),f=M.uit.find(m=>m.t=='fout');if(f)throw Error(t+': '+f.tekst);return r};
const lijn=(pts,kleur,x={},Ts=[E1])=>doe('streek',{Ts,o:{pen:'klei',vul:'lijn',vorm:'vrij',stapel:'samen',pts:pts.map(p=>[p[0],p[1],0,1]),dicht:false,kleur,kleur2:'#ffffff',seed:3,leg:true,laag:1,kant:'voor',onder:[1],set:{...M.NEUTRAAL,...M.BR.klei.set,size:.2,k:.05},...x}});
const zien=()=>M.zicht([]),vol=(L=zien())=>L.reduce((s,p)=>s+p.f.reduce((t,v)=>t+(v<0),0),0),kl=()=>new Set(zien().flatMap(p=>[...p.c].filter((_,i)=>p.f[i]<0).map(c=>M.K.sw[c].hex)));
const op=(x,y,z=0)=>Math.min(9,...zien().map(p=>{const q=[x,y,z].map((v,a)=>Math.round(v/M.K.cell)-p.o[a]);return q.some((v,a)=>v<0||v>=p.n[a])?9:p.f[(q[2]*p.n[1]+q[1])*p.n[0]+q[0]]})),hash=()=>M.parts().map(p=>{let s=p.uit||0;for(let i=0;i<p.f.length;i++)if(p.f[i]<M.K.cell)s=(s*31+(p.f[i]*1e4|0)+p.c[i]*7)|0;return s}).join();
const sl=()=>[...new Set(M.parts().flatMap(p=>p.rec?M.strekenIn(p.rec).map(k=>k.o.sl):[]))],nr=k=>M.parts().flatMap(p=>p.rec?M.strekenIn(p.rec):[]).filter(q=>q.o.kleur==k).map(q=>q.o.sl),oog=(k,uit)=>doe('oog',{sl:[...new Set(nr(k))],uit}),R='#dd2222',G='#22aa55',B='#2222dd',Z='#111111';
(async()=>{
// twee bollen met een brug ertussen: één vorm
const begin=()=>{doe('nieuw');lijn([[-.8,0],[-.79,0]],R);lijn([[.8,0],[.79,0]],G);lijn([[-.8,0],[.8,0]],B,{set:{...M.NEUTRAAL,...M.BR.klei.set,size:.1,k:.05}})};
begin();eis('samen één vorm: '+M.parts().length,M.parts().length==1);const h0=hash(),v0=vol();
oog(B,true);eis('de brug is weg',op(0,0)>0&&op(-.8,0)<0&&op(.8,0)<0);eis('het blijft één deel met alle lijnen: '+M.parts().length+' '+sl().length,M.parts().length==1&&sl().length==3);eis('en telt minder: '+vol()+' van '+v0,vol()<v0*.95);
oog(B,false);eis('aan geeft precies terug wat er was',hash()==h0);doe('terug');doe('terug');eis('twee keer terug ook',hash()==h0);doe('opnieuw');eis('en opnieuw zet ze weer uit',op(0,0)>0);
// een lijn erbij, kneden en inkleuren terwijl er iets uit staat
lijn([[0,.5],[0,1]],Z);eis('nieuw werk smelt niet met wat je niet ziet: '+M.parts().length,M.parts().length==2);const a=vol();doe('kneed',{S:[{t:1,c:[0,0,0],R:.3,h:.1,e:2,k:1,d:[.1,.1,0]}],m:{kant:'voor'},Ts:[E1],laag:1,kneed:1,beurt:1});oog(B,false);eis('na het aanzetten is de brug er weer',op(0,0)<0&&vol()>a);
// de eerste lijn uit, en een lijn wissen terwijl een andere uit staat
begin();oog(R,true);eis('de eerste lijn kan ook uit',op(-1,0)>0&&op(.8,0)<0);doe('wijzig',{sl:nr(G),id:M.parts()[0].id,weg:true,x:0,y:0});eis('wissen werkt gewoon verder',op(.95,0)>0&&op(0,0)<0&&sl().length==2);oog(R,false);eis('en rood komt terug',op(-.95,0)<0&&kl().has(R)&&!kl().has(G));
begin();oog(R,true);doe('wijzig',{sl:nr(B),id:M.parts()[0].id,bij:{kleur:Z},x:0,y:0});eis('een andere lijn aanpassen kan ook',kl().has(Z)&&!kl().has(R));oog(R,false);eis('en dan alles samen',kl().has(Z)&&kl().has(R)&&kl().has(G));
// wat erbovenop ligt, blijft staan
begin();lijn([[.8,0],[.81,0]],Z,{stapel:'los',set:{...M.NEUTRAAL,...M.BR.klei.set,size:.06}});const d=()=>M.parts().find(p=>M.K.sw[p.kop].hex==Z).lo[2],z0=d();oog(G,true);eis('een neus zakt niet als het lijf uit staat: '+(d()-z0).toFixed(3),d()==z0);
// alles uit, en een los deel uit
begin();const id=M.parts()[0].id,h1=hash();for(const k of [R,G,B])oog(k,true);eis('alles uit: niets te zien, wel bewaard',!zien().length&&M.parts().length==1&&M.parts()[0].uit&&sl().length==3);lijn([[0,0],[.1,0]],Z);eis('nieuw werk erbij: '+M.parts().length,M.parts().length==2&&zien().length==1);doe('terug');
oog(G,false);eis('één lijn terug',op(.8,0)<0&&op(-.8,0)>0&&op(0,0)>0);oog(R,false);oog(B,false);eis('alles terug zoals het was',hash()==h1);
doe('oog',{ids:[M.parts()[0].id],uit:true});eis('een heel deel uit',!zien().length);doe('schuif',{id:M.parts()[0].id,d:[5,0,0]});eis('schuiven kan het nog, en het blijft uit',!zien().length&&M.parts()[0].lo[0]>-.95);doe('oog',{ids:[M.parts()[0].id],uit:false});eis('en weer aan',zien().length==1&&op(.1,0)<0);
// spiegel: beide kanten gaan mee
doe('nieuw');lijn([[.8,0],[.79,0]],R,{},[E1,SP]);lijn([[.8,.25],[.79,.25]],G,{set:{...M.NEUTRAAL,...M.BR.klei.set,size:.1,k:.02}},[E1,SP]);oog(G,true);eis('de spiegel gaat mee: '+[op(.8,.3),op(-.8,.3)].map(v=>v>0),op(.8,.3)>0&&op(-.8,.3)>0&&op(-.8,0)<0);
// een groef uit: de vorm is weer heel
doe('nieuw');lijn([[-.5,0],[.5,0]],R);const heel=vol();lijn([[0,-.5],[0,.5]],B,{stapel:'snij',leg:false,set:{...M.NEUTRAAL,...M.BR.klei.set,size:.08}});const stuk=vol();oog(B,true);eis('een gat uitzetten maakt de vorm heel: '+[heel,stuk,vol()],stuk<heel&&vol()==heel);oog(B,false);eis('en weer aan: gat terug',vol()==stuk);
// bewaren, openen en een andere fijnheid
begin();oog(B,true);lijn([[0,.9],[.1,.9]],Z);doe('oog',{ids:[M.parts()[1].id],uit:true});{const b=await M.pack(M.parts(),{},M.recKort(M.parts())),N=maak(),r=await N.laad(b);eis('het bestand onthoudt wat uit staat: '+r.delen.map(p=>p.uit||0),r.delen.length==2&&!r.delen[0].uit&&r.delen[1].uit==1);N.zet(r.delen);N.BIJ.oog({sl:N.strekenIn(r.delen[0].rec).filter(k=>k.o.kleur==B).map(k=>k.o.sl),uit:false});const p=N.parts()[0],q=[0,0,0].map((v,a)=>v-p.o[a]);eis('en de brug komt na het openen terug',p.f[(q[2]*p.n[1]+q[1])*p.n[0]+q[0]]<0)}
doe('cel',{cell:.014});eis('fijner: wat uit staat blijft uit',M.parts().length==2&&zien().length==1&&op(0,0)>0);oog(B,false);eis('en kan nog aan',op(0,0)<0);
// de lijst voor het lagenpaneel
begin();oog(G,true);const s=M.uit.find(m=>m.t=='stand').delen[0].s;eis('de lijst zegt welke uit staat',s.length==3&&s.filter(r=>r[6]).length==1&&s.find(r=>r[6])[2]==G);
console.log(fout?fout+' FOUT':'oogjes goed '+ok);process.exit(fout?1:0)})().catch(e=>{console.log('FOUT '+e.stack.slice(0,900));process.exit(1)});

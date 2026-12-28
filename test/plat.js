// Een platte tekening krijgt een eigen fijn net. Is dat overal dicht, klopt de dikte van een haardunne lijn, en blijft alles smelten, gommen, spiegelen, schuiven en draaien zoals bij de gewone vorm?
const fs=require('fs'),src=['engine','letters','vervorm','huid','stempel','werker'].map(f=>fs.readFileSync(__dirname+'/../src/'+f+'.js','utf8')).join('\n');
const uit=[],M=new Function('zelf',src+'\nreturn { K, BR, NEUTRAAL, BIJ, tegelsVan, platVan, parts: () => parts }')({postMessage:m=>uit.push(m)});let fout=0;const eis=(ok,t)=>{if(!ok){fout++;console.log('FOUT',t)}};M.K.cell=.008;
const EEN={a:1,b:0,c:0,d:1,x:0,y:0},SP={a:-1,b:0,c:0,d:1,x:0,y:0};let nr=0;
const lijn=(pen,size,pts,m={})=>({pen,vul:'lijn',vorm:'vrij',dicht:false,vast:false,pts,stapel:'samen',kleur:M.BR[pen].kleur,kleur2:M.BR[pen].kleur2||'#ffffff',seed:5,laag:1,kant:'voor',...m,set:{...M.NEUTRAAL,...M.BR[pen].set,begin:'rond',einde:'rond',chaos:0,rand:0,size,...m.set}});
const zet=(o,Ts=[EEN])=>M.BIJ.streek({o,Ts,nr:++nr}),V=new Map,leeg=()=>{M.BIJ.nieuw({});uit.length=0},R=()=>{for(const m of uit.splice(0)){m.nieuw?.forEach(t=>V.set(t.id,t.r));if(m.t=='fout'){fout++;console.log('FOUT',m.tekst)}}return M.parts().flatMap(p=>p.ft?p.ft.map(t=>V.get(t.id)):[null])};
const open=r=>{const E=new Map,k=i=>[0,1,2].map(q=>Math.round(r.P[i*3+q]*1e6)).join();for(let i=0;i<r.I.length;i+=3)for(let j=0;j<3;j++){const a=k(r.I[i+j]),b=k(r.I[i+(j+1)%3]);if(a==b)continue;const s=a<b?a+'|'+b:b+'|'+a;E.set(s,(E.get(s)||0)+(a<b?1:-1))}let n=0;for(const v of E.values())if(v)n++;return n};
const opp=r=>{let s=0;for(let i=0;i<r.I.length;i+=3){const [a,b,c]=[0,1,2].map(j=>r.I[i+j]);if(r.N[a*4+2]<30000)continue;s+=((r.P[b*3]-r.P[a*3])*(r.P[c*3+1]-r.P[a*3+1])-(r.P[c*3]-r.P[a*3])*(r.P[b*3+1]-r.P[a*3+1]))/2}return s},vak=r=>{const v=[1e9,1e9,1e9,-1e9,-1e9,-1e9];r.P.forEach((q,i)=>{v[i%3]=Math.min(v[i%3],q);v[3+i%3]=Math.max(v[3+i%3],q)});return v};
const bijna=(a,b,m,t)=>eis(Math.abs(a-b)<=m,t+': '+a+' in plaats van '+b);module.exports={M,lijn,zet,leeg,R,uit,EEN,SP};if(require.main!=module)return;
// 1. een haardunne rechte lijn heeft precies haar dikte
for(const d of [.002,.004,.01,.05]){leeg();zet(lijn('fijnlijn',d,[[-.4,-.1,0,1],[0,0,0,1],[.4,.1,0,1]]));const [r]=R();eis(r,'geen fijn net bij '+d);if(!r)continue;eis(!open(r),d+': '+open(r)+' open kanten');const l=Math.hypot(.8,.2);bijna(opp(r),l*2*d+Math.PI*d*d,l*2*d*.03,'oppervlak van een lijn van '+d)}
// 2. smelten, gommen en spiegelen
leeg();zet(lijn('omlijn',.05,[[-.3,0,0,1],[.3,0,0,1]]));zet(lijn('omlijn',.05,[[0,-.3,0,1],[0,.3,0,1]]));eis(M.parts().length==1,'twee lijnen die kruisen zijn één deel');bijna(opp(R()[0]),2*(.06+Math.PI*.0025)-.01,.0006,'een kruis');eis(!open(R()[0]),'kruis open');
zet(lijn('klei',.02,[[-.1,-.1,0,1],[-.1,.1,0,1]],{stapel:'snij'}));bijna(opp(R()[0]),2*(.06+Math.PI*.0025)-.01-.004,.0008,'een kruis met een streep eruit');eis(!open(R()[0]),'gom open');
leeg();zet(lijn('fijnlijn',.004,[[.1,0,0,1],[.4,.3,0,1]]),[EEN,SP]);{const L=R();eis(L.length==2&&Math.abs(opp(L[0])-opp(L[1]))<2e-5,'gespiegeld is even dik')}
// 3. een lijn die je er het laatst op tekent, ligt bovenop
leeg();zet(lijn('egaal',.2,[[-.1,0,0,1],[.1,0,0,1]]));zet(lijn('fijnlijn',.003,[[-.15,0,0,1],[.15,0,0,1]]));{const [r]=R();let zwart=0;for(let i=0;i<r.P.length/3;i++)if(r.N[i*4+2]>30000&&r.C[i*4]<2000&&Math.abs(r.P[i*3+1])<.004&&Math.abs(r.P[i*3])<.1)zwart++;eis(zwart>40,'de zwarte lijn ligt niet op de roze: '+zwart)}
// 4. schuiven
const wereld=()=>{const p=M.parts()[0];return vak(R()[0]).map((v,i)=>v+(p.off?.[i%3]||0)*M.K.cell)},is=(t,naar)=>{const v=wereld();naar.forEach((n,i)=>n==null||bijna(v[i],n,.004,t+' rand '+i))};
leeg();zet(lijn('fijnlijn',.01,[[-.3,0,0,1],[.3,0,0,1]]));is('neergelegd',[-.31,-.01,null,.31,.01,null]);
M.BIJ.schuif({id:M.parts()[0].id,d:[25,12,0]});is('verschoven',[-.11,.086,null,.51,.106,null]); // in cellen van .008
// 5. een haarlijn schiet niet opzij naar een lijn die toevallig dichtbij ligt, een dikke lijn smelt nog wel vast
leeg();zet(lijn('fijnlijn',.002,[[-.3,0,0,1],[.3,0,0,1]],{leg:true}));zet(lijn('fijnlijn',.002,[[0,.3,0,1],[0,.02,0,1]],{leg:true}));bijna(R().reduce((n,r)=>n+opp(r),0),.88*.004+2*Math.PI*4e-6,.88*.004*.03,'een haarlijn die op afstand stopt schiet niet door');
leeg();zet(lijn('egaal',.05,[[-.3,0,0,1],[.3,0,0,1]],{leg:true}));zet(lijn('egaal',.05,[[0,.4,0,1],[0,.11,0,1]],{leg:true}));eis(M.parts().length==1,'een dikke lijn die net niet raakt smelt vast');
console.log(fout?fout+' FOUT':'plat is dicht en precies');process.exitCode=fout?1:0;

// Een oor dat op het lijf begint, zit al vast: zijn punt mag niet nog eens teruglopen. Een lijn die er net naast stopt, moet er wel aan vast. En bewaren mag niet wachten tot je stopt met tekenen. Zonder browser.
const fs=require('fs'),src=['engine.js','letters.js','vervorm.js','huid.js','stempel.js','werker.js'].map(f=>fs.readFileSync(__dirname+'/../src/'+f,'utf8').replace(/\nif \(typeof module.*\n?$/,'\n')).join('\n');
let ok=0,fout=0,nu=0;const wacht=[],eis=(n,g)=>{g?ok++:fout++;if(!g)console.log('FOUT '+n)};
const M=new Function('zelf','setTimeout','performance',src+'\nK.cell=.016;return{K,BR,NEUTRAAL,BIJ,strekenIn,parts:()=>parts}')({postMessage:m=>{if(m.t=='fout')eis(m.tekst,false)}},(f,ms)=>(wacht.push([f.name,ms]),1),{now:()=>nu});
const lijn=(pts,size)=>M.BIJ.streek({Ts:[{a:1,b:0,c:0,d:1,x:0,y:0}],o:{pen:'rondlijn',vul:'lijn',vorm:'vrij',stapel:'samen',pts:pts.map(p=>[p[0],p[1],0,1]),kleur:'#f2c230',kleur2:'#ffffff',seed:3,leg:true,laag:1,kant:'voor',onder:[1],set:{...M.NEUTRAAL,...M.BR.rondlijn.set,size}}});
const pad=()=>M.parts().flatMap(p=>M.strekenIn(p.rec)).reduce((a,b)=>b.o.sl>a.o.sl?b:a).o.pts,lang=P=>P.slice(1).reduce((s,p,i)=>s+Math.hypot(p[0]-P[i][0],p[1]-P[i][1]),0),lijf=()=>{M.BIJ.nieuw({});lijn([[-.3,0],[.3,0]],.4)};
for(const hoek of [-60,-30,0,20,45,70])for(const ver of [.3,.4,.55]){lijf();const a=hoek*Math.PI/180,x=.3*Math.sin(a),u=[x,.27],e=[x+Math.sin(a)*ver,.27+Math.cos(a)*ver];lijn([u,e],.13);const l=lang(pad());eis(`oor ${hoek} graden, ${ver} lang: pad is ${l.toFixed(2)}`,l<ver*1.05&&M.parts().length==1)}
lijf();lijn([[0,1.1],[0,.54]],.1);eis('een lijn die er net naast stopt, loopt door tot in het lijf: '+lang(pad()).toFixed(2),lang(pad())>.6&&M.parts().length==1);
// bewaren: na elke streek 3 seconden stilte, maar nooit later dan 15 seconden na de eerste
lijf();wacht.length=0;nu+=1e5;M.BIJ.bewaarnu();const t0=nu;let laatst=0;for(let i=0;i<12;i++){lijn([[0,.6],[0,.7+i*.01]],.05);const w=wacht.filter(x=>x[0]=='bewaarNu').pop();laatst=Math.max(laatst,nu-t0+w[1]);nu+=1300}eis('doortekenen bewaart na hoogstens 15 seconden: '+laatst,laatst<=15600);
console.log(fout?fout+' FOUT':'oor en bewaren goed '+ok);process.exit(fout?1:0);

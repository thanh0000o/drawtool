// Echt licht: klopt het blok met afstanden, ook bij grote vlakken? En houdt het kleine programma alleen de materialen over die je gebruikt?
const fs=require('fs'),lees=f=>fs.readFileSync(__dirname+'/../src/'+f,'utf8'),st=lees('straal.js').split('// <scherm>')[0],app=lees('app.js');let fout=0;const eis=(g,n)=>{if(!g){fout++;console.log('FOUT '+n)}};
const veldVan=new Function(st+';return veldVan')(),een=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],heel=(a,r)=>{const e=a>>10&31,m=a&1023,v=e?(1+m/1024)*2**(e-15):m/1024*2**-14;return a>>15?-v:v};
const meet=(r,p)=>{const i=p.map((v,a)=>Math.round((v-r.o[a])/r.cel)),[X,Y]=r.n;return[heel(r.A[(i[2]*Y+i[1])*X+i[0]])*r.cel,i.map((v,a)=>v*r.cel+r.o[a])]};
// een bol van losse punten: de afstand is de straal min 1
{const P=[],N=[],C=[],M=[];for(let i=0;i<60000;i++){const y=1-2*(i+.5)/60000,q=Math.sqrt(1-y*y),h=i*2.399963,n=[Math.cos(h)*q,y,Math.sin(h)*q];P.push(...n);N.push(...n,0);C.push(1,.25,0,1);M.push(0,0,0,0)}
  const r=veldVan({D:[{P,N,C,cs:1,M,m:een}],max:1e6,min:.03});let mis=0,ver=0;for(const p of [[0,1.04,0],[0,.97,0],[.72,.72,0],[0,0,-1.05],[.6,.6,.6]]){const [d,w]=meet(r,p);mis=Math.max(mis,Math.abs(d-(Math.hypot(...w)-1)))}eis(mis<r.cel*.5,'afstand tot een bol: '+mis.toFixed(4)+' bij cel '+r.cel);
  eis(r.H.length/4>1e4,'huidcellen');const i=[0,1,0].map((v,a)=>Math.round((v-r.o[a])/r.cel)),q=((i[2]*r.n[1]+i[1])*r.n[0]+i[0])*4;eis(r.K[q]==255&&Math.abs(r.K[q+1]-127)<2&&r.K[q+2]==0,'de kleur van de huid: '+[...r.K.slice(q,q+3)]);
  eis(veldVan({D:[{P,N,C,cs:1,M:M.map(()=>20<<8),m:een}],max:1e6,min:.03})===null,'glas houdt geen licht tegen')}
// twee driehoeken van 1 bij 1, met alleen punten op de hoeken: overal op het vlak is de afstand nul
{const P=[0,0,0,1,0,0,1,1,0, 0,0,0,1,1,0,0,1,0],N=[],C=[],M=[];for(let i=0;i<6;i++){N.push(0,0,1,0);C.push(1,1,1,1);M.push(0,0,0,0)}const gat=v=>{const r=veldVan({D:[{P,N,C,cs:1,M,m:een,vlak:v}],max:1e6,min:.03});let m=0;for(let x=.1;x<1;x+=.1)for(let y=.1;y<1;y+=.1){const [d,w]=meet(r,[x,y,.02]);m=Math.max(m,Math.abs(d-w[2]))}return m};eis(gat(true)<.01,'geen gaten in een groot vlak: '+gat(true));eis(gat(false)>.05,'de proef ziet een gat als het er is')}
{const i=app.indexOf('const KLN = {'),{snoei,mpIds}=new Function(app.slice(i,app.indexOf('\n',app.indexOf('const mpIds =')))+'\n;return { snoei, mpIds }')();
  eis(snoei('if(is(3.)||is(48.))x;this(3.);',[0,48])=='if(false||is(48.))x;this(3.);','kleine programma');eis(snoei('is(3.)',null)=='is(3.)','het grote blijft heel');const A=(...k)=>Uint16Array.from(k.flatMap(n=>[0,0,0,n<<8|7]));eis(mpIds({M:A(0,12,12,5)}).join()=='0,12,5','materialen van een blok');eis(mpIds({M:A(1),grens:1,m1:A(2),m2:A(3)}).join()=='1,2,3','ook op een overgang')}
console.log(fout?fout+' FOUT':'licht goed');process.exit(fout?1:0);

// Lagen en groepen: volgorde, samenvoegen, kopie, verwijderen, verzetten en terug, zonder browser.
const fs=require('fs'),lees=f=>fs.readFileSync(__dirname+'/../src/'+f,'utf8');
const src=['engine.js','letters.js','vervorm.js','huid.js','stempel.js','werker.js'].map(f=>lees(f).replace(/\nif \(typeof module.*\n?$/,'\n')).join('\n'),uit=[];
const M=new Function('zelf',src+'\nK.cell=.012; return { K, BR, BIJ, parts: () => parts, pipet, bedekt }')({postMessage:m=>uit.push(m)});
const app=lees('app.js'),a=app.indexOf('// Lagen staan in een platte lijst'),b=app.indexOf('function hernoem(id)');
// het lagendeel van het scherm draait hier tegen de echte werker
const S=new Function('M','uit',`let sel=0;const KT='voor',T={lagen:[{id:1,n:'Laag 1',aan:true}],laag:1},gekozen=()=>null,laagAan=id=>true,toonDelen=()=>{},onderLagen=()=>[],werk=({t,...d})=>{uit.length=0;M.BIJ[t](d);const s=uit.find(m=>m.t=='stand');if(s?.lagen)neemLagen(s.lagen);const f=uit.find(m=>m.t=='fout');if(f)throw Error(f.tekst)};${app.slice(a,b)};return{T,LKS,LAAG,veel,verzet,netLagen,werk}`)(M,uit);
let ok=true;const eis=(n,g)=>{if(!g)ok=false;console.log((g?'goed ':'FOUT ')+n)},rij=()=>S.T.lagen.map(l=>l.id+(l.g?'<'+l.g:l.map?'*':'')).join(' '),opLaag=id=>M.parts().filter(p=>p.laag==id),top=id=>Math.max(...opLaag(id).map(p=>p.hi[2])),kies=(...i)=>{S.LKS.clear();i.forEach(k=>S.LKS.add(k));S.T.laag=i[0]};
const E1={a:1,b:0,c:0,d:1,x:0,y:0},streek=(laag,pen,y,kleur='#cc4422')=>S.werk({t:'streek',Ts:[E1],o:{pen,vul:'lijn',stapel:'samen',pts:Array.from({length:20},(_,i)=>[i/19-.5,y,0,1]),dicht:false,vast:false,kleur,kleur2:'#ffffff',seed:3,leg:true,laag,set:{...M.BR[pen].set,size:.08}}});
S.werk({t:'extra',extra:{lagen:S.T.lagen,laag:1}});
streek(1,'klei',0);S.LAAG.nieuw();streek(2,'lak',0,'#2233cc');S.LAAG.nieuw();streek(3,'klei',.5);eis('drie lagen: '+rij(),rij()=='1 2 3'&&S.T.laag==3);
eis('pipet pakt wat bovenaan ligt',M.pipet(M.parts(),0,0,'voor').pen=='lak'&&M.pipet(M.parts(),0,0,'voor').kleur=='#2233cc'&&M.pipet(M.parts(),3,3,'voor')==null);
S.verzet(1,2,'boven');eis('laag 1 boven 2: '+rij(),rij()=='2 1 3'&&top(1)>top(2));eis('ze ligt nu ook echt vooraan',M.bedekt(opLaag(2),opLaag(1),'voor')<0&&M.pipet(M.parts(),0,0,'voor').pen=='klei');
S.werk({t:'terug'});eis('terug herstelt volgorde en plaats: '+rij(),rij()=='1 2 3'&&top(2)>top(1));S.werk({t:'opnieuw'});eis('opnieuw ook',rij()=='2 1 3'&&top(1)>top(2));S.werk({t:'terug'});
S.verzet(2,1,'onder');eis('laag 2 onder 1: '+rij(),rij()=='2 1 3'&&top(1)>top(2));S.werk({t:'terug'});
kies(1,2);S.LAAG.groep();eis('groep van 1 en 2: '+rij(),rij()=='1<4 2<4 4* 3');S.verzet(3,4,'binnen');eis('3 in de groep: '+rij(),rij()=='1<4 2<4 3<4 4*');
kies(4);S.LAAG.kopie();eis('groep gekopieerd: '+rij(),S.T.lagen.length==8&&M.parts().length==6&&S.T.lagen.filter(l=>l.map).length==2);S.werk({t:'terug'});eis('kopie terug',M.parts().length==3&&S.T.lagen.length==4);
kies(4);S.LAAG.samen();eis('groep samengevoegd: '+rij(),rij()=='1'&&opLaag(1).length==3);S.werk({t:'terug'});eis('samenvoegen terug',rij()=='1<4 2<4 3<4 4*'&&opLaag(2).length==1&&opLaag(3).length==1);
S.verzet(3,4,'boven');eis('3 er weer uit: '+rij(),rij()=='1<4 2<4 4* 3');S.verzet(4,3,'boven');eis('groep boven 3: '+rij(),rij()=='3 1<4 2<4 4*');S.verzet(4,undefined,null);eis('groep onderaan: '+rij(),rij()=='1<4 2<4 4* 3');
kies(4);S.LAAG.groep();eis('groep opgeheven: '+rij(),rij()=='1 2 3');kies(2);S.LAAG.weg();eis('laag 2 weg: '+rij(),rij()=='1 3'&&!opLaag(2).length);S.werk({t:'terug'});eis('laag 2 terug',rij()=='1 2 3'&&opLaag(2).length==1);
kies(1,2,3);S.LAAG.weg();eis('alles weg laat een lege laag',S.T.lagen.length==1&&!M.parts().length);S.werk({t:'terug'});
eis('kapotte lijst wordt hersteld',S.netLagen([{id:1,g:9},{id:2,map:1},{id:3,g:4},{id:5},{id:4,map:1}]).map(l=>l.id+(l.g?'<'+l.g:'')).join(' ')=='1 5 3<4 4');
// meer lagen samen, en met Shift alles tussen twee rijen
S.T.lagen=[{id:1},{id:2},{id:3,g:4},{id:4,map:1}];S.T.pak='laag';kies(1,4);eis('meer lagen samen: hun delen doen mee, de andere niet',S.veel({laag:1})&&S.veel({laag:3})&&!S.veel({laag:2})&&!S.veel(null));S.T.pak='deel';eis('één deel is niet meer lagen',!S.veel({laag:1}));
{const kz=lees('keuze.js'),R=new Function('open',kz.match(/^const rijS = .*$/m)[0]+";let tikL,RIJEN=[{kopr:1,vs:1,sl:[1,2]},{sl:[1]},{sl:[2]},{kopr:1,vs:2,sl:[3,4]},{sl:[5]},{sl:[6],uit:1},{deel:9}],kopOpen=r=>r.vs!=open;return(a,b)=>{tikL=rijS(RIJEN[a]);return rijTot(RIJEN[b])?.join('')}"),dicht=R(2),op=R(0);
eis('Shift kiest wat ertussen ligt, ook van onder naar boven',dicht(1,2)=='12'&&op(2,1)=='12');eis('een dichte asset doet helemaal mee, een open alleen met de rijen die je ziet',dicht(2,4)=='2345'&&op(2,4)=='25');eis('een verborgen lijn of tekst niet',op(4,6)=='5');eis('op de kop zelf tikken neemt alles',op(2,0)=='12'&&op(4,3)=='345')}
console.log(ok?'alles klopt':'FOUT');process.exit(ok?0:1);

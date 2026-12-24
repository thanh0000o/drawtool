// Elk penseel en elke vorm moet een eigen plaatje hebben, op naam. Fout? Draai tools/plaatjes.py.
const fs=require('fs'),{BR,rgb}=require('../src/engine.js'),lees=f=>fs.readFileSync(__dirname+'/../src/'+f,'utf8'),P=JSON.parse(lees('penselen.json')),BIB=new Function('BR','rgb',lees('voorbeelden.js')+'\nreturn BIB')(BR,rgb),N=[...Object.keys(BR),...Object.keys(BIB).map(k=>'v_'+k)],mis=N.filter(k=>!P.includes(k));
console.log(mis.length?'FOUT zonder plaatje: '+mis:'alles klopt '+N.length);process.exitCode=mis.length?1:0;

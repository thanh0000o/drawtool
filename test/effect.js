// de effecten: gloed, rand en schaduw als css-filter
const fs = require('fs'), path = require('path');
const app = fs.readFileSync(path.join(__dirname, '../src/app.js'), 'utf8'), stuk = app.slice(app.indexOf('const FX = {'), app.indexOf('function fxOp(')).replace(/const FXL = .*/, '');
const { DL, fxFilter, fxRond, FX, MENG } = new Function('const DL={g:"",gs:40,o:"",od:25,z:"",za:25,zz:15,zh:45,m:"",d:100};' + stuk + ';return{DL,fxFilter,fxRond,FX,MENG}')();
let fout = 0, n = 0; const eis = (goed, wat) => { n++; if (!goed) { fout++; console.log('FOUT', wat) } };
const lees = L => [...L.join(' ').matchAll(/drop-shadow\((\S+)px (\S+)px (\S+)px (#\w+)\)/g)].map(m => [+m[1], +m[2], +m[3], m[4]]);
eis(!fxFilter(100).length && !fxRond(), 'niets aan geeft geen filter');
// de rand moet in elke richting even dik zijn: elke schaduw schuift alles wat er al staat mee op
DL.o = '#ffffff'; DL.od = 100; const S = lees(fxFilter(1000)), dik = 160;
for (let a = 0; a < 8; a++) { const x = Math.cos(a * Math.PI / 4), y = Math.sin(a * Math.PI / 4), ver = S.reduce((s, [p, q]) => s + Math.max(0, p * x + q * y), 0); eis(Math.abs(ver - dik) < 4, 'rand richting ' + a * 45 + ': ' + ver) }
eis(S.every(s => s[2] === 0), 'de rand is scherp'); DL.o = '';
DL.z = '#000000'; DL.za = 100; DL.zz = 0; DL.zh = 90; const [z] = lees(fxFilter(100)); eis(Math.abs(z[0]) < .11 && Math.abs(z[1] - 50) < .11 && z[2] === 0, 'schaduw naar onder: ' + z); DL.z = '';
DL.g = '#5a3cff'; eis(lees(fxFilter(100)).length === 2 && fxRond(), 'gloed'); eis(lees(fxFilter(200))[1][2] > lees(fxFilter(100))[1][2], 'gloed groeit mee met inzoomen');
DL.o = DL.z = '#ffffff'; eis(fxFilter(100).length <= 4 * +app.match(/const FXL = Array.from\(\{ length: (\d+)/)[1], 'alles aan past in de vlakken');
// elke waarde die je kan zetten wordt ook bewaard en teruggelezen
const begin = app.match(/const DL = \{([^\n]*?), r:/)[1]; for (const [k, f] of Object.entries(FX)) for (const s of [k, ...Object.keys(f[2])]) eis(new RegExp('\\b' + s + ':').test(begin), 'beginwaarde ' + s);
eis('' in MENG && Object.values(MENG).every(m => m.length === 2), 'mengen heeft naam en uitleg');
console.log(fout ? fout + ' fout' : 'alles klopt ' + n); process.exit(fout ? 1 : 0);

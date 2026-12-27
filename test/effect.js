// de effecten rond je tekening: maten, plaats eromheen, kleuren, en alles wordt bewaard. Hoe het eruitziet staat in de shader, dat is met de hand bekeken
const fs = require('fs'), path = require('path'), lees = f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8'), THREE = require('../vendor/three.min.js');
const eff = lees('effect.js'), app = lees('app.js'), eng = lees('engels.js'), stuk = eff.slice(eff.indexOf('const FX = {'), eff.indexOf('// de rondes:'));
const { DL, FX, MENG, fxRond, fxMaat, fxRuim, echoKleur } = new Function('THREE', 'klem', 'const DL = {};' + stuk + ';return{DL,FX,MENG,fxRond,fxMaat,fxRuim,echoKleur}')(THREE, (v, a, b) => Math.min(b, Math.max(a, v)));
let fout = 0, n = 0; const eis = (goed, wat) => { n++; if (!goed) { fout++; console.log('FOUT', wat) } }, bij = (a, b, wat) => eis(Math.abs(a - b) < .01, wat + ': ' + a + ' in plaats van ' + b);
const leeg = () => { for (const [k, f] of Object.entries(FX)) { DL[k] = ''; for (const [s, v] of Object.entries(f[2])) DL[s] = v[3] } };
leeg(); eis(!fxRond(), 'niets aan is geen effect'); eis(fxRuim(100).every(v => v == 0), 'niets aan heeft geen plaats nodig');
const S = Object.entries(FX).flatMap(([k, f]) => [k, ...Object.keys(f[2])]); eis(new Set(S).size == S.length, 'elke instelling heeft een eigen letter'); eis(!S.some(k => /^(h|f|b|s|a|m|d|l|lt|ln|lw|lb|lg|lz|lh|ly|r|rk|k|e)$/.test(k)), 'geen letter die licht of achtergrond al gebruikt');
for (const [k, f] of Object.entries(FX)) { leeg(); DL[k] = f[1]; eis(fxRond() && /^#[0-9a-f]{6}$/.test(f[1]), k + ' gaat aan met een kleur'); for (const [s, v] of Object.entries(f[2])) eis(v[3] >= v[1] && v[3] <= v[2], s + ' begint binnen zijn grenzen'); const a = fxRuim(100), b = fxRuim(200); a.forEach((v, i) => bij(b[i], 2 * v, k + ' groeit mee met inzoomen')); eis(Math.max(...a) > 1, k + ' krijgt plaats') }
// stapelen: echo begint buiten de rand, druipen buiten de echo
leeg(); DL.o = DL.ec = DL.dr = '#ffffff'; { const m = fxMaat(100); bij(m.o, 4, 'rand'); bij(m.e, m.o + DL.en * (m.ew + m.es), 'echo na de rand'); eis(m.rd > m.e, 'druipen na de echo'); bij(fxRuim(100)[3], m.rd + m.dl, 'onder is plaats voor de druppels'); bij(fxRuim(100)[2], m.rd, 'boven druipt niets') }
leeg(); DL.z = '#000000'; DL.za = 100; DL.zz = 0; DL.zh = 90; { const m = fxMaat(100); bij(m.x, 0, 'schaduw recht naar onder'); bij(m.y, 50, 'schaduw onder'); bij(fxRuim(100)[3], 50, 'plaats onder'); bij(fxRuim(100)[2], 0, 'geen plaats boven') }
leeg(); DL.bk = '#000000'; DL.kh = 0; { const m = fxMaat(100); bij(fxRuim(100)[1], m.kx, 'blok naar rechts'); bij(fxRuim(100)[0], 0, 'niets naar links') }
eis(echoKleur('#ff4fa3', 0).every(k => k.getHexString() == 'ff4fa3'), 'zonder verloop blijft de echo één kleur'); eis(new Set(echoKleur('#ff4fa3', 1).map(k => k.getHexString())).size == 8, 'met verloop is elke lijn anders'); eis(echoKleur('#ffffff', .5)[1].getHexString() != 'ffffff', 'ook wit krijgt een verloop');
eis('' in MENG && Object.values(MENG).every(m => m.length === 2), 'mengen heeft naam en uitleg');
eis(/for \(const \[k, f\] of Object\.entries\(FX\)\)/.test(app.slice(app.indexOf('function neemDecor'))), 'elk effect wordt teruggelezen');
for (const f of Object.values(FX)) for (const w of [f[0], ...Object.values(f[2]).map(v => v[0])]) eis(eng.includes('\n' + w + '|'), 'Engels voor ' + w);
console.log(fout ? fout + ' fout' : 'alles klopt ' + n); process.exit(fout ? 1 : 0);

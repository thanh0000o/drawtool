// Elke studio heeft een kleur en geldige schuiven, en elke schuif heeft een standaard binnen zijn grenzen
const t = require('fs').readFileSync(__dirname + '/../src/studio.js', 'utf8'), blok = n => t.match(new RegExp(`const ${n} = \\{[\\s\\S]*?\\n?\\};`))[0], { STUDIO, STUDM } = new Function(blok('STUDIO') + blok('STUDM') + 'return { STUDIO, STUDM }')();
let fout = 0; const eis = (ok, t) => { if (!ok) { fout++; console.log('FOUT', t) } }, G = Object.values(STUDM); eis(Object.keys(STUDIO).length >= 6, 'te weinig studio\'s');
for (const [n, lo, hi, d] of G) eis(lo < hi && d >= lo && d <= hi, `schuif ${n}`); for (const [k, [n, kl, ...v]] of Object.entries(STUDIO)) { eis(n && /^#[0-9a-f]{6}$/.test(kl), k + ' heeft geen naam of kleur'); ['suv', 'sur', 'sug', 'sup'].forEach((s, i) => eis(v[i] >= STUDM[s][1] && v[i] <= STUDM[s][2], `${k}: ${STUDM[s][0]} staat op ${v[i]}`)) }
console.log(fout ? fout + ' FOUT' : 'goed: de studio\'s kloppen'); process.exitCode = fout ? 1 : 0;

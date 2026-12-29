// Een look met pixels ziet er op je bewaarde beeld uit zoals op het scherm: even grote punten tegenover je tekening, ook op een smal en hoog beeld
const fs = require('fs'), assert = require('assert'), K = fs.readFileSync(__dirname + '/../src/korrel.js', 'utf8'), A = fs.readFileSync(__dirname + '/../src/app.js', 'utf8');
const maat = K.match(/const korrelS = (\(w, h\) => [^,]+(?:\([^)]*\)[^,]*)*?),\s*vervaagd/)[1], korrelS = (W_, H_) => new Function('W_', 'H_', 'return ' + maat)(W_, H_);
for (const [W, H] of [[1400, 1130], [820, 1100], [1800, 700]]) {
  const s = korrelS(W, H), scherm = s(W, H); assert(Math.abs(scherm - Math.min(W, H) / 900) < 1e-9, 'op het scherm verandert er niets');
  for (const [w, h] of [[2400, 5134], [8000, 17113], [2400, 960], [1080, 1920], [300, 640]]) assert(Math.abs(s(w, h) * Math.min(W / w, H / h) - scherm) < 1e-9, `op een beeld van ${w} bij ${h} zijn de punten even groot als op het scherm`);
}
// een te groot beeld wordt verkleind: dan moet het echt onder de grens zitten, anders roept kiekje zichzelf eindeloos aan
assert(A.includes('kiekje(Math.floor(w * q), Math.floor(h * q), opt)')); for (let h = 2100; h < 20000; h++) { const w = 8000, q = Math.sqrt(16e6 / (w * h)); assert(Math.floor(w * q) * Math.floor(h * q) <= 16e6, 'te groot bij ' + h) }
console.log('beeldlook goed');

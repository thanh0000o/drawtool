// Leest een nagemaakte HDRI: de zon moet op de juiste plek uitkomen, en een kapot bestand moet een nette fout geven.
const { leesHdr } = require('../src/engine.js'), W = 256, H = 128; let ok = true; const eis = (n, g) => { if (!g) ok = false; console.log((g ? 'goed ' : 'FOUT ') + n) };
function maak(zx, zy, rle) { // grijze lucht met één felle, oranje vlek
  const kop = Buffer.from(`#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y ${H} +X ${W}\n`), R = []; for (let y = 0; y < H; y++) { const L = []; for (let x = 0; x < W; x++) L.push(Math.hypot(x - zx, y - zy) < 3 ? [200, 120, 60, 136] : [64, 64, 64, 128]); if (!rle) R.push(Buffer.from(L.flat())); else { const b = [2, 2, W >> 8, W & 255]; for (let k = 0; k < 4; k++) for (let x = 0; x < W;) { let n = 1; while (n < 127 && x + n < W && L[x + n][k] == L[x][k]) n++; b.push(128 + n, L[x][k]); x += n } R.push(Buffer.from(b)) } }
  const b = Buffer.concat([kop, ...R]); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
}
const hoog = 32, plat = leesHdr(maak(64, hoog, false)), rle = leesHdr(maak(64, hoog, true)); eis('plat en ingepakt geven hetzelfde licht', JSON.stringify([plat.z, plat.k, plat.i]) == JSON.stringify([rle.z, rle.k, rle.i]));
eis('de zon staat 45 graden hoog', Math.abs(rle.z[1] - Math.sin((0.5 - (hoog + .5) / H) * Math.PI)) < .03); eis('richting heeft lengte 1', Math.abs(Math.hypot(...rle.z) - 1) < .01); eis('oranje licht: rood meer dan blauw', rle.k[0] > rle.k[1] && rle.k[1] > rle.k[2]);
const b = leesHdr(maak(192, hoog, true)); eis('zon aan de andere kant draait half rond', Math.abs(b.z[0] + rle.z[0]) < .06 && Math.abs(b.z[2] + rle.z[2]) < .06); eis('beeld is 2 op 1', rle.w == 2 * rle.h && rle.px.length == rle.w * rle.h * 4);
for (const [n, f] of [['een tekstbestand', () => new TextEncoder().encode('hallo dit is geen hdr').buffer], ['een afgekapt bestand', () => maak(64, 32, true).slice(0, 900)], ['een leeg bestand', () => new ArrayBuffer(0)]]) { let fout = false; try { leesHdr(f()) } catch { fout = true } eis(n + ' wordt geweigerd', fout) }
console.log(ok ? 'alles klopt' : 'FOUT'); process.exit(ok ? 0 : 1);

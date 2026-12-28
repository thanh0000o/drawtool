// Uiterste standen van de creatieve schuiven: elk penseel moet een gesloten net met inhoud blijven geven.
// node test/instellingen.js [deel] [aantal delen], zodat delen naast elkaar kunnen draaien
const e = require('../src/engine.js'), { K, BR } = e, [deel, van] = [+(process.argv[2] || 0), +(process.argv[3] || 1)];
const lijn = Array.from({ length: 41 }, (_, i) => [-.6 + 1.2 * i / 40, .2 * Math.sin(i / 40 * 6.28), 0, 1]), rond = Array.from({ length: 50 }, (_, i) => [Math.cos(i / 50 * 6.2832) * .35, Math.sin(i / 50 * 6.2832) * .3, 0, 1]);
const STAND = {
  hoog: { ritme: 1, ritmel: .4, golf: 1, golfl: .4, punt: 3, tussen: .5, lang: 2.5, pschaal: .4, psterk: 1.6, pdraai: 1, begin: 'spits', einde: 'spits' },
  wijd: { ritme: .6, ritmel: 3, golf: .5, golfl: 3, punt: .2, tussen: 3, lang: .3, pschaal: 3, psterk: 1.6, pdraai: -1, begin: 'bol', einde: 'spits' },
  vlak: { vol: 1, psterk: 0, begin: 'rond', einde: 'rond' },
};
let fout = 0, n = 0;
Object.keys(BR).forEach((b, i) => { if (i % van != deel) return;
  K.sw.length = K.mats.length = K.vrij.length = 0; K.swKey = {}; K.matKey = {}; // elk penseel begint met een leeg palet, want er passen maar 251 kleuren in
  for (const vul of ['lijn', 'kussen']) for (const [naam, x] of Object.entries(STAND)) {
    const st = e.streekUit({ pen: b, vul, pts: vul == 'lijn' ? lijn : rond, dicht: vul != 'lijn', vast: false, seed: 3, stempel: 'ster', kleur: BR[b].kleur, kleur2: BR[b].kleur2 || '#ffffff', set: { ...BR[b].set, ...x } });
    let wat = ''; try {
      const g = e.mesh(e.raster(st, e.buildMaps(st, K.cell))), E = new Map; for (let q = 0; q < g.nq; q++) for (let k = 0; k < 4; k++) { const a = g.Q[q * 4 + k], c = g.Q[q * 4 + (k + 1) % 4], s = a < c ? a * 1e7 + c : c * 1e7 + a; E.set(s, (E.get(s) || 0) + 1) }
      const open = [...E.values()].filter(v => v % 2).length; if (!g.nq) wat = 'leeg'; else if (open) wat = open + ' open randen';
    } catch (f) { wat = f.message } n++; if (wat) { fout++; console.log('FOUT', b, vul, naam, wat) }
  } });
(async () => { // eigen glans en metaal moeten bewaren en openen overleven
  const st = e.streekUit({ pen: 'klei', vul: 'lijn', pts: lijn, seed: 1, kleur: '#112233', set: { ...BR.klei.set, ruw: .1, metaal: 1, korrel: .5 } }), p = { ...e.raster(st, e.buildMaps(st, K.cell)), laag: 1 }, m = K.sw[st.sw[0]].m.join();
  const blob = await e.pack([p], {}); K.sw.length = 0; K.swKey = {}; const { parts } = await e.unpack(blob), terug = K.sw.find(s => s.hex == '#112233')?.m.join();
  if (m != '1,0.1,0.5,2' || terug != m || !parts.length) { fout++; console.log('FOUT materiaal', m, terug) }
  console.log(fout ? fout + ' fouten' : 'goed', n, 'gevallen'); process.exitCode = fout ? 1 : 0;
})();

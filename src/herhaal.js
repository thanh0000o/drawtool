// ---------- herhalen: wat je koos in een rij, een raster of een cirkel ----------
// De eerste blijft staan waar hij ligt. Zolang je niets anders doet, zet elke schuif de kopieën opnieuw neer, als één stap terug.
const HH = { hoe: 'rij', n: 5, gat: 15, ri: 0, k: 4, r: 3, cn: 8, straal: 100, boog: 360, mee: true }; let HS = null; // HS = waar je nu mee bezig bent
function herhaalPlekken({ lo, hi }, H) { // waar elke kopie komt, als draaiing en verschuiving. om = waar ze rond draaien
  const w = hi[0] - lo[0], h = hi[1] - lo[1], mx = (lo[0] + hi[0]) / 2, my = (lo[1] + hi[1]) / 2, gat = H.gat / 100 * (w + h) / 2, T = (x, y) => ({ a: 1, b: 0, c: 0, d: 1, x, y }), Ts = [];
  if (H.hoe == 'rij') { const a = H.ri * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), st = Math.min(w / Math.max(Math.abs(c), 1e-6), h / Math.max(Math.abs(s), 1e-6)) + gat; for (let i = 1; i < H.n; i++) Ts.push(T(c * st * i, s * st * i)); return { Ts, om: [mx, my] } }
  if (H.hoe == 'raster') { for (let j = 0; j < H.r; j++) for (let i = 0; i < H.k; i++) if (i || j) Ts.push(T(i * (w + gat), -j * (h + gat))); return { Ts, om: [mx, my] } }
  const st = H.boog >= 360 ? 2 * Math.PI / H.cn : H.boog * Math.PI / 180 / (H.cn - 1), half = Math.min(st, Math.PI) / 2, R = (H.mee ? h / 2 + w * .525 / Math.tan(half) : Math.max(w * .525 / Math.sin(half), h * .55)) * H.straal / 100; // bij 100 raken ze elkaar net niet. Draaien ze mee, dan zitten de binnenhoeken het dichtst bij elkaar
  for (let i = 1; i < H.cn; i++) { const c = Math.cos(-st * i), s = Math.sin(-st * i); Ts.push(H.mee ? { a: c, b: s, c: -s, d: c, x: 0, y: 0 } : T(-R * s, R * c - R)) } return { Ts, om: [mx, my - R] };
}
// <scherm>
function herhaal() {
  const g = gekozen(); if (!g && !HS) return; if (!HS) { const ook = samenMet(g).filter(ziet); HS = { id: g.id, ook: ook.map(p => p.id), kant: KT, G: [g, ...ook].map(inKant).reduce((a, b) => ({ lo: a.lo.map((v, i) => Math.min(v, b.lo[i])), hi: a.hi.map((v, i) => Math.max(v, b.hi[i])) })) } }
  if (HS.wacht) { HS.straks = true; return } HS.wacht = true; HS.straks = false; werk({ t: 'herhaal', id: HS.id, ook: HS.ook, kant: HS.kant, vorig: HS.top, ...herhaalPlekken(HS.G, HH) });
}
function herhaalKlaar(m) { if (!HS) return; if (m.herhaal) { HS.wacht = false; HS.top = m.top; if (HS.straks) herhaal() } else if (!HS.wacht && m.top != HS.top) HS = null } // deed je iets anders, dan liggen de kopieën vast
function herhaalUI() {
  if (HS && !HS.wacht && gekozen()?.id != HS.id) HS = null; zet('hhoe', 'h', HS ? HH.hoe : ''); $('hmeel').hidden = !HS || HH.hoe != 'cirkel'; $('hmee').checked = HH.mee; $('huit').textContent = HS ? 'Alles is samen gekozen. Bij Combineer maak je er met Samen één vorm van.' : 'Zet kopieën van wat je koos netjes naast elkaar of rond een middelpunt.';
  schuif_($('hmaat'), !HS ? [] : (HH.hoe == 'rij' ? [['n', 'Aantal', 2, 24], ['gat', 'Ruimte ertussen', -80, 200], ['ri', 'Richting', 0, 360]] : HH.hoe == 'raster' ? [['k', 'Naast elkaar', 1, 8], ['r', 'Onder elkaar', 1, 8], ['gat', 'Ruimte ertussen', -80, 200]] : [['cn', 'Aantal', 2, 24], ['straal', 'Grootte van de cirkel', 20, 300], ['boog', 'Hoe ver rond', 30, 360]]).map(r => [...r, HH[r[0]]]), (k, w) => { HH[k] = w; herhaal() });
}
groep('hhoe', 'h', h => { HH.hoe = h; herhaal(); herhaalUI() }); $('hmee').onchange = e => { HH.mee = e.target.checked; herhaal() };

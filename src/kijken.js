// ---------- rondkijken: de kubus rechtsboven ----------
// De kubus staat altijd zoals je tekening. Tik op een kant, sleep hem om vrij te draaien, of tik op een naam ernaast om die kant op te gaan.
const RICHT = { u: [0, 1, 0], d: [0, -1, 0], l: [-1, 0, 0], r: [1, 0, 0] }, kantNu = () => doel3 > .5 ? naasteKant() : KT, buur = r => { const v = vecK(kantNu(), RICHT[r]); return Object.keys(KANT).find(k => dot(vecK(k, [0, 0, 1]), v) > .9) }, naarKant = w => { stopPunten(); zetMidden = false; kijk(w) };
function kubus() { // een doosje van 2 × 19 pixels, met de naam op elke kant die je ziet
  const { R, U, N } = kijkAs(), s = 19, op = v => [dot(v, R) * s, -dot(v, U) * s], f = v => v.toFixed(1), k0 = kantNu(); let uit = '';
  for (const k in KANT) { const n = vecK(k, [0, 0, 1]), z = dot(n, N); if (z < .06) continue; const c = op(n), a = op(vecK(k, [1, 0, 0])), b = op(vecK(k, [0, 1, 0])), h = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => f(c[0] + a[0] * i + b[0] * j) + ' ' + f(c[1] + a[1] * i + b[1] * j)).join('L'); uit += `<g data-w="${k}"><path d="M${h}Z" fill="${k == k0 ? '#dfe4ff' : z > .6 ? '#fff' : '#f0f0ed'}" stroke="#131316" stroke-width="1.200" stroke-linejoin="round"/><text transform="matrix(${[a[0] / s, a[1] / s, -b[0] / s, -b[1] / s, ...c].map(v => v.toFixed(3)).join(' ')})" y="3.500" text-anchor="middle" font-size="10.500" font-weight="600">${KN[k]}</text></g>` }
  if (kubus.s != uit) $('kubus').innerHTML = kubus.s = uit;
}
{ let s = null; const K = $('kubus'); K.addEventListener('pointerdown', e => { e.preventDefault(); K.setPointerCapture(e.pointerId); s = { x: e.clientX, y: e.clientY, w: e.target.closest('[data-w]')?.dataset.w } });
  K.addEventListener('pointermove', e => { if (!s) return; const dx = e.clientX - s.x, dy = e.clientY - s.y; if (!s.los && Math.hypot(dx, dy) < 4) return; if (!s.los) { s.los = true; stopPunten(); if (doel3 < .5) kijk('3d', true) } s.x = e.clientX; s.y = e.clientY; draai(dx * 1.5, dy * 1.5) });
  K.addEventListener('pointerup', () => { const t = s; s = null; if (t && !t.los && t.w) naarKant(t.w) }); K.addEventListener('pointercancel', () => s = null) }
$('weergave').addEventListener('click', e => { const { r, w } = e.target.closest('button')?.dataset || {}; if (r) naarKant(buur(r)); else if (w == '3d') { stopPunten(); zetMidden = false; if (doel3 < .5) kijk('3d') } else if (w) naarKant(TEGEN[kantNu()]) });
let PIJL = null; const pijlKlaar = () => { const d = PIJL?.d; PIJL = null; if (d && (d[0] || d[1])) pijlSchuif(d) }; function pijlSchuif(d) { // tik je sneller dan er gerekend wordt, dan tel ik de stapjes op en stuur ik ze samen
  if (PIJL) { PIJL.d = PIJL.d.map((v, i) => v + d[i]); return } const g = gekozen(); if (!g) return; PIJL = { d: [0, 0] }; werk({ t: 'schuif', id: g.id, ook: samenMet(g).map(p => p.id), d: vecK(KT, [...d, 0]) });
}
function pijlToets(k, e) { // pijltjes: verschuif wat je koos, draai in 3D, en ga anders naar de kant ernaast
  const r = { arrowup: 'u', arrowdown: 'd', arrowleft: 'l', arrowright: 'r' }[k], [x, y] = RICHT[r], g = gekozen(), n = e.shiftKey ? 10 : 2; e.preventDefault(); if (g && plat()) return inStreek() ? schuifStreek([x * n * cel, y * n * cel]) : pijlSchuif([x * n, y * n]); if (doel3 > .5) draai(-x * 32.7, y * 32.7); else naarKant(buur(r));
}
// ---------- de spiegellijn: verslepen, en nieuwe vormen er netjes op leggen ----------
// SP.w is het midden van de spiegel in de ruimte. Zo blijft de lijn op haar plek als je naar een andere kant gaat.
let spS = null; const spVan = () => { const n = KANT[KT].N[0], w = vecK(KT, [SP.x, SP.y, 0]); SP.w = SP.w.map((v, a) => a == n ? v : w[a]) }, spNaar = () => { [SP.x, SP.y] = naarK(KT, SP.w).map(v => v || 0) };
const spAssen = () => { const h = SP.hoek * Math.PI / 180, q = h + Math.PI / 2; return { x: [q], y: [h], xy: [q, h] }[SP.m] || [] }, spToon = () => SP.m != 'uit' && plat() && (SP.hulp || zetMidden || !!spS) && /^(teken|kneed|vormen|schik)$/.test(T.modus);
function spGrepen() { // waar je de lijnen vastpakt op het scherm: { x, y, a }, a = de hoek van de lijn, of niets voor het midden
  const p = ppe(), x0 = (SP.x - mx()) * p + W_ / 2, y0 = H_ / 2 - (SP.y - my()) * p, rechts = $('lagenvak').offsetParent ? 252 : 12, L = SP.m == 'x' || SP.m == 'y' ? [] : [{ x: x0, y: y0 }];
  for (const a of spAssen()) { const c = Math.cos(a), s = Math.sin(a); if (Math.abs(s) >= Math.abs(c)) { const op = y => x0 + (y - y0) / -s * c, x = op(30); L.push(x < 104 || x > W_ - rechts ? { x: op(H_ - 76), y: H_ - 76, a } : { x, y: 30, a }) } else L.push({ x: 122, y: y0 - (122 - x0) / c * s, a }) } return L;
}
const spBij = e => { if (!spToon()) return null; const r = doek.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, m = e.pointerType == 'touch' ? 28 : 17; return spGrepen().find(g => Math.hypot(g.x - x, g.y - y) < m) || null };
function spPak(e) { const g = klaar && !streek && spBij(e); if (!g) return false; spS = { wijzer: e.pointerId, a: g.a, van: plek(e), x: SP.x, y: SP.y, mid: (g => g ? [0, 1].map(a => (g[0][a] + g[1][a]) / 2) : [0, 0])((g => g && [naarK(KT, g.lo), naarK(KT, g.hi)])(grenzen())) }; zetMidden = false; vuil = true; return true }
function spTrek(q, vrij) { // de lijn volgt je pen en klikt vast op het midden van je blad of van je tekening
  const s = spS, n = s.a == null ? null : [-Math.sin(s.a), Math.cos(s.a)]; let d = [q[0] - s.van[0], q[1] - s.van[1]]; if (n) { const k = d[0] * n[0] + d[1] * n[1]; d = n.map(v => v * k) } const c = [s.x + d[0], s.y + d[1]]; s.vast = false;
  if (!vrij) for (const i of [0, 1]) if (!n || Math.abs(n[i]) > .99) for (const m of [0, s.mid[i]]) if (Math.abs(c[i] - m) * ppe() < 8) { c[i] = m; s.vast = true; break } [SP.x, SP.y] = c; spVan(); $('midden0').disabled = !SP.x && !SP.y; vuil = true;
}
const spLos = () => { spS = null; spiegelUI(); bewaarInst(); vuil = true }, spWijs = e => { const g = spBij(e); if (g) doek.style.cursor = g.a == null ? 'move' : Math.abs(Math.cos(g.a)) < .3 ? 'ew-resize' : Math.abs(Math.sin(g.a)) < .3 ? 'ns-resize' : 'grab'; else if (spWijs.aan) hernieuwWijzer(); spWijs.aan = !!g; return !!g };
const spGreepAs = () => spGrepen().map(g => `<g transform="translate(${g.x.toFixed(1)} ${g.y.toFixed(1)}) rotate(${g.a == null ? 0 : (90 - g.a * 180 / Math.PI).toFixed(1)})" stroke="none"><rect x="-17" y="-11" width="34" height="22" rx="11" fill="${spS?.vast ? '#e5431d' : '#1f55c4'}"/><path d="${g.a == null ? 'M0-7.500v15M-7.500 0h15M-2-5.500l2-2 2 2M-2 5.500l2 2 2-2M-5.500-2l-2 2 2 2M5.500-2l2 2-2 2' : 'M-6-4l-4 4 4 4M6-4l4 4-4 4M0-5v10'}" fill="none" stroke="#fff" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round"/></g>`).join('');
const opSpiegel = m => { // een nieuwe vorm landt op de spiegellijn, anders op plek m. mid = langs welke assen haar midden precies op de lijn moet
  if (SP.m == 'uit') return { m }; const A = spAssen(); if (A.length != 1) return { m: [SP.x, SP.y], mid: [1, 1] }; const c = Math.cos(A[0]), s = Math.sin(A[0]), k = (m[0] - SP.x) * c + (m[1] - SP.y) * s; return { m: [SP.x + c * k, SP.y + s * k], mid: SP.hoek ? null : [SP.m == 'x', SP.m == 'y'] };
};
function spVang(s) { if (SP.m == 'uit' || !SP.hulp || SP.hoek || !s.G) return; [SP.x, SP.y].forEach((v, i) => { if (SP.m == (i ? 'x' : 'y')) return; const c = (s.G.lo[i] + s.G.hi[i]) / 2; if (Math.abs(c + s.d[i] * cel - v) * ppe() < 7) s.d[i] = Math.round((v - c) / cel) }) } // sleep je een deel dicht bij de lijn, dan klikt het erop vast

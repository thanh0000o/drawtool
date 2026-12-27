// ---------- figuren ----------
// Een figuur is een groep lagen met een eigen midden: sp, het punt waar haar spiegellijn door loopt. Schuift het figuur, dan schuift sp mee.
// Zo klopt spiegelen altijd, ook als een figuur opzij staat.
const figVan = id => { const l = laagMet(id), g = l?.map ? l : laagMet(l?.g); return g?.sp ? g : null }, figLaag = () => gekozen()?.laag || T.laag;
function opzij(F, A, m) { // hoeveel moet vak F opzij om het midden (m) vrij te maken? A = wat er al ligt. De kortste weg wint
  const h = Math.max(.6, (F.hi[0] - F.lo[0]) / 2) + .25, L = A.filter(v => v.lo[0] + v.hi[0] < 2 * m), R = A.filter(v => !L.includes(v)), l = Math.min(m - h, ...L.map(v => v.lo[0] - .25)) - F.hi[0], r = Math.max(m + h, ...R.map(v => v.hi[0] + .25)) - F.lo[0]; return -l <= r ? l : r;
}
LAAG.figuur = () => { // zet opzij wat in het midden staat en begin een nieuw figuur
  const nu = figVan(T.laag), D = id => delen.filter(p => laagMet(p.laag)?.g == id), leeg = T.lagen.find(l => l.sp && !D(l.id).length); if (!delen.length || leeg) { if (!leeg || leeg == nu) return meld('Teken eerst je figuur. Daarna zet deze knop het opzij.'); T.laag = inhoud(leeg.id).pop(); LKS.clear(); return naarModus('teken') }
  let id = nieuwId(), nr = T.lagen.filter(l => l.sp).length; const los = l => !l.sp && !laagMet(l.g)?.sp, vol = !nu && delen.some(p => los(laagMet(p.laag))), g = vol ? id++ : 0, H = [Math.abs(nu?.sp[0] || 0) > .5 ? 0 : SP.w[0], SP.w[1], SP.w[2]];
  let L = vol ? [...T.lagen.filter(l => !los(l)), ...T.lagen.filter(l => los(l) && !l.map).map(l => ({ ...l, g })), { id: g, n: 'Figuur ' + ++nr, aan: true, map: 1, sp: SP.w.slice() }] : T.lagen.slice();
  const van = i => delen.filter(p => L.find(l => l.id == p.laag)?.g == i), F = L.filter(l => l.sp).map(l => ({ l, v: grenzen(van(l.id)) })).filter(f => f.v), weg = F.filter(f => f.v.hi[0] > H[0] - .5 && f.v.lo[0] < H[0] + .5), rust = F.filter(f => !weg.includes(f)).map(f => f.v), schuif = [];
  for (const { l, v } of weg) { const d = Math.round(opzij(v, rust, H[0]) / cel), x = d * cel, k = L.indexOf(l); L[k] = { ...l, sp: [l.sp[0] + x, l.sp[1], l.sp[2]] }; rust.push({ lo: [v.lo[0] + x], hi: [v.hi[0] + x] }); schuif.push([van(l.id).map(p => p.id), [d, 0, 0]]) }
  T.laag = id; LKS.clear(); sel = 0; laagStap([...L, { id, n: 'Laag ' + id, aan: true, g: id + 1 }, { id: id + 1, n: 'Figuur ' + ++nr, aan: true, map: 1, sp: H }], { schuif }); naarModus('teken'); const n = weg[weg.length - 1]?.l.n; if (n) meld(n + ' staat opzij. Tik het aan bij de lagen om eraan verder te werken.');
};
function figMee(ids, f) { // sleep je een heel figuur, dan gaat haar midden mee in dezelfde stap
  if (T.pak != 'groep') return; let mee = false; const L = T.lagen.map(l => { if (!l.sp) return l; const P = delen.filter(p => laagMet(p.laag)?.g == l.id); if (!P.length || !P.every(p => ids.includes(p.id))) return l; mee = true; return { ...l, sp: l.sp.map(f) } }); if (mee) { T.lagen = L; return { lagen: L, laag: T.laag } }
}
function figKijk(id) { // tik je een figuur aan dat buiten beeld staat, dan ga ik ernaartoe
  const L = zichtbaar().filter(p => inhoud(id).includes(p.laag)), g = grenzen(L); if (!g || !plat()) return; const a = naarK(KT, g.lo), b = naarK(KT, g.hi), p = ppe(); if (Math.max(...[a, b].map(v => Math.abs(v[0] - mx()))) * p > W_ / 2 || Math.max(...[a, b].map(v => Math.abs(v[1] - my()))) * p > H_ / 2) passen(false, L);
}
let figNu = null; function figStand() { // de spiegellijn hoort bij het figuur waar je aan werkt
  const f = figVan(figLaag()); if (f?.sp.some((v, i) => Math.abs(v - SP.w[i]) > 1e-6)) { SP.w = f.sp.slice(); spNaar() }
  $('solo').hidden = !T.lagen.some(l => l.sp && l != f); if ($('solo').hidden) T.solo = false; $('solo').setAttribute('aria-pressed', !!T.solo); const nu = T.solo ? f?.id || 0 : null; if (nu !== figNu) { figNu = nu; toonDelen(); if (delen.length) passen() }
}
$('figuur').onclick = () => { stopPunten(); LAAG.figuur() }; $('solo').onclick = () => { stopPunten(); T.laag = figLaag(); T.solo = !T.solo; hernieuw() };

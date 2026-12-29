// ---------- tekenen in het 3D-beeld ----------
// De streek blijft in de punten van je scherm staan, zoals plat. Van elk punt zoek ik waar het op de huid ligt.
const opVorm = () => (doel3 > .5 || T.verf && T.modus == 'teken') && V.d3 == doel3; // inkleuren gaat ook plat langs de huid
function straal3(D, x, y) { const w = D.t.map((v, i) => v + D.as[0][i] * (x - D.x) + D.as[1][i] * (y - D.y) - D.o[i]), l = Math.hypot(...w); return w.map(v => v / l) }
function raak3(D, x, y) { // de huid onder dit punt van het scherm, of null
  const k = x.toFixed(4) + ' ' + y.toFixed(4); let h = D.hit.get(k); if (h === undefined) D.hit.set(k, h = huidOp(D.o, straal3(D, x, y), D.laag == null ? zichtbaar() : zichtbaar().filter(p => p.laag == D.laag))); return h;
}
function kijk3() { zetCam(); const { R, U, N } = kijkAs(); return { as: [R, U, N], t: V.t.slice(), o: cam.position.toArray(), x: mx(), y: my(), hit: new Map() } }
const vlakPunt = (D, x, y, c, N) => { const s = straal3(D, x, y), k = dot3(c.map((v, i) => v - D.o[i]), N) / dot3(s, N); return D.o.map((v, i) => v + s[i] * k) }; // waar de straal door het vlak door c gaat
function paden3(D, pts, maat, lucht) { // punten van het scherm worden stukken pad op de huid. Naast de vorm loopt de streek door in de lucht, zo teken je ook haar of een hoorn
  const N = D.as[2], uit = [[]], punt = (x, y, r, z) => { const h = raak3(D, x, y); if (h) return { x, y, r, p: h.p, n: h.n, z: dot3(h.p, N) }; const p = vlakPunt(D, x, y, N.map(v => v * z), N); return { x, y, r, p, n: N, z, mis: true } };
  const bij = b => { if (b.mis && !lucht) { if (uit[uit.length - 1].length) uit.push([]) } else uit[uit.length - 1].push(b) }, tussen = (a, b) => { const v = Math.hypot(...a.p.map((k, i) => k - b.p[i])), s = Math.hypot(a.x - b.x, a.y - b.y); if (s > .04 || v > .06 && s > .005) { const m = punt((a.x + b.x) / 2, (a.y + b.y) / 2, (a.r + b.r) / 2, a.z); tussen(a, m); tussen(m, b) } else { if (v > .1 + maat && uit[uit.length - 1].length) uit.push([]); bij(b) } }; // een sprong in de diepte: daar begint een nieuw stuk
  let a = punt(pts[0][0], pts[0][1], pts[0][3] ?? 1, D.z); bij(a); for (const q of pts.slice(1)) { const b = punt(q[0], q[1], q[3] ?? 1, a.z); tussen(a, b); a = b }
  const lang = P => P.reduce((s, q, i) => i ? s + Math.hypot(...q.p.map((k, j) => k - P[i - 1].p[j])) : 0, 0), L = uit.filter(P => P.length).map(P => [P, lang(P)]), m = Math.max(...L.map(l => l[1])); return L.filter(l => l[1] >= Math.min(m, maat)).map(l => l[0]); // snippers bij een rand laat ik weg
}
function opHuid(o, D) { // van een streek op het scherm naar een streek op de vorm. De spiegel blijft staan waar hij plat ook staat
  const gom = T.gom, dk = Math.min(.3, o.set.size), til = gom || o.stapel == 'samen' || o.stapel == 'verf' ? 0 : dk * (o.stapel == 'los' ? .3 : .35), vast = { ...o, leg: false, beide: false, kant: KT }, cam_ = D.as[2]; if (gom) vast.stapel = 'druk';
  if (o.vul == 'lijn' && vast.stapel != 'snij') { const P = o.dicht ? [...o.pts, o.pts[0]] : o.pts, S = paden3(D, P, o.set.size, /samen|los/.test(vast.stapel)); return S.length ? { ...vast, til, pts: [[0, 0, 0, 1]], loops: undefined, vorm: 'vrij', dicht: false, vast: false, huid: S.map(L => L.map(q => [...q.p, ...q.n, q.r])) } : null }
  const m = [0, 1].map(a => o.pts.reduce((s, p) => s + p[a], 0) / o.pts.length), st = Math.max(1, o.pts.length >> 4), H = []; for (let i = 0; i < o.pts.length; i += st) for (const t of o.vul == 'lijn' ? [0] : [0, .5, .85]) { const h = raak3(D, o.pts[i][0] + (m[0] - o.pts[i][0]) * t, o.pts[i][1] + (m[1] - o.pts[i][1]) * t); if (h) H.push(h) }
  const gem3 = k => [0, 1, 2].map(a => H.reduce((s, h) => s + h[k][a], 0) / H.length), een = v => { const l = Math.hypot(...v) || 1; return v.map(k => k / l) }; let c = H.length ? gem3('p') : vlakPunt(D, ...m, cam_.map(v => v * D.z), cam_), N = cam_;
  if (o.stapel == 'snij') N = een(D.o.map((v, i) => v - c[i])); else if (H.length) { N = een(gem3('n')); const k = dot3(N, cam_); if (k < .35) N = een(N.map((v, i) => v + cam_[i] * (.5 - k))) } // een vlak dat bijna van opzij staat, draai ik wat naar je toe
  const k = dot3(D.as[1], N), U = een(D.as[1].map((v, i) => v - N[i] * k)), R = [U[1] * N[2] - U[2] * N[1], U[2] * N[0] - U[0] * N[2], U[0] * N[1] - U[1] * N[0]], naar = q => { const w = vlakPunt(D, q[0], q[1], c, N).map((v, i) => v - c[i]); return [dot3(w, R), dot3(w, U), 0, q[3] ?? 1] };
  return { ...vast, pts: o.pts.map(naar), loops: o.loops?.map(L => L.map(naar)), vlak: { as: [R, U, N], c: c.map((v, i) => v + N[i] * til) } };
}
function begin3(e) { // geeft false als je naast je vorm drukt: dan draait het beeld
  if (streek) return true; const q = plek(e), D = kijk3(), h = raak3(D, ...q); if (!h && zichtbaar().length && !naastVorm() && !inLucht()) return false; if (h) begin3.p = h.p; else if (doel3 > .5 && zichtbaar().length && !LS.get('luchtgezegd')) { LS.set('luchtgezegd', 1); meld('Je tekent nu naast je figuur. Draaien doe je met de rechtermuisknop, met twee vingers of met de kubus.') } D.z = dot3(h?.p || zichtbaar().length && begin3.p || D.t, D.as[2]); // in de lucht teken je even diep als waar je het laatst op je figuur tekende
  if (pipet || e.altKey) { if (h) pik(q, h.p); return true } if (T.gom && !delen.length) return meld('Er is nog niets om te gommen.'), true; if (!T.verf && !laagAan(T.laag)) return meld('Deze laag staat uit. Zet ze aan om erop te tekenen.'), true;
  if (T.verf) { if (T.verf == 'vul') return h ? (vulHier(h), true) : false; D.laag = h?.laag; return D }
  if (T.gom || /druk|snij/.test(T.stapel)) { if (h && h.laag != T.laag) return meld(`Dit ligt op ${T.lagen.find(l => l.id == h.laag)?.n}. Tik die laag aan om er iets uit te halen.`), true; D.laag = T.laag } return D;
}
const naastVorm = () => T.verf && T.verf != 'vul' && doel3 < .5; // plat mag je kwast naast je vorm beginnen, daar valt niets te draaien
let NAASTAAN = LS.get('lucht', true); const luchtKan = () => doel3 > .5 && T.modus == 'teken' && !T.verf && !T.gom && !/druk|snij/.test(T.stapel) && delen.length > 0, inLucht = () => NAASTAAN && luchtKan() && !pipet; // naast je figuur: verder tekenen, of het beeld draaien
let zweef3 = 0; function wijs3(e) { // laat vooraf zien of je tekent of draait
  if (!opVorm() || P.size || e.pointerType == 'touch' || T.modus != 'teken' && T.modus != 'kneed') return; const nu = performance.now(); if (nu - zweef3 < 30) return; zweef3 = nu; const raakt = !zichtbaar().length || naastVorm() || inLucht() || raak3(kijk3(), ...plek(e)); doek.style.cursor = raakt ? pipet ? 'copy' : 'crosshair' : doel3 > .5 ? 'grab' : 'default'; wijs3.mis = !raakt; if (!raakt) geenRing();
}
// ---------- de ring op de huid: zo zie je waar je penseel landt ----------
function gidsRing(p, n, r, N, V) { // N punten rond p die op de huid liggen, met dezelfde afstand r als je penseel. V = de rasters met hoekpunten in de buurt: [getallen, plaats]. Eén keer erdoor is genoeg, een straal per punt was hier veel te traag
  const g = Math.abs(n[1]) < .9 ? [n[2], 0, -n[0]] : [0, -n[2], n[1]], l = Math.hypot(...g), u = g.map(k => k / l), v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]], D = Array(N).fill(null), band = Math.max(cel * 1.5, r * .06);
  for (const [P, o] of V) { const ox = o[0] - p[0], oy = o[1] - p[1], oz = o[2] - p[2]; for (let i = 0; i < P.length; i += 3) { const x = P[i] + ox, y = P[i + 1] + oy, z = P[i + 2] + oz, h = x * n[0] + y * n[1] + z * n[2]; if (h > r || h < -1.4 * r) continue; const a = x * u[0] + y * u[1] + z * u[2], b = x * v[0] + y * v[1] + z * v[2]; if (Math.abs(Math.sqrt(a * a + b * b) - r) > band) continue; const k = (Math.round(Math.atan2(b, a) / 6.28319 * N) + N) % N; if (D[k] == null || h > D[k]) D[k] = h } }
  let z = D.find(d => d != null) ?? 0; for (let k = 0; k < 2 * N; k++) { const i = k % N; if (D[i] != null) z = D[i]; else if (k >= N) D[i] = z } // mist een punt de huid, dan neemt het de diepte van zijn buur over
  let E = D; for (let k = 0; k < 4; k++) E = E.map((d, i) => (E[(i + N - 1) % N] + 2 * d + E[(i + 1) % N]) / 4); // vloeiend
  return E.map((d, i) => { const h = i / N * 6.28319, c = Math.cos(h) * r, s = Math.sin(h) * r; return p.map((k, a) => k + u[a] * c + v[a] * s + n[a] * d) });
}
function gidsNu() {
  gidsF = 0; const e = gidsE, el = $('gids'), leeg = () => el.replaceChildren(); if (!e || V.d3 != doel3 || !/^(teken|kneed)$/.test(T.modus)) return leeg(); const t = performance.now(), L = zichtbaar(), h = L.length && raak3(kijk3(), ...plek(e)); if (!h) return leeg(); const r = ringMaat(), n = h.n, druk = P.size > 0;
  const dicht = druk || !gidsN || r * ppe() < 6 ? [] : L.flatMap(b => { const G = deelG.get(b.id), o = G?.position.toArray(); return G ? G.children.filter(m => { const s = m.geometry.boundingSphere, c = s.center; return Math.hypot(c.x + o[0] - h.p[0], c.y + o[1] - h.p[1], c.z + o[2] - h.p[2]) < s.radius + r * 1.75 }).map(m => [m.geometry.attributes.position.array, o]) : [] }), R = gidsRing(h.p, n, r, 48, dicht).map(naarScherm), m = naarScherm(h.p), top = naarScherm(h.p.map((v, a) => v + n[a] * klem(r * .6, 12 / ppe(), 34 / ppe()))), d = weg_(R, true) + weg_([m, top]);
  el.innerHTML = `<path d="${d}" stroke="#fff" stroke-width="4" stroke-opacity=".8"/><path d="${d}" stroke="#131316" stroke-width="1.6"/><circle cx="${m[0].toFixed(1)}" cy="${m[1].toFixed(1)}" r="3" fill="#131316" stroke="#fff" stroke-width="1.5"/>`;
  $('ring').style.opacity = T.modus == 'kneed' || opVorm() ? 0 : .3; if (!druk) gidsT = gidsT * .8 + (performance.now() - t) * .2; if (gidsT > 12) gidsN = 0; /* te traag op deze computer: dan een platte ring die met de huid meekantelt */
}

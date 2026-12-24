
// ---------- de werker ----------
// Bewaart de tekening als volume en rekent op de achtergrond, zodat het scherm nooit wacht.
// Een deel bestaat uit tegels van TS bij TS cellen. Alleen tegels die een streek raakt worden opnieuw gemaakt.
const TS = 48, stuur = (m, over) => zelf.postMessage(m, over || []); let kant_ = 'voor', parts = [], undoL = [], redoL = [], ids = 1, tids = 1, extra_ = {}, lagen_ = null; const verstuurd = new Set(), hoogteWeg = new Set();
function werkBij(p, basis, vuil) { // geef deel p zijn tegels en hoogtekaart; vuil = [x0, y0, x1, y1] in rastercellen, of niets voor alles
  const cell = K.cell; p.bron = null; p.off = basis ? basis.off : p.off || [0, 0, 0]; p.laag ||= basis?.laag || 1; p.id = ids++; p.hk = null; const g = p.o.map((v, a) => v - p.off[a]), [nx, ny, nz] = p.n, sl = nx * ny; p.t = new Map(vuil ? basis.t : []); p.hm = new Float32Array(sl).fill(-1e9);
  if (vuil) { const dx = basis.o[0] - p.o[0], dy = basis.o[1] - p.o[1]; for (let y = 0; y < basis.n[1]; y++) p.hm.set(basis.hm.subarray(y * basis.n[0], (y + 1) * basis.n[0]), (y + dy) * nx + dx) }
  const v = vuil ? [Math.max(0, vuil[0] - 3 - p.o[0]), Math.max(0, vuil[1] - 3 - p.o[1]), Math.min(nx, vuil[2] + 4 - p.o[0]), Math.min(ny, vuil[3] + 4 - p.o[1])] : [0, 0, nx, ny], f = p.f;
  for (let y = v[1]; y < v[3]; y++) for (let x = v[0]; x < v[2]; x++) { let h = -1e9; for (let z = nz - 1, i = z * sl + y * nx + x; z >= 0; z--, i -= sl) if (f[i] < 0) { const a = f[i], b = z < nz - 1 ? f[i + sl] : 1; h = (p.o[2] + z + a / (a - b)) * cell; break } p.hm[y * nx + x] = h }
  for (let ty = Math.floor((g[1] + v[1]) / TS), t1 = Math.floor((g[1] + v[3] - 1) / TS); ty <= t1; ty++) for (let tx = Math.floor((g[0] + v[0]) / TS), t2 = Math.floor((g[0] + v[2] - 1) / TS); tx <= t2; tx++) {
    const x0 = tx * TS - g[0], y0 = ty * TS - g[1], m = mesh(p, [x0, y0, x0 + TS, y0 + TS], g), k = tx + ',' + ty; if (m.nq) p.t.set(k, { id: tids++, lo: m.lo, hi: m.hi, tel: m.telling, nq: m.nq, r: m.r }); else p.t.delete(k) }
  const n = {}; p.lo = [1e9, 1e9, 1e9]; p.hi = [-1e9, -1e9, -1e9]; p.nq = 0; for (const t of p.t.values()) { p.nq += t.nq; for (const s in t.tel) n[s] = (n[s] || 0) + t.tel[s]; for (let a = 0; a < 3; a++) { p.lo[a] = Math.min(p.lo[a], t.lo[a] + p.off[a] * cell); p.hi[a] = Math.max(p.hi[a], t.hi[a] + p.off[a] * cell) } }
  const s = Object.keys(n).sort((a, b) => n[b] - n[a]); p.kop = +(s.find(i => !K.sw[i].plat) ?? s[0] ?? 0); return p;
}
// tijdens een bewerking houdt rels bij welk deel in welk overging; het oude deel geeft zijn geheugen door en bewaart alleen het stukje dat verandert
let rels = [];
function neemOver(a, lo, hi, vuil) { const pa = hap(a, vuil), past = lo.every((v, i) => v >= a.o[i] && hi[i] <= a.o[i] + a.n[i]), b = past ? { ...a } : grow(a, lo, hi, 48); rels.push({ a, b, vuil, pa }); slaap(a); return b }
function geefTerug() { const r = rels.pop(); wek(r.a, r.b, r.pa); slaap(r.b) }
function kaarten(st, quick) { let c = K.cell; if (st.fill != 'lijn') { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of st.pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]) } c = Math.max(c, Math.min(.016, Math.max(x1 - x0, y1 - y0) / 230)) } return buildMaps(st, c, quick) }
const vakVan = q => [q.o[0], q.o[1], q.o[0] + q.n[0], q.o[1] + q.n[1]], samen = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
const kaartVan = (p, k) => k == 'voor' ? hoogteVan(p, k) : p.hk?.k == k ? p.hk : p.hk = { k, ...hoogteVan(p, k) }, topVan = (L, kant = 'voor') => { const H = L.map(p => kaartVan(p, kant)); return (x, y) => { let h = -1e9; for (const p of H) { const i = Math.round(x / K.cell) - p.o[0], j = Math.round(y / K.cell) - p.o[1]; if (i >= 0 && j >= 0 && i < p.n[0] && j < p.n[1]) h = Math.max(h, p.h[j * p.n[0] + i]) } return h } };
function hecht(o, eigen) { // een uiteinde dat net naast iets stopt, loopt door tot erin. Een bijna gesloten lijn sluit
  const P = o.pts.slice(), n = P.length, eind = (p, erbij) => { const r = o.set.size * (p[3] ?? 1); if (eigen(p[0], p[1]) > -1e8) return; for (let d = K.cell; d < r + Math.max(r * .7, .035); d += K.cell) for (let j = 0; j < 24; j++) { const c = Math.cos(j * .2618), s = Math.sin(j * .2618); if (eigen(p[0] + c * d, p[1] + s * d) > -1e8) { const l = d + r * .6; if (d > r * .4) erbij([p[0] + c * l, p[1] + s * l, p[2], p[3]]); return } } };
  eind(o.pts[0], q => P.unshift(q)); if (n > 1) eind(o.pts[n - 1], q => P.push(q)); const a = o.pts[0], b = o.pts[n - 1], g = hyp(a[0] - b[0], a[1] - b[1]); let l = 0; for (let i = 1; i < n; i++) l += hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
  if (P.length == n && l > o.set.size * 10 && g < o.set.size * 2.7) P.push(a); return P;
}
function legOp(o, eigen, lager) { // leg een streek op wat er al ligt: eigen = hoogte van deze laag, lager = hoogte van de lagen eronder. Het scherm gebruikt dit ook voor het voorproefje
  const los = o.stapel == 'los', smelt = o.stapel == 'samen', dk = Math.min(.3, o.set.size), d = smelt ? 0 : dk * (los ? .3 : .35), P = smelt && o.vul == 'lijn' && !o.dicht ? hecht(o, eigen) : o.pts;
  const zink = h => { if (h < -1e8) return h; const q = Math.max(0, Math.min(1, (h / dk - 1.15) / 1.1)); return (h - dk * .38) * q * q * (3 - 2 * q) }; // even dik als wat er ligt? dan op gelijke hoogte, zodat het echt één wordt. Op iets veel dikkers komt de streek erbovenop
  const top = o.stapel == 'druk' ? eigen : smelt ? (x, y) => Math.max(zink(eigen(x, y)), lager(x, y) + dk * .3) : (x, y) => Math.max(eigen(x, y), lager(x, y)), z0 = (h, a) => h < -1e8 ? a : smelt ? Math.max(0, h) : h + d;
  if (o.vul != 'lijn' && o.vorm != 'lijn') { const H = [], c = [0, 1].map(a => P.reduce((s, p) => s + p[a], 0) / P.length), st = Math.max(1, P.length >> 6); let hl = -1e9; for (let i = 0; i < P.length; i += st) for (const t of [0, .5, .85]) { const x = P[i][0] + (c[0] - P[i][0]) * t, y = P[i][1] + (c[1] - P[i][1]) * t, h = eigen(x, y); if (h > -1e8) H.push(h); hl = Math.max(hl, lager(x, y)) } H.sort((a, b) => a - b); let z = H.length ? z0(los ? H[H.length - 1] : smelt ? zink(H[H.length >> 1]) : H[H.length >> 1], 0) : 0; if (o.stapel != 'druk' && hl > -1e8) z = Math.max(z, hl + dk * .3); return { ...o, pts: P.map(p => [p[0], p[1], z, p[3]]) } }
  const Q = [], n = P.length + (o.dicht ? 1 : 0); for (let i = 0; i < n; i++) { const p = P[i % P.length]; if (i) { const a = P[i - 1], k = Math.min(200, Math.floor(hyp(p[0] - a[0], p[1] - a[1]) / .05)); for (let j = 1; j < k; j++) { const t = j / k; Q.push([a[0] + (p[0] - a[0]) * t, a[1] + (p[1] - a[1]) * t, 0, a[3] + (p[3] - a[3]) * t]) } } if (i < P.length) Q.push([p[0], p[1], 0, p[3]]) }
  let z = null; for (const q of Q) { const h = top(q[0], q[1]); if (h > -1e8) { z = z0(h, 0); break } } if (o.stapel != 'druk') { const h = top(Q[0][0], Q[0][1]); z = z0(h, 0) } z ??= 0; for (const q of Q) { const h = top(q[0], q[1]), w = z0(h, smelt ? 0 : z); z += (w - z) * .6; q[2] = z } return { ...o, pts: Q };
}
function trossen(m, Ts) { // spiegelkopieën die elkaar niet raken worden aparte delen, dat scheelt veel geheugen
  const B = Ts.map(T => vlakken_(m, T, K.cell)), G = []; B.forEach((b, i) => { let g = { b, t: [Ts[i]] }; for (let k = G.length; k--;) { const h = G[k]; if (h.b[0] <= g.b[2] && g.b[0] <= h.b[2] && h.b[1] <= g.b[3] && g.b[1] <= h.b[3]) { g = { b: samen(g.b, h.b), t: [...h.t, ...g.t] }; G.splice(k, 1); k = G.length } } G.push(g) }); return G.map(g => g.t);
}
function voegToe(L, o, Ts = [EEN]) { // oude delen in, nieuwe delen uit
  const laag = o.laag || 1, kant = o.kant || 'voor', hier = p => p.laag == laag; if (o.leg) o = legOp(o, topVan(L.filter(hier), kant), topVan(L.filter(p => !hier(p) && (!o.onder || o.onder.includes(p.laag))), kant)); else if (o.plak != null) { const top = topVan(L); o = { ...o, pts: o.pts.map(p => { const h = top(p[0], p[1]); return [p[0], p[1], (h > -1e8 ? h : 0) + o.plak, p[3]] }) } }
  if (o.leg && o.stapel == 'samen' && !BR[o.pen].vlak) o = { ...o, set: { ...o.set, k: Math.min(.1, o.set.k + o.set.size * .25) } };
  const st = streekUit(o), rnd = randVanSt(st), m = kaarten(st), eind = p => p.o.map((v, a) => v + p.n[a]);
  if (o.stapel == 'snij') { const F = Ts.map(T => vlakken_(m, T, K.cell)).reduce(samen); return L.map(p => { if (!hier(p)) return p;
    if (kant == 'voor') { if (F[0] >= p.o[0] + p.n[0] || F[2] < p.o[0] || F[1] >= p.o[1] + p.n[1] || F[3] < p.o[1]) return p; const v = [F[0], F[1], F[2] + 1, F[3] + 1], q = neemOver(p, p.o, eind(p), v), r = snij(q, st, m, Ts, q); if (!r) { geefTerug(); return p } return werkBij(q, p, [r[1][0], r[1][1], r[1][2] + 1, r[1][3] + 1]) }
    const q = naarKant(p, kant, ['f']), r = snij(q, st, m, Ts, q); if (!r) return p; const v = r[1], b = [[v[0], v[2]], [v[1], v[3]], [q.o[2], q.o[2] + q.n[2]]], w = [0, 0, 0]; ['R', 'U', 'N'].forEach((k, i) => { const [a, s] = KANT[kant][k]; w[a] = s > 0 ? b[i] : [-b[i][1], -b[i][0]] }); const W = [w[0][0], w[1][0], w[0][1] + 1, w[1][1] + 1], f = naarWereld(r[0], kant, ['f']).f, n = neemOver(p, p.o, eind(p), W); n.f = f; return werkBij(n, p, W) }).filter(p => p.nq) }
  const R = o.rand && o.vul != 'lijn' ? randVan(o) : null, mr = R && kaarten(R), G = []; for (const T of trossen(R ? mr : m, Ts)) { let P = raster(st, m, T); if (R) { const Q = raster(R, mr, T); P = P && Q ? merge(P, Q, .012, 0) : P || Q } if (P) { G.push(P); if (o.beide) G.push(kantel(P, [[0, 1], [1, 1], [2, -1]])) } }
  for (let P of G) { P = naarWereld(P, kant); P.laag = laag;
    if (o.stapel == 'druk') { L = L.map(p => { if (!hier(p) || !vak(p, P)) return p; const q = neemOver(p, p.o, eind(p), vakVan(P)); if (cut(q, P, q)) return werkBij(q, p, vakVan(P)); geefTerug(); return p }).filter(p => p.nq); continue }
    const raak = o.stapel == 'los' ? [] : L.filter(p => hier(p) && touches(p, P)); if (!raak.length) { L = [...L, werkBij(P)]; continue }
    raak.sort((a, b) => b.f.length - a.f.length); { const lo = [...P.o], hi = eind(P); for (let i = 0; i < raak.length;) { const q = raak[i], l = lo.map((v, a) => Math.min(v, q.o[a])), h = hi.map((v, a) => Math.max(v, q.o[a] + q.n[a])); if ((h[0] - l[0]) * (h[1] - l[1]) * (h[2] - l[2]) > K.max) raak.splice(i, 1); else { for (let a = 0; a < 3; a++) { lo[a] = l[a]; hi[a] = h[a] } i++ } } } // te groot om te smelten? dan ligt de streek er gewoon tegenaan
    if (!raak.length) { L = [...L, werkBij(P)]; continue } const basis = raak[0], alle = [P, ...raak.slice(1)], v = alle.map(vakVan).reduce(samen), A = neemOver(basis, [0, 1, 2].map(a => Math.min(...alle.map(q => q.o[a]))), [0, 1, 2].map(a => Math.max(...alle.map(q => q.o[a] + q.n[a]))), v); for (const q of raak.slice(1)) merge(A, q, 0, 0, A); merge(A, P, o.set.k, o.set.size * .12, A, rnd, st.sw[0]); L = [...L.filter(p => !raak.includes(p)), werkBij(A, basis, v)] }
  return L;
}
function randVan(o) { // een lijn langs de omtrek van een gevuld vlak
  const s = { ...o.set, size: Math.max(.02, o.rand), bol: 1, begin: 'rond', einde: 'rond' }; return streekUit({ ...o, vul: 'lijn', vorm: 'vrij', dicht: true, kleur: o.kleur2, set: s, rand: 0 });
}
const verplaats = (p, d) => { const q = schuif(p, d); rels.push({ a: p, b: q }); slaap(p); return q }, eigenKopie = p => { const q = { ...p }; for (const k of VEL) q[k] = p[k].slice(); return q };
const schuif = (p, d) => ({ ...p, id: ids++, o: p.o.map((v, a) => v + d[a]), off: p.off.map((v, a) => v + d[a]), bron: p.bron && { ...p.bron, plek: p.bron.plek.map((v, a) => v + d[a] * K.cell) }, lo: p.lo.map((v, a) => v + d[a] * K.cell), hi: p.hi.map((v, a) => v + d[a] * K.cell), hm: d[2] ? p.hm.map(h => h + d[2] * K.cell) : p.hm, hk: null });
const grensK = (p, k) => { const a = naarK(k, p.lo), b = naarK(k, p.hi); return { lo: a.map((v, i) => Math.min(v, b[i])), hi: a.map((v, i) => Math.max(v, b[i])) } }, opElkaar = (p, q, k) => { const a = grensK(p, k), b = grensK(q, k); return [0, 1].every(i => a.lo[i] < b.hi[i] && b.lo[i] < a.hi[i]) }, inK = (p, k, z) => vecK(k, [0, 0, Math.round(z / K.cell)]);
function spiegelT(sp) { // kopieën rond het midden: 'x', 'y', 'xy' of [aantal, ook spiegelen]
  const m = (a, b, c, d) => ({ a, b, c, d, x: 0, y: 0 }); if (sp == 'x') return [EEN, m(-1, 0, 0, 1)]; if (sp == 'y') return [EEN, m(1, 0, 0, -1)]; if (sp == 'xy') return [EEN, m(-1, 0, 0, 1), m(1, 0, 0, -1), m(-1, 0, 0, -1)]; if (!sp) return [EEN];
  const L = []; for (let k = 0; k < sp[0]; k++) { const q = k / sp[0] * 2 * Math.PI, c = Math.cos(q), s = Math.sin(q); L.push(m(c, s, -s, c)); if (sp[1]) L.push(m(-c, -s, -s, c)) } return L;
}
function bouw(stappen, dx = 0, dy = 0) { // een reeks streken; groep: 1 begint een nieuw blokje dat apart blijft
  let af = [], L = []; for (const s of stappen) { if (s.groep) { af = [...af, ...L]; L = [] } L = voegToe(L, s, spiegelT(s.sp).map(t => ({ ...t, x: t.x + dx, y: t.y + dy }))) } return [...af, ...L];
}
// ---------- geschiedenis: van elk vorig deel blijft alleen het stukje over dat veranderde ----------
const VEL = ['f', 'c', 'c2', 'cm'];
function hap(p, vuil) { // het veranderde stuk uit deel p
  const x0 = Math.max(0, vuil[0] - 1 - p.o[0]), y0 = Math.max(0, vuil[1] - 1 - p.o[1]), x1 = Math.min(p.n[0], vuil[2] + 2 - p.o[0]), y1 = Math.min(p.n[1], vuil[3] + 2 - p.o[1]), w = Math.max(0, x1 - x0), h = Math.max(0, y1 - y0), r = { x0, y0, w, h };
  for (const k of VEL) { const A = p[k], B = r[k] = new A.constructor(w * h * p.n[2]); let j = 0; for (let z = 0; z < p.n[2]; z++) for (let y = 0; y < h; y++, j += w) { const i = (z * p.n[1] + y + y0) * p.n[0] + x0; B.set(A.subarray(i, i + w), j) } } r.b = r.f.byteLength * 1.75; return r;
}
function wek(a, b, h) { // maak deel a weer heel vanuit deel b en de bewaarde hap
  if (!h) { for (const k of VEL) a[k] = b[k]; return } const zelfde = a.o.every((v, i) => v == b.o[i] && a.n[i] == b.n[i]), N = a.n[0] * a.n[1] * a.n[2], lo = a.o.map((v, i) => Math.max(v, b.o[i])), hi = a.o.map((v, i) => Math.min(v + a.n[i], b.o[i] + b.n[i])), w = hi[0] - lo[0];
  for (const k of VEL) { const B = b[k]; let A = B; if (!zelfde) { A = new B.constructor(N); if (k == 'f') A.fill(band()); if (k == 'cm') A.fill(255); for (let z = lo[2]; z < hi[2]; z++) for (let y = lo[1]; y < hi[1]; y++) { const i = ((z - b.o[2]) * b.n[1] + y - b.o[1]) * b.n[0] + lo[0] - b.o[0]; A.set(B.subarray(i, i + w), ((z - a.o[2]) * a.n[1] + y - a.o[1]) * a.n[0] + lo[0] - a.o[0]) } }
    let j = 0; for (let z = 0; z < a.n[2]; z++) for (let y = 0; y < h.h; y++, j += h.w) A.set(h[k].subarray(j, j + h.w), (z * a.n[1] + y + h.y0) * a.n[0] + h.x0); a[k] = A }
}
const slaap = p => { for (const k of VEL) p[k] = null };
function terug_() { const e = undoL.pop(), c = K.cell; for (const r of [...e.rel].reverse()) { r.pb = r.pa && hap(r.b, r.vuil); wek(r.a, r.b, r.pa); slaap(r.b) } redoL.push({ L: parts, rel: e.rel, cell: c, x: lagen_ }); zetLagen(e.x); parts = e.L; K.cell = e.cell; if (c != K.cell) hoogteWeg.clear() }
function opnieuw_() { const e = redoL.pop(), c = K.cell; for (const r of e.rel) { wek(r.b, r.a, r.pb); r.pb = null; slaap(r.a) } undoL.push({ L: parts, rel: e.rel, cell: c, x: lagen_ }); zetLagen(e.x); parts = e.L; K.cell = e.cell; if (c != K.cell) hoogteWeg.clear() }
const zetLagen = x => { lagen_ = x; if (x) extra_ = { ...extra_, ...x } };
let door_ = false; // true = hoort bij de vorige stap, zoals wanneer je een schuif van de tekst versleept
let ruimte = 2.4e8; // hoeveel geheugen de geschiedenis mag gebruiken
function doe(fn, extra, cell = K.cell, x) { // x = de nieuwe lijst met lagen, als die mee verandert
  rels = []; let n, oud = parts; const klaar = x => meldStand(typeof x == 'function' ? x() : x); for (;;) try { n = fn(); break } catch (e) { while (rels.length) geefTerug(); const groot = /groot|alloc|memory|length/i.test(e.message);
    if (groot && K.cell < .03) try { vergrof(Math.min(2.2, Math.max(1.2, (e.keer || 1) * 1.04))); continue } catch { } // te veel cellen: zet alles op een grover raster en probeer opnieuw
    parts = oud; K.cell = cell; hoogteWeg.clear(); stuur({ t: 'fout', groot, tekst: String(e.stack || e).slice(0, 500), nr: extra?.nr }); return } if (!n) { while (rels.length) geefTerug(); if (K.cell != cell) { parts = oud; K.cell = cell; hoogteWeg.clear() } return klaar(extra) }
  const grof = oud.length && K.cell > cell * 1.01; const vorig = undoL[undoL.length - 1]; if (extra?.beurt && vorig?.beurt == extra.beurt && vorig.cell == cell) vorig.rel.push(...rels); else if (!door_ || !vorig || vorig.rel.length) undoL.push({ L: oud, rel: rels, cell, x: lagen_, beurt: extra?.beurt }); door_ = false; rels = []; redoL = []; parts = n; if (x) { lagen_ = x; extra_ = { ...extra_, ...x } } let b = 0; const gezien = new Set(parts.map(p => p.f)); for (let i = undoL.length; i--;) { const e = undoL[i]; for (const r of e.rel) b += r.pa?.b || 0; for (const p of e.L) if (p.f && !gezien.has(p.f)) { gezien.add(p.f); b += p.f.byteLength * 1.75 } if (b > ruimte || undoL.length - i > 100) { undoL.splice(0, i); break } }
  klaar(extra); bewaarStraks(); if (grof && !extra?.leeg && !extra?.geopend && !extra?.fijn) stuur({ t: 'zeg', tekst: 'Je tekening is groot. Ik werk nu iets grover verder, zodat alles past. Met terug wordt ze weer fijn.' });
}
function vergrof(k) { const naar = K.cell * k, N = parts.map(p => ({ ...grover(p, naar), id: p.id })); K.cell = naar; parts = N.map((p, i) => { const id = p.id, q = werkBij(p); q.id = id; q.bron = parts[i].bron; return q }); hoogteWeg.clear() }
// ---------- stand van zaken naar het scherm ----------
const BUF = ['P', 'N', 'C', 'M', 'k1', 'k2', 'm1', 'm2', 'sc', 'sf', 'I'], buffers = r => BUF.map(k => r[k]).filter(a => a.byteLength).map(a => a.buffer);
function meldStand(extra = {}) {
  const nodig = new Set(), tel = L => { for (const p of L) for (const t of p.t.values()) nodig.add(t.id) }; tel(parts); undoL.forEach(e => tel(e.L)); redoL.forEach(e => tel(e.L)); const weg = []; for (const i of verstuurd) if (!nodig.has(i)) { weg.push(i); verstuurd.delete(i) }
  const nieuw = [], over = []; for (const p of parts) for (const t of p.t.values()) if (!verstuurd.has(t.id) && t.r) { verstuurd.add(t.id); nieuw.push({ id: t.id, lo: t.lo, hi: t.hi, r: t.r }); over.push(...buffers(t.r)); t.r = null }
  stuur({ t: 'stand', kant: kant_, cell: K.cell, nieuw, weg, terug: undoL.length, opnieuw: redoL.length, delen: parts.map(p => ({ id: p.id, laag: p.laag, o: p.o, n: p.n, off: p.off, lo: p.lo, hi: p.hi, nq: p.nq, hm: hoogteWeg.has(p.id + kant_) ? null : kaartVan(p, kant_), t: [...p.t.values()].map(t => t.id), kop: { pen: K.sw[p.kop].br, kleur: K.sw[p.kop].hex }, bron: p.bron })), ...extra }, over);
  hoogteWeg.clear(); for (const p of parts) hoogteWeg.add(p.id + kant_);
}
// ---------- tekst: blijft aanpasbaar zolang je er niets aan vast smelt ----------
const inkorten = (S, f) => f == 1 ? S : S.map(o => o.vul == 'lijn' ? { ...o, set: { ...o.set, lang: (o.set.lang ?? 1) * f } } : o);
function zonderKruimels(p) { // een punt die dunner wordt dan een cel valt uiteen in losse stipjes: die haal ik weg
  const [a, b, c] = p.n, sl = a * b, M = new Int32Array(sl), V = [0], Q = []; for (let i = 0; i < p.f.length; i++) if (p.f[i] < 0) M[i % sl] = -1;
  for (let i = 0; i < sl; i++) if (M[i] == -1) { const n = V.length; let v = 0; Q.push(i); M[i] = n; while (Q.length) { const j = Q.pop(), x = j % a; v++; for (let dy = -a; dy <= a; dy += a) for (let dx = -1; dx <= 1; dx++) { const k = j + dy + dx; if (k >= 0 && k < sl && x + dx >= 0 && x + dx < a && M[k] == -1) { M[k] = n; Q.push(k) } } } V.push(v) }
  const top = Math.min(.004 / K.cell ** 2, Math.max(...V) * .02), B = band(); if (V.slice(1).some(v => v < top)) for (let i = 0; i < sl; i++) if (M[i] && V[M[i]] < top) for (let j = i; j < p.f.length; j += sl) if (p.f[j] < 0) p.f[j] = Math.max(K.cell * .5, Math.min(B, -p.f[j])); return p;
}
function woordVorm(S, snel) { let A = null; for (const o of S) { const st = streekUit(o), P = raster(st, kaarten(st, snel)); if (P) A = A ? merge(A, P, o.set.k, o.set.size * .12, null, randVanSt(st), st.sw[0]) : P } return A }
function meetWoord(S, loops) { // hoe goed lees je het woord in dit penseel, gemeten van voren
  const L = masker(loops, K.cell, 4), A = woordVorm(S, true), R = new Uint8Array(L.w * L.h); if (!A) return [0, 0, 0]; const [a, b, c] = A.n; for (let y = 0; y < b; y++) for (let x = 0; x < a; x++) { const X = x + A.o[0] - L.o[0], Y = y + A.o[1] - L.o[1]; if (X < 0 || Y < 0 || X >= L.w || Y >= L.h) continue; for (let z = 0, i = y * a + x; z < c; z++, i += a * b) if (A.f[i] < 0) { R[Y * L.w + X] = 1; break } } return leesScore(R, L.m, L.w, L.h);
}
let leesMaat = 1; // tijdens het slepen van een schuif geldt de laatste meting
function leesbaar(S, loops) { S = S.filter(o => !o.bij); // zoek de langste uitlopers waarbij je de letters nog leest. Meten gebeurt grof, dat is snel
  if (!S.some(o => o.vul == 'lijn' && sier(BR[o.pen]))) return 1; const c0 = K.cell; K.cell = Math.max(c0, .012); let best = [.1, -9]; try { for (const f of [1, .75, .55, .4, .28, .18, .1]) { const s = meetWoord(inkorten(S, f), loops); if (leest(s)) return f; const w = Math.min(s[0], .8) - Math.max(0, s[1] - .3) + Math.min(s[2], .4); if (w > best[1]) best = [f, w] } } finally { K.cell = c0 } return best[0];
}
// ---------- bewaren in de browser ----------
const db = () => new Promise((r, x) => { const q = indexedDB.open('kneed', 2); q.onupgradeneeded = () => { if (!q.result.objectStoreNames.contains('t')) q.result.createObjectStore('t') }; q.onsuccess = () => r(q.result); q.onerror = () => x(q.error); q.onblocked = () => x() });
const bak = async v => { const d = await db(); try { return await new Promise((r, x) => { const q = v ? d.transaction('t', 'readwrite').objectStore('t').put(v, 'laatst3') : d.transaction('t').objectStore('t').get('laatst3'); q.onsuccess = () => r(q.result); q.onerror = () => x(q.error) }) } finally { d.close() } };
let klok = 0; const bewaarNu = async () => { clearTimeout(klok); klok = 0; try { await bak(await pack(parts, extra_)) } catch { } }, bewaarStraks = () => { clearTimeout(klok); klok = setTimeout(bewaarNu, 3000) };
async function laad(blob) { const r = await unpack(blob); return { extra: r.extra, delen: r.parts.map(p => { const b = p.bron, q = werkBij(p); q.bron = Array.isArray(b?.plek) ? b : null; return q }).filter(p => p.nq) } }
const zoek = id => parts.find(p => p.id == id), zicht = weg => parts.filter(p => !weg?.includes(p.laag));
function bedekt(A, B, kant) { // hoeveel steekt A boven B uit op de plekken waar ze elkaar overlappen
  const a = topVan(A, kant), b = topVan(B, kant); let d = -1e9; for (const p of B) { const H = kaartVan(p, kant); for (let j = 0; j < H.n[1]; j += 2) for (let i = 0; i < H.n[0]; i += 2) if (H.h[j * H.n[0] + i] > -1e8) { const x = (H.o[0] + i) * K.cell, y = (H.o[1] + j) * K.cell, h = a(x, y); if (h > -1e8) d = Math.max(d, h - b(x, y)) } } return d;
}
function pipet(L, x, y, kant) { // penseel en kleur van wat je op deze plek ziet
  let top = -1e8, d = null; for (const p of L) { const h = topVan([p], kant)(x, y); if (h <= top) continue; top = h; const w = vecK(kant, [x, y, h - K.cell * .5]).map((v, a) => v / K.cell - p.o[a]); labels(p, ...w); d = K.sw[LL[0]] } return d && { pen: d.br, kleur: d.hex };
}
let kies_ = 0; const metKies = () => ({ kies: kies_ });
const BIJ = {
  async start({ cell, geheugen }) { K.cell = cell || K.cell; ruimte = geheugen || ruimte; K.max = ruimte > 4e8 ? 6e7 : 3e7; const c0 = K.cell; let oud = null; try { const b = await bak(); if (b) oud = await laad(b) } catch { } try { parts = oud ? oud.delen : [] } catch { parts = [] } if (!parts.length) K.cell = c0; meldStand({ begin: 1, eerste: !oud, extra: oud?.extra }) },
  extra({ extra }) { extra_ = extra; lagen_ = { lagen: extra.lagen, laag: extra.laag }; bewaarStraks() }, bewaarnu() { if (klok) bewaarNu() },
  cel({ cell }) { // fijnheid: een leeg vel neemt ze meteen over, een tekening wordt omgerekend zover het geheugen reikt
    if (!parts.length) { K.cell = cell; return meldStand() } doe(() => { const N = parts.reduce((s, p) => s + p.n[0] * p.n[1] * p.n[2], 0), naar = Math.max(cell, K.cell * Math.cbrt(N / (K.max * .8))); if (Math.abs(naar / K.cell - 1) < .02) return null; vergrof(naar / K.cell); return parts }, { fijn: 1 });
  },
  kant({ kant }) { kant_ = kant; hoogteWeg.clear(); meldStand() },
  streek({ o, Ts, nr }) { doe(() => { const n = voegToe(parts, o, Ts); return n.length == parts.length && n.every((p, i) => p == parts[i]) ? null : n }, { nr }) },
  bouw({ stappen, x, y, laag, onder, kant = 'voor', diepte }) { doe(() => { const L = bouw(stappen, x, y); if (!L.length) return null; let A = L[0]; if (L.length > 1) { for (const q of L.slice(1)) A = merge(A, q, 0); A = werkBij({ ...A, off: null }) } if (kant != 'voor') A = werkBij({ ...naarWereld(A, kant), off: null }); let z = diepte; if (z == null) { z = 0; for (const p of parts) if ((!onder || onder.includes(p.laag)) && opElkaar(A, p, kant)) z = Math.max(z, grensK(p, kant).hi[2]) } A = schuif(A, inK(A, kant, z)); A.laag = laag || 1; kies_ = A.id; return [...parts, A] }, metKies) },
  tekst({ id, stappen, loops, bron, x, y, laag, onder, kant = 'voor', diepte, door }) { door_ = !!door && !!zoek(id); const t0 = performance.now(); let maat = 1; doe(() => { // zet het woord neer, of vervang het door de nieuwe versie
    maat = door == 1 && zoek(id) ? leesMaat : leesMaat = leesbaar(stappen, loops); let A = woordVorm(inkorten(stappen, maat * (bron.v?.sier ?? 100) / 100)); if (!A) return null; A = werkBij(naarWereld(zonderKruimels(A), kant)); const p = zoek(id); let d;
    if (p?.bron) d = p.bron.plek.map(v => Math.round(v / K.cell)); else { let z = diepte; A = schuif(A, vecK(kant, [Math.round(x / K.cell), Math.round(y / K.cell), 0])); d = vecK(kant, [Math.round(x / K.cell), Math.round(y / K.cell), 0]); if (z == null) { z = 0; for (const q of parts) if ((!onder || onder.includes(q.laag)) && opElkaar(A, q, kant)) z = Math.max(z, grensK(q, kant).hi[2]) } A = schuif(A, d.map(v => -v)); d = d.map((v, a) => v + inK(A, kant, z)[a]) }
    A.bron = { ...bron, kant, plek: [0, 0, 0] }; A = schuif(A, d); A.laag = p?.laag || laag || 1; kies_ = A.id; return p ? parts.map(k => k == p ? A : k) : [...parts, A] }, () => ({ kies: kies_, tekst: 1, sier: maat, ms: performance.now() - t0 })); door_ = false },
  kneed({ S, m, Ts, laag, kneed, beurt }) { // één greep mag in stukjes komen: dezelfde beurt blijft één stap terug
    doe(() => { let raak = false; const L = parts.map(p => { if (p.laag != laag) return p; const V = Ts.map(T => kneVak(p, S, m, T)).filter(Boolean); if (!V.length) return p; const mix = (k, f) => [0, 1, 2].map(a => f(...V.map(v => v[k][a]))), lo = mix('lo', Math.min), hi = mix('hi', Math.max), v = [lo[0], lo[1], hi[0], hi[1]], q = neemOver(p, lo, hi, v), U = Ts.map(T => vervorm(q, S, m, T)).filter(Boolean); if (!U.length) { geefTerug(); return p } raak = true; return werkBij(q, p, v) }).filter(p => p.nq); return raak ? L : null }, { kneed, beurt });
  },
  schuif({ id, d, ook = [] }) { doe(() => { const p = zoek(id); if (!p) return null; const q = verplaats(p, d); kies_ = q.id; return parts.map(k => k == p ? q : ook.includes(k.id) ? verplaats(k, d) : k) }, metKies) },
  deel({ id, wat, pen, kleur, laag, onder, kant = 'voor', z }) { doe(() => { const p = zoek(id); if (!p) return null; let q; kies_ = id;
    if (wat == 'weg') { kies_ = 0; return parts.filter(k => k != p) }
    if (wat == 'kopie') { q = schuif(eigenKopie(p), vecK(kant, [.2, -.2, .06].map(v => Math.round(v / K.cell)))); kies_ = q.id; return [...parts, q] }
    if (wat == 'laag') { if (p.laag == laag) return null; const o = parts.filter(k => k != p && k.laag != laag && onder.includes(k.laag) && opElkaar(k, p, kant)); q = verplaats(p, inK(p, kant, o.length ? Math.max(...o.map(k => grensK(k, kant).hi[2])) - grensK(p, kant).lo[2] - .02 : 0)); q.laag = laag; kies_ = q.id; return parts.map(k => k == p ? q : k) }
    if (wat == 'voor' || wat == 'achter') { const o = parts.filter(k => k != p && opElkaar(k, p, kant)), g = grensK(p, kant); if (!o.length) return null; q = verplaats(p, inK(p, kant, wat == 'voor' ? Math.max(...o.map(k => grensK(k, kant).hi[2])) - g.lo[2] - .02 : Math.min(...o.map(k => grensK(k, kant).lo[2])) - g.hi[2] + .02)); kies_ = q.id; return parts.map(k => k == p ? q : k) }
    if (wat == 'diepte') { const g = grensK(p, kant), d = z - (g.lo[2] + g.hi[2]) / 2; if (Math.abs(d) < K.cell / 2) return null; q = verplaats(p, inK(p, kant, d)); kies_ = q.id; return parts.map(k => k == p ? q : k) }
    if (wat == 'smelt') { const raak = parts.filter(k => k != p && k.laag == p.laag && touches(k, p)); if (!raak.length) { stuur({ t: 'zeg', tekst: 'Dit deel raakt niets anders op deze laag.' }); return null } let A = p; for (const k of raak) A = merge(A, k, .05); q = werkBij({ ...A, off: null }); kies_ = q.id; return [...parts.filter(k => k != p && !raak.includes(k)), q] }
    if (wat == 'verf') { const van = p.kop, naar = swatch(kleur, pen, false, K.sw[van]?.m); if (van == naar) return null; const c = p.c.slice(), c2 = p.c2.slice(); for (let i = 0; i < c.length; i++) { if (c[i] == van) c[i] = naar; if (c2[i] == van) c2[i] = naar } q = werkBij({ ...p, f: p.f.slice(), cm: p.cm.slice(), c, c2 }); kies_ = q.id; return parts.map(k => k == p ? q : k) }
    const h = wat == 'links' ? .2618 : wat == 'rechts' ? -.2618 : 0, c = Math.cos(h), s = Math.sin(h), I = wat == 'spiegel' ? -1 : 1, rek = wat == 'dikker' ? 1.25 : wat == 'platter' ? .8 : 1, Kd = [vecK(kant, [c * I, s, 0]), vecK(kant, [-s, c, 0]), vecK(kant, [0, 0, 1])], M = [0, 1, 2].map(a => { const e = naarK(kant, [0, 1, 2].map(i => +(i == a))); return [0, 1, 2].map(i => Kd[0][i] * e[0] + Kd[1][i] * e[1] + Kd[2][i] * e[2]) }), S = [1, 1, 1]; S[KANT[kant].N[0]] = rek; q = werkBij({ ...xform(p, M, wat == 'groter' ? 1.2 : wat == 'kleiner' ? 1 / 1.2 : 1, p.lo.map((v, a) => (v + p.hi[a]) / 2), S), laag: p.laag }); kies_ = q.id; return parts.map(k => k == p ? q : k) }, metKies) },
  lagen({ x, weg, samen: s, kopie, spring, kant = 'voor' }) { doe(() => { let L = parts.slice(); // elke verandering aan de lagen is een stap die je kunt terugdraaien
    if (weg) L = L.filter(p => !weg.includes(p.laag));
    if (s) L = L.map(p => { if (!s.van.includes(p.laag)) return p; const q = verplaats(p, [0, 0, 0]); q.laag = s.naar; return q });
    if (kopie) for (const [a, b] of kopie) for (const p of parts) if (p.laag == a) { const q = schuif(eigenKopie(p), vecK(kant, [.2, -.2, .06].map(v => Math.round(v / K.cell)))); q.laag = b; L.push(q) }
    if (spring) { const A = L.filter(p => spring.laag.includes(p.laag)), B = L.filter(p => spring.over.includes(p.laag)), d = spring.op ? bedekt(B, A, kant) : bedekt(A, B, kant); if (d > -.005) { const v = inK(null, kant, (d + .02) * (spring.op ? 1 : -1)); L = L.map(p => A.includes(p) ? verplaats(p, v) : p) } }
    return L }, {}, K.cell, x) },
  terug() { if (undoL.length) { terug_(); meldStand({ lagen: lagen_ }); bewaarStraks() } }, opnieuw() { if (redoL.length) { opnieuw_(); meldStand({ lagen: lagen_ }); bewaarStraks() } },
  nieuw({ cell }) { const c0 = K.cell; doe(() => { if (!parts.length) return null; if (cell) K.cell = cell; return [] }, { leeg: 1 }, c0) },
  voorbeeld({ stappen }) { doe(() => bouw(stappen), { geopend: 1 }) },
  async open({ blob }) { const c0 = K.cell; try { const r = await laad(blob); doe(() => r.delen, { geopend: 1, extra: r.extra }, c0) } catch { K.cell = c0; stuur({ t: 'zeg', tekst: 'Dit is geen tekening van Kneed.' }) } },
  async geef({ wat, vraag, mm, lig, weg, x, y, kant }) { let d = null; const L = zicht(weg), heel = () => L.map(p => mesh(p)); try { if (wat == 'pipet') d = pipet(L, x, y, kant); else if (wat == 'obj') { const o = toOBJ(heel(), 'kneed'); d = zip([['kneed.obj', o.obj], ['kneed.mtl', o.mtl]]) } else if (wat == 'glb') d = new Blob([toGLB(heel())]); else if (wat == 'stl') { const s = toSTL(heel(), mm, lig); d = { blob: new Blob([s.data]), maat: s.maat } } else if (wat == 'kneed') d = await pack(parts, extra_); else if (wat == 'info') { const Q = L.slice(); let n = 0; while (Q.length) { n++; const q = [Q.pop()]; while (q.length) { const a = q.pop(); for (let i = Q.length; i--;) if (touches(Q[i], a)) q.push(...Q.splice(i, 1)) } } d = { delen: L.length, vlakken: L.reduce((a, p) => a + p.nq, 0), stukken: n } } } catch (e) { stuur({ t: 'fout', groot: 1, tekst: String(e.stack || e).slice(0, 400) }) } stuur({ t: 'antwoord', vraag, d }) },
  proef({ o, stappen, cell, nr }) { // voorproefje op grove maat, blijft buiten de tekening
    const c0 = K.cell, t = performance.now(); let G = []; if (K.sw.length > 180) { K.sw.length = K.mats.length = 0; K.swKey = {}; K.matKey = {} } K.cell = cell; rels = []; try { if (stappen) G = bouw(stappen).flatMap(p => [...p.t.values()]); else { const st = { ...streekUit(o), door: false }; let q = raster(st, kaarten(st, true)); if (o.rand && o.vul != 'lijn') { const R = randVan(o), w = raster(R, kaarten(R, true)); q = q && w ? merge(q, w, .012, 0) : q || w } if (q) G = [mesh(q)] } } catch { } K.cell = c0; rels = []; stuur({ t: 'proef', nr, G: G.map(g => ({ lo: g.lo, hi: g.hi, r: g.r })), ms: performance.now() - t }, G.flatMap(g => buffers(g.r))) },
};
if (zelf) zelf.onmessage = e => BIJ[e.data.t](e.data);

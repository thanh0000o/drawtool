
// ---------- de werker ----------
// Bewaart de tekening als volume en rekent op de achtergrond, zodat het scherm nooit wacht.
// Een deel bestaat uit tegels van TS bij TS cellen. Alleen tegels die een streek raakt worden opnieuw gemaakt.
const TS = 48, stuur = (m, over) => zelf.postMessage(m, over || []); let parts = [], undoL = [], redoL = [], ids = 1, tids = 1, extra_ = {}; const verstuurd = new Set(), hoogteWeg = new Set();
function werkBij(p, basis, vuil) { // geef deel p zijn tegels en hoogtekaart; vuil = [x0, y0, x1, y1] in rastercellen, of niets voor alles
  const cell = K.cell; p.off = basis ? basis.off : p.off || [0, 0, 0]; p.laag ||= basis?.laag || 1; p.id = ids++; p.uit = basis && vuil ? { basis, vuil } : null; const g = p.o.map((v, a) => v - p.off[a]), [nx, ny, nz] = p.n, sl = nx * ny; p.t = new Map(vuil ? basis.t : []); p.hm = new Float32Array(sl).fill(-1e9);
  if (vuil) { const dx = basis.o[0] - p.o[0], dy = basis.o[1] - p.o[1]; for (let y = 0; y < basis.n[1]; y++) p.hm.set(basis.hm.subarray(y * basis.n[0], (y + 1) * basis.n[0]), (y + dy) * nx + dx) }
  const v = vuil ? [Math.max(0, vuil[0] - 3 - p.o[0]), Math.max(0, vuil[1] - 3 - p.o[1]), Math.min(nx, vuil[2] + 4 - p.o[0]), Math.min(ny, vuil[3] + 4 - p.o[1])] : [0, 0, nx, ny], f = p.f;
  for (let y = v[1]; y < v[3]; y++) for (let x = v[0]; x < v[2]; x++) { let h = -1e9; for (let z = nz - 1, i = z * sl + y * nx + x; z >= 0; z--, i -= sl) if (f[i] < 0) { const a = f[i], b = z < nz - 1 ? f[i + sl] : 1; h = (p.o[2] + z + a / (a - b)) * cell; break } p.hm[y * nx + x] = h }
  for (let ty = Math.floor((g[1] + v[1]) / TS), t1 = Math.floor((g[1] + v[3] - 1) / TS); ty <= t1; ty++) for (let tx = Math.floor((g[0] + v[0]) / TS), t2 = Math.floor((g[0] + v[2] - 1) / TS); tx <= t2; tx++) {
    const x0 = tx * TS - g[0], y0 = ty * TS - g[1], m = mesh(p, [x0, y0, x0 + TS, y0 + TS], g), k = tx + ',' + ty; if (m.nq) p.t.set(k, { id: tids++, lo: m.lo, hi: m.hi, tel: m.telling, nq: m.nq, r: m.r }); else p.t.delete(k) }
  const n = {}; p.lo = [1e9, 1e9, 1e9]; p.hi = [-1e9, -1e9, -1e9]; p.nq = 0; for (const t of p.t.values()) { p.nq += t.nq; for (const s in t.tel) n[s] = (n[s] || 0) + t.tel[s]; for (let a = 0; a < 3; a++) { p.lo[a] = Math.min(p.lo[a], t.lo[a] + p.off[a] * cell); p.hi[a] = Math.max(p.hi[a], t.hi[a] + p.off[a] * cell) } }
  const s = Object.keys(n).sort((a, b) => n[b] - n[a]); p.kop = +(s.find(i => !K.sw[i].plat) ?? s[0] ?? 0); return p;
}
const vakVan = q => [q.o[0], q.o[1], q.o[0] + q.n[0], q.o[1] + q.n[1]], samen = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
const topVan = L => (x, y) => { let h = -1e9; for (const p of L) { const i = Math.round(x / K.cell) - p.o[0], j = Math.round(y / K.cell) - p.o[1]; if (i >= 0 && j >= 0 && i < p.n[0] && j < p.n[1]) h = Math.max(h, p.hm[j * p.n[0] + i]) } return h };
function legOp(o, eigen, lager) { // leg een streek op wat er al ligt: eigen = hoogte van deze laag, lager = hoogte van de lagen eronder. Het scherm gebruikt dit ook voor het voorproefje
  const los = o.stapel == 'los', dk = Math.min(.3, o.set.size), d = dk * (los ? .3 : o.stapel == 'druk' ? .35 : -.38), P = o.pts, til = o.stapel == 'samen' ? dk * .68 : 0, top = o.stapel == 'druk' ? eigen : (x, y) => Math.max(eigen(x, y), lager(x, y) + til), z0 = (h, a) => h < -1e8 ? a : o.stapel == 'samen' ? Math.max(0, h + d) : h + d;
  if (o.vul != 'lijn' && o.vorm != 'lijn') { const H = [], c = [0, 1].map(a => P.reduce((s, p) => s + p[a], 0) / P.length), st = Math.max(1, P.length >> 6); let hl = -1e9; for (let i = 0; i < P.length; i += st) for (const t of [0, .5, .85]) { const x = P[i][0] + (c[0] - P[i][0]) * t, y = P[i][1] + (c[1] - P[i][1]) * t, h = eigen(x, y); if (h > -1e8) H.push(h); hl = Math.max(hl, lager(x, y)) } H.sort((a, b) => a - b); let z = H.length ? z0(los ? H[H.length - 1] : H[H.length >> 1], 0) : 0; if (o.stapel != 'druk' && hl > -1e8) z = Math.max(z, hl + dk * .3); return { ...o, pts: P.map(p => [p[0], p[1], z, p[3]]) } }
  const Q = [], n = P.length + (o.dicht ? 1 : 0); for (let i = 0; i < n; i++) { const p = P[i % P.length]; if (i) { const a = P[i - 1], k = Math.min(200, Math.floor(hyp(p[0] - a[0], p[1] - a[1]) / .05)); for (let j = 1; j < k; j++) { const t = j / k; Q.push([a[0] + (p[0] - a[0]) * t, a[1] + (p[1] - a[1]) * t, 0, a[3] + (p[3] - a[3]) * t]) } } if (i < P.length) Q.push([p[0], p[1], 0, p[3]]) }
  let z = null; for (const q of Q) { const h = top(q[0], q[1]); if (h > -1e8) { z = z0(h, 0); break } } if (o.stapel != 'druk') { const h = top(Q[0][0], Q[0][1]); z = z0(h, 0) } z ??= 0; for (const q of Q) { const h = top(q[0], q[1]), w = z0(h, o.stapel == 'samen' ? 0 : z); z += (w - z) * .6; q[2] = z } return { ...o, pts: Q };
}
function trossen(m, Ts) { // spiegelkopieën die elkaar niet raken worden aparte delen, dat scheelt veel geheugen
  const B = Ts.map(T => vlakken_(m, T, K.cell)), G = []; B.forEach((b, i) => { let g = { b, t: [Ts[i]] }; for (let k = G.length; k--;) { const h = G[k]; if (h.b[0] <= g.b[2] && g.b[0] <= h.b[2] && h.b[1] <= g.b[3] && g.b[1] <= h.b[3]) { g = { b: samen(g.b, h.b), t: [...h.t, ...g.t] }; G.splice(k, 1); k = G.length } } G.push(g) }); return G.map(g => g.t);
}
function voegToe(L, o, Ts = [EEN]) { // oude delen in, nieuwe delen uit
  const laag = o.laag || 1, hier = p => p.laag == laag; if (o.leg) o = legOp(o, topVan(L.filter(hier)), topVan(L.filter(p => !hier(p) && (!o.onder || o.onder.includes(p.laag))))); else if (o.plak != null) { const top = topVan(L); o = { ...o, pts: o.pts.map(p => { const h = top(p[0], p[1]); return [p[0], p[1], (h > -1e8 ? h : 0) + o.plak, p[3]] }) } }
  const st = streekUit(o), m = buildMaps(st, K.cell);
  if (o.stapel == 'snij') return L.map(p => { const r = hier(p) && snij(p, st, m, Ts); return r ? werkBij(r[0], p, r[1]) : p }).filter(p => p.nq);
  for (const T of trossen(m, Ts)) { const P = raster(st, m, T); if (!P) continue; P.laag = laag;
    if (o.stapel == 'druk') { L = L.map(p => { const r = hier(p) && cut(p, P); return r ? werkBij(r, p, vakVan(P)) : p }).filter(p => p.nq); continue }
    const raak = o.stapel == 'los' ? [] : L.filter(p => hier(p) && touches(p, P)); if (!raak.length) { L = [...L, werkBij(P)]; continue }
    raak.sort((a, b) => b.f.length - a.f.length); const basis = raak[0]; let A = basis, v = vakVan(P); for (const q of raak.slice(1)) { A = merge(A, q, 0); v = samen(v, vakVan(q)) } A = merge(A, P, o.set.k, o.set.size * .12); L = [...L.filter(p => !raak.includes(p)), werkBij(A, basis, v)] }
  return L;
}
const schuif = (p, d) => ({ ...p, id: ids++, uit: null, o: p.o.map((v, a) => v + d[a]), off: p.off.map((v, a) => v + d[a]), lo: p.lo.map((v, a) => v + d[a] * K.cell), hi: p.hi.map((v, a) => v + d[a] * K.cell), hm: d[2] ? p.hm.map(h => h + d[2] * K.cell) : p.hm });
const overlapXY = (a, b) => [0, 1].every(i => a.lo[i] < b.hi[i] && b.lo[i] < a.hi[i]);
function bouw(stappen, dx = 0, dy = 0) { // een reeks streken; groep: 1 begint een nieuw blokje dat apart blijft
  let af = [], L = []; for (const s of stappen) { if (s.groep) { af = [...af, ...L]; L = [] } const T = [{ ...EEN, x: dx, y: dy }]; if (s.dubbel) T.push({ ...EEN, a: -1, x: dx, y: dy }); L = voegToe(L, s, T) } return [...af, ...L];
}
// ---------- geschiedenis: van elk vorig deel blijft alleen het stukje over dat veranderde ----------
const VEL = ['f', 'c', 'c2', 'cm'];
function hap(p, vuil) { // het veranderde stuk uit deel p
  const x0 = Math.max(0, vuil[0] - 1 - p.o[0]), y0 = Math.max(0, vuil[1] - 1 - p.o[1]), x1 = Math.min(p.n[0], vuil[2] + 2 - p.o[0]), y1 = Math.min(p.n[1], vuil[3] + 2 - p.o[1]), w = Math.max(0, x1 - x0), h = Math.max(0, y1 - y0), r = { x0, y0, w, h };
  for (const k of VEL) { const A = p[k], B = r[k] = new A.constructor(w * h * p.n[2]); let j = 0; for (let z = 0; z < p.n[2]; z++) for (let y = 0; y < h; y++, j += w) { const i = (z * p.n[1] + y + y0) * p.n[0] + x0; B.set(A.subarray(i, i + w), j) } } r.b = r.f.byteLength * 1.75; return r;
}
function wek(a, b, h) { // maak deel a weer heel vanuit deel b en de bewaarde hap
  const N = a.n[0] * a.n[1] * a.n[2], lo = a.o.map((v, i) => Math.max(v, b.o[i])), hi = a.o.map((v, i) => Math.min(v + a.n[i], b.o[i] + b.n[i])), w = hi[0] - lo[0];
  for (const k of VEL) { const B = b[k], A = new B.constructor(N); if (k == 'f') A.fill(band()); if (k == 'cm') A.fill(255); for (let z = lo[2]; z < hi[2]; z++) for (let y = lo[1]; y < hi[1]; y++) { const i = ((z - b.o[2]) * b.n[1] + y - b.o[1]) * b.n[0] + lo[0] - b.o[0]; A.set(B.subarray(i, i + w), ((z - a.o[2]) * a.n[1] + y - a.o[1]) * a.n[0] + lo[0] - a.o[0]) } let j = 0; for (let z = 0; z < a.n[2]; z++) for (let y = 0; y < h.h; y++, j += h.w) A.set(h[k].subarray(j, j + h.w), (z * a.n[1] + y + h.y0) * a.n[0] + h.x0); a[k] = A }
}
const slaap = p => { for (const k of VEL) p[k] = null };
function terug_() { const e = undoL.pop(); for (const r of e.rel) { r.pb = hap(r.b, r.vuil); wek(r.a, r.b, r.pa); slaap(r.b) } redoL.push({ L: parts, rel: e.rel }); parts = e.L }
function opnieuw_() { const e = redoL.pop(); for (const r of e.rel) { wek(r.b, r.a, r.pb); r.pb = null; slaap(r.a) } undoL.push({ L: parts, rel: e.rel }); parts = e.L }
function doe(fn, extra) {
  let n; try { n = fn() } catch (e) { stuur({ t: 'fout', groot: /groot|alloc|memory|length/i.test(e.message), tekst: String(e.stack || e).slice(0, 500), nr: extra?.nr }); return } if (!n) { meldStand(typeof extra == 'function' ? extra() : extra); return }
  const rel = []; for (const q of n) if (q.uit) { const { basis: a, vuil } = q.uit; if (!parts.includes(q) && parts.includes(a) && !n.includes(a)) { rel.push({ a, b: q, vuil, pa: hap(a, vuil) }) } q.uit = null } for (const r of rel) slaap(r.a);
  undoL.push({ L: parts, rel }); redoL = []; parts = n; let b = 0; const gezien = new Set(parts.map(p => p.f)); for (let i = undoL.length; i--;) { const e = undoL[i]; for (const r of e.rel) b += r.pa.b; for (const p of e.L) if (p.f && !gezien.has(p.f)) { gezien.add(p.f); b += p.f.byteLength * 1.75 } if (b > 2.4e8 || undoL.length - i > 80) { undoL.splice(0, i); break } }
  meldStand(typeof extra == 'function' ? extra() : extra); bewaarStraks();
}
// ---------- stand van zaken naar het scherm ----------
const BUF = ['P', 'N', 'C', 'M', 'k1', 'k2', 'm1', 'm2', 'sc', 'I'], buffers = r => BUF.map(k => r[k]).filter(a => a.byteLength).map(a => a.buffer);
function meldStand(extra = {}) {
  const nodig = new Set(), tel = L => { for (const p of L) for (const t of p.t.values()) nodig.add(t.id) }; tel(parts); undoL.forEach(e => tel(e.L)); redoL.forEach(e => tel(e.L)); const weg = []; for (const i of verstuurd) if (!nodig.has(i)) { weg.push(i); verstuurd.delete(i) }
  const nieuw = [], over = []; for (const p of parts) for (const t of p.t.values()) if (!verstuurd.has(t.id) && t.r) { verstuurd.add(t.id); nieuw.push({ id: t.id, lo: t.lo, hi: t.hi, r: t.r }); over.push(...buffers(t.r)); t.r = null }
  stuur({ t: 'stand', cell: K.cell, nieuw, weg, terug: undoL.length, opnieuw: redoL.length, delen: parts.map(p => ({ id: p.id, laag: p.laag, o: p.o, n: p.n, off: p.off, lo: p.lo, hi: p.hi, nq: p.nq, hm: hoogteWeg.has(p.id) ? null : p.hm, t: [...p.t.values()].map(t => t.id), kop: { pen: K.sw[p.kop].br, kleur: K.sw[p.kop].hex } })), ...extra }, over);
  hoogteWeg.clear(); for (const p of parts) hoogteWeg.add(p.id);
}
// ---------- bewaren in de browser ----------
const db = () => new Promise((r, x) => { const q = indexedDB.open('kneed', 2); q.onupgradeneeded = () => { if (!q.result.objectStoreNames.contains('t')) q.result.createObjectStore('t') }; q.onsuccess = () => r(q.result); q.onerror = () => x(q.error); q.onblocked = () => x() });
const bak = async v => { const d = await db(); try { return await new Promise((r, x) => { const q = v ? d.transaction('t', 'readwrite').objectStore('t').put(v, 'laatst') : d.transaction('t').objectStore('t').get('laatst'); q.onsuccess = () => r(q.result); q.onerror = () => x(q.error) }) } finally { d.close() } };
let klok = 0; const bewaarNu = async () => { clearTimeout(klok); klok = 0; try { await bak(await pack(parts, extra_)) } catch { } }, bewaarStraks = () => { clearTimeout(klok); klok = setTimeout(bewaarNu, 3000) };
async function laad(blob) { const r = await unpack(blob); return { extra: r.extra, delen: r.parts.map(p => werkBij(p)).filter(p => p.nq) } }
const zoek = id => parts.find(p => p.id == id), zicht = weg => parts.filter(p => !weg?.includes(p.laag));
let kies_ = 0; const metKies = () => ({ kies: kies_ });
const BIJ = {
  async start({ voorbeeld }) { let oud = null; try { const b = await bak(); if (b) oud = await laad(b) } catch { } try { parts = oud ? oud.delen : bouw(voorbeeld) } catch { parts = [] } meldStand({ begin: 1, eerste: !oud, extra: oud?.extra }) },
  extra({ extra }) { extra_ = extra; bewaarStraks() }, bewaarnu() { if (klok) bewaarNu() },
  streek({ o, Ts, nr }) { doe(() => { const n = voegToe(parts, o, Ts); return n.length == parts.length && n.every((p, i) => p == parts[i]) ? null : n }, { nr }) },
  bouw({ stappen, x, y, laag, onder }) { doe(() => { const L = bouw(stappen, x, y); if (!L.length) return null; let A = L[0]; if (L.length > 1) { for (const q of L.slice(1)) A = merge(A, q, 0); A = werkBij({ ...A, off: null }) } let z = 0; for (const p of parts) if ((!onder || onder.includes(p.laag)) && overlapXY(A, p)) z = Math.max(z, p.hi[2]); A = schuif(A, [0, 0, Math.round(z / K.cell)]); A.laag = laag || 1; kies_ = A.id; return [...parts, A] }, metKies) },
  schuif({ id, d }) { doe(() => { const p = zoek(id); if (!p) return null; const q = schuif(p, d); kies_ = q.id; return parts.map(k => k == p ? q : k) }, metKies) },
  deel({ id, wat, pen, kleur, laag, onder }) { doe(() => { const p = zoek(id); if (!p) return null; let q; kies_ = id;
    if (wat == 'weg') { kies_ = 0; return parts.filter(k => k != p) }
    if (wat == 'kopie') { q = schuif(p, [14, -14, 4]); kies_ = q.id; return [...parts, q] }
    if (wat == 'laag') { if (p.laag == laag) return null; const o = parts.filter(k => k != p && k.laag != laag && onder.includes(k.laag) && overlapXY(k, p)); q = { ...schuif(p, [0, 0, o.length ? Math.round((Math.max(...o.map(k => k.hi[2])) - p.lo[2] - .02) / K.cell) : 0]), laag }; kies_ = q.id; return parts.map(k => k == p ? q : k) }
    if (wat == 'voor' || wat == 'achter') { const o = parts.filter(k => k != p && overlapXY(k, p)); if (!o.length) return null; const z = wat == 'voor' ? Math.max(...o.map(k => k.hi[2])) - p.lo[2] - .02 : Math.min(...o.map(k => k.lo[2])) - p.hi[2] + .02; q = schuif(p, [0, 0, Math.round(z / K.cell)]); kies_ = q.id; return parts.map(k => k == p ? q : k) }
    if (wat == 'smelt') { const raak = parts.filter(k => k != p && k.laag == p.laag && touches(k, p)); if (!raak.length) { stuur({ t: 'zeg', tekst: 'Dit deel raakt niets anders op deze laag.' }); return null } let A = p; for (const k of raak) A = merge(A, k, .05); q = werkBij({ ...A, off: null }); kies_ = q.id; return [...parts.filter(k => k != p && !raak.includes(k)), q] }
    if (wat == 'verf') { const van = p.kop, naar = swatch(kleur, pen); if (van == naar) return null; const c = p.c.slice(), c2 = p.c2.slice(); for (let i = 0; i < c.length; i++) { if (c[i] == van) c[i] = naar; if (c2[i] == van) c2[i] = naar } q = werkBij({ ...p, c, c2 }); kies_ = q.id; return parts.map(k => k == p ? q : k) }
    const h = wat == 'links' ? .2618 : wat == 'rechts' ? -.2618 : 0, c = Math.cos(h), s = Math.sin(h), I = wat == 'spiegel' ? -1 : 1; q = werkBij({ ...xform(p, [[c * I, s, 0], [-s, c, 0], [0, 0, 1]], wat == 'groter' ? 1.2 : wat == 'kleiner' ? 1 / 1.2 : 1, p.lo.map((v, a) => (v + p.hi[a]) / 2)), laag: p.laag }); kies_ = q.id; return parts.map(k => k == p ? q : k) }, metKies) },
  laagweg({ laag }) { doe(() => parts.some(p => p.laag == laag) ? parts.filter(p => p.laag != laag) : null) },
  terug() { if (undoL.length) { terug_(); meldStand(); bewaarStraks() } }, opnieuw() { if (redoL.length) { opnieuw_(); meldStand(); bewaarStraks() } },
  nieuw() { doe(() => parts.length ? [] : null, { leeg: 1 }) },
  async open({ blob }) { try { const r = await laad(blob); doe(() => r.delen, { geopend: 1, extra: r.extra }) } catch { stuur({ t: 'zeg', tekst: 'Dit is geen tekening van Kneed.' }) } },
  async geef({ wat, vraag, mm, lig, weg }) { let d = null; const L = zicht(weg), heel = () => L.map(p => mesh(p)); try { if (wat == 'obj') { const o = toOBJ(heel(), 'kneed'); d = zip([['kneed.obj', o.obj], ['kneed.mtl', o.mtl]]) } else if (wat == 'glb') d = new Blob([toGLB(heel())]); else if (wat == 'stl') { const s = toSTL(heel(), mm, lig); d = { blob: new Blob([s.data]), maat: s.maat } } else if (wat == 'kneed') d = await pack(parts, extra_); else if (wat == 'info') { const Q = L.slice(); let n = 0; while (Q.length) { n++; const q = [Q.pop()]; while (q.length) { const a = q.pop(); for (let i = Q.length; i--;) if (touches(Q[i], a)) q.push(...Q.splice(i, 1)) } } d = { delen: L.length, vlakken: L.reduce((a, p) => a + p.nq, 0), stukken: n } } } catch (e) { stuur({ t: 'fout', groot: 1, tekst: String(e.stack || e).slice(0, 400) }) } stuur({ t: 'antwoord', vraag, d }) },
  proef({ o, stappen, cell, nr }) { // voorproefje op grove maat, blijft buiten de tekening
    const c0 = K.cell, t = performance.now(); let G = []; if (K.sw.length > 180) { K.sw.length = K.mats.length = 0; K.swKey = {}; K.matKey = {} } K.cell = cell; try { if (stappen) G = bouw(stappen).flatMap(p => [...p.t.values()]); else { const st = { ...streekUit(o), door: false }, q = raster(st, buildMaps(st, cell, true)); if (q) G = [mesh(q)] } } catch { } K.cell = c0; stuur({ t: 'proef', nr, G: G.map(g => ({ lo: g.lo, hi: g.hi, r: g.r })), ms: performance.now() - t }, G.flatMap(g => buffers(g.r))) },
};
if (zelf) zelf.onmessage = e => BIJ[e.data.t](e.data);

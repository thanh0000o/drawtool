// ---------- ankerpunten: een gekozen lijn versleep je punt voor punt, en uiteinden klikken aan elkaar ----------
// Kies je een lijn, dan staan er punten op: de uiteinden en de plekken waar ze buigt. Uiteinden die op dezelfde plek liggen, bewegen samen.
function ankerIx(P, ring, tol, max = 14) { // de nummers van de punten waaraan je kunt trekken
  const n = P.length; if (n < 3) return P.map((_, i) => i); const verst = (i, j) => { let b = -1, d = tol; for (let k = i + 1; k < j; k++) { const e = afLijn(P[k % n], P[i % n], P[j % n]); if (e > d) { d = e; b = k } } return [d, b] }, I = ring ? [0, P.reduce((b, p, i) => ver(p, P[0]) > ver(P[b], P[0]) ? i : b, 0)] : [0, n - 1];
  while (I.length < max) { let d = 0, b = -1; for (let k = 0; k < I.length - (ring ? 0 : 1); k++) { const [e, i] = verst(I[k], I[k + 1] ?? I[0] + n); if (i >= 0 && e > d) { d = e; b = i % n } } if (b < 0) break; I.push(b); I.sort((a, b) => a - b) } return I;
}
const afLijn = (p, a, b) => { const X = b[0] - a[0], Y = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * X + (p[1] - a[1]) * Y) / (X * X + Y * Y || 1))); return ver(p, [a[0] + X * t, a[1] + Y * t]) };
function buig(P, A, k, d, ring) { // schuif ankerpunt k over d. Tot aan de ankerpunten ernaast gaat de lijn mee: een recht stuk blijft recht, een bocht blijft vloeiend
  const n = P.length, m = A.length, uit = P.map(p => [p[0], p[1]]), i = A[k]; uit[i] = [P[i][0] + d[0], P[i][1] + d[1]]; if (ring && m < 3) return P.map(p => [p[0] + d[0], p[1] + d[1]]);
  for (const r of [-1, 1]) { const b = k + r; if (!ring && (b < 0 || b >= m)) continue; const j = A[(b + m) % m], L = [i]; for (let q = i; q != j;) L.push(q = (q + r + n) % n); const S = [0]; for (let q = 1; q < L.length; q++) S.push(S[q - 1] + ver(P[L[q]], P[L[q - 1]])); const l = S[S.length - 1] || 1, recht = L.every(q => afLijn(P[q], P[i], P[j]) < .02 * ver(P[i], P[j]));
    for (let q = 1; q < L.length - 1; q++) { const t = 1 - S[q] / l, w = recht ? t : t * t * (3 - 2 * t); uit[L[q]] = [P[L[q]][0] + d[0] * w, P[L[q]][1] + d[1] * w] } } return uit;
}
function klikEind(P, V) { // een vrije lijn die vlak naast een uiteinde stopt, buigt er op het laatste stukje naartoe
  const n = P.length - 1, b = n > 1 && eindBij(P, V); if (!b) return P; const d = [b[0] - P[n][0], b[1] - P[n][1]], l = Math.max(.06, 6 * Math.hypot(...d)); let j = n, s = 0; while (j > 0 && s < l) s += ver(P[j], P[--j]); return buig(P, [j, n], 1, d).map((q, i) => [...q, ...P[i].slice(2)]);
}
const eindBij = (P, V) => { const q = P[P.length - 1]; let b = null, d = V.r * 1.6; for (const p of V.P) { const a = ver(p, q); if (a < d) { d = a; b = p } } return b };
const samenOp = (a, b) => ver(a, b) < .004;
function rijgAan(A, B) { // twee lijnen als één: ze gaan aan elkaar waar hun uiteinden het dichtst bij elkaar liggen. A houdt haar richting
  const n = A.length - 1, m = B.length - 1, [, a, b] = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => [ver(A[a * n], B[b * m]), a, b]).sort((p, q) => p[0] - q[0])[0], C = a == b ? [...B].reverse() : B; return a ? [...A, ...C.slice(samenOp(A[n], C[0]) ? 1 : 0)] : [...C.slice(0, samenOp(A[0], C[m]) ? m : m + 1), ...A];
}
if (typeof doek != 'undefined') { doek.addEventListener('pointermove', e => { if (!plat() || !EIND.length || T.modus != 'teken' && !punt) return; const q = plek(e); if (EIND.some(k => ver(k.p, q) * ppe() < 90) || MP) vuil = true; MP = q }); doek.addEventListener('pointerleave', () => { if (MP) { MP = null; vuil = true } }) }
let EIND = [], eindNr = 0, punt = null, MP = null; // EIND = alle uiteinden in beeld, punt = het ankerpunt dat je versleept, MP = waar je wijst
async function haalEinden() { const nr = ++eindNr; if (!plat() || !(hulpAan() || kiesM() && T.pak == 'streek')) return; const L = await vraag('einden', { kant: KT }); if (nr == eindNr && L) { EIND = L; vuil = true; if (inStreek()) kiesbalkUI() } }
const ANK = new WeakMap(); function ankersBij(k) { // de ankerpunten van een lijn, of niets als ze niet plat voor je ligt
  const P = k.lijnen?.length == 1 && k.lijnen[0]; if (!k.P || !P || P.length != k.P.length) return null; if (!ANK.has(P)) ANK.set(P, eigenVan(k) ? { P, ring: !!k.dicht, A: ankerIx(P, k.dicht, Math.max(4 / ppe(), .035 * Math.max(...[0, 1].map(a => { const V = P.map(p => p[a]); return Math.max(...V) - Math.min(...V) })))) } : null); return ANK.get(P);
}
const ankersVan = () => !inStreek() || SKO.length && !via() || !plat() ? null : punt ? { A: punt.A, P: punt.S, ring: punt.ring } : ankersBij(SK);
const ankerRij = () => !inStreek() || !plat() || SKO.length && !via() ? [] : (SKO.length < 4 ? alleSK() : [SK]).filter(k => k == SK && punt || ankersBij(k)?.P.length > 1); // een stuk van een klare vorm heeft soms meer lijnen, zoals twee armen: dan krijgen ze allemaal punten
function eigenVan({ met: [a, b] }) { // van een stap op het scherm naar een stap in het vlak waarin de lijn getekend is
  const d = a[0] * b[1] - a[1] * b[0]; return Math.abs(d) < .1 * Math.hypot(...a) * Math.hypot(...b) ? null : v => [(v[0] * b[1] - v[1] * b[0]) / d, (a[0] * v[1] - a[1] * v[0]) / d];
}
const naarEigen = (k, S) => { const f = eigenVan(k), O = k.lijnen0 || k.lijnen[0]; return k.P.map((p, i) => { const e = f([S[i][0] - O[i][0], S[i][1] - O[i][1]]); return [p[0] + e[0], p[1] + e[1], ...p.slice(2)] }) };
const puntRaak = (q, vinger) => { let b = { k: -1 }, d = (vinger ? 22 : 11) / ppe(); for (const l of ankerRij()) { const a = l == SK ? ankersVan() : ankersBij(l); a.A.forEach((i, k) => { const e = ver(a.P[i], q); if (e < d) { d = e; b = { l, k } } }) } return b }, puntBij = (q, vinger) => puntRaak(q, vinger).k, isEind = (a, k) => !a.ring && (!k || k == a.A.length - 1);
function aanEind(p) { // de handen of voeten die aan dit uiteinde hangen: alles waarvan geen ander uiteinde dichterbij is. Die schuiven in hun geheel mee
  const L = zichtbaar().filter(b => b.laag == gekozen().laag).flatMap(lijnenIn).filter(r => r.k && !r.uit && r.sl != SK.sl && (BIB[r.nm]?.[3] == 'eind' || /^(Handen|Vingertoppen|Voeten)$/.test(r.sn))), S = new Set(L.map(r => r.sl)), E = EIND.filter(e => !S.has(e.sl) && !samenOp(e.p, p)); if (S.has(SK.sl)) return [];
  return L.filter(r => { const a = naarK(KT, r.k[0]), b = naarK(KT, r.k[1]), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = ver(c, p); return d < .6 && !E.some(e => ver(e.p, c) < d) }).map(r => r.sl);
}
function puntPak(e, q) {
  const { l, k } = puntRaak(q, e.pointerType == 'touch'); if (k < 0) return false; if (l != SK) { SKO = [SK, ...SKO.filter(s => s != l)]; zetSK(l, q) } const a = ankersVan(), P = a.P, p = P[a.A[k]], eigen = [SK.sl], hang = isEind(a, k) ? aanEind(p) : [], buren = isEind(a, k) ? EIND.filter(e => !eigen.includes(e.sl) && !hang.includes(e.sl) && samenOp(e.p, p)) : []; skNr++; skT = performance.now();
  const z = visZone(p, eigen, buren); punt = { wijzer: e.pointerId, k, A: a.A, ring: a.ring, P, S: P, basis: { ...SK, lijnen0: P }, mee: [], V: z }; const s = punt; s.klaar = Promise.all([...buren, ...hang.map(sl => ({ sl, heel: 1 }))].map(b => vraag('streek', { sl: b.sl, x: p[0], y: p[1], kant: KT }).then(d => d?.P && d.lijnen.length == 1 && eigenVan(d) && s.mee.push({ ...d, lijnen0: d.lijnen[0], k: b.i ? 1 : 0, heel: b.heel })))); vuil = true; return true;
}
function visZone(p, eigen, buren) { const a = ankersVan(), E = EIND.filter(e => !buren.includes(e) && !(eigen.includes(e.sl) && samenOp(e.p, p))).map(e => e.p), M = a.A.map(i => a.P[i]).filter(q => !samenOp(q, p)); return { r: 9 / ppe(), P: E, X: [0, ...E.map(q => q[0]), ...M.map(q => q[0])], Y: [0, ...E.map(q => q[1]), ...M.map(q => q[1])] } }
function puntTrek(q, los) { // los = shift: niets vastklikken
  const s = punt, i = s.A[s.k], b = s.A[s.k ? s.k - 1 : 1], v = los || !T.strak ? { p: q, op: [], L: [] } : vang(q, s.V, b != null && s.A.length == 2 ? s.P[b] : null); s.v = v; const d = [v.p[0] - s.P[i][0], v.p[1] - s.P[i][1]]; if (!s.los && Math.hypot(...d) * ppe() < 2) return; s.los = true; s.S = buig(s.P, s.A, s.k, d, s.ring); puntStuur();
}
function puntStuur(aan) { // de lijn zelf, en wat aan hetzelfde uiteinde vastzit. aan = de lijn waar ze nu tegenaan ligt
  const s = punt, i = s.A[s.k], buur = s.A[s.k ? s.k - 1 : 1], [x, y] = s.P[i], d = [0, 1].map(a => s.S[i][a] - s.P[i][a]), hk = L => Math.atan2(L[i][1] - L[buur][1], L[i][0] - L[buur][0]), h = hk(s.S) - hk(s.P), C = Math.cos(h), Q = Math.sin(h); /* een hand draait mee met haar arm */ SK.lijnen = [s.S]; SK.p = s.S[s.A[s.k]]; zetPunten([[s.basis.sl, naarEigen(s.basis, s.S)], ...s.mee.map(m => { const L = m.lijnen0, A = ankerIx(L, false, .035 * Math.max(.1, ver(L[0], L[L.length - 1]))); return [m.sl, naarEigen(m, m.heel ? L.map(p => [x + d[0] + (p[0] - x) * C - (p[1] - y) * Q, y + d[1] + (p[0] - x) * Q + (p[1] - y) * C]) : buig(L, A, m.k ? A.length - 1 : 0, d))] })], null, aan); vuil = true;
}
async function puntLos(weg) { const s = punt; if (!s) return; if (!s.los) { punt = null; vuil = true; return } if (weg) s.S = s.P; else await s.klaar; if (punt != s) return; puntStuur(weg || !s.v?.op[0] || SK.o.stapel != 'samen' ? null : EIND.find(e => e.sl != s.basis.sl && samenOp(e.p, s.v.op[0]))?.sl); punt = null; vuil = true }
function zetPunten(L, bij, aan) { skT = performance.now(); SW ||= { v: [0, 0] }; SW.P = L; SW.aan = aan; if (bij) SW.bij = { ...SW.bij, ...bij }; stuurW() }
// ---------- verbinden ----------
function verbindMet() { // wat kan de knop Verbind doen? 'dicht' = haar eigen uiteinden, een nummer = de lijn waarmee
  if (!inStreek() || !plat() || !SK.P || SK.dicht || SK.lijnen?.length != 1 || !eigenVan(SK)) return null; if (SKO.length) return SKO.length == 1 && SKO[0].P && !SKO[0].dicht ? SKO[0].sl : null; const P = SK.lijnen[0], a = P[0], b = P[P.length - 1]; if (P.length > 3 && ver(a, b) < Math.max(.05, SK.o.set.size)) return 'dicht'; return EIND.find(e => e.sl != SK.sl && (samenOp(e.p, a) || samenOp(e.p, b)))?.sl ?? null;
}
async function verbind() { // maakt van twee lijnen één, met het penseel van de lijn die je eerst koos
  const w = verbindMet(); if (w == null) return meld('Kies twee lijnen, of sleep een uiteinde op een ander uiteinde.'); skNr++; const k = SK; if (w == 'dicht') return zetPunten([[k.sl, k.P.slice(0, samenOp(k.lijnen[0][0], k.lijnen[0][k.P.length - 1]) ? -1 : undefined)]], { dicht: true });
  const p = EIND.find(e => e.sl == w && [k.lijnen[0][0], k.lijnen[0][k.P.length - 1]].some(q => samenOp(q, e.p)))?.p || k.lijnen[0][0], d = SKO[0] || await vraag('streek', { sl: w, x: p[0], y: p[1], kant: KT }); if (!d?.P || SK != k || d.lijnen.length != 1) return; const f = eigenVan(k), o = k.lijnen[0][0], g = d.o.set.size / k.o.set.size, eigen = k.P.map((p, i) => [...k.lijnen[0][i], p]), ander = d.lijnen[0].map((q, i) => { const e = f([q[0] - o[0], q[1] - o[1]]), r = d.P[i]; return [...q, [k.P[0][0] + e[0], k.P[0][1] + e[1], r[2], (r[3] ?? 1) * g, ...r.slice(4)]] });
  SKO = []; zetPunten([[k.sl, rijgAan(eigen, ander).map(p => p[2])], [w, null]]);
}
// ---------- op het scherm ----------
const vangAs = (X, Y, H) => { const pad = L => 'M' + L.map(p => X(p[0]) + ' ' + Y(p[1])).join('L'); let s = ''; for (const v of H) { for (const [a, b] of v.L) s += Array.isArray(a) ? `<path d="${pad([a, b])}"/>` : a ? `<path d="M0 ${Y(b)}H${W_}"/>` : `<path d="M${X(b)} 0V${H_}"/>`; for (const p of v.op) s += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="8"/>` } return s && `<g fill="none" stroke="#e01460" stroke-width="1.500" stroke-opacity=".9">${s}</g>` };
function puntAs(X, Y) { // open rondjes: hier kan je lijn aan vast. Op de gekozen lijn: vierkantjes waar ze buigt, rondjes aan de uiteinden, vol als ze vastzitten
  if (!plat()) return ''; let s = ''; const rond = (p, r, vol) => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="${r}" fill="${vol ? '#2338c4' : '#fff'}" stroke="#2338c4" stroke-width="1.500"/>`; if (hulpAan() && MP || punt) for (const e of EIND) if (ver(e.p, MP || e.p) * ppe() < 90) s += rond(e.p, 3.5); for (const l of ankerRij()) { const mij = l == SK, a = mij ? ankersVan() : ankersBij(l), eigen = [l.sl]; a.A.forEach((i, k) => { const p = a.P[i]; s += isEind(a, k) ? rond(p, 6, EIND.some(e => !eigen.includes(e.sl) && samenOp(e.p, p))) : `<rect x="${+X(p[0]) - 4}" y="${+Y(p[1]) - 4}" width="8" height="8" fill="${mij && punt?.k == k ? '#2338c4' : '#fff'}" stroke="#2338c4" stroke-width="1.500"/>` }) } return s + (punt?.v ? vangAs(X, Y, [punt.v]) : '');
}

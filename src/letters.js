// ---------- letters ----------
// Van een beeld van een woord naar omtrekken en hartlijnen, en een oordeel of je het woord nog kunt lezen.
// A = dekking per beeldpunt (0 tot 255), w breed en h hoog. Alles in beeldpunten, y naar beneden.
function vervaag(A, w, h, r) { // twee keer een schuivend gemiddelde, werkt in elke browser
  r = Math.max(1, Math.round(r)); let S = Float32Array.from(A), D = new Float32Array(w * h); const d = 2 * r + 1, veeg = (n, m, stap, rij) => { for (let j = 0; j < m; j++) { let s = 0; const b = j * rij; for (let i = -r; i < n; i++) { if (i + r < n) s += S[b + (i + r) * stap]; if (i - r > 0) s -= S[b + (i - r - 1) * stap]; if (i >= 0) D[b + i * stap] = s / d } } [S, D] = [D, S] };
  for (let k = 0; k < 2; k++) { veeg(w, h, 1, w); veeg(h, w, w, 1) } return S;
}
function vloeien(A, w, h, r) { const V = vervaag(A, w, h, r); return A.map((a, i) => Math.max(a, Math.min(255, V[i] * 1.7))) } // oksels lopen vol, dunne lijnen blijven staan
function oksels(A, w, h, r) { // vloeien, maar gaten en smalle spleten blijven open, zodat a, e, o en NH leesbaar zijn
  const g = Math.max(1, Math.round(h / 75)), Z = vervaag(A, w, h, g), B = new Uint8Array(w * h), V = vloeien(A, w, h, r); let Q = [0]; B[0] = 1; const buren = i => { const x = i % w; return [x ? i - 1 : i, x < w - 1 ? i + 1 : i, i - w, i + w].filter(j => j >= 0 && j < w * h && !B[j] && A[j] < 128) };
  for (const i of Q) for (const j of buren(i)) if (Z[j] < 60) { B[j] = 1; Q.push(j) } for (let k = 2 * g; k--;) { const N = []; for (const i of Q) for (const j of buren(i)) { B[j] = 1; N.push(j) } Q = N }
  const C = B.slice(); for (let s = 0; s < w * h; s++) if (!B[s] && A[s] < 128) { const R = [s]; B[s] = 1; for (const i of R) for (const j of buren(i)) { B[j] = 1; R.push(j) } if (R.length < g * g * 14) for (const i of R) C[i] = 1 } // piepkleine restjes mogen wel dicht
  return V.map((v, i) => C[i] ? v : A[i]);
}
function contouren(A, w, h) { // gesloten omtrekken, buitenom en gaten draaien tegengesteld
  const T = 128, a = (i, j) => A[j * w + i], nx = new Map(), L = [];
  for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) { const p = a(i, j), q = a(i + 1, j), r = a(i + 1, j + 1), s = a(i, j + 1), m = (p > T) | (q > T) << 1 | (r > T) << 2 | (s > T) << 3; if (!m || m == 15) continue; const t = (u, v) => (T - u) / (v - u), P = { n: [i + t(p, q), j, 'h' + i + ',' + j], o: [i + 1, j + t(q, r), 'v' + (i + 1) + ',' + j], z: [i + t(s, r), j + 1, 'h' + i + ',' + (j + 1)], w: [i, j + t(p, s), 'v' + i + ',' + j] };
    for (const k of { 1: ['wn'], 2: ['no'], 3: ['wo'], 4: ['oz'], 5: ['wn', 'oz'], 6: ['nz'], 7: ['wz'], 8: ['zw'], 9: ['zn'], 10: ['no', 'zw'], 11: ['zo'], 12: ['ow'], 13: ['on'], 14: ['nw'] }[m]) nx.set(P[k[0]][2], [P[k[0]], P[k[1]]]) }
  while (nx.size) { let [k] = nx.keys(); const l = []; while (nx.has(k)) { const [p, q] = nx.get(k); nx.delete(k); l.push([p[0], p[1]]); k = q[2] } if (l.length > 8) L.push(l) } return L;
}
function rondGlad(l, keer = 6) { // strijkt de kleine knikjes uit een ronding, een echte hoek blijft scherp
  const n = l.length, q = (i, L = l) => L[(i + n * 4) % n]; if (n < 12) return l; const vrij = l.map((p, i) => { const a = q(i - 4), b = q(i + 4), u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]]; return (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v) || 1) > .85 });
  for (; keer--;) { const o = l; l = o.map((p, i) => vrij[i] ? [0, 1].map(k => (q(i - 1, o)[k] + 2 * p[k] + q(i + 1, o)[k]) / 4) : p) } return l;
}
function geraamte(A, w, h) { // de hartlijn van elke letter, met op elk punt de halve dikte. Zo schrijft een penseel de letter na
  const N = w * h, M = new Uint8Array(N), D = new Float32Array(N); let P = []; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (A[i] > 127) { M[i] = 1; P.push(i) } }
  for (const i of P) D[i] = Math.min(D[i - 1] + 1, D[i - w] + 1, D[i - w - 1] + 1.414, D[i - w + 1] + 1.414); for (let k = P.length; k--;) { const i = P[k]; D[i] = Math.min(D[i], D[i + 1] + 1, D[i + w] + 1, D[i + w + 1] + 1.414, D[i + w - 1] + 1.414) }
  for (let weg = 1; weg;) { weg = 0; for (const fase of [0, 1]) { const uit = []; for (const i of P) { // dunner maken tot één beeldpunt breed (Zhang en Suen)
    const a = M[i - w], b = M[i - w + 1], c = M[i + 1], d = M[i + w + 1], e = M[i + w], f = M[i + w - 1], g = M[i - 1], q = M[i - w - 1], n = a + b + c + d + e + f + g + q; if (n < 2 || n > 6) continue; if ((!a && b) + (!b && c) + (!c && d) + (!d && e) + (!e && f) + (!f && g) + (!g && q) + (!q && a) != 1) continue; if (fase ? a * c * g || a * e * g : a * c * e || c * e * g) continue; uit.push(i) } for (const i of uit) M[i] = 0; if (uit.length) { weg = 1; P = P.filter(i => M[i]) } } }
  const buur = i => { const r = []; for (const o of [1, -1, w, -w]) if (M[i + o]) r.push(i + o); for (const [o, a, b] of [[w + 1, 1, w], [w - 1, -1, w], [1 - w, 1, -w], [-1 - w, -1, -w]]) if (M[i + o] && !M[i + a] && !M[i + b]) r.push(i + o); return r };
  const kn = new Map(), K_ = []; for (const i of P) if (!kn.has(i) && buur(i).length > 2) { const k = K_.length, Q = [i]; kn.set(i, k); let x = 0, y = 0, r = 0; for (const j of Q) { x += j % w; y += j / w | 0; r = Math.max(r, D[j]); for (const b of buur(j)) if (!kn.has(b) && buur(b).length > 2) { kn.set(b, k); Q.push(b) } } K_.push([x / Q.length, y / Q.length, r]) } // knopen: waar lijnen samenkomen
  const pt = i => [i % w, i / w | 0, D[i]], gezien = new Set; let T = []; const loop = (i, van, a) => { const l = [pt(i)]; gezien.add(i); for (let vorige = van; ;) { const n = buur(i).filter(b => b != vorige && (kn.has(b) ? kn.get(b) != a || l.length > 2 : !gezien.has(b))), k = n.find(b => kn.has(b)); if (k != null) { l.push(K_[kn.get(k)]); return [l, kn.get(k)] } if (!n.length) return [l, -1]; vorige = i; i = n[0]; gezien.add(i); l.push(pt(i)) } };
  for (const [j, k] of kn) for (const b of buur(j)) { if (kn.has(b) || gezien.has(b)) continue; const [l, e] = loop(b, j, k); T.push({ a: k, b: e, p: [K_[k], ...l] }) }
  for (const i of P) if (!gezien.has(i) && !kn.has(i) && buur(i).length < 2) { const [l] = loop(i, -1, -1); T.push({ a: -1, b: -1, p: l }) } for (const i of P) if (!gezien.has(i) && !kn.has(i)) { const [l] = loop(i, -1, -1); T.push({ a: -2, b: -2, p: l, dicht: l.length > 6 }) }
  const lang = p => p.reduce((s, q, i) => i ? s + hyp(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0, 0), graad = k => T.reduce((n, t) => n + (t.a == k) + (t.b == k), 0), om = t => ({ a: t.b, b: t.a, p: [...t.p].reverse(), dicht: t.dicht });
  const plak = k => { const m = T.filter(t => t.a == k || t.b == k); if (m.length != 2) return; const [s, t] = [m[0].b == k ? m[0] : om(m[0]), m[1].a == k ? m[1] : om(m[1])]; T = T.filter(q => !m.includes(q)); T.push({ a: s.a, b: t.b, p: [...s.p, ...t.p.slice(1)] }) };
  for (; ;) { let b = null, bl = 1e9; for (const t of T) { const k = t.a >= 0 && t.b == -1 ? t.a : t.b >= 0 && t.a == -1 ? t.b : -1; if (k < 0) continue; const l = lang(t.p); if (l < K_[k][2] * 1.7 + 1.5 && l < bl) { b = [t, k]; bl = l } } if (!b) break; T = T.filter(t => t != b[0]); if (graad(b[1]) == 2) plak(b[1]); else if (!graad(b[1])) T.push({ a: -1, b: -1, p: [K_[b[1]]] }) } // korte uitlopers naar een hoek horen niet bij de letter
  K_.forEach((c, k) => { for (; ;) { const E = T.filter(t => t.a != t.b && (t.a == k || t.b == k)).map(t => t.a == k ? t : om(t)), r = E.map(t => { const q = t.p[Math.min(t.p.length - 1, Math.max(3, Math.round(c[2] * 2.2)))], l = hyp(q[0] - c[0], q[1] - c[1]) || 1; return [(q[0] - c[0]) / l, (q[1] - c[1]) / l] }); let b = null, m = -.6; for (let i = 0; i < E.length; i++) for (let j = 0; j < i; j++) { const s = r[i][0] * r[j][0] + r[i][1] * r[j][1]; if (s < m) { m = s; b = [E[i], E[j]] } } if (!b) break; // rechtdoor over een kruispunt is één streek
    const zelf = q => b.some(t => t.p == q.p || t.p[0] == q.p[q.p.length - 1] && t.p[1] == q.p[q.p.length - 2] && t.p.length == q.p.length); T = T.filter(q => !zelf(q)); T.push({ a: b[0].b, b: b[1].b, va: b[0].vb, vb: b[1].vb, p: [...[...b[0].p].reverse(), ...b[1].p.slice(1)] }) } });
  const einden = [], lijnen = T.map(t => { let p = t.p; const n = p.length; if (n > 4) { const s = p.map(q => q[2]).sort((a, b) => a - b), top = s[Math.floor(s.length * .7)] * 1.15; p = p.map(q => [q[0], q[1], Math.min(q[2], top)]);
      for (let k = Math.round(Math.max(4, top * .8)); k--;) p = p.map((q, i) => { if (!t.dicht && (!i || i == n - 1)) return q; const a = p[(i + n - 1) % n], b = p[(i + 1) % n]; return q.map((v, j) => v * .5 + (a[j] + b[j]) * .25) }) }
    const u = [p[0]]; for (let i = 1; i < p.length; i++) { const q = u[u.length - 1]; if (hyp(p[i][0] - q[0], p[i][1] - q[1]) >= Math.max(2, q[2] * .35) || i == p.length - 1) u.push(p[i]) }
    if (!t.dicht && u.length > 1) for (const [v, e, q] of [[t.a, u[0], u[Math.min(u.length - 1, 3)]], [t.b, u[u.length - 1], u[Math.max(0, u.length - 4)]]]) if (v == -1) { const l = hyp(e[0] - q[0], e[1] - q[1]) || 1; einden.push([e[0], e[1], Math.max(e[2], q[2] * .8), (e[0] - q[0]) / l, (e[1] - q[1]) / l]) }
    return { p: u, dicht: !!t.dicht, open: [t.a == -1, t.b == -1] } }); return { lijnen, einden };
}
function hoeken(L, H, dik) { // scherpe buitenhoeken van dikke letters: [punt, richting naar buiten, begin en einde van de voet]
  if (dik < H * .055) return []; const m = Math.round(H * .045), U = [], opp = l => l.reduce((s, q, i) => { const o = l[(i || l.length) - 1]; return s + o[0] * q[1] - q[0] * o[1] }, 0);
  for (const l of L) { const n = l.length; if (n < m * 6) continue; const s = Math.sign(opp(l)), g = l.map((b, i) => { const a = l[(i + n - m) % n], c = l[(i + m) % n], ux = b[0] - a[0], uy = b[1] - a[1], vx = c[0] - b[0], vy = c[1] - b[1]; return Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy) * s });
    g.forEach((h, i) => { if (h < .9) return; for (let k = 1; k <= m; k++) if (g[(i + k) % n] > h || g[(i + n - k) % n] >= h) return; const b = l[i], a = l[(i + n - m) % n], c = l[(i + m) % n], x = 2 * b[0] - a[0] - c[0], y = 2 * b[1] - a[1] - c[1], d = hyp(x, y) || 1; U.push([b[0], b[1], x / d, y / d, a[0], a[1], c[0], c[1]]) }) } return U;
}
function masker(loops, c, ruim = 0) { // omtrekken naar een raster met vakjes van c; ruim = extra vakjes rondom
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const l of loops) for (const p of l) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]) } const o = [Math.floor(x0 / c) - 2 - ruim, Math.floor(y0 / c) - 2 - ruim], w = Math.ceil(x1 / c) + 3 + ruim - o[0], h = Math.ceil(y1 / c) + 3 + ruim - o[1], m = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) { const y = (o[1] + j) * c, X = []; for (const l of loops) for (let i = 0, k = l.length - 1; i < l.length; k = i++) { const a = l[k], b = l[i]; if (a[1] <= y != b[1] <= y) X.push([a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]), b[1] > a[1] ? 1 : -1]) } X.sort((a, b) => a[0] - b[0]); let n = 0; X.forEach((q, k) => { n += q[1]; if (n && k + 1 < X.length) for (let i = Math.max(0, Math.ceil(q[0] / c) - o[0]); i < w && (o[0] + i) * c <= X[k + 1][0]; i++) m[j * w + i] = 1 }) } return { o, w, h, m };
}
function leesScore(R, L, w, h) { // R = wat je ziet, L = de letters: [dekking, gemorst, hoe open de gaten van a, e en o blijven]
  let l = 0, d = 0, g = 0; const bij = (i, x) => L[i] || x && L[i - 1] || x < w - 1 && L[i + 1] || L[i - w] || L[i + w]; for (let i = 0; i < w * h; i++) { if (L[i]) { l++; if (R[i]) d++ } else if (R[i] && !bij(i, i % w)) g++ }
  const Z = new Uint8Array(w * h); let open = 1; for (let s = 0; s < w * h; s++) { if (L[s] || Z[s]) continue; const Q = [s]; Z[s] = 1; let rand = false, vrij = 0; for (const i of Q) { const x = i % w, y = i / w | 0; if (!x || !y || x == w - 1 || y == h - 1) rand = true; if (!R[i]) vrij++; for (const j of [x ? i - 1 : i, x < w - 1 ? i + 1 : i, y ? i - w : i, y < h - 1 ? i + w : i]) if (!L[j] && !Z[j]) { Z[j] = 1; Q.push(j) } } if (!rand && Q.length > 8) open = Math.min(open, vrij / Q.length) } return [d / (l || 1), g / (l || 1), open];
}
const leest = s => s[0] > .8 && s[1] < .3 && s[2] > .4;
// ---------- van letter naar streek ----------
const sier = b => !!(b.werk || b.twijg || b.web || b.stekel || b.koraal), hoeVul = pen => { const b = BR[pen]; return /^(slijm|teer)$/.test(pen) ? 'vol' : b.eigen || sier(b) || b.noppen || b.bubbel || b.stempel || b.ketting || b.dik || /touw|las|tent|room|snoep|boog|lint|schub|brei/.test(b.pat) ? 'pen' : 'vol' }; // versierde penselen schrijven de letter, gladde vullen haar
const BIJ_ = { bubbel: [1.08, .6], noppen: [1.25, .8], stip: [1.25, .8], ketting: [1.35, 1], stempel: [1.6, .5], orb: [1.3, .75], staaf: [1.25, .8], straal: [1.45, .25], gaas: [.72, 1], zweep: [1.07, 1] }; // losse bolletjes en sterren iets groter en dichter bij elkaar
function letterStreken({ loops, lijnen }, st) { // st = { pen, kleur, kleur2, doe, set, stempel, om }
  const s = { ...NEUTRAAL, ...st.set }, doe = st.doe || hoeVul(st.pen), o = { pen: st.pen, vorm: 'tekst', stapel: 'samen', vast: true, kleur: st.kleur, kleur2: st.kleur2, stempel: st.stempel, seed: 4 }, U = [];
  if (st.om > 0) for (const l of loops) U.push({ ...o, pen: 'stift', kleur: st.kleur2, vul: 'lijn', pts: l, dicht: true, set: { ...NEUTRAAL, ...BR.stift.set, size: st.om, chaos: 0, rand: 0, begin: 'rond', einde: 'rond' } });
  if (doe == 'vol') { if (loops.length) U.push({ ...o, vul: st.blok ? 'blok' : 'kussen', pts: loops.flat(), loops, dicht: true, set: { ...s, size: Math.min(s.size, st.blok ? .25 : .09), rand: s.rand * .4 } }) }
  else if (doe == 'rand') for (const l of loops) U.push({ ...o, vul: 'lijn', pts: l, dicht: true, set: { ...s, size: Math.max(.01, Math.min(.05, s.size * .3)), kern: 1, chaos: s.chaos * .5, rand: s.rand * .5 } });
  else { const R = lijnen.flatMap(l => l.p.map(p => p[3])).sort((a, b) => a - b), m = Math.max(.008, R[R.length >> 1] || .02), [gr, di] = BIJ_[st.pen] || (BR[st.pen].eigen ? [1.6, 1] : [1, 1]); lijnen.forEach((l, i) => U.push({ ...o, seed: 4 + i, vul: 'lijn', pts: l.p.map(p => [p[0], p[1], 0, p[3] / m]), dicht: l.dicht, set: { ...s, size: m * gr, tussen: s.tussen * di, kern: 1, chaos: s.chaos * .4, rand: s.rand * .5, golf: s.golf * .4, ritme: s.ritme * .6, begin: l.dun?.[0] ? 'spits' : 'rond', einde: l.dun?.[1] ? 'spits' : 'rond' } })) }
  return U;
}
// ---------- warp: het hele woord in een vorm duwen, zoals Illustrator ----------
// x en y vanuit het midden, w en h de halve breedte en hoogte, k de sterkte van -1 tot 1; u en v zijn x en y van -1 tot 1. Niets vouwt dubbel, dat bewaakt test/letters.js.
const warpBoog = (x, y, w, h, fi) => { if (Math.abs(fi) < .01) return [x, y]; const R = 2 * w / fi, r = R + y, q = x / R; return [r * Math.sin(q), r * Math.cos(q) - R + R * (1 - Math.cos(Math.min(3.14, Math.abs(fi) / 2))) / 2] };
const WARP = {
  boog: ['Boog', (x, y, w, h, k) => warpBoog(x, y, w, h, k * Math.min(2.8, .9 * w / h))], kring: ['Kring', (x, y, w, h, k) => warpBoog(x, y, w, h, k * Math.min(5.9, .9 * w / h))],
  brug: ['Brug', (x, y, w, h, k, u) => [x, y + k * 1.5 * h * (.5 - u * u)]], boven: ['Boven bol', (x, y, w, h, k, u, v) => [x, y + k * 1.3 * h * (1 - u * u) * (1 + v) / 2]], onder: ['Onder bol', (x, y, w, h, k, u, v) => [x, y - k * 1.3 * h * (1 - u * u) * (1 - v) / 2]],
  bol: ['Bol', (x, y, w, h, k, u) => [x, y * (1 + k * (k > 0 ? 1.2 : .62) * (1 - u * u))]], schelpb: ['Schelp op', (x, y, w, h, k, u, v) => [x * (1 + .35 * k * (1 + v) / 2), y + k * .6 * h * (1 - u * u) * (1 + v) / 2]], schelpo: ['Schelp af', (x, y, w, h, k, u, v) => [x * (1 + .35 * k * (1 - v) / 2), y - k * .6 * h * (1 - u * u) * (1 - v) / 2]],
  vlag: ['Vlag', (x, y, w, h, k, u) => [x, y + k * .9 * h * Math.sin(Math.PI * u)]], golf: ['Golf', (x, y, w, h, k, u) => [x, y + k * .75 * h * Math.sin(2 * Math.PI * u)]], vis: ['Vis', (x, y, w, h, k, u) => [x, y * (1 - .62 * k * Math.sin(Math.PI * u))]], stijg: ['Stijgen', (x, y, w, h, k, u) => [x, y + k * 1.4 * h * (1.5 * u - .5 * u * u * u)]],
  blaas: ['Opblazen', (x, y, w, h, k, u, v) => [x * (1 + .18 * k * (1 - v * v)), y * (1 + k * (k > 0 ? .9 : .55) * (1 - u * u))]], knijp: ['Knijpen', (x, y, w, h, k, u, v) => [x * (1 - .22 * k * (1 - v * v)), y * (1 - k * (k > 0 ? .55 : .9) * (1 - u * u))]],
  draai: ['Draaien', (x, y, w, h, k, u) => { const a = 1.1 * k * Math.min(1, w / h / 2) * Math.exp(-2.2 * u * u), c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c] }],
};
function warp(s, x, y, w, h, k, dx = 0, dy = 0) { // dx: links of rechts groter, dy: boven of onder breder
  const e = v => Math.max(-1, Math.min(1, v)); x *= 1 - .45 * dy * e(y / h); y *= 1 + .6 * dx * e(x / w); return WARP[s] && k ? WARP[s][1](x, y, w, h, k, e(x / w), e(y / h)) : [x, y];
}
if (typeof module != 'undefined') module.exports = { WARP, warp, hoeken, oksels, vervaag, vloeien, contouren, rondGlad, geraamte, masker, leesScore, leest, letterStreken, hoeVul, sier };

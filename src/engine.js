// Kneed, de motor: strepen worden volume in een raster van afstanden, en dat raster wordt een net van vierhoeken.
// Alle delen liggen op hetzelfde wereldraster (cel = K.cell), zodat ze altijd samen kunnen smelten.
const K = { cell: .015, mats: [], sw: [], matKey: {}, swKey: {} };
const BIG = 1e3;
let LAY = 0, LAY2 = 0, LM = BIG; // kleurlaag, de laag die het dichtst volgt, en hoe ver de grens ertussen ligt

// ---------- ruis ----------
function h3(x, y, z) { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295 }
function n3(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let a = x - i, b = y - j, c = z - k;
  a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c);
  const l = (p, q, t) => p + (q - p) * t;
  return 2 * l(l(l(h3(i, j, k), h3(i + 1, j, k), a), l(h3(i, j + 1, k), h3(i + 1, j + 1, k), a), b), l(l(h3(i, j, k + 1), h3(i + 1, j, k + 1), a), l(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), a), b), c) - 1;
}

// ---------- penselen ----------
// vorm: dwarsdoorsnede; mat: metaal, ruwheid, korrel, stijl (1 = stippels, -1 = raster)
const BR = {
  klei: { naam: 'Klei', vorm: 'rond', mat: [0, .62, .35, 2], kleur: '#e2795b', set: { size: .13, bol: 1, chaos: .1, rand: 0, deuk: .25, k: .05 } },
  chroom: { naam: 'Chroom', vorm: 'rond', mat: [1, .1, 0, 0], kleur: '#dfe4ea', set: { size: .12, bol: 1, chaos: .05, rand: 0, deuk: 0, k: .07 } },
  druppels: { naam: 'Druppels', vorm: 'rond', druppel: 1, mat: [1, .2, 0, 0], kleur: '#8b96a5', set: { size: .13, bol: 1, chaos: .55, rand: 0, deuk: .15, k: .12 } },
  folie: { naam: 'Folie', vorm: 'rond', kreuk: .55, mat: [1, .24, .9, 3], kleur: '#c9ced6', set: { size: .17, bol: 1, chaos: .3, rand: .35, deuk: .2, k: .02 } },
  beitel: { naam: 'Beitel', vorm: 'beitel', mat: [1, .26, .55, 4], kleur: '#3d4654', set: { size: .13, bol: 1, chaos: .1, rand: .08, deuk: .1, k: .02 } },
  ribbel: { naam: 'Ribbels', vorm: 'ribbel', mat: [1, .28, .25, 4], kleur: '#a5803c', set: { size: .19, bol: .8, chaos: .1, rand: .1, deuk: .05, k: .02 } },
  confetti: { naam: 'Confetti', vorm: 'rond', chips: 1, mat: [0, .35, .06, 0], kleur: '#f3efe6', set: { size: .16, bol: 1, chaos: .25, rand: 0, deuk: .15, k: .06 } },
  steen: { naam: 'Steen', vorm: 'rond', kreuk: .4, mat: [0, .95, 1, 5], kleur: '#8d8a84', set: { size: .16, bol: 1, chaos: .3, rand: .3, deuk: .35, k: .03 } },
  inkt: { naam: 'Inkt', vorm: 'rond', mat: [0, 1, 0, 1], kleur: '#15151a', set: { size: .13, bol: 1, chaos: .05, rand: 0, deuk: .05, k: .03 } },
  sticker: { naam: 'Sticker', vorm: 'sticker', twee: 1, mat: [0, .25, 0, -1], kleur: '#1f8fd6', kleur2: '#d9e021', set: { size: .19, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .01 } },
  graffiti: { naam: 'Graffiti', vorm: 'graffiti', twee: 1, mat: [.15, .22, 0, 0], kleur: '#c4d92e', kleur2: '#2c3a12', set: { size: .2, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .01 } },
  room: { naam: 'Slagroom', vorm: 'rond', pat: 'room', mat: [0, .5, 0, 0], kleur: '#fbeedd', set: { size: .17, bol: 1, chaos: .15, rand: 0, deuk: 0, k: .02 } },
  touw: { naam: 'Touw', vorm: 'rond', pat: 'touw', mat: [0, .85, .6, 0], kleur: '#c99a5b', set: { size: .13, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .01 } },
  schub: { naam: 'Schubben', vorm: 'rond', pat: 'schub', mat: [.75, .25, 0, 0], kleur: '#1f9d8b', set: { size: .18, bol: .8, chaos: .1, rand: 0, deuk: 0, k: .02 } },
  snoep: { naam: 'Snoep', vorm: 'rond', pat: 'snoep', twee: 1, mat: [0, .16, 0, 0], kleur: '#e2352b', kleur2: '#ffffff', set: { size: .14, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .02 } },
  regenboog: { naam: 'Boog', vorm: 'rond', pat: 'boog', mat: [0, .3, 0, 0], kleur: '#e2352b', set: { size: .22, bol: .55, chaos: 0, rand: 0, deuk: 0, k: 0 } },
  blokjes: { naam: 'Blokjes', vorm: 'rond', pat: 'pixel', twee: 1, mat: [0, .35, 0, 0], kleur: '#2338c4', kleur2: '#1fb3c4', set: { size: .16, bol: 1, chaos: 0, rand: 0, deuk: 0, k: 0 } },
  stekel: { naam: 'Stekels', vorm: 'rond', stekel: 1, mat: [1, .22, 0, 0], kleur: '#23262d', set: { size: .16, bol: 1, chaos: .1, rand: 0, deuk: 0, k: .03 } },
  bubbel: { naam: 'Bubbels', vorm: 'rond', bubbel: 1, mat: [0, .06, 0, 0], kleur: '#ec3fc0', set: { size: .19, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .02 } },
  las: { naam: 'Lasnaad', vorm: 'rond', pat: 'las', twee: 1, mat: [1, .24, 0, 0], kleur: '#aeb4bd', kleur2: '#5a6bb0', set: { size: .15, bol: .75, chaos: .12, rand: .05, deuk: 0, k: .02 } },
  ketting: { naam: 'Ketting', vorm: 'rond', ketting: 1, mat: [1, .14, 0, 0], kleur: '#e0b23c', set: { size: .13, bol: 1, chaos: 0, rand: 0, deuk: 0, k: 0 } },
  verf: { naam: 'Olieverf', vorm: 'rond', pat: 'verf', twee: 1, mat: [0, .42, 0, 0], kleur: '#2338c4', kleur2: '#f3a6c0', set: { size: .24, bol: .42, chaos: .2, rand: .35, deuk: 0, k: 0 } },
  brei: { naam: 'Breisel', vorm: 'rond', pat: 'brei', mat: [0, .95, .55, 0], kleur: '#c9483f', set: { size: .18, bol: .7, chaos: 0, rand: 0, deuk: 0, k: .01 } },
  stempel: { naam: 'Stempels', vorm: 'rond', stempel: 1, mat: [0, .14, 0, 0], kleur: '#f2c230', set: { size: .15, bol: 1.1, chaos: 0, rand: 0, deuk: 0, k: 0 } },
  lint: { naam: 'Lint', vorm: 'rond', pat: 'lint', twee: 1, mat: [.1, .28, 0, 0], kleur: '#ec3fc0', kleur2: '#8a1f6d', set: { size: .2, bol: 1, chaos: 0, rand: 0, deuk: 0, k: 0 } },
  tentakel: { naam: 'Tentakel', vorm: 'rond', pat: 'tent', twee: 1, mat: [0, .2, 0, 0], kleur: '#7a3fc4', kleur2: '#f6b6d2', set: { size: .19, bol: 1, chaos: .08, rand: 0, deuk: 0, k: .04 } },
  koraal: { naam: 'Koraal', vorm: 'rond', koraal: 1, mat: [0, .5, .25, 0], kleur: '#f0694a', set: { size: .14, bol: 1, chaos: .2, rand: 0, deuk: .15, k: .03 } },
  lak: { naam: 'Lak', vorm: 'rond', mat: [0, .5, 0, 10], kleur: '#101013', set: { size: .13, bol: 1, chaos: .3, rand: 0, deuk: .15, k: .15 } },
  parel: { naam: 'Parel', vorm: 'rond', mat: [0, .3, 0, 6], kleur: '#f2dfe2', set: { size: .17, bol: 1, chaos: .25, rand: 0, deuk: .1, k: .15 } },
  glas: { naam: 'Glas', vorm: 'rond', mat: [0, .04, 0, 9], kleur: '#dff0ea', set: { size: .13, bol: .9, chaos: .4, rand: 0, deuk: .3, k: .12 } },
  ijzer: { naam: 'Gietijzer', vorm: 'rond', druppel: 1, mat: [.85, .4, .25, 7], kleur: '#3a3a3c', set: { size: .16, bol: 1, chaos: .35, rand: 0, deuk: .1, k: .18 } },
  zand: { naam: 'Alu', vorm: 'rond', mat: [1, .4, .3, 8], kleur: '#d5d3e0', set: { size: .1, bol: 1, chaos: .3, rand: 0, deuk: .1, k: .1 } },
  doorn: { naam: 'Doorns', vorm: 'rond', web: 'doorn', mat: [0, .45, .12, 10], kleur: '#12361f', set: { size: .1, bol: 1, chaos: .15, rand: 0, deuk: .05, k: .16 } },
  druip: { naam: 'Druipers', vorm: 'rond', web: 'druip', mat: [0, .3, 0, 10], kleur: '#f2dc1a', set: { size: .11, bol: 1, chaos: .15, rand: 0, deuk: 0, k: .1 } },
  noppen: { naam: 'Noppen', vorm: 'rond', noppen: 1, mat: [1, .22, 0, 0], kleur: '#8f9196', set: { size: .08, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .005 } },
};
const BOOG = ['#e2352b', '#f07c2b', '#f2c230', '#2e9e58', '#1f8fd6', '#8a48c9'];
const CHIPS = ['#e23b2e', '#2f62c9', '#f0b429', '#23955a', '#1c1c1f', '#f28ab2', '#ffffff', '#e87a2a'];
const lin = c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

// staal = kleur + materiaal; mats = wat er uiteindelijk naar Blender gaat
function swatch(hex, br, plat) {
  const m = plat ? [0, .55, 0, 0] : BR[br].mat, key = hex + m.join() + (BR[br].chips && !plat ? 'c' : '');
  if (K.swKey[key] == null) { if (K.sw.length > 250) return 0; K.swKey[key] = K.sw.push({ hex, br, m, chips: !!(BR[br].chips && !plat), plat: !!plat }) - 1 }
  return K.swKey[key];
}
function matId(hex, m) { const key = hex + m.join('_'); if (K.matKey[key] == null) K.matKey[key] = K.mats.push({ hex, metal: m[0], rough: m[1], stijl: m[3], lin: rgb(hex).map(lin) }) - 1; return K.matKey[key] }

// ---------- paden ----------
function resample(P, step, closed) {
  const Q = closed ? [...P, P[0]] : P; if (Q.length < 2) return P.slice();
  let L = 0; const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], (a[2] - b[2]) * .5);
  for (let i = 1; i < Q.length; i++) L += d(Q[i - 1], Q[i]);
  const n = Math.max(1, Math.min(900, Math.round(L / step))), s = L / n, out = [Q[0].slice()]; let acc = 0, next = s;
  for (let i = 1; i < Q.length; i++) { const l = d(Q[i - 1], Q[i]); while (l > 0 && acc + l >= next - 1e-9 && out.length <= n) { const t = (next - acc) / l; out.push(Q[i - 1].map((v, k) => v + (Q[i][k] - v) * t)); next += s } acc += l }
  if (closed) out.pop(); return out;
}
function smooth(P, it, closed) {
  let A = P; const n = P.length; if (n < 4) return P;
  while (it--) A = A.map((p, i) => { if (!closed && (i == 0 || i == n - 1)) return p; const a = A[(i + n - 1) % n], b = A[(i + 1) % n]; return p.map((v, k) => v * .5 + (a[k] + b[k]) * .25) });
  return A;
}

// ---------- kaarten: per punt op het tekenvlak de afstand tot de rand (E), dikte (R), diepte (Z) ----------
const STEMPEL = {
  ster: Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? .46 : 1, a = 1.5708 + i * .62832; return [Math.cos(a) * r, Math.sin(a) * r] }),
  hart: Array.from({ length: 36 }, (_, i) => { const t = i / 36 * 6.2832; return [Math.sin(t) ** 3 * .95, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16.5] }),
  bloem: Array.from({ length: 50 }, (_, i) => { const t = i / 50 * 6.2832, r = .66 + .32 * Math.cos(5 * t); return [Math.sin(t) * r, Math.cos(t) * r] }),
  kruis: [[.32, .95], [-.32, .95], [-.32, .32], [-.95, .32], [-.95, -.32], [-.32, -.32], [-.32, -.95], [.32, -.95], [.32, -.32], [.95, -.32], [.95, .32], [.32, .32]],
};
function buildMaps(st, cell, quick) {
  const s = st.set, b = BR[st.brush], line = st.fill == 'lijn', M = (quick ? 6 : 13) * cell; let P = st.pts;
  if (P.length == 1) P = line ? [P[0], P[0].map((v, i) => i ? v : v + 1e-4)] : P;
  const step = line ? Math.max(cell * 1.3, s.size * .2) : Math.max(cell * 2, .03);
  P = st.vast ? resample(P, line ? step : cell * 3, st.closed) : smooth(resample(smooth(P, 2), step, !line || st.closed), line ? 3 : 2, !line || st.closed);
  let len = 0; const S = P.map((p, i) => i ? len += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0), sz = s.size, sd = st.seed || 1;
  const T = Math.min(len * .45, sz * 7), lintH = [];
  let Rr = P.map((p, i) => {
    let r = sz * (p[3] ?? 1), a = S[i] / sz; r *= 1 + s.chaos * .75 * n3(a * .55, sd, 7) + s.chaos * .3 * n3(a * 1.6, sd, 3);
    if (b.pat == 'tent' && line) r *= 1.05 - .85 * S[i] / (len || 1);
    if (b.pat == 'lint' && line) { const n = P.length, q = P[Math.min(n - 1, i + 2)], o = P[Math.max(0, i - 2)], h = Math.sin(Math.atan2(q[1] - o[1], q[0] - o[0]) - .78); lintH[i] = h; r *= Math.max(.16, Math.abs(h)) }
    if (b.druppel) r *= .72 + .3 * Math.abs(Math.sin(a * .95 + 2 * n3(a * .3, sd, 1)));
    for (const [e, q] of [[s.begin, S[i]], [s.einde, len - S[i]]]) { if (st.closed || !line) break; if (e == 'spits') r *= Math.sqrt(Math.min(1, q / T + .004)) * Math.min(1, .35 + q / T); if (e == 'bol') r *= 1 + .75 * Math.exp(-((q / (sz * 1.3)) ** 2)) }
    return Math.max(r, cell * 1.4);
  });
  const LP = st.loops && !line ? st.loops.map(l => resample(l, cell * 2, true)) : [P]; if (st.loops && !line) P = LP.flat();
  const binnen = (x, y) => { let wn = 0; for (const L of LP) for (let q = 0, p = L.length - 1; q < L.length; p = q++) { const A = L[p], B = L[q], c = (B[0] - A[0]) * (y - A[1]) - (B[1] - A[1]) * (x - A[0]); if (A[1] <= y) { if (B[1] > y && c > 0) wn++ } else if (B[1] <= y && c < 0) wn-- } return wn != 0 };
  let segs = null, circ = false, h_ = 0; const rnd = () => h3(h_++, sd, 77), op = t => { const x = Math.max(0, Math.min(P.length - 1.0001, t * (P.length - 1))), j = x | 0, f = x - j; return [P[j].map((v, k) => v + ((P[j + 1] || P[j])[k] - v) * f), Rr[j]] };
  if ((b.stempel || b.ketting) && !line) { const o = Math.max(len, 1e-6); P = [...P, P[0]]; Rr = [...Rr, Rr[0]]; len = o + Math.hypot(P[P.length - 1][0] - P[P.length - 2][0], P[P.length - 1][1] - P[P.length - 2][1]) }
  if (b.stempel || b.ketting) { segs = []; circ = true; const dicht = st.closed || !line, stap = sz * (b.stempel ? 2.05 : 1.62), n = Math.max(dicht ? 3 : 1, Math.round(len / stap));
    for (let i = 0; i <= n && !(dicht && i == n); i++) { const t = i / n, [p, r] = op(t), [q] = op(Math.min(1, t + .4 / n)), [o] = op(Math.max(0, t - .4 / n)), a = Math.atan2(q[1] - o[1], q[0] - o[0]), c = Math.cos(a), s = Math.sin(a), pt = (x, y, z) => [p[0] + (x * c - y * s) * r, p[1] + (x * s + y * c) * r, p[2] + (z || 0) * r];
      if (b.stempel) segs.push({ poly: STEMPEL[st.stempel || 'ster'].map(v => pt(v[0], v[1])), z: p[2] });
      else if (i & 1) segs.push([pt(-1.05, 0, .16), pt(1.05, 0, .16), r * .3, r * .3, 0, 0]);
      else { const K_ = []; for (let j = 0; j < 14; j++) { const h = j / 14 * 6.2832; K_.push(pt(Math.cos(h) * .62 + Math.sign(Math.cos(h)) * .5, Math.sin(h) * .72)) } K_.forEach((A, j) => segs.push([A, K_[(j + 1) % 14], r * .28, r * .28, 0, 0])) } }
  } else if (b.noppen || b.bubbel) { segs = []; circ = true; const bal = (x, y, z, r, s) => { const p = [x, y, z]; segs.push([p, p, r, r, s, s]) };
    if (line) { if (b.noppen) { const n = Math.max(1, Math.round(len / (sz * 2.35))); for (let i = 0; i <= n && !(st.closed && i == n); i++) { const [p, r] = op(i / n); bal(p[0], p[1], p[2], r, i) } }
      else { const n = Math.min(500, Math.max(3, Math.round(len / (sz * .3)))); for (let i = 0; i <= n; i++) { const [p, r] = op(i / n), a = rnd() * 6.283, d = Math.sqrt(rnd()) * r * .75, q = (.22 + .5 * rnd() ** 1.6) * r; bal(p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d, p[2] + (rnd() - .3) * r * .5, q, i) } } }
    else { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of P) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]) } const g = sz * (b.noppen ? 2.3 : .62); let j = 0; for (let y = y0; y <= y1 && segs.length < 3000; y += g * .87, j++) for (let x = x0 + (j & 1) * g / 2; x <= x1; x += g) { const u = x + (b.noppen ? 0 : (rnd() - .5) * g), v = y + (b.noppen ? 0 : (rnd() - .5) * g); if (binnen(u, v)) bal(u, v, P[0][2] + (b.noppen ? 0 : (rnd() - .3) * sz * .5), b.noppen ? sz : (.22 + .5 * rnd() ** 1.6) * sz, j) } if (!segs.length) bal((x0 + x1) / 2, (y0 + y1) / 2, P[0][2], sz, 0) }
  } else if (line) { segs = []; const n = st.closed ? P.length : P.length - 1, m = b.stekel ? .5 : 1; for (let q = 0; q < n; q++) { const k = (q + 1) % P.length; segs.push([P[q], P[k], Rr[q] * m, Rr[k] * m, b.pat == 'lint' ? lintH[q] : S[q], b.pat == 'lint' ? lintH[k] : k ? S[k] : len + 1e-3]) } }
  if (b.koraal) { segs ??= []; const tak = (x, y, z, a, r, d) => { const L = r * (2.6 + 2.2 * rnd()), X = x + Math.cos(a) * L, Y = y + Math.sin(a) * L; if (segs.length > 900) return; segs.push([[x, y, z], [X, Y, z], r, r * .8, 0, 0]); if (d) for (const k of [-1, 1]) if (rnd() < .82) tak(X, Y, z, a + k * (.35 + .5 * rnd()), r * .78, d - 1); else 0; else segs.push([[X, Y, z], [X, Y, z], r * 1.15, r * 1.15, 0, 0]) }; const n = Math.min(60, Math.max(1, Math.round(len / (sz * 2.1)))); for (let i = 0; i <= n; i++) { const t = (i + .2 + .5 * rnd()) / (n + 1), [p, r] = op(t), [q] = op(Math.min(1, t + .02)), a = Math.atan2(q[1] - p[1], q[0] - p[0]), k = line ? (i & 1 ? 1 : -1) : binnen(p[0] - Math.sin(a) * cell * 3, p[1] + Math.cos(a) * cell * 3) ? -1 : 1; tak(p[0], p[1], p[2], a + k * (1 + .5 * rnd()), r * .55, 2) } }
  if (b.stekel) { segs ??= []; const n = Math.min(400, Math.max(2, Math.round(len / (sz * .42)))); for (let i = 0; i <= n; i++) { const t = i / n, [p, r] = op(t), [q] = op(Math.min(1, t + .5 / n)), [o] = op(Math.max(0, t - .5 / n)); let dx = q[0] - o[0], dy = q[1] - o[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; const kant = line ? (i & 1 ? 1 : -1) : 0; for (const k of kant ? [kant] : [1, -1]) { const L = r * (1.15 + .7 * rnd()), h = (rnd() - .35) * .9, nx = -dy * k + dx * h, ny = dx * k + dy * h; if (!kant && binnen(p[0] + nx * cell * 3, p[1] + ny * cell * 3)) continue; segs.push([p, [p[0] + nx * L, p[1] + ny * L, p[2]], r * .38, cell * 1.1, 0, 0]) } } }
  let takken = null; if (b.web) { // zijtakken die met een vlies aan de streek vastgroeien
    takken = []; const n = Math.min(70, Math.max(1, Math.round(len / (sz * (b.web == 'doorn' ? 3 : 1.5))))), buig = (p, a, da, L, f) => { const k = 9, T = []; let [x, y] = p, o = [x, y, p[2]], r0 = f(0); for (let j = 1; j <= k; j++) { a += da / k; x += Math.cos(a) * L / k; y += Math.sin(a) * L / k; const q = [x, y, p[2]], r1 = f(j / k); T.push([o, q, r0, r1, 0, 0]); o = q; r0 = r1 } takken.push(T); return [x, y, a] };
    for (let i = 0; i <= n; i++) { const t = Math.min(1, (i + .5 * rnd()) / n), [p, r] = op(t), [q] = op(Math.min(1, t + .02)), [o] = op(Math.max(0, t - .02)), a = Math.atan2(q[1] - o[1], q[0] - o[0]);
      if (b.web == 'doorn') { const k = line ? (i & 1 ? 1 : -1) : binnen(p[0] - Math.sin(a) * cell * 3, p[1] + Math.cos(a) * cell * 3) ? -1 : 1, L = sz * (3.2 + 4.5 * rnd()), h = a + k * (1.25 - .5 * rnd()); buig(p, h, -k * (.3 + .9 * rnd()), L, u => cell * 1.1 + (r * .95 - cell * 1.1) * (1 - u) ** 1.15); if (rnd() < .4) { const T = takken[takken.length - 1][4], e = T[1]; buig(e, h + k * .7, -k * .6, L * .5, u => cell * 1.1 + Math.max(0, T[3] - cell * 1.1) * (1 - u)) } }
      else { if (!line && binnen(p[0], p[1] - cell * 4)) continue; const L = sz * (1.2 + 13 * rnd() ** 2.4), d = r * (.26 + .16 * rnd()), g = Math.min(.9, L / (sz * 1.4)); buig(p, -1.5708 + (rnd() - .5) * .25, (rnd() - .5) * .25, L, u => (u > .84 ? d * (1 + .85 * g * Math.sin((u - .84) / .16 * 2.2)) : d * (1.25 - .35 * u))) } }
    if (!line) { segs = takken.flat(); takken = null } }
  const rm = segs ? segs.reduce((m, g) => Math.max(m, g.poly ? sz : Math.max(g[2], g[3])), 0) : 0, pad = rm + M + 2 * cell;
  let a = 1e9, c = 1e9, d = -1e9, e = -1e9, z0 = 1e9, z1 = -1e9; for (const p of segs ? P.concat(...segs.map(g => g.poly || [g[0], g[1]]), ...(takken || []).map(T => T.map(g => g[1]))) : P) { a = Math.min(a, p[0]); d = Math.max(d, p[0]); c = Math.min(c, p[1]); e = Math.max(e, p[1]); z0 = Math.min(z0, p[2]); z1 = Math.max(z1, p[2]) }
  const u0 = a - pad, v0 = c - pad, w = Math.ceil((d - a + 2 * pad) / cell) + 2, h = Math.ceil((e - c + 2 * pad) / cell) + 2, N = w * h;
  if (N > 4e6) throw Error('groot');
  const E = new Float32Array(N).fill(-BIG), R = new Float32Array(N).fill(sz), Z = new Float32Array(N), pat = b.pat && line, W = pat ? new Float32Array(N) : null, L = pat ? new Float32Array(N) : null; let U = null, G = null, um = 0;
  const stempel = g => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of g.poly) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]) }
    x0 = Math.max(0, ((x0 - M - u0) / cell) | 0); y0 = Math.max(0, ((y0 - M - v0) / cell) | 0); x1 = Math.min(w - 1, Math.ceil((x1 + M - u0) / cell)); y1 = Math.min(h - 1, Math.ceil((y1 + M - v0) / cell)); const O = [], P = g.poly; let mx = cell;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = u0 + x * cell, py = v0 + y * cell; let m = 1e9, wn = 0; for (let q = 0, p = P.length - 1; q < P.length; p = q++) { const A = P[p], B = P[q], dx = B[0] - A[0], dy = B[1] - A[1], ax = px - A[0], ay = py - A[1]; let t = (ax * dx + ay * dy) / (dx * dx + dy * dy); t = t < 0 ? 0 : t > 1 ? 1 : t; m = Math.min(m, (ax - dx * t) ** 2 + (ay - dy * t) ** 2); if (A[1] <= py) { if (B[1] > py && dx * ay - dy * ax > 0) wn++ } else if (B[1] <= py && dx * ay - dy * ax < 0) wn-- } const D = (wn ? 1 : -1) * Math.sqrt(m); if (D > mx) mx = D; O.push(y * w + x, D) }
    for (let i = 0; i < O.length; i += 2) if (O[i + 1] > E[O[i]]) { E[O[i]] = O[i + 1]; R[O[i]] = mx; Z[O[i]] = g.z } };
  const streep = () => { for (const g of segs) { if (g.poly) { stempel(g); continue } const [A, B, ra, rb, sa, sb] = g;
    const m = Math.max(ra, rb) + M, dx = B[0] - A[0], dy = B[1] - A[1], l2 = dx * dx + dy * dy || 1e-12, l1 = Math.sqrt(l2);
    const x0 = Math.max(0, ((Math.min(A[0], B[0]) - m - u0) / cell) | 0), x1 = Math.min(w - 1, Math.ceil((Math.max(A[0], B[0]) + m - u0) / cell)), y0 = Math.max(0, ((Math.min(A[1], B[1]) - m - v0) / cell) | 0), y1 = Math.min(h - 1, Math.ceil((Math.max(A[1], B[1]) + m - v0) / cell));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = u0 + x * cell - A[0], py = v0 + y * cell - A[1]; let t = (px * dx + py * dy) / l2; const t0 = t; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const r = ra + (rb - ra) * t, D = r - Math.hypot(px - dx * t, py - dy * t), i = y * w + x; if (D > E[i]) { E[i] = D; if (line || circ) { R[i] = r; Z[i] = A[2] + (B[2] - A[2]) * t } if (pat) { W[i] = b.pat == 'lint' ? sa + (sb - sa) * t : sa + (sb - sa) * t + (sa == 0 && t0 < 0 || sb >= len - 1e-3 && t0 > 1 ? (t0 - t) * l1 : 0); L[i] = (dx * py - dy * px) / l1 / r } }
    } } };
  if (!line && !circ) {
    let n = P.length, za = 0; for (const p of P) za += p[2] / n; Z.fill(za); z0 = z1 = za;
    for (let y = 0; y < h; y++) { const py = v0 + y * cell; for (let x = 0; x < w; x++) { const px = u0 + x * cell; let m = 1e9, wn = 0;
      for (const P of LP) for (let n = P.length, q = 0, p = n - 1; q < n; p = q++) { const A = P[p], B = P[q], dx = B[0] - A[0], dy = B[1] - A[1], ax = px - A[0], ay = py - A[1]; let t = (ax * dx + ay * dy) / (dx * dx + dy * dy || 1e-12); t = t < 0 ? 0 : t > 1 ? 1 : t; const X = ax - dx * t, Y = ay - dy * t, D = X * X + Y * Y; if (D < m) m = D;
        if (A[1] <= py) { if (B[1] > py && dx * ay - dy * ax > 0) wn++ } else if (B[1] <= py && dx * ay - dy * ax < 0) wn-- }
      E[y * w + x] = (wn ? 1 : -1) * Math.sqrt(m) } }
  }
  if (segs) streep();
  if (takken) { // zacht maximum van de doorsneden, zo ontstaan vliezen in de oksels
    U = new Float32Array(N); const q2 = i => { const e = E[i], r = R[i]; return e < -BIG / 2 ? -BIG : r * r - (r - e) ** 2 }, k2 = sz * sz * 1.5, E0 = E.slice(), R0 = R.slice(), Z0 = Z.slice(); for (let i = 0; i < N; i++) U[i] = q2(i); const hoofdS = segs;
    for (const T of takken) { E.fill(-BIG); segs = T; streep(); for (let i = 0; i < N; i++) { if (E[i] < -BIG / 2) continue; const a = U[i], c = q2(i), h = Math.max(k2 - Math.abs(a - c), 0) / k2; U[i] = Math.max(a, c) + h * h * k2 * .3; if (E[i] > E0[i]) { E0[i] = E[i]; R0[i] = R[i]; Z0[i] = Z[i] } } }
    segs = hoofdS; E.set(E0); R.set(R0); Z.set(Z0); for (let i = 0; i < N; i++) { if (U[i] > um) um = U[i]; if (U[i] > 0 && E[i] < cell) E[i] = cell } G = new Float32Array(N); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; G[i] = Math.hypot(U[i + 1] - U[i - 1], U[i + w] - U[i - w]) / (2 * cell) }
  }
  if (s.rand > 0) { const f = 1 / (sz * .3); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (E[i] > -M) { const X = (u0 + x * cell) * f, Y = (v0 + y * cell) * f; E[i] += s.rand * R[i] * (.32 * n3(X, Y, sd) + .16 * n3(X * 2.3, Y * 2.3, sd + 4)) } }
  let z2 = sz; if (!line && !circ && (b.vorm == 'sticker' || b.vorm == 'graffiti')) { let me = 0; for (let i = 0; i < N; i++) if (E[i] > me) me = E[i]; z2 = Math.min(sz, me * .85) }
  const lw = Math.max(.09 * z2, 1.9 * cell), inset = st.brush == 'sticker' ? 2 * lw + .3 * z2 : 0;
  if (!circ && st.fill == 'kussen' && (b.vorm == 'rond' || b.vorm == 'ribbel' || b.vorm == 'sticker')) {
    // opblazen: los een vliesvergelijking op binnen de omtrek; de wortel ervan is een mooi bol kussen
    U = new Float32Array(N); const idx = [], q = 4 * cell * cell, big = Math.max(w, h), om = 2 / (1 + Math.sin(Math.PI / big)), th = (i, j) => { const a = E[i] - inset, b = inset - E[j]; return 1 / Math.max(.08, a / (a + b)) };
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (E[i] > inset) idx.push(i) }
    const dg = new Float32Array(idx.length), nb = [1, -1, w, -w]; idx.forEach((i, k) => { let D = 0; for (const o of nb) D += E[i + o] > inset ? 1 : th(i, i + o); dg[k] = D });
    for (let it = Math.round(big * (quick ? .5 : 1.3)); it--;) for (let k = 0; k < idx.length; k++) { const i = idx[k]; U[i] += om * ((U[i + 1] + U[i - 1] + U[i + w] + U[i - w] + q) / dg[k] - U[i]) }
    for (const i of idx) if (U[i] > um) um = U[i];
    const V = U.slice(), smp = (x, y) => { x = Math.max(0, Math.min(w - 1.01, x)); y = Math.max(0, Math.min(h - 1.01, y)); const i = x | 0, j = y | 0, a = x - i, b = y - j, k = j * w + i; return (V[k] * (1 - a) + V[k + 1] * a) * (1 - b) + (V[k + w] * (1 - a) + V[k + w + 1] * a) * b };
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, e = E[i] - inset; if (e <= 0 && e > -M - inset) { let gx = E[i + 1] - E[i - 1], gy = E[i + w] - E[i - w]; const g = Math.hypot(gx, gy) || 1, o = -2 * e / cell; U[i] = Math.min(-1e-6, -smp(x + gx / g * o, y + gy / g * o)) } else if (e <= -M - inset) U[i] = -1 }
    G = new Float32Array(N); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; G[i] = Math.hypot(U[i + 1] - U[i - 1], U[i + w] - U[i - w]) / (2 * cell) }
  }
  const bol = s.bol; let H = takken ? Math.sqrt(um) * Math.max(1, bol) : line || circ ? rm * Math.max(1, bol) : st.fill == 'blok' ? sz : b.vorm == 'beitel' ? 0 : Math.sqrt(um) * bol;
  if (!line && !circ && b.vorm == 'beitel' && st.fill == 'kussen') { let m = 0; for (let i = 0; i < N; i++) if (E[i] > m) m = E[i]; H = m * 1.1 * bol }
  H += sz * .5 + (b.pat == 'pixel' ? sz * 1.5 : 0) + (b.kreuk || 0) * sz + s.deuk * sz * .4;
  return { w, h, u0, v0, u1: u0 + (w - 1) * cell, v1: v0 + (h - 1) * cell, cell, E, R, Z, U, G, W, L, um, M, circ, sz: z2, len, web: !!takken, lw, inset, zlo: z0 - H - M, zhi: z1 + H + M };
}

// ---------- van kaart naar 3D-afstand ----------
function makeField(st, m) {
  const { w, h, u0, v0, cell, E, R, Z, U, G, W, L, lw, inset } = m, s = st.set, b = BR[st.brush], c = s.bol, line = st.fill == 'lijn' || m.circ, pat = b.pat, gp = Math.max(s.size * .5, 4.2 * cell), sz = m.sz, vorm = b.vorm, q = 1 / cell, sd = (st.seed || 1) * 3.7;
  const box = (a, b) => a > 0 || b > 0 ? Math.hypot(a > 0 ? a : 0, b > 0 ? b : 0) : a > b ? a : b;
  const fr = x => x - Math.floor(x), Es = (u, v) => { const i = Math.round((u - u0) * q), j = Math.round((v - v0) * q); return i < 0 || j < 0 || i >= w || j >= h ? -BIG : E[j * w + i] };
  return (u, v, z) => {
    const X = (u - u0) * q, Y = (v - v0) * q, i = Math.floor(X), j = Math.floor(Y); if (i < 0 || j < 0 || i > w - 2 || j > h - 2) return BIG;
    const k = j * w + i; if (E[k] < -m.M - 4 * cell) return BIG; const a = X - i, d = Y - j, A = (1 - a) * (1 - d), B = a * (1 - d), C = (1 - a) * d, D = a * d, e = E[k] * A + E[k + 1] * B + E[k + w] * C + E[k + w + 1] * D;
    if (e < -m.M) return BIG; LAY = LAY2 = 0; LM = BIG;
    if (st.door) return -e;
    const r = line ? R[k] * A + R[k + 1] * B + R[k + w] * C + R[k + w + 1] * D : sz; z -= Z[k] * A + Z[k + 1] * B + Z[k + w] * C + Z[k + w + 1] * D;
    const az = z < 0 ? -z : z; let f, rr = r;
    if (pat == 'pixel') { // op een rooster van bakstenen
      const i = Math.floor(u / gp), j = Math.floor(v / gp), x = (i + .5) * gp, y = (j + .5) * gp, g = Es(x, y), T = gp * .5 * c; LAY = h3(i, j, sd | 0) > .62 ? 1 : 0; if (g < 0) return Math.max(cell * .8, Math.min(gp * .5 + cell - Math.max(Math.abs(u - x), Math.abs(v - y)), 1) * .5 + cell * .3);
      const n = st.fill == 'lijn' ? (g > r * .55 ? 2 : 1) : Math.min(st.fill == 'blok' ? 2 : 5, 1 + Math.floor(g / (gp * 1.6))), H = T * n + h3(j, i, 3) * T * .25, bv = Math.min(gp * .16, 1.6 * cell); return Math.max(box(Math.max(Math.abs(u - x), Math.abs(v - y)) - gp * .5 + cell * .55 + bv, Math.abs(z) - H + bv) - bv, st.plat ? -z - gp * .3 : -BIG);
    }
    if (vorm == 'sticker' || vorm == 'graffiti') {
      const st1 = vorm == 'sticker'; f = box(-e, az - lw * .8); let g, f2 = BIG; const leg = n => { if (g < f) { f2 = f; LAY2 = LAY; f = g; LAY = n } else if (g < f2) { f2 = g; LAY2 = n } };
      if (st1) {
        g = box(lw - e, Math.abs(z - lw * .5) - lw * .8); leg(1);
        const er = e - 2 * lw, bv = r * .16; g = box(bv - er, Math.abs(z) - r * .36 + bv) - bv; leg(2);
        const zc = z - r * .3;
        if (line) { const rc = Math.max(r - inset * r / sz, cell); g = (Math.hypot(r - e, zc / c) - rc) * Math.min(1, c) }
        else if (st.fill == 'kussen') { const u_ = U[k] * A + U[k + 1] * B + U[k + w] * C + U[k + w + 1] * D, gu = G[k] * A + G[k + 1] * B + G[k + w] * C + G[k + w + 1] * D; g = -(u_ * c * c - zc * zc) / Math.max(cell, Math.hypot(c * c * gu, Math.abs(zc) + (u_ > 0 ? Math.sqrt(u_) * c : 0))); if (e < inset) g = Math.max(g, (inset - e) * .9); if (!m.um) g = BIG }
        else g = box(inset + bv - e, Math.abs(zc) - r * .7 * c + bv) - bv;
        leg(3);
      } else {
        g = box(Math.abs(e - 1.6 * lw) - .6 * lw, Math.abs(z) - lw * 1.25); leg(1);
        const eb = e - 3 * lw, top = lw * .6 + Math.min(eb * 1.35, (st.fill == 'blok' ? 1 : .5) * r * c); g = Math.max((az - top) * .6, -eb); if (LAY == 1 && g >= f) { if (g < f2 && LAY2 == 1) f2 = g } else if (LAY == 1) f = g; else leg(1);
      }
      LM = f2 - f; f = Math.max(f, -z - lw * .8);
    } else {
      if (st.fill == 'blok' && !m.circ) { const bv = Math.min(sz * .3, .05); f = box(bv - e, az - sz + bv) - bv; if (vorm == 'ribbel') f += sz * .14 * (.5 + .5 * Math.cos(6.283 * e / (sz * .55))) }
      else if (vorm == 'beitel') { const H = 1.1 * c; f = (az - H * e) / Math.sqrt(1 + H * H) }
      else if (line && !m.web) { f = (pat == 'boog' || pat == 'lint') && !m.circ ? box(.018 - e, az - Math.min(sz * (pat == 'lint' ? .2 : .45), .12) * c + .018) - .018 : (Math.hypot(r - e, az / c) - r) * Math.min(1, c); if (vorm == 'ribbel') f += r * .13 * (.5 - .5 * Math.cos(Math.PI * 4 * (r - e) / r)) }
      else { const u_ = U[k] * A + U[k + 1] * B + U[k + w] * C + U[k + w + 1] * D, gu = G[k] * A + G[k + 1] * B + G[k + w] * C + G[k + w + 1] * D; if (!line) rr = Math.min(sz, u_ > 0 ? Math.sqrt(u_) * c * 1.1 : 0); f = -(u_ * c * c - z * z) / Math.max(cell, Math.hypot(c * c * gu, az + (u_ > 0 ? Math.sqrt(u_) * c : 0))); if (vorm == 'ribbel') f += rr * .14 * (.5 - .5 * Math.cos(6.283 * e / (sz * .55))) }
      if ((!line || m.web) && e < 0) f = Math.max(f, -e * .9);
      if (pat && f < r && f > -r) { // patroon langs de streek, of over het hele vlak bij een vulling
        const fa = Math.min(1, 1.8 - 1.8 * Math.abs(f) / r), l = line ? L[k] * A + L[k + 1] * B + L[k + w] * C + L[k + w + 1] * D : 0, wA = line ? W[k] : 0, t = line ? (Math.abs(W[k + w + 1] - wA) > 4 * cell ? wA : wA * A + W[k + 1] * B + W[k + w] * C + W[k + w + 1] * D) : 0, th = Math.asin(l < -1 ? -1 : l > 1 ? 1 : l) * (z < 0 ? -1 : 1);
        if (pat == 'touw') { const g = Math.abs(Math.sin(Math.PI * (line ? t / (r * 1.25) + th * .55 : (u + v) / (sz * 1.1)))); f += fa * rr * .26 * (1 - g) ** 1.6 }
        else if (pat == 'room') { const g = line ? .5 - .5 * Math.cos(5 * th + t / r * 2.1) : .5 - .5 * Math.cos((u * 1.2 + v) / sz * 5); f += fa * rr * .3 * g - (line ? r * .1 * Math.sin(t / r * 2.1) * (1 - Math.abs(l)) : 0) }
        else if (pat == 'schub') { let g; if (line) g = fr(t / (r * .62) + .75 * l * l); else { const y = v / (sz * .62), n = Math.floor(y), x = fr(u / (sz * 1.15) + (n & 1) * .5) - .5; g = fr(y + 1.9 * x * x) } f += fa * rr * .3 * g }
        else if (pat == 'las') { const g = line ? fr(t / (r * .42) - .7 * l * l) : fr((u + v) / (sz * .5)); f += fa * rr * .17 * g * g; if (line) { const q = Math.abs(l) - .74; LAY = q > 0 ? 1 : 0; LAY2 = 1 - LAY; LM = Math.abs(q) * r } }
        else if (pat == 'verf') { const a = line ? l * 4.6 : v / sz * 4.6, k = line ? t / sz * .32 : u / sz * .32, h1 = n3(a, k, sd), h2 = n3(a * 2.7, k * 1.6, sd + 7); f -= fa * rr * (.2 * h1 + .14 * h2) * (z > 0 ? 1 : .3); const q = n3(a * .75 + 9, k * .8, sd + 3) + .35 * h2 - .22; LAY = q > 0 ? 1 : 0; LAY2 = 1 - LAY; LM = Math.abs(q) * sz * .22 }
        else if (pat == 'brei') { const q = line ? Math.abs(l) : Math.abs(fr(u / (sz * 1.5)) * 2 - 1), a = line ? t / (r * .72) : v / (sz * .72), g = Math.abs(Math.sin(Math.PI * (a - q * .85))); f += fa * rr * (.3 * (1 - g) ** 1.8 + .26 * Math.exp(-((q / .13) ** 2)) + (line ? 0 : .2 * Math.exp(-(((1 - q) / .13) ** 2)))) }
        else if (pat == 'lint') { if (line) LAY = t < 0 ? 1 : 0; else { const g = fr((u + v) / (sz * 2)); LAY = g < .5 ? 0 : 1; LAY2 = 1 - LAY; LM = (.25 - Math.abs(g % .5 - .25)) * sz * 1.4 } }
        else if (pat == 'tent') { const q = line ? r : sz, a = line ? Math.log(Math.max(.02, 1.05 - .85 * Math.min(1, t / (m.len || 1)))) * -(m.len || 1) / (.85 * sz * .95) : v / (sz * .95), y = fr(a) - .5, x = line ? Math.abs(l) - .4 : (fr(u / (sz * .95) + .5 * (Math.floor(a) & 1)) - .5), d = Math.hypot(line ? x * 1.25 : x, y), k = .27; if (z > 0 && d < k + .12) { f -= fa * rr * .2 * Math.max(0, 1 - (d / k) ** 4); f += fa * rr * .26 * Math.max(0, 1 - (d / (k * .55)) ** 2) } LAY = z > 0 && d < k ? 1 : 0; LAY2 = 1 - LAY; if (z > 0) LM = Math.abs(d - k) * q * .8 }
        else if (pat == 'snoep') { const p = fr(line ? t / (r * 2.6) + th * .28 : (u + v) / (sz * 2.4)); LAY = p < .5 ? 0 : 1; LAY2 = 1 - LAY; LM = (.25 - Math.abs(p % .5 - .25)) * 2.4 * (line ? r : sz) }
        else if (pat == 'boog') { const g = line ? (l + 1) * 3 : Math.max(0, e) / (sz * .32), n = Math.max(0, Math.floor(g)); LAY = line ? Math.min(5, n) : n % 6; { const q = g - n, o = q < .5 ? n - 1 : n + 1; if (o >= 0 && (!line || o < 6)) { LAY2 = o % 6; LM = Math.min(q, 1 - q) * (line ? r / 3 : sz * .32) } } f += fa * rr * .05 * (Math.abs(fr(g) - .5) * 2) ** 6 }
      }
      if (st.plat) f = Math.max(f, -z - r * .12);
      const fade = Math.min(1, 1.6 - 1.6 * Math.abs(f) / sz); if (fade > 0) {
        if (s.deuk > 0) { const g = .8 / sz; f += fade * s.deuk * rr * .42 * (n3(u * g + sd, v * g, z * g) + .4 * n3(u * g * 2.3, v * g * 2.3 + sd, z * g * 2.3)) }
        if (b.kreuk) { const g = 1.15 / sz, p = 1 - 2 * Math.abs(n3(u * g + sd, v * g, z * g + 5)), o = 1 - 2 * Math.abs(n3(u * g * 2.6, v * g * 2.6 + sd, z * g * 2.6)); f -= fade * b.kreuk * rr * (.3 * p + .2 * o - .1) }
      }
    }
    return f;
  };
}

// ---------- delen ----------
// deel = { o: hoek in cellen, n: aantal cellen, f: afstanden, c: staal per cel }
const band = () => 16 * K.cell;
function raster(st, m, F, clip) {
  const cell = K.cell, z0 = st.door ? -40 : m.zlo, z1 = st.door ? 40 : m.zhi, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const u of [m.u0, m.u1]) for (const v of [m.v0, m.v1]) for (const z of [z0, z1]) for (let a = 0; a < 3; a++) { const p = F.O[a] + F.R[a] * u + F.U[a] * v + F.N[a] * z; lo[a] = Math.min(lo[a], p); hi[a] = Math.max(hi[a], p) }
  let o = lo.map(v => Math.floor(v / cell) - 2), t = hi.map(v => Math.ceil(v / cell) + 2);
  if (clip) { o = o.map((v, a) => Math.max(v, clip.o[a])); t = t.map((v, a) => Math.min(v, clip.o[a] + clip.n[a] - 1)) }
  const n = t.map((v, a) => v - o[a] + 1); if (n.some(v => v < 2)) return null;
  const N = n[0] * n[1] * n[2]; if (N > 3e7) throw Error('groot');
  const B = band(), f = new Float32Array(N).fill(B), c = new Uint8Array(N), c2 = new Uint8Array(N), cm = new Uint8Array(N).fill(255), ms = 32 / cell, fld = makeField(st, m), sw = st.sw, dx = F.R[0] * cell, dy = F.U[0] * cell, dz = F.N[0] * cell;
  let any = false, i = 0;
  for (let z = 0; z < n[2]; z++) for (let y = 0; y < n[1]; y++) {
    const X = o[0] * cell - F.O[0], Y = (o[1] + y) * cell - F.O[1], Z = (o[2] + z) * cell - F.O[2]; let u = X * F.R[0] + Y * F.R[1] + Z * F.R[2], v = X * F.U[0] + Y * F.U[1] + Z * F.U[2], q = X * F.N[0] + Y * F.N[1] + Z * F.N[2];
    for (let x = 0; x < n[0]; x++, i++, u += dx, v += dy, q += dz) { if (q < z0 || q > z1 || u < m.u0 || v < m.v0 || u > m.u1 || v > m.v1) continue; const g = fld(u, v, q); if (g < B) { f[i] = g < -B ? -B : g; c[i] = sw[LAY]; if (LM < B) { c2[i] = sw[LAY2]; const q = LM * ms; cm[i] = q > 255 ? 255 : q } else c2[i] = c[i]; if (g < 0) any = true } }
  }
  if (!any) return null;
  if (!clip) for (let z = 0; z < n[2]; z++) for (let y = 0; y < n[1]; y++) { const e = z == 0 || y == 0 || z == n[2] - 1 || y == n[1] - 1, r = (z * n[1] + y) * n[0]; if (e) for (let x = 0; x < n[0]; x++) { if (f[r + x] < cell) f[r + x] = cell } else { if (f[r] < cell) f[r] = cell; if (f[r + n[0] - 1] < cell) f[r + n[0] - 1] = cell } }
  return { o, n, f, c, c2, cm };
}
function grow(p, o, t) { // kopie van deel p die minstens van o tot t loopt
  const O = p.o.map((v, a) => Math.min(v, o[a])), T = p.o.map((v, a) => Math.max(v + p.n[a], t[a])), n = T.map((v, a) => v - O[a]), N = n[0] * n[1] * n[2]; if (N > 6e7) throw Error('groot');
  if (n.every((v, a) => v == p.n[a])) return { ...p, f: p.f.slice(), c: p.c.slice(), c2: p.c2.slice(), cm: p.cm.slice(), geo: null, hs: null };
  const f = new Float32Array(N).fill(band()), c = new Uint8Array(N), c2 = new Uint8Array(N), cm = new Uint8Array(N).fill(255), [a, b, d] = p.o.map((v, i) => v - O[i]);
  for (let z = 0; z < p.n[2]; z++) for (let y = 0; y < p.n[1]; y++) { const s = (z * p.n[1] + y) * p.n[0], e = ((z + d) * n[1] + y + b) * n[0] + a; f.set(p.f.subarray(s, s + p.n[0]), e); c.set(p.c.subarray(s, s + p.n[0]), e); c2.set(p.c2.subarray(s, s + p.n[0]), e); cm.set(p.cm.subarray(s, s + p.n[0]), e) }
  return { ...p, o: O, n, f, c, c2, cm, geo: null, hs: null };
}
function overlap(p, q, fn) { // loop over de gedeelde cellen
  const o = p.o.map((v, a) => Math.max(v, q.o[a])), t = p.o.map((v, a) => Math.min(v + p.n[a], q.o[a] + q.n[a])); if (o.some((v, a) => v >= t[a])) return false;
  for (let z = o[2]; z < t[2]; z++) for (let y = o[1]; y < t[1]; y++) { let i = ((z - p.o[2]) * p.n[1] + y - p.o[1]) * p.n[0] + o[0] - p.o[0], j = ((z - q.o[2]) * q.n[1] + y - q.o[1]) * q.n[0] + o[0] - q.o[0]; for (let x = o[0]; x < t[0]; x++, i++, j++) if (fn(i, j)) return true }
  return false;
}
const touches = (p, q) => overlap(p, q, (i, j) => p.f[i] < 0 && q.f[j] < K.cell * .5);
function merge(p, q, k, op = 0) { // op = voorsprong van de nieuwe kleur
  const r = grow(p, q.o, q.o.map((v, a) => v + q.n[a])), F = r.f, C = r.c, C2 = r.c2, CM = r.cm, g = q.f, c = q.c, B = band(), ms = 32 / K.cell; k = Math.min(k, B * .95);
  overlap(r, q, (i, j) => { const b = g[j]; if (b >= B) return; const a = F[i], w = C[i]; if (a >= B) { C[i] = c[j]; C2[i] = q.c2[j]; CM[i] = q.cm[j] } else { const D = Math.min(255, Math.abs(a - b + op) * ms); if (b - op < a) { C[i] = c[j]; if (w != c[j] && D <= q.cm[j]) { C2[i] = w; CM[i] = D } else { C2[i] = q.c2[j]; CM[i] = q.cm[j] } } else if (w != c[j] && D < CM[i]) { C2[i] = c[j]; CM[i] = D } } let m = a < b ? a : b; if (k > 0 && a < k && b < k) { m = Math.max(k, m) - Math.hypot(k - a, k - b); if (m > a) m = a; if (m > b) m = b } F[i] = m < -B ? -B : m });
  return r;
}
function cut(p, q) { const r = { ...p, f: p.f.slice(), geo: null, hs: null }; let hit = false; overlap(r, q, (i, j) => { const b = -q.f[j]; if (b > r.f[i]) { r.f[i] = b; hit = true } }); return hit ? r : p }
const leeg = p => { for (let i = 0; i < p.f.length; i++) if (p.f[i] < 0) return false; return true };

// ---------- net van vierhoeken (surface nets) ----------
let CHD = 0;
function chip(x, y, z) {
  const s = 9, X = x * s, Y = y * s, Z = z * s, i = Math.floor(X), j = Math.floor(Y), k = Math.floor(Z); let best = 9, id = -1;
  for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) for (let c = k - 1; c <= k + 1; c++) { const r = h3(a, b, c); if (r > .5) continue; const p = a + h3(b, c, a + 9) - X, q = b + h3(c, a, b + 5) - Y, t = c + h3(a, c, b + 3) - Z, d = (Math.abs(p) + Math.abs(q) + Math.abs(t)) * .5 + .25 * Math.hypot(p, q, t) - .12 - r * .75; if (d < best) { best = d; id = (h3(c, b, a) * CHIPS.length) | 0 } }
  CHD = best * 32 / (9 * K.cell); return id;
}
const LL = new Uint8Array(3), LS_ = new Float32Array(3); // de drie sterkste kleuren op een punt in het raster
function labels(p, X, Y, Z) {
  const [a, b, d] = p.n, i = Math.min(a - 2, Math.max(0, X | 0)), j = Math.min(b - 2, Math.max(0, Y | 0)), k = Math.min(d - 2, Math.max(0, Z | 0)), u = X - i, v = Y - j, w = Z - k, n = (k * b + j) * a + i, C = p.c, D = p.c2, M = p.cm, o = [n, n + 1, n + a, n + a + 1, n + a * b, n + a * b + 1, n + a * b + a, n + a * b + a + 1];
  let same = true; for (let q = 1; q < 8; q++) if (C[o[q]] != C[n]) { same = false; break } LL[0] = C[n]; LS_[0] = 255; LS_[1] = LS_[2] = -255;
  if (same) { let m = 0; for (let q = 0; q < 8; q++) { const W = (q & 1 ? u : 1 - u) * (q & 2 ? v : 1 - v) * (q & 4 ? w : 1 - w); m += M[o[q]] * W } if (m > 90) return; LS_[0] = m; LL[1] = D[n]; if (D[n] == C[n]) return; LS_[1] = -m; return }
  const S = []; for (const q of o) for (const l of [C[q], D[q]]) if (!S.includes(l)) S.push(l);
  LS_[0] = -1e9; for (const l of S) { let s = 0; for (let q = 0; q < 8; q++) { const W = (q & 1 ? u : 1 - u) * (q & 2 ? v : 1 - v) * (q & 4 ? w : 1 - w), t = o[q]; s += W * (C[t] == l ? M[t] : D[t] == l ? -M[t] : -M[t] - 24) }
    if (s > LS_[0]) { LS_[2] = LS_[1]; LL[2] = LL[1]; LS_[1] = LS_[0]; LL[1] = LL[0]; LS_[0] = s; LL[0] = l } else if (s > LS_[1]) { LS_[2] = LS_[1]; LL[2] = LL[1]; LS_[1] = s; LL[1] = l } else if (s > LS_[2]) { LS_[2] = s; LL[2] = l } }
}
function mesh(p, cell = K.cell, sw = K.sw) {
  const [nx, ny, nz] = p.n, f = p.f, c = p.c, sl = nx * ny, buf = new Int32Array(sl * 2), th = 7.9 * cell; let V = new Float32Array(30000), S = new Uint8Array(30000), SS = new Float32Array(30000), Q = new Uint32Array(40000), nv = 0, nq = 0;
  const off = [0, 1, nx, nx + 1, sl, sl + 1, sl + nx, sl + nx + 1], g = new Float64Array(8), ed = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let z = 0; z < nz - 1; z++) { const cur = (z & 1) * sl, prv = sl - cur; for (let y = 0; y < ny - 1; y++) { let i = (z * ny + y) * nx; for (let x = 0; x < nx - 1; x++, i++) {
    const f0 = f[i]; if (f0 > th ? f[i + 1] >= 0 && f[i + nx] >= 0 && f[i + sl] >= 0 && f[i + sl + nx + 1] >= 0 && f[i + nx + 1] >= 0 && f[i + sl + 1] >= 0 && f[i + sl + nx] >= 0 : f0 < -th && f[i + 1] < 0 && f[i + nx] < 0 && f[i + sl] < 0 && f[i + sl + nx + 1] < 0 && f[i + nx + 1] < 0 && f[i + sl + 1] < 0 && f[i + sl + nx] < 0) continue; let m = 0; for (let k = 0; k < 8; k++) { g[k] = f[i + off[k]]; if (g[k] < 0) m |= 1 << k } if (m == 0 || m == 255) continue;
    let X = 0, Y = 0, Z = 0, n = 0; for (let e = 0; e < 12; e++) { const a = ed[e][0], b = ed[e][1]; if ((g[a] < 0) == (g[b] < 0)) continue; const t = g[a] / (g[a] - g[b]); X += (a & 1) + ((b & 1) - (a & 1)) * t; Y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; Z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++ }
    if (nv * 3 + 3 > V.length) { const W = new Float32Array(V.length * 2); W.set(V); V = W; const T = new Uint8Array(S.length * 2); T.set(S); S = T; const O = new Float32Array(SS.length * 2); O.set(SS); SS = O }
    labels(p, x + X / n, y + Y / n, z + Z / n); for (let k = 0; k < 3; k++) { S[nv * 3 + k] = LL[k]; SS[nv * 3 + k] = LS_[k] }
    V[nv * 3] = (p.o[0] + x + X / n) * cell; V[nv * 3 + 1] = (p.o[1] + y + Y / n) * cell; V[nv * 3 + 2] = (p.o[2] + z + Z / n) * cell; const b = y * nx + x; buf[cur + b] = nv++;
    if (nq * 4 + 12 > Q.length) { const W = new Uint32Array(Q.length * 2); W.set(Q); Q = W }
    const q = (a, b, c, d, s) => { const o = nq++ * 4; Q[o] = a; Q[o + 1] = s ? d : b; Q[o + 2] = c; Q[o + 3] = s ? b : d }, s0 = g[0] < 0, me = nv - 1;
    if (y && z && s0 != g[1] < 0) q(me, buf[cur + b - nx], buf[prv + b - nx], buf[prv + b], !s0);
    if (x && z && s0 != g[2] < 0) q(me, buf[prv + b], buf[prv + b - 1], buf[cur + b - 1], !s0);
    if (x && y && s0 != g[4] < 0) q(me, buf[cur + b - 1], buf[cur + b - nx - 1], buf[cur + b - nx], !s0);
  } } }
  V = V.slice(0, nv * 3); Q = Q.slice(0, nq * 4);
  const N = new Float32Array(nv * 3), col = new Float32Array(nv * 3), aM = new Float32Array(nv * 4), mid = new Uint16Array(nv), I = new Uint32Array(nq * 6);
  for (let i = 0; i < nq; i++) { const o = i * 4, a = Q[o] * 3, b = Q[o + 1] * 3, c = Q[o + 2] * 3, d = Q[o + 3] * 3, x1 = V[c] - V[a], y1 = V[c + 1] - V[a + 1], z1 = V[c + 2] - V[a + 2], x2 = V[d] - V[b], y2 = V[d + 1] - V[b + 1], z2 = V[d + 2] - V[b + 2], X = y1 * z2 - z1 * y2, Y = z1 * x2 - x1 * z2, Z = x1 * y2 - y1 * x2; for (const v of [a, b, c, d]) { N[v] += X; N[v + 1] += Y; N[v + 2] += Z }
    const t = i * 6; I[t] = Q[o]; I[t + 1] = Q[o + 1]; I[t + 2] = Q[o + 2]; I[t + 3] = Q[o]; I[t + 4] = Q[o + 2]; I[t + 5] = Q[o + 3] }
  // per punt de drie sterkste materialen; driehoeken op een kleurgrens krijgen eigen punten zodat de grens strak valt
  const cache = {}, M3 = new Int32Array(nv * 3).fill(-1), mg = (w, q) => cache[w * 16 + q] ??= matId(q ? CHIPS[q - 1] : sw[w].hex, sw[w].m);
  for (let i = 0; i < nv; i++) { const a = i * 3, l = Math.hypot(N[a], N[a + 1], N[a + 2]) || 1; N[a] /= l; N[a + 1] /= l; N[a + 2] /= l; const s = sw[S[a]] ? S[a] : 0; for (let k = 0; k < 3; k++) M3[a + k] = SS[a + k] > -255 || !k ? mg(sw[S[a + k]] ? S[a + k] : 0, 0) : -1;
    if (sw[s].chips && SS[a] > 40) { const q = chip(V[a], V[a + 1], V[a + 2]); if (q >= 0 && CHD < 90) { const o = mg(s, q + 1), t = mg(s, 0); M3[a] = CHD < 0 ? o : t; M3[a + 1] = CHD < 0 ? t : o; SS[a] = Math.abs(CHD); SS[a + 1] = -SS[a]; M3[a + 2] = -1 } }
    const L = K.mats[M3[a]].lin; mid[i] = M3[a]; col[a] = L[0]; col[a + 1] = L[1]; col[a + 2] = L[2]; aM.set(sw[s].m, i * 4) }
  const ran = []; for (let t = 0; t < nq * 2; t++) { const a = I[t * 3], b = I[t * 3 + 1], c = I[t * 3 + 2]; if (mid[a] != mid[b] || mid[a] != mid[c]) ran.push(t) }
  const ne = ran.length * 3, nt = nv + ne, big = (A, w) => { const B = new Float32Array(nt * w); B.set(A); return B }, rP = big(V, 3), rN = big(N, 3), rC = big(col, 3), rM = big(aM, 4), k1 = new Float32Array(ne ? nt * 3 : 0), k2 = new Float32Array(ne ? nt * 3 : 0), sc = new Float32Array(ne ? nt * 3 : 0), rI = I.slice(); let e_ = nv;
  if (ne) { for (const t of ran) { const v = [I[t * 3], I[t * 3 + 1], I[t * 3 + 2]], L = [...new Set(v.map(i => mid[i]))]; for (let j = 0; j < 3; j++) { const i = v[j], o = e_ * 3; for (let k = 0; k < 3; k++) { rP[o + k] = V[i * 3 + k]; rN[o + k] = N[i * 3 + k]; rC[o + k] = K.mats[L[0]].lin[k]; k1[o + k] = K.mats[L[1]].lin[k]; k2[o + k] = K.mats[L[2] ?? L[1]].lin[k]; let q = -300; if (k < L.length) for (let z = 0; z < 3; z++) if (M3[i * 3 + z] == L[k]) { q = SS[i * 3 + z]; break } sc[o + k] = q } for (let k = 0; k < 4; k++) rM[e_ * 4 + k] = aM[v[0] * 4 + k]; rI[t * 3 + j] = e_++ } } }
  let za = 1e9, zb = -1e9; for (let i = 2; i < V.length; i += 3) { if (V[i] < za) za = V[i]; if (V[i] > zb) zb = V[i] }
  return { V, N, Q, I, mid, nv, nq, za, zb, r: { P: rP, N: rN, C: rC, M: rM, k1, k2, sc, I: rI, grens: ne > 0 } };
}

// ---------- kijken waar je het model raakt ----------
function sample(p, x, y, z) { // wereldpunt, trilineair
  const q = 1 / K.cell, X = x * q - p.o[0], Y = y * q - p.o[1], Z = z * q - p.o[2], i = Math.floor(X), j = Math.floor(Y), k = Math.floor(Z), [a, b, c] = p.n; if (i < 0 || j < 0 || k < 0 || i > a - 2 || j > b - 2 || k > c - 2) return band();
  const u = X - i, v = Y - j, w = Z - k, s = a * b, n = (k * b + j) * a + i, f = p.f, l = (p, q, t) => p + (q - p) * t;
  return l(l(l(f[n], f[n + 1], u), l(f[n + a], f[n + a + 1], u), v), l(l(f[n + s], f[n + s + 1], u), l(f[n + s + a], f[n + s + a + 1], u), v), w);
}
function pick(parts, O, D) {
  let best = null, T = 1e9; const cell = K.cell;
  parts.forEach((p, id) => {
    let a = 0, b = 1e9; for (let i = 0; i < 3; i++) { const l = (p.o[i] * cell - O[i]) / D[i], h = ((p.o[i] + p.n[i] - 1) * cell - O[i]) / D[i]; a = Math.max(a, Math.min(l, h)); b = Math.min(b, Math.max(l, h)) } if (a > b) return;
    let t = a, prev = 1; while (t < b && t < T) { const f = sample(p, O[0] + D[0] * t, O[1] + D[1] * t, O[2] + D[2] * t); if (f < 0) { let lo = t - prev, hi = t; for (let k = 0; k < 8; k++) { const m = (lo + hi) / 2; sample(p, O[0] + D[0] * m, O[1] + D[1] * m, O[2] + D[2] * m) < 0 ? hi = m : lo = m } T = hi; best = id; break } prev = Math.max(cell * .6, f * .45); t += prev }
  });
  return best == null ? null : { id: best, t: T, p: O.map((v, i) => v + D[i] * T) };
}

// ---------- boetseren ----------
function region(p, c, r) { const q = 1 / K.cell; return [c.map((v, a) => Math.max(1, Math.floor((v - r) * q) - p.o[a])), c.map((v, a) => Math.min(p.n[a] - 2, Math.ceil((v + r) * q) - p.o[a]))] }
function room(p, c, r) { const q = 1 / K.cell, o = c.map(v => Math.floor((v - r) * q) - 9), t = c.map(v => Math.ceil((v + r) * q) + 10); if (o.every((v, a) => v >= p.o[a]) && t.every((v, a) => v <= p.o[a] + p.n[a])) return p; return Object.assign(p, grow(p, o, t)) }
function redist(p, lo, hi) { // maak de afstanden rond het oppervlak weer kloppend
  const [nx, ny] = p.n, sl = nx * ny, f = p.f, h = K.cell, B = band(); lo = lo.map((v, a) => Math.max(1, v - 2)); hi = hi.map((v, a) => Math.min(p.n[a] - 2, v + 2));
  const w = hi.map((v, a) => v - lo[a] + 1); if (w.some(v => v < 1)) return; const fz = new Uint8Array(w[0] * w[1] * w[2]), g = new Float32Array(fz.length); let k = 0;
  for (let z = lo[2]; z <= hi[2]; z++) for (let y = lo[1]; y <= hi[1]; y++) for (let x = lo[0]; x <= hi[0]; x++, k++) { const i = z * sl + y * nx + x, v = f[i], s = v < 0; const e = x == lo[0] || y == lo[1] || z == lo[2] || x == hi[0] || y == hi[1] || z == hi[2];
    if (e) { fz[k] = 1; g[k] = v; continue }
    if (f[i - 1] < 0 != s || f[i + 1] < 0 != s || f[i - nx] < 0 != s || f[i + nx] < 0 != s || f[i - sl] < 0 != s || f[i + sl] < 0 != s) { const G = Math.hypot(f[i + 1] - f[i - 1], f[i + nx] - f[i - nx], f[i + sl] - f[i - sl]) / (2 * h); fz[k] = 1; g[k] = G > 1.35 || G < .7 ? Math.max(-h, Math.min(h, v / Math.max(G, .2))) : v } else g[k] = s ? -B : B }
  const X = w[0], Y = X * w[1];
  for (let d = 0; d < 8; d++) { const sx = d & 1, sy = d & 2, sz = d & 4; for (let c = 1; c < w[2] - 1; c++) for (let b = 1; b < w[1] - 1; b++) for (let a = 1; a < w[0] - 1; a++) {
    const i = (sz ? w[2] - 1 - c : c) * Y + (sy ? w[1] - 1 - b : b) * X + (sx ? w[0] - 1 - a : a); if (fz[i]) continue; const s = g[i] < 0 ? -1 : 1;
    let p = Math.min(Math.abs(g[i - 1]), Math.abs(g[i + 1])), q = Math.min(Math.abs(g[i - X]), Math.abs(g[i + X])), r = Math.min(Math.abs(g[i - Y]), Math.abs(g[i + Y])), t; if (p > q) t = p, p = q, q = t; if (q > r) t = q, q = r, r = t; if (p > q) t = p, p = q, q = t;
    let u = p + h; if (u > q) { u = (p + q + Math.sqrt(Math.max(0, 2 * h * h - (p - q) ** 2))) / 2; if (u > r) { const S = p + q + r; u = (S + Math.sqrt(Math.max(0, S * S - 3 * (p * p + q * q + r * r - h * h)))) / 3 } }
    if (u < Math.abs(g[i])) g[i] = s * Math.min(u, B) } }
  k = 0; for (let z = lo[2]; z <= hi[2]; z++) for (let y = lo[1]; y <= hi[1]; y++) for (let x = lo[0]; x <= hi[0]; x++, k++) f[z * sl + y * nx + x] = g[k];
}
function dab(p, tool, c, r, amt, d, sw) { // past deel p ter plaatse aan
  room(p, c, r + (d ? Math.hypot(...d) : 0) + K.cell * 2); const [lo, hi] = region(p, c, r), [nx, ny] = p.n, sl = nx * ny, cell = K.cell, B = band(), w = hi.map((v, a) => v - lo[a] + 1); if (w.some(v => v < 1)) return;
  const out = new Float32Array(w[0] * w[1] * w[2]), oc = tool == 'trek' ? new Uint8Array(out.length) : null; let k = 0;
  for (let z = lo[2]; z <= hi[2]; z++) for (let y = lo[1]; y <= hi[1]; y++) for (let x = lo[0]; x <= hi[0]; x++, k++) {
    const i = z * sl + y * nx + x, X = (x + p.o[0]) * cell, Y = (y + p.o[1]) * cell, Z = (z + p.o[2]) * cell, D = ((X - c[0]) ** 2 + (Y - c[1]) ** 2 + (Z - c[2]) ** 2) / (r * r); let v = p.f[i]; if (oc) oc[k] = p.c[i];
    if (D < 1) { const q = (1 - D) ** 2;
      if (tool == 'bol') v -= amt * q; else if (tool == 'duw') v += amt * q;
      else if (tool == 'glad') { const a = (p.f[i - 1] + p.f[i + 1] + p.f[i - nx] + p.f[i + nx] + p.f[i - sl] + p.f[i + sl]) / 6; v += (a - v) * Math.min(1, q * 1.6) }
      else if (tool == 'trek') { const a = X - d[0] * q, b = Y - d[1] * q, e = Z - d[2] * q; v = sample(p, a, b, e); const j = (Math.round(e / cell) - p.o[2]) * sl + (Math.round(b / cell) - p.o[1]) * nx + Math.round(a / cell) - p.o[0]; oc[k] = p.c[j] }
      else if (tool == 'verf') { p.c[i] = sw; p.cm[i] = 255 } }
    out[k] = v < -B ? -B : v > B ? B : v;
  }
  if (tool == 'verf') return; k = 0; for (let z = lo[2]; z <= hi[2]; z++) for (let y = lo[1]; y <= hi[1]; y++) for (let x = lo[0]; x <= hi[0]; x++, k++) { const i = z * sl + y * nx + x; p.f[i] = out[k]; if (oc && p.c[i] != oc[k]) { p.c[i] = oc[k]; p.cm[i] = 255 } }
  redist(p, lo, hi);
}

function xform(p, M, s, c) { // draai (M, kolommen) en schaal rond punt c
  const cell = K.cell, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], ap = (v) => [0, 1, 2].map(i => (M[0][i] * v[0] + M[1][i] * v[1] + M[2][i] * v[2]) * s + c[i]);
  for (let k = 0; k < 8; k++) { const q = ap([0, 1, 2].map(a => (p.o[a] + (k >> a & 1) * (p.n[a] - 1)) * cell - c[a])); q.forEach((v, a) => { lo[a] = Math.min(lo[a], v); hi[a] = Math.max(hi[a], v) }) }
  const o = lo.map(v => Math.floor(v / cell) - 1), n = hi.map((v, a) => Math.ceil(v / cell) + 2 - o[a]), N = n[0] * n[1] * n[2]; if (N > 3e7) throw Error('groot'); const f = new Float32Array(N), C = new Uint8Array(N), C2 = new Uint8Array(N), CM = new Uint8Array(N).fill(255), B = band(); let i = 0;
  for (let z = 0; z < n[2]; z++) for (let y = 0; y < n[1]; y++) for (let x = 0; x < n[0]; x++, i++) { const d = [(o[0] + x) * cell - c[0], (o[1] + y) * cell - c[1], (o[2] + z) * cell - c[2]], q = M.map((m, a) => (m[0] * d[0] + m[1] * d[1] + m[2] * d[2]) / s + c[a]), v = sample(p, ...q); f[i] = Math.max(-B, Math.min(B, v * s)); if (v < B) { labels(p, q[0] / cell - p.o[0], q[1] / cell - p.o[1], q[2] / cell - p.o[2]); C[i] = LL[0]; C2[i] = LS_[1] > -255 ? LL[1] : LL[0]; CM[i] = Math.max(0, Math.min(255, (LS_[0] - Math.max(LS_[1], -LS_[0])) / 2 * s)) } }
  return { o, n, f, c: C, c2: C2, cm: CM };
}

// ---------- exporteren ----------
const enc = new TextEncoder();
function groepen(ms) { const g = {}; ms.forEach((m, mi) => { for (let i = 0; i < m.nq; i++) { const o = i * 4, a = m.mid[m.Q[o]], b = m.mid[m.Q[o + 1]], c = m.mid[m.Q[o + 2]], d = m.mid[m.Q[o + 3]]; const id = a == b || a == c || a == d ? a : b == c || b == d ? b : c; ((g[mi] ??= {})[id] ??= []).push(i) } }); return g }
const mnaam = id => { const m = K.mats[id]; return 'kneed_' + (m.stijl == 9 ? 'glas_' : m.stijl == 10 ? 'lak_' : m.metal > .5 ? 'metaal_' : '') + m.hex.slice(1) + '_' + Math.round(m.rough * 100) };
function toOBJ(ms, naam) {
  const g = groepen(ms), L = ['# Kneed', 'mtllib ' + naam + '.mtl'], used = new Set; let off = 1;
  ms.forEach((m, mi) => { L.push('o deel_' + (mi + 1)); for (let i = 0; i < m.nv; i++) L.push('v ' + m.V[i * 3].toFixed(5) + ' ' + m.V[i * 3 + 1].toFixed(5) + ' ' + m.V[i * 3 + 2].toFixed(5)); L.push('s 1'); for (const id in g[mi]) { used.add(+id); L.push('usemtl ' + mnaam(id)); for (const q of g[mi][id]) { const o = q * 4; L.push('f ' + (m.Q[o] + off) + ' ' + (m.Q[o + 1] + off) + ' ' + (m.Q[o + 2] + off) + ' ' + (m.Q[o + 3] + off)) } } off += m.nv });
  const mtl = [...used].map(id => { const m = K.mats[id], c = m.lin.map(v => v.toFixed(4)).join(' '); return `newmtl ${mnaam(id)}\nKd ${c}\nKs 0.5 0.5 0.5\nNs ${Math.round((1 - m.rough) ** 2 * 1000)}\nPr ${m.rough}\nPm ${m.metal}\nd 1\nillum ${m.metal > .5 ? 3 : 2}\n` }).join('\n');
  return { obj: L.join('\n') + '\n', mtl };
}
function toGLB(ms) {
  const g = groepen(ms), bv = [], ac = [], bin = []; let len = 0; const used = [], mi2 = {};
  const put = (arr, target) => { const b = new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength); bv.push({ buffer: 0, byteOffset: len, byteLength: b.length, target }); bin.push(b); len += b.length; return bv.length - 1 };
  const meshes = ms.map((m, i) => { const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; for (let k = 0; k < m.nv * 3; k++) { const a = k % 3; if (m.V[k] < mn[a]) mn[a] = m.V[k]; if (m.V[k] > mx[a]) mx[a] = m.V[k] }
    const P = ac.push({ bufferView: put(m.V, 34962), componentType: 5126, count: m.nv, type: 'VEC3', min: mn, max: mx }) - 1, N = ac.push({ bufferView: put(m.N, 34962), componentType: 5126, count: m.nv, type: 'VEC3' }) - 1;
    return { name: 'deel_' + (i + 1), primitives: Object.entries(g[i] || {}).map(([id, qs]) => { const I = new Uint32Array(qs.length * 6); qs.forEach((q, k) => I.set(m.I.subarray(q * 6, q * 6 + 6), k * 6)); if (mi2[id] == null) mi2[id] = used.push(+id) - 1; return { attributes: { POSITION: P, NORMAL: N }, indices: ac.push({ bufferView: put(I, 34963), componentType: 5125, count: I.length, type: 'SCALAR' }) - 1, material: mi2[id] } }) } });
  const J = { asset: { version: '2.0', generator: 'Kneed' }, scene: 0, scenes: [{ nodes: meshes.map((_, i) => i) }], nodes: meshes.map((m, i) => ({ mesh: i, name: m.name })), meshes, materials: used.map(id => { const m = K.mats[id]; return { name: mnaam(id), pbrMetallicRoughness: { baseColorFactor: [...m.lin, 1], metallicFactor: m.metal, roughnessFactor: m.rough }, ...(m.stijl == 9 ? { extensions: { KHR_materials_transmission: { transmissionFactor: 1 }, KHR_materials_ior: { ior: 1.45 } } } : m.stijl == 10 || m.stijl == 6 ? { extensions: { KHR_materials_clearcoat: { clearcoatFactor: 1, clearcoatRoughnessFactor: .05 } } } : {}) } }), extensionsUsed: ['KHR_materials_transmission', 'KHR_materials_ior', 'KHR_materials_clearcoat'], accessors: ac, bufferViews: bv, buffers: [{ byteLength: len }] };
  let j = enc.encode(JSON.stringify(J)); const pj = (4 - j.length % 4) % 4, tot = 12 + 8 + j.length + pj + 8 + len, out = new Uint8Array(tot), dv = new DataView(out.buffer);
  dv.setUint32(0, 0x46546C67, true); dv.setUint32(4, 2, true); dv.setUint32(8, tot, true); dv.setUint32(12, j.length + pj, true); dv.setUint32(16, 0x4E4F534A, true); out.set(j, 20); out.fill(32, 20 + j.length, 20 + j.length + pj); let o = 20 + j.length + pj; dv.setUint32(o, len, true); dv.setUint32(o + 4, 0x004E4942, true); o += 8; for (const b of bin) { out.set(b, o); o += b.length } return out;
}
function toSTL(ms, mm, liggend) { // in millimeter, Z omhoog
  let n = 0, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const m of ms) { n += m.nq * 2; for (let k = 0; k < m.nv * 3; k++) { const a = k % 3; lo[a] = Math.min(lo[a], m.V[k]); hi[a] = Math.max(hi[a], m.V[k]) } }
  const s = mm / Math.max(...hi.map((v, a) => v - lo[a])), out = new ArrayBuffer(84 + n * 50), dv = new DataView(out); dv.setUint32(80, n, true); let o = 84;
  const P = (m, i) => { const x = (m.V[i * 3] - lo[0]) * s, y = (m.V[i * 3 + 1] - lo[1]) * s, z = (m.V[i * 3 + 2] - lo[2]) * s; return liggend ? [x, y, z] : [x, (hi[2] - lo[2]) * s - z, y] };
  for (const m of ms) for (let t = 0; t < m.nq * 2; t++) { const a = P(m, m.I[t * 3]), b = P(m, m.I[t * 3 + 1]), c = P(m, m.I[t * 3 + 2]), u = b.map((v, i) => v - a[i]), v = c.map((q, i) => q - a[i]); let N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...N) || 1; for (const q of [N.map(v => v / l), a, b, c]) for (const v of q) { dv.setFloat32(o, v, true); o += 4 } o += 2 }
  return { data: new Uint8Array(out), maat: hi.map((v, a) => (v - lo[a]) * s) };
}
function zip(files) {
  const T = zip.t ??= Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ n >>> 1 : n >>> 1; return n >>> 0 }), parts = [], cen = []; let off = 0;
  for (const [name, data] of files) { const d = typeof data == 'string' ? enc.encode(data) : data, nm = enc.encode(name); let c = -1; for (let i = 0; i < d.length; i++) c = T[(c ^ d[i]) & 255] ^ c >>> 8; c = ~c >>> 0;
    const h = (sig, ex) => { const b = new Uint8Array((ex ? 46 : 30) + nm.length), v = new DataView(b.buffer); v.setUint32(0, sig, true); let o = 4; if (ex) { v.setUint16(o, 20, true); o += 2 } v.setUint16(o, 20, true); v.setUint16(o + 2, 2048, true); v.setUint16(o + 8, 33, true); v.setUint32(o + 10, c, true); v.setUint32(o + 14, d.length, true); v.setUint32(o + 18, d.length, true); v.setUint16(o + 22, nm.length, true); if (ex) v.setUint32(42, off, true); b.set(nm, ex ? 46 : 30); return b };
    cen.push(h(0x02014b50, 1)); const l = h(0x04034b50); parts.push(l, d); off += l.length + d.length }
  const cl = cen.reduce((a, b) => a + b.length, 0), e = new Uint8Array(22), v = new DataView(e.buffer); v.setUint32(0, 0x06054b50, true); v.setUint16(8, files.length, true); v.setUint16(10, files.length, true); v.setUint32(12, cl, true); v.setUint32(16, off, true); return new Blob([...parts, ...cen, e]);
}
async function toPDF(pages) { // pagina's: { w, h (mm), canvas }
  const out = [], pos = []; let len = 0; const add = x => { const b = typeof x == 'string' ? enc.encode(x) : x; out.push(b); len += b.length }, obj = (n, s) => { pos[n] = len; add(n + ' 0 obj\n'); (Array.isArray(s) ? s : [s]).forEach(add); add('\nendobj\n') };
  add('%PDF-1.4\n'); const kids = pages.map((_, i) => (3 + i * 3) + ' 0 R').join(' '); obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, `<</Type/Pages/Count ${pages.length}/Kids[${kids}]>>`);
  for (let i = 0; i < pages.length; i++) { const p = pages[i], n = 3 + i * 3, W = (p.w * 72 / 25.4).toFixed(3), H = (p.h * 72 / 25.4).toFixed(3), j = new Uint8Array(await (await new Promise(r => p.canvas.toBlob(r, 'image/jpeg', .93))).arrayBuffer()), c = `q ${W} 0 0 ${H} 0 0 cm /I Do Q`;
    obj(n, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Contents ${n + 1} 0 R/Resources<</XObject<</I ${n + 2} 0 R>>>>>>`); obj(n + 1, `<</Length ${c.length}>>stream\n${c}\nendstream`); obj(n + 2, [`<</Type/XObject/Subtype/Image/Width ${p.canvas.width}/Height ${p.canvas.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>stream\n`, j, '\nendstream']) }
  const x = len; add(`xref\n0 ${pos.length}\n0000000000 65535 f \n` + pos.slice(1).map(p => String(p).padStart(10, '0') + ' 00000 n \n').join('') + `trailer<</Size ${pos.length}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`); return new Blob(out, { type: 'application/pdf' });
}

// ---------- bewaren ----------
async function pack(parts, extra) {
  const H = enc.encode(JSON.stringify({ kneed: 2, cell: K.cell, sw: K.sw, extra, parts: parts.map(p => ({ o: p.o, n: p.n })) })), hl = new Uint32Array([H.length]), B = band(), body = [new Uint8Array(hl.buffer), H];
  for (const p of parts) { const q = new Int16Array(p.f.length); for (let i = 0; i < q.length; i++) q[i] = Math.round(p.f[i] / B * 32000); body.push(new Uint8Array(q.buffer), p.c, p.c2, p.cm) }
  return new Response(new Blob(body).stream().pipeThrough(new CompressionStream('gzip'))).blob();
}
async function unpack(blob) {
  const u = new Uint8Array(await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), hl = new Uint32Array(u.slice(0, 4).buffer)[0], H = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + hl))); if (H.kneed != 2) throw Error('onbekend');
  K.cell = H.cell; const map = H.sw.map(s => swatch(/^#[0-9a-f]{6}$/i.test(s.hex) ? s.hex : '#888888', BR[s.br] ? s.br : 'klei', s.plat)); let o = 4 + hl; const B = band();
  return { extra: H.extra, parts: H.parts.map(p => { const N = p.n[0] * p.n[1] * p.n[2], q = new Int16Array(u.slice(o, o + N * 2).buffer), f = new Float32Array(N); for (let i = 0; i < N; i++) f[i] = q[i] / 32000 * B; o += N * 2; const [c, c2, cm] = [0, 1, 2].map(() => { const a = u.slice(o, o + N); o += N; return a }); for (let i = 0; i < N; i++) { c[i] = map[c[i]] ?? 0; c2[i] = map[c2[i]] ?? 0 } return { o: p.o, n: p.n, f, c, c2, cm } }) };
}
if (typeof module != 'undefined') module.exports = { K, BR, swatch, buildMaps, raster, merge, cut, grow, touches, mesh, pick, toOBJ, toGLB, toSTL, zip, toPDF, pack, unpack, leeg, sample, xform, dab };

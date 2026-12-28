// ---------- van foto naar lijnen: donker en licht worden dunne omtrekken of volle vlakken, en daarop teken je verder ----------
// D = de kleuren van een plaatje van w bij h. donker = waar de grens ligt (0-100), lagen = hoeveel grenzen, detail = hoe goed hij kleine verschillen ziet, glad = hoe rustig de lijn loopt. Dit stuk kent het scherm niet, test/lijnfoto.js rekent het na.
function fotoLijnen(D, w, h, { donker = 50, lagen = 1, detail = 30, glad = 30 } = {}) {
  const N = w * h; let G = new Float32Array(N); for (let i = 0; i < N; i++) { const a = D[i * 4 + 3] / 255; G[i] = (D[i * 4] * .3 + D[i * 4 + 1] * .59 + D[i * 4 + 2] * .11) * a + 255 * (1 - a) }
  const tel = new Uint32Array(256); for (const v of G) tel[v | 0]++; const op = f => { let s = 0; for (let i = 0; i < 256; i++) if ((s += tel[i]) >= N * f) return i; return 255 }, z = op(.01), l = Math.max(z + 24, op(.99)); G = G.map(v => Math.max(0, Math.min(255, (v - z) / (l - z) * 255))); // van echt zwart tot echt wit
  const een = new Float32Array(N).fill(255), zacht = (A, r) => { const V = vervaag(A, w, h, r), E = vervaag(een, w, h, r); return V.map((v, i) => E[i] ? v / E[i] * 255 : v) }; // aan de rand van het plaatje telt alleen wat er echt is
  if (detail) { const V = zacht(G, Math.max(4, Math.round(Math.max(w, h) / 45))), k = detail / 28; G = G.map((v, i) => Math.max(0, Math.min(255, v + (v - V[i]) * k))) }
  const r = Math.round(1 + glad / 100 * Math.max(w, h) / 160), Z = zacht(G, r), klein = (3 + glad / 6) ** 2 * (Math.max(w, h) / 900) ** 2, opp = l => Math.abs(l.reduce((s, q, i) => { const o = l[(i || l.length) - 1]; return s + o[0] * q[1] - q[0] * o[1] }, 0)) / 2, uit = [];
  for (let k = 0; k < lagen; k++) { const t = Math.max(10, Math.min(245, 25 + donker * 2.05 + (k - (lagen - 1) / 2) * 190 / (lagen + 1))), A = Z.map(v => 128 + t - v); for (let x = 0; x < w; x++) A[x] = A[(h - 1) * w + x] = 0; for (let y = 0; y < h; y++) A[y * w] = A[y * w + w - 1] = 0; uit.push(contouren(A, w, h).filter(l => opp(l) > klein).map(l => rondGlad(l, 6 + Math.round(glad / 8)))) }
  return uit; // van donker naar licht
}
function langsRand(l, w, h) { // de rand van het plaatje is geen lijn: daar gaat de omtrek open
  const rand = p => p[0] < 2 || p[1] < 2 || p[0] > w - 3 || p[1] > h - 3, n = l.length, s = l.findIndex(rand); if (s < 0) return [[...l, l[0]]]; const uit = []; let nu = []; for (let i = 1; i <= n; i++) { const p = l[(s + i) % n]; if (rand(p)) { if (nu.length > 5) uit.push(nu); nu = [] } else nu.push(p) } if (nu.length > 5) uit.push(nu); return uit;
}
function dunner(l, tol) { // laat punten weg die toch op een rechte lijn liggen
  if (l.length < 3) return l; const houd = new Uint8Array(l.length), S = [[0, l.length - 1]]; houd[0] = houd[l.length - 1] = 1; while (S.length) { const [a, b] = S.pop(), A = l[a], B = l[b], x = B[0] - A[0], y = B[1] - A[1], L = Math.hypot(x, y); let m = tol, k = 0; for (let i = a + 1; i < b; i++) { const d = L > 1e-6 ? Math.abs((l[i][0] - A[0]) * y - (l[i][1] - A[1]) * x) / L : Math.hypot(l[i][0] - A[0], l[i][1] - A[1]); if (d > m) { m = d; k = i } } if (k) { houd[k] = 1; S.push([a, k], [k, b]) } } return l.filter((_, i) => houd[i]);
}

// ---------- gloed: Neon en Gloeilicht stralen licht uit ----------
// Twee dingen: een zachte kring in het beeld, en licht op de huid ernaast. Dat licht komt van hooguit acht punten, samengevat uit alles wat gloeit.
// shortcut: het licht schijnt ook door iets heen dat ertussen staat, pas nodig als iemand een echte lamp in een kamer wil zetten
const GN = 8; Object.assign(uLook, { uGlo: { value: 0 }, uGn: { value: 0 }, uGp: { value: Array.from({ length: GN }, () => new THREE.Vector4) }, uGk: { value: Array.from({ length: GN }, () => new THREE.Vector3) } });
function gloeiPunten({ P, M, C, I }, alles) { // van één tegel: [x, y, z, oppervlakte, r, g, b] per blokje dat gloeit
  const st = v => M[v * 4 + 3] >> 8, B = new Map(); let er = !!alles; for (let i = 3; i < M.length && !er; i += 4) er = M[i] >> 8 == 31 || M[i] >> 8 == 16; if (!er) return null;
  for (let i = 0; i < I.length; i += 3) {
    const v = I[i], s = st(v); if (!alles && s != 16 && s != 31) continue; const [a, b, c] = [v, I[i + 1], I[i + 2]].map(k => [P[k * 3], P[k * 3 + 1], P[k * 3 + 2]]), u = b.map((x, k) => x - a[k]), q = c.map((x, k) => x - a[k]), w = Math.hypot(u[1] * q[2] - u[2] * q[1], u[2] * q[0] - u[0] * q[2], u[0] * q[1] - u[1] * q[0]) / 2 * (alles ? .6 : s == 31 ? M[v * 4 + 2] / 256 : .3);
    const k = a.map(x => Math.floor(x / .16)).join(); let e = B.get(k); if (!e) B.set(k, e = [0, 0, 0, 0, 0, 0, 0]); e[3] += w; for (let n = 0; n < 3; n++) { e[n] += a[n] * w; e[4 + n] += C[v * 4 + n] / 65535 * w }
  } return [...B.values()].filter(b => b[3] > 0);
}
function gloedStel(L) { // zet de lichtpunten klaar voor de groepen L
  const D = [], v = new THREE.Vector3; const elk = m => { if (m.speel || !m.visible && !m.parent?.speelt) return; m.children.forEach(elk); /* onder het speeleffect is de echte vorm verstopt, maar hij geeft nog licht */ const g_ = m.geometry, f = (m.parent?.mt?.gd || 0) / 100, G = f ? g_.gloeiA ??= gloeiPunten({ P: g_.attributes.position.array, M: g_.attributes.aM.array, C: g_.attributes.color.array, I: g_.index.array }, 1) : g_?.gloei; if (!G) return; m.updateWorldMatrix(true, false); for (const b of G) { v.set(b[0], b[1], b[2]).divideScalar(b[3]).applyMatrix4(m.matrixWorld); D.push([v.x * b[3], v.y * b[3], v.z * b[3], ...b.slice(3)].map(x => x * (f || 1))) } }; L.forEach(elk);
  const af = (a, b) => Math.hypot(...[0, 1, 2].map(i => a[i] / a[3] - b[i] / b[3])); let Z = D; if (D.length > GN) { // te veel: kies er acht die ver uit elkaar liggen, en tel de rest op bij de dichtste
    Z = [D.reduce((a, b) => b[3] > a[3] ? b : a)]; const d = D.map(p => af(p, Z[0])); while (Z.length < GN) { let k = 0; d.forEach((x, i) => { if (x > d[k]) k = i }); Z.push(D[k]); D.forEach((p, i) => d[i] = Math.min(d[i], af(p, D[k]))) }
    const som = Z.map(() => [0, 0, 0, 0, 0, 0, 0]); for (const p of D) { let k = 0; Z.forEach((z, i) => { if (af(p, z) < af(p, Z[k])) k = i }); p.forEach((x, i) => som[k][i] += x) } Z = som }
  const n = uLook.uGn.value = DL.r.gw ? Z.length : 0; for (let i = 0; i < n; i++) { const z = Z[i]; uLook.uGp.value[i].set(z[0] / z[3], z[1] / z[3], z[2] / z[3], .012 + z[3] * .08); uLook.uGk.value[i].set(z[4], z[5], z[6]).multiplyScalar(.85 * DL.r.gw / 100) } return n;
}
function gloedMaak(g, c, w, h) { // de kring: teken alleen wat gloeit, klein, en maak het twee keer wazig: smal en breed
  if (!uLook.uGn.value) { g.n = 0; return } const W = Math.max(8, w >> 2), H = Math.max(8, h >> 2); if (g.w != W || g.h != H) { gloedWeg(g); g.w = W; g.h = H; g.a = new THREE.WebGLRenderTarget(W, H); g.a.texture.encoding = THREE.sRGBEncoding; [g.b, g.s, g.t] = [0, 1, 2].map(() => new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, depthBuffer: false })) } // zelfde kleurcodering als het scherm, anders bouwt three.js het grote programma nog eens
  const uitz = [vloer, raster3, ...Object.values(schetsen)].map(o => [o, o.visible]); uitz.forEach(([o]) => o.visible = false); uLook.uGlo.value = 1; const u = rd.shadowMap.needsUpdate; rd.shadowMap.needsUpdate = false; rd.setRenderTarget(g.a); rd.clear(); rd.render(scene, c); uLook.uGlo.value = 0; rd.shadowMap.needsUpdate = u; uitz.forEach(([o, z]) => o.visible = z);
  const p = uLook.uGp.value[0], D = Math.max(.2, new THREE.Vector3(p.x, p.y, p.z).distanceTo(c.position)), px = c.projectionMatrix.elements[5] * H / 2 / D, waas = (van, naar, s) => { for (const [a, b, x, y] of [[van, g.t, 1, 0], [g.t, naar, 0, 1]]) { qWaas.uniforms.t.value = a.texture; qWaas.uniforms.d.value.set(x * s * px / 5 / W, y * s * px / 5 / H); teken1(qWaas, b) } };
  waas(g.a, g.s, .035); waas(g.s, g.b, .09); waas(g.b, g.b, .16); g.n = 1; rd.setRenderTarget(null);
}
function gloedErbij(g, doel) { if (!g.n) return; const R = fxRond(); qErbij.blendSrc = R ? THREE.DstAlphaFactor : THREE.OneMinusDstColorFactor; qErbij.blendSrcAlpha = R ? THREE.ZeroFactor : THREE.OneMinusDstAlphaFactor; // zo wordt een kleur niet wit waar ze al fel is
  for (const [t, k] of [[g.s, .5], [g.b, 1.1]]) { qErbij.uniforms.t.value = t.texture; qErbij.uniforms.k.value = k * DL.r.gw / 100; teken1(qErbij, doel) } rd.setRenderTarget(null) }
const gloedWeg = g => ['a', 'b', 's', 't'].forEach(k => g[k]?.dispose()), gloedNu = {};

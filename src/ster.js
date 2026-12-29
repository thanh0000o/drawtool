
// ---------- sterretjes die je zelf zet ----------
// DL.gl = [[x, y, z, straal], ...]: punten in de ruimte, dus ze draaien mee met je tekening. Ze horen bij deze tekening: een nieuw blad en je bewaarde licht nemen ze niet mee.
// shortcut: ze hangen niet vast aan een vorm. Verplaats je die vorm, dan blijven ze staan; geef ze een deel mee als dat stoort.
const GLM = 60, netGl = L => (Array.isArray(L) ? L : []).filter(p => Array.isArray(p) && p.length == 4 && p.every(v => Number.isFinite(v) && Math.abs(v) < 1e3) && p[3] >= .02 && p[3] <= 2).slice(0, GLM).map(p => [...p]);
function glBeeld(C, L) { // waar staan ze in het beeld van deze camera: x en y van 0 tot 1 (y omhoog), straal, diepte
  C.updateMatrixWorld(); const v = new THREE.Vector3, op = new THREE.Vector3().setFromMatrixColumn(C.matrixWorld, 1); return L.map(([x, y, z, s]) => { v.set(x, y, z).project(C); const a = [(v.x + 1) / 2, (v.y + 1) / 2, 0, v.z]; a[2] = Math.abs((v.set(x, y, z).addScaledVector(op, s).project(C).y + 1) / 2 - a[1]); return a });
}
// <scherm>
const GL = { aan: false, i: -1, m: .16, sleep: null };
const glVrij = (C, p) => { const o = C.position.toArray(), d = o.map((v, i) => p[i] - v), l = Math.hypot(...d), h = huidOp(o, d.map(v => v / l), zichtbaar()); return !h || Math.hypot(...h.p.map((v, i) => v - o[i])) > l - .04 }; // achter je figuur zie je ze niet
function glinsters(A, doel) { // een groot beeld komt in stukken: dan gelden de plekken uit de kleine versie van het hele beeld
  if (!DL.gl.length) return; const K = A.klein || A, C = K.cam || cam, U = qSter.uniforms; if (!K.gl || !A.klein && (A.n == 1 || A.n >= maxN())) K.gl = glBeeld(C, DL.gl).filter((p, i) => Math.abs(p[3]) < 1 && glVrij(C, DL.gl[i]));
  U.k.value = 1; U.a.value = K.w / K.h; qSter.blendSrc = THREE.OneFactor; qSter.blendSrcAlpha = null; for (let i = 0; i < K.gl.length; i += SN) { U.s.value.forEach((v, j) => v.set(...K.gl[i + j]?.slice(0, 3) || [0, 0, 0])); teken1(qSter, doel) }
}
const glNu = () => { vuil = true; bewaarDecor(); glUI() }, glTerug = () => { if (DL.uit.gl) { DL.gl = DL.uit.gl; delete DL.uit.gl } }; // stonden ze uit, dan komen ze eerst terug
function glUI() { // tijdens het zetten zie je elke ster als een lijntje, ook terwijl je draait
  const el = $('gln'); if (GL.aan && (T.modus != 'decor' || $('ster').classList.contains('tabuit'))) GL.aan = false; if (!GL.aan || !DL.gl[GL.i]) GL.i = -1; $('o_ster').value = DL.gl.length || ''; $('glzet').setAttribute('aria-pressed', GL.aan); $('glzet').textContent = GL.aan ? 'Klaar' : 'Zet ze zelf'; $('gluit').hidden = $('glmaat').hidden = !GL.aan; $('glweg').hidden = GL.i < 0;
  if (!GL.aan) return el.firstChild && el.replaceChildren(); schuif_($('glmaat'), [['m', 'Grootte', 3, 60, Math.round((DL.gl[GL.i]?.[3] ?? GL.m) * 100)]], (k, v) => { GL.m = v / 100; if (DL.gl[GL.i]) { DL.gl[GL.i][3] = GL.m; glNu() } });
  zetCam(); el.innerHTML = glBeeld(cam, DL.gl).map(([x, y, r], i) => { const X = x * W_, Y = (1 - y) * H_, a = Math.max(11, r * H_ * .6), b = a * .13, d = `M${X} ${Y - a}L${X + b} ${Y - b}L${X + a} ${Y}L${X + b} ${Y + b}L${X} ${Y + a}L${X - b} ${Y + b}L${X - a} ${Y}L${X - b} ${Y - b}Z`; return `<path d="${d}" stroke="#fff" stroke-width="3.500"/><path d="${d}" stroke="#111" stroke-width="1.200"/>` + (i == GL.i ? `<circle cx="${X}" cy="${Y}" r="${a + 5}" stroke="#fff" stroke-width="3.500"/><circle cx="${X}" cy="${Y}" r="${a + 5}" stroke="#111" stroke-width="1.500"/>` : '') }).join('');
}
const glPunt = e => { const D = kijk3(), q = plek(e), h = raak3(D, ...q), g = grenzen(); return h ? h.p.map((v, i) => v + h.n[i] * .02) : vlakPunt(D, ...q, g ? g.lo.map((v, i) => (v + g.hi[i]) / 2) : [0, 0, 0], D.as[2]) }; // op de huid, of ernaast in de lucht
function glDruk(e) { // op een ster: vastpakken. Ernaast: een tik zet er een, slepen draait
  const r = doek.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, L = glBeeld(cam, DL.gl).map((p, i) => [Math.hypot(p[0] * W_ - x, (1 - p[1]) * H_ - y), i]).sort((a, b) => a[0] - b[0])[0];
  if (L && L[0] < (e.pointerType == 'touch' ? 24 : 15)) { GL.i = L[1]; GL.sleep = { wijzer: e.pointerId, x, y }; glUI() } else geb = { schuif: doel3 < .5, tikG: [e.clientX, e.clientY] };
}
function glNieuw(e) { glTerug(); if (DL.gl.length >= GLM) return meld(`Meer dan ${GLM} sterretjes kan niet.`); DL.gl.push([...glPunt(e), GL.m]); GL.i = DL.gl.length - 1; glNu() }
function glTrek(e) { const s = GL.sleep, r = doek.getBoundingClientRect(); if (!s.los && Math.hypot(e.clientX - r.left - s.x, e.clientY - r.top - s.y) < 4) return; s.los = true; const p = DL.gl[GL.i]; if (p) p.splice(0, 3, ...glPunt(e)); glUI() }
function glLos() { const s = GL.sleep; GL.sleep = null; if (s.los) glNu() }
const glWeg = () => { if (DL.gl[GL.i]) { DL.gl.splice(GL.i, 1); GL.i = -1; glNu() } };
$('glzet').onclick = () => { GL.aan = !GL.aan; GL.i = -1; if (GL.aan) { glTerug(); glNu() } hernieuw() }; $('glweg').onclick = glWeg;

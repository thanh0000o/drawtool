// ---------- materiaal per laag ----------
// Een laag kan een eigen materiaal krijgen dat bovenop haar penselen komt. De vorm en de verf blijven zoals ze zijn, alleen het tekenen op het scherm verandert, dus elke schuif werkt meteen.
// Het staat in de laag zelf (l.m), alleen wat afwijkt van gewoon. Zo gaat het mee in het bestand, met terug en met een kopie.
const MT = { // [naam, laagste, hoogste, gewoon]
  gl: ['Mat of glanzend', -100, 100, 0], me: ['Metaal', 0, 100, 0], lk: ['Laklaag', 0, 100, 0], dz: ['Doorzichtig', 0, 100, 0], gd: ['Gloed', 0, 100, 0], za: ['Zacht als was of huid', 0, 100, 0], pm: ['Parelmoer', 0, 100, 0], ra: ['Lichte rand', 0, 100, 0], re: ['Reliëf', 0, 100, 0], rg: ['Grootte van het reliëf', 0, 100, 50], gz: ['Glazuur', 0, 100, 0], bs: ['Barstjes', 0, 100, 0], kd: ['Kleur verschuiven', -180, 180, 0], kk: ['Kleurkracht', 0, 200, 100],
}, MEER = 'gz bs za pm ra re rg kd kk'.split(' '), MS = { // kant-en-klare materialen, in de volgorde van stoffen.webp
  gewoon: ['Gewoon', {}], mat: ['Mat', { gl: -90 }], glans: ['Glanzend', { gl: 75 }], lak: ['Gelakt', { gl: 20, lk: 100 }],
  metaal: ['Metaal', { me: 100, gl: 60 }], hamer: ['Gehamerd', { me: 100, gl: 60, re: 60, rg: 60 }], parel: ['Parelmoer', { pm: 75, lk: 70, gl: 30 }], olie: ['Olievlek', { me: 90, gl: 75, pm: 100 }],
  was: ['Was', { za: 90, gl: 25 }], fluweel: ['Fluweel', { gl: -100, ra: 55 }], glas: ['Glas', { dz: 80, gl: 85 }], gloei: ['Gloeiend', { gd: 90 }],
  porselein: ['Porselein', { gz: 75 }], oudpors: ['Oud porselein', { gz: 75, bs: 80 }],
};
const netM = m => { const r = {}; if (m && typeof m == 'object') { for (const k in MT) { const [, a, z, g] = MT[k], v = Math.round(klem(+m[k], a, z)); if (Number.isFinite(v) && v != g) r[k] = v } if (r.ra && /^#[0-9a-f]{6}$/i.test(m.rk)) r.rk = m.rk } return Object.keys(r).length ? r : null }; // ook voor wat uit een bestand van iemand anders komt
function zetMu(u, m = {}) { // van schuiven naar getallen voor de videokaart
  const v = k => (m[k] ?? MT[k][3]) / 100; u.uMa.value.set(v('gl'), v('me'), v('dz'), v('lk')); u.uMb.value.set(v('gd'), v('ra'), v('pm'), v('za')); u.uMp.value.set(v('gz'), v('bs')); u.uMr.value.set(...rgb(m.rk || '#ffffff').map(c => c ** 2.2), v('re')); u.uMd.value = 60 * Math.pow(.06, v('rg')); u.uMk.value.set(...kleurM(m)); return u;
}
const muNieuw = () => zetMu({ uMa: { value: new THREE.Vector4 }, uMb: { value: new THREE.Vector4 }, uMr: { value: new THREE.Vector4 }, uMp: { value: new THREE.Vector2 }, uMd: { value: 1 }, uMk: { value: new THREE.Matrix3 } }), MU0 = muNieuw(), LM = new Map();
const volg = m => { for (const k of ['envMap', 'envMapIntensity', 'version']) Object.defineProperty(m, k, { get: () => stof[k], set() { } }); m.customProgramCacheKey = stof.customProgramCacheKey; return m }; // zelfde licht en zelfde programma als stof
function laagM(id) { // de materialen van één laag, of niets als ze gewoon is
  const m = laagMet(id)?.m; if (!m) return null; let e = LM.get(id);
  if (!e) { const u = muNieuw(), maak = kn => { const s = volg(stof.clone()); s.onBeforeCompile = p => { stof.onBeforeCompile(p); Object.assign(p.uniforms, u); if (kn) p.uniforms.uKn = { value: 1 } }; return s }; LM.set(id, e = { u, s: maak(), k: maak(1), v: new THREE.ShaderMaterial({ uniforms: { ...vachtStof.uniforms, ...u }, vertexShader: vachtStof.vertexShader, fragmentShader: vachtStof.fragmentShader, extensions: { derivatives: true } }) }) }
  const t = JSON.stringify(m); if (e.t != t) { e.t = t; zetMu(e.u, m) } return e;
}
const stofVan = (id, kn) => { const e = laagM(id); return e ? kn ? e.k : e.s : kn ? kstof : stof }, vachtVoor = id => laagM(id)?.v || vachtStof;
function kleed(G, id, kn) { const s = pfStof(G, stofVan(id, kn)), h = pfStof(G, vachtVoor(id)); G.mt = laagMet(id)?.m; for (const t of G.children) { if (t.material != s) t.material = s; for (const q of t.children) { q.material = h; q.visible = !G.mt?.gz } } } // porselein heeft geen haartjes

// de knoppen
const matL = () => keuze(), matNu = () => (matL()[0] || laagMet(T.laag))?.m || {}, matNaam = m => { const t = JSON.stringify(netM(m)); return Object.keys(MS).find(k => JSON.stringify(netM(MS[k][1])) == t) };
function matZet(m, klaar_) { // m = het nieuwe materiaal. Tijdens het slepen verandert alleen het beeld, bij loslaten is het een stap die je kunt terugdraaien
  const K = new Set(matL().map(l => l.id)); m = netM(m); const L = T.lagen.map(l => { if (!K.has(l.id)) return l; const { m: _, ...r } = l; return m ? { ...r, m } : r });
  if (klaar_) laagStap(L); else { T.lagen = L; kneedToon(); matUI() } schaduwVuil = vuil = true; landNr++;
}
function matUI() {
  if ($('laagmat').hidden) return; const m = matNu(), K = matL(), naam = matNaam(m); $('o_mat').value = K.length > 1 ? K.length + ' lagen' : K[0]?.n || ''; $('o_mat').translate = /^Laag \d+$|^\d+ lagen$/.test($('o_mat').value); zet('mats', 'm', naam || '');
  for (const meer of [false, true]) schuif_($(meer ? 'matmeer' : 'matm'), Object.entries(MT).filter(([k]) => MEER.includes(k) == meer && (k != 'rg' || m.re) && (k != 'bs' || m.gz)).map(([k, [n, a, z, g]]) => [k, n, a, z, m[k] ?? g]), (k, w) => matZet({ ...matNu(), [k]: w })); $('matrl').hidden = !m.ra; $('matrk').value = m.rk || '#ffffff'; $('matweg').disabled = naam == 'gewoon';
}
$('mats').innerHTML = Object.entries(MS).map(([k, [n]], i) => `<button data-m="${k}"><i class="mt" style="background-position:${i / (Object.keys(MS).length - 1) * 100}% 0"></i>${n}</button>`).join('');
groep('mats', 'm', k => { const { kd, kk } = matNu(); matZet({ ...MS[k][1], kd: kd ?? 0, kk: kk ?? 100 }, 1) }); $('matm').onchange = $('matmeer').onchange = () => matZet(matNu(), 1);
$('matrk').oninput = e => matZet({ ...matNu(), rk: e.target.value }); $('matrk').onchange = () => matZet(matNu(), 1); $('matweg').onclick = () => matZet({}, 1);
$('laagmatk').onclick = () => { if (!delen.length) return meld('Teken eerst iets, dan kun je het materiaal aanpassen.'); if (!T.verf) naarModus('kleur'); naarVak('laagmat') };

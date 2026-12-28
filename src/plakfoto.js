// ---------- een foto op je figuur plakken ----------
// Je opent een foto, knipt er iets uit (een oog, een mond) en tikt op je figuur. De foto ligt in de verf en verandert de vorm niet: de werker onthoudt waar ze zit (zie fotoOp in werker.js), en hier komt ze op de huid.
// Elke foto is een rechthoek vlak voor de huid: midden c, en as = van daar naar de rand, naar boven en de diepte in. Alle foto's staan samen in één tabel (uFt) en hun beelden in één stapel (uFb). Een deel weet welke rijen van hem zijn (uFn).
const PF = { s: 'sticker', m: 18, r: 0, z: { sticker: 0, smelt: 45, bol: 10 }, vorm: 'rond', im: null, nu: null, sl: 0, c: null, live: null, sleep: null, op: [], S: 0, n: 0 }, PFH = 512, pfData = new Float32Array(PFH * 16), pfTex = new THREE.DataTexture(pfData, 4, PFH, THREE.RGBAFormat, THREE.FloatType), uPlakF = { uFt: { value: pfTex }, uFb: { value: null } }, uFn0 = { value: [0, 0] };
pfTex.minFilter = pfTex.magFilter = THREE.NearestFilter; pfTex.generateMipmaps = false;
const FOTO_K = `
uniform highp sampler2D uFt;uniform highp sampler2DArray uFb;uniform ivec2 uFn;float fG;
vec4 fotoK(vec3 p,vec3 n){vec4 k=vec4(0.);fG=0.;vec3 dx=dFdx(p),dy=dFdy(p);
for(int i=uFn.x;i<uFn.y;i++){vec4 A=texelFetch(uFt,ivec2(0,i),0),B=texelFetch(uFt,ivec2(1,i),0),C=texelFetch(uFt,ivec2(2,i),0),D=texelFetch(uFt,ivec2(3,i),0);vec3 q=vec3(dot(A.xyz,p)+A.w,dot(B.xyz,p)+B.w,dot(C.xyz,p)+C.w);float f=dot(normalize(C.xyz),n);
if(f<=.02||abs(q.x)>1.04||abs(q.y)>1.04||abs(q.z)>1.)continue;
vec2 gx=vec2(dot(A.xyz,dx),-dot(B.xyz,dx))*.48,gy=vec2(dot(A.xyz,dy),-dot(B.xyz,dy))*.48;vec4 t=textureGrad(uFb,vec3(.5+q.x*.48,.5-q.y*.48,D.x),gx,gy);
float w=max(.006,1.3*sqrt(max(dot(gx,gx),dot(gy,gy)))),a=smoothstep(.1-w,.1+w+D.y*.85,t.a)*smoothstep(.02,.22,f)*smoothstep(1.,.8,abs(q.z));
k=mix(k,vec4(pow(t.rgb,vec3(2.2)),1.),a);if(a>.5)fG=D.z<.5?1.:0.;}return k;}`; // de kleur van de foto's op deze plek, en hoe dekkend. fG = 1 op een sticker: die heeft haar eigen gladde papier
const pfB = id => EIG.beelden?.[id] || (PF.nu?.id == id ? PF.nu : null), een_ = v => { const l = Math.hypot(...v) || 1; return v.map(k => k / l) }, kruis_ = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// ---------- van foto naar videokaart ----------
function pfPixels(b, S) { // het beeld, met in de doorzichtigheid hoe ver een punt binnen de knip ligt: .1 is de rand. Zo kan dezelfde foto scherp of zacht eindigen
  if (b.px?.length == S * S * 4) return b.px; const m = Math.round(S * .02), w = S - 2 * m, doek_ = () => { const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; return x }, x = doek_(), y = doek_();
  x.fillStyle = b.rk; x.fillRect(0, 0, S, S); x.drawImage(b.im, m, m, w, w); const D = x.getImageData(0, 0, S, S).data; y.beginPath(); b.P.forEach((p, i) => y[i ? 'lineTo' : 'moveTo'](m + p[0] * w, m + p[1] * w)); y.fill(); y.globalCompositeOperation = 'source-in'; y.drawImage(b.im, m, m, w, w); const A = y.getImageData(0, 0, S, S).data, N = S * S;
  const ver = buiten => { const d = new Float32Array(N); for (let i = 0; i < N; i++) { const a = A[i * 4 + 3] / 255, v = buiten ? 1 - a : a; d[i] = v > .996 ? 1e6 : v } const E = .9550, H = 1.3693, stap = (i, a, b, c, e) => { const v = d[i]; if (v) d[i] = Math.min(v, d[a] + E, d[b] + E, d[c] + H, d[e] + H) }; for (let j = 1; j < S - 1; j++) for (let i = j * S + 1; i < j * S + S - 1; i++) stap(i, i - 1, i - S, i - S - 1, i - S + 1); for (let j = S - 2; j; j--) for (let i = j * S + S - 2; i > j * S; i--) stap(i, i + 1, i + S, i + S + 1, i + S - 1); return d }, I = ver(0), U = ver(1);
  for (let i = 0; i < N; i++) D[i * 4 + 3] = 255 * klem(.1 + (I[i] > .5 ? I[i] - .5 : .5 - U[i]) / (S / 2) * .9, 0, 1); return b.px = new Uint8Array(D.buffer);
}
function pfStapel(L) { // alle beelden die nu nodig zijn, onder elkaar in het geheugen van de videokaart
  if (L.every(b => PF.op.includes(b))) return; PF.op = L; const S = L.length <= 4 ? 1024 : L.length <= 16 ? 512 : 256, d = new Uint8Array(S * S * 4 * L.length); L.forEach((b, i) => d.set(pfPixels(b, S), i * S * S * 4)); uPlakF.uFb.value?.dispose();
  const t = new THREE.DataTexture2DArray(d, S, S, L.length); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = Math.min(8, rd.capabilities.getMaxAnisotropy()); t.needsUpdate = true; uPlakF.uFb.value = t;
}
function pfRijen() { // welke foto's liggen er op welk deel? Tijdens het slepen telt PF.live, niet wat de werker laatst zei
  const L = PF.live, W = L?.weg, M = delen.map(p => { const G = deelG.get(p.id), o = G && p.off.map(v => v * cel); return [G, (p.f || []).filter(f => !W?.has(f.sl)).concat(L ? L.F.filter(f => f.deel == p.id && f.s != 'bol') : []).filter(f => pfB(f.b)?.im), o] }).filter(m => m[0]), B = (L?.F || []).filter(f => f.s == 'bol' && pfB(f.b)?.im); if (!PF.n && !B.length && !M.some(m => m[1].length)) return;
  const beelden_ = [...new Set([...M.flatMap(m => m[1]), ...B].map(f => pfB(f.b)))]; if (beelden_.length) pfStapel(beelden_); let r = 0; const zet_ = (f, o, k = 1) => { if (r == PFH) return; const [a, b, c] = f.as.map(v => v.map(q => q / k)), R = [kruis_(b, c), kruis_(c, a), kruis_(a, b)], d = dot3(a, R[0]), m = f.c.map((v, i) => (v - o[i]) / k); R.forEach((v, j) => { v = v.map(q => q / d); pfData.set([...v, -dot3(v, m)], (r * 4 + j) * 4) }); pfData.set([PF.op.indexOf(pfB(f.b)), f.z, f.s == 'sticker' ? 0 : 1, 0], (r * 4 + 3) * 4); r++ };
  for (const [G, F, o] of M) { const a = r; for (const f of F) zet_(f, o); (G.fn ??= { value: [0, 0] }).value = [a, r] } pfBollen(B, (f, m) => { const a = r; zet_(f, m.position.toArray(), m.scale.x); m.fn.value = [a, r] }); PF.n = r; pfTex.needsUpdate = true;
}
const pfStof = (G, s) => { // hetzelfde materiaal, met de rijen van dit deel
  if (!G.fn || G.fn.value[0] == G.fn.value[1]) return s; G.fs ??= new Map; let m = G.fs.get(s); if (!m) { if (s.isShaderMaterial) m = new THREE.ShaderMaterial({ uniforms: { ...s.uniforms, uFn: G.fn }, vertexShader: s.vertexShader, fragmentShader: s.fragmentShader, extensions: { derivatives: true } }); else { m = volg(stof.clone()); m.onBeforeCompile = p => { s.onBeforeCompile(p); p.uniforms.uFn = G.fn } } G.fs.set(s, m) } return m;
};
const pfBolG = new THREE.Group; proef.add(pfBolG); let pfBolV = null;
function pfBollen(F, zet_) { // een oogbol die je nog niet vastplakte: een gewone bol met dezelfde glans als straks
  while (pfBolG.children.length > F.length) pfBolG.remove(pfBolG.children[pfBolG.children.length - 1]); if (F.length && !pfBolV) { pfBolV = new THREE.SphereGeometry(1, 48, 32); const n = pfBolV.attributes.position.count, vul = (k, w, v) => pfBolV.setAttribute(k, new THREE.BufferAttribute(Float32Array.from({ length: n * w }, (_, i) => v[i % w]), w)); vul('aM', 4, BR.lak.mat.map(v => v * 256)); vul('sf', 4, [1, 0, 0, 0]) }
  F.forEach((f, i) => { let m = pfBolG.children[i]; if (!m) { m = new THREE.Mesh(pfBolV.clone(), stof); m.fn = { value: [0, 0] }; m.castShadow = m.receiveShadow = true; pfBolG.add(m) } const r = Math.hypot(...f.as[2]), k = pfB(f.b).rk; if (m.k != k) { m.k = k; const c = rgb(k).map(v => v ** 2.2); m.geometry.setAttribute('color', new THREE.BufferAttribute(Float32Array.from({ length: m.geometry.attributes.position.count * 3 }, (_, j) => c[j % 3]), 3)) } m.position.set(...f.c.map((v, a) => v - f.as[2][a])); m.scale.setScalar(r); zet_(f, m); m.material = pfStof(m, stof) });
}

// ---------- waar zit een foto ----------
// Een plek is { c: het punt op de huid, as: rechts, boven en naar buiten, m: de helft van de grootste maat, r, z, s, b }
const pfNaar = q => { // van plek naar rechthoek
  const k = pfB(q.b)?.k || 1, bol = q.s == 'bol', g = q.m * (bol ? .9 : 1), w = g * Math.min(1, k), h = g * Math.min(1, 1 / k), d = bol ? q.m : 1.1 * g + .05; return { ...q, w, h, d, c: bol ? q.c.map((v, a) => v + q.as[2][a] * q.m * .65) : q.c, as: [w, h, d].map((l, j) => q.as[j].map(v => v * l)) };
}, pfVan = f => { const l = f.as.map(v => Math.hypot(...v)), as = f.as.map((v, j) => v.map(q => q / l[j])), bol = f.s == 'bol', m = Math.max(l[0], l[1]) / (bol ? .9 : 1); return { ...f, as, m, r: f.r || 0, c: bol ? f.c.map((v, a) => v - as[2][a] * m * .65) : f.c } };
const pfAlle = () => zichtbaar().flatMap(p => (p.f || []).map(f => ({ ...f, deel: p.id, laag: p.laag }))), pfPlekken = () => PF.sl ? pfAlle().filter(f => f.sl == PF.sl).map(pfVan) : [], ver3 = (a, b) => Math.hypot(...a.map((v, i) => v - b[i])), pfWelke = S => S.reduce((b, q, i) => !PF.c || ver3(q.c, PF.c) < ver3(S[b].c, PF.c) ? i : b, 0);
const pfMee = (A, B) => (v, d) => { const w = v.map((q, i) => q - d * A.c[i]), k = A.as.map(a => dot3(a, w)); return [0, 1, 2].map(i => B.as.reduce((s, b, j) => s + b[i] * k[j], 0) + d * B.c[i]) }, pfDoor = (q, m, x) => ({ ...q, ...x, c: m(q.c, 1), as: q.as.map(v => m(v, 0)) }); // van de ene plek in de spiegel naar de andere
const pfBolVan = S => new Set(S.filter(q => q.s == 'bol').map(q => q.deel)); // de oogbol zelf: daar kijk ik doorheen als je hem versleept
function pfVlak(D, x, y, m, zonder) { // de huid onder dit punt, met de richting van de huid er vlak rond
  const L = zichtbaar().filter(p => !zonder?.has(p.id)), raak = (x, y) => huidOp(D.o, straal3(D, x, y), L), h = raak(x, y); if (!h) return null; let N = h.n; const [R, U, C] = D.as; for (let i = 0; i < 6; i++) { const g = i * 1.0472, q = raak(x + Math.cos(g) * m * .6, y + Math.sin(g) * m * .6); if (q && q.deel == h.deel && ver3(q.p, h.p) < m * 1.5) N = N.map((v, a) => v + q.n[a]) }
  N = een_(N); const k = dot3(N, C); if (k < .35) N = een_(N.map((v, i) => v + C[i] * (.5 - k))); const u = dot3(U, N), U_ = een_(U.map((v, i) => v - N[i] * u)); return { c: h.p, as: [kruis_(U_, N), U_, N], deel: h.deel, laag: h.laag };
}
const pfDraai = (q, g) => { const c = Math.cos(g), s = Math.sin(g), [R, U, N] = q.as; return { ...q, as: [R.map((v, i) => v * c + U[i] * s), U.map((v, i) => v * c - R[i] * s), N] } };
function pfKantel(q, v) { // zet een foto op een ander stuk huid, zonder dat ze intussen gaat draaien
  const N = q.as[2], M = v.as[2], a = kruis_(N, M), k = 1 + dot3(N, M); if (k < .05) return { ...q, ...v }; const om = w => { const x = kruis_(a, w), y = kruis_(a, x); return w.map((v, i) => v + x[i] + y[i] / k) }; return { ...q, c: v.c, deel: v.deel, laag: v.laag, as: [om(q.as[0]), om(q.as[1]), M] };
}
function pfToon(S, weg, zonder) { // laat zien hoe het wordt, zonder dat de werker iets moet doen
  const L = zichtbaar().filter(p => !zonder?.has(p.id)); PF.live = S && { F: S.map(q => { const f = pfNaar(q), N = q.as[2]; if (q.s != 'bol') { const h = huidOp(q.c.map((v, a) => v + N[a] * f.d), N.map(v => -v), L); f.deel = h && ver3(h.p, q.c) < f.d * 1.2 ? h.deel : 0 } return f }), weg, S };
  for (const p of delen) { const G = deelG.get(p.id); if (G) G.visible = ziet(p) && !zonder?.has(p.id) } kneedToon(); if (pfToon.bol || S?.some(q => q.s == 'bol')) schaduwVuil = true; pfToon.bol = S?.some(q => q.s == 'bol'); vuil = true;
}
const pfRuim = () => { if (PF.live) pfToon(null) };

// ---------- plakken en veranderen ----------
const pfT = (A, B) => { // staat plek B als spiegelbeeld of kopie van A, gezien vanaf de kant waar je op tekent? Dan hoeft er maar één foto in het recept
  const m = pfMee(A, B), k = v => naarK(KT, m(vecK(KT, v), 0)), [a, b, n] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(k), t = naarK(KT, m([0, 0, 0], 1)); return Math.abs(a[2]) + Math.abs(b[2]) + Math.abs(n[0]) + Math.abs(n[1]) + Math.abs(n[2] - 1) + Math.abs(t[2]) < 1e-3 ? { a: a[0], b: a[1], c: b[0], d: b[1], x: t[0], y: t[1] } : null;
};
function pfZend(S, i, weg, beurt) { // plak op al deze plekken. weg = de lijnen waar ze voor in de plaats komen
  const G = []; for (const q of [S[i], ...S.filter((_, j) => j != i)]) { const g = G.find(g => { const T = pfT(g.q, q); return T && g.Ts.push(T) }); if (!g) G.push({ q, Ts: [{ a: 1, b: 0, c: 0, d: 1, x: 0, y: 0 }] }) }
  G.forEach(({ q, Ts }, j) => { const f = pfNaar(q), b = pfB(q.b), bol = q.s == 'bol', vs = Math.random() * 1e9 | 0, vlak = c => ({ as: q.as, c }), nm = bol ? { nm: 'fotobol', vs } : {}, k = { laag: q.laag, kant: KT };
    werk({ t: 'foto', o: { ...S_('lak', 'kussen', b.P.map(p => [pfR((p[0] * 2 - 1) * f.w), pfR((1 - p[1] * 2) * f.h), 0, 1]), { size: .02, kleur: b.rk }), ...k, ...nm, stapel: 'foto', vorm: 'vrij', sl: j ? undefined : q.sl, sn: 'Foto', vlak: vlak(f.c), foto: { b: q.b, w: f.w, h: f.h, d: f.d, z: q.z, s: q.s, r: Math.round(q.r) } }, Ts, weg: j ? [] : [...weg], beurt,
      stappen: bol ? [{ ...S_('lak', 'lijn', [[0, 0, 0, 1]], { size: q.m, chaos: 0, deuk: 0, k: .02, kleur: b.rk }), ...k, ...nm, stapel: 'los', sn: 'Bol', vlak: vlak(f.c.map((v, a) => v - q.as[2][a] * q.m)) }] : [] }) });
}
const pfR = v => +v.toFixed(5), pfGroep = S => { const W = new Set([PF.sl]); for (const q of S) if (q.vs != null) for (const p of delen) for (const r of lijnenIn(p)) if (r.vs == q.vs && r.nm == 'fotobol') W.add(r.sl); return W }; // een foto en haar oogbol
function pfWijzig(S, i, klaar_, beurt) { // S = de nieuwe plekken van de gekozen foto
  const oud = pfPlekken(), W = pfGroep(oud), O = pfBolVan(oud); if (!oud[i]) return; if (!klaar_) return pfToon(S, W, O); PF.c = S[i].c; const q = S[i], f = pfNaar(q); pfToon(S, W, O); PF.live.wacht = true;
  if (q.s != 'bol' && oud[i].s != 'bol' && (q.deel ?? oud[i].deel) == oud[i].deel) werk({ t: 'fotozet', sl: PF.sl, id: oud[i].deel, i: oud[i].i, vlak: { as: q.as, c: q.c }, foto: { w: f.w, h: f.h, d: f.d, z: q.z, s: q.s, r: Math.round(q.r) }, beurt }); else pfZend(S.map(q => ({ ...q, sl: PF.sl })), i, W, beurt);
}
let pfLeegt = false; async function pfLeeg(b) { // op een leeg blad wordt je foto zelf een dikke sticker met een witte rand
  if (pfLeegt) return; pfLeegt = true; const m0 = PF.m, r0 = PF.r; try { PF.m = 60; PF.r = 0; const m = .6, w = m * Math.min(1, b.k) + .05, h = m * Math.min(1, 1 / b.k) + .05, L = b.P.flatMap((p, i) => { const q = b.P[(i + 1) % b.P.length], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) * 12) || 1; return Array.from({ length: n }, (_, j) => [((p[0] + (q[0] - p[0]) * j / n) * 2 - 1) * w, (1 - (p[1] + (q[1] - p[1]) * j / n) * 2) * h, 0, 1]) });
    plaats([S_('rondlijn', 'blok', L, { vast: true, size: .12, kleur: '#ffffff' })]); await vraag('einden', { kant: KT }); naarModus('foto'); zetCam(); const p = delen[0], r = doek.getBoundingClientRect(); if (!p) return; const [x, y] = naarScherm(p.lo.map((v, a) => (v + p.hi[a]) / 2)); pfPlak({ clientX: x + r.left, clientY: y + r.top }) } finally { pfLeegt = false; PF.m = m0; PF.r = r0 }
}
function pfPlak(e) { // een tik op je figuur
  if (PF.im && PF.doel == 'lijn') return;
  const b = pfNu(); if (!b) return meld('Open eerst een foto.'), $('pfopen').click(); if (!delen.length) return pfLeeg(b); const S = pfSpot(e, b); if (!S) { PF.sl = 0; return hernieuw() } if (!laagAan(S[0].laag)) return;
  if (!EIG.beelden?.[b.id]) { b.src = alsTekst(b.im); EIG.beelden[b.id] = b; stuurExtra(); pfRijUI() } /* in dezelfde bak, want een nieuw knipsel is geen stap om ongedaan te maken */ PF.sl = 0; PF.c = S[0].c; pfToon(S, null); PF.live.wacht = true; pfZend(S, 0, []);
}
function pfSpot(e, b) { const m = PF.m / 100, v = pfVlak(kijk3(), ...plek(e), m); if (!v) return null; const q = pfDraai({ ...v, m, r: PF.r, z: PF.z[PF.s] / 100, s: PF.s, b: b.id }, PF.r * Math.PI / 180); return kopieen().map(T => pfDoor(q, (v, d) => { const [x, y, z] = naarK(KT, v); return vecK(KT, [T.a * x + T.c * y + d * T.x, T.b * x + T.d * y + d * T.y, z]) })) }
async function pfBestand() { // de foto's als PNG met een doorzichtige rand, voor Blender. Zie fotoVellen in engine.js
  const U = {}; for (const f of pfAlle()) { const b = pfB(f.b), k = f.b + '_' + Math.round(f.z * 100); if (!b?.im || U[k]) continue; const S = 1024, D = new Uint8ClampedArray(pfPixels(b, S)), c = document.createElement('canvas'), z = .012 + f.z * .85; c.width = c.height = S; for (let i = 3; i < D.length; i += 4) { const t = klem((D[i] / 255 - .094) / z, 0, 1); D[i] = 255 * t * t * (3 - 2 * t) } c.getContext('2d').putImageData(new ImageData(D, S, S), 0, 0); U[k] = new Uint8Array(await (await new Promise(r => c.toBlob(r, 'image/png'))).arrayBuffer()) } return Object.keys(U).length ? U : undefined;
}
const pfNodig = b => !b.weg || delen.some(p => (p.s || []).some(r => r[13] == b.id)); // moet dit knipsel mee in je tekening?
function pfKlaar(m) { // de werker is klaar
  const k = Object.values(EIG.beelden).filter(pfNodig).map(b => b.id).join(); if (k != PF.k) { PF.k = k; stuurExtra() } if (PF.live?.wacht) PF.live = null; if (m.foto && !pfPlekken().length) PF.sl = m.foto; else if (m.foto === 0) meld('Daar kan ik geen foto plakken. Tik op je figuur zelf.'); if (PF.sl && !pfPlekken().length) PF.sl = 0; const S = pfPlekken(); if (S.length) PF.c = S[pfWelke(S)].c;
}
function pfWeg() { const S = pfPlekken(); if (!S.length) return; werk({ t: 'wijzig', sl: [...pfGroep(S)], weg: 1 }); PF.sl = 0; pfRuim() }
function pfKies(f) { naarModus('foto'); PF.sl = f.sl; PF.c = f.c || null; const q = pfPlekken()[0]; if (!q) PF.sl = 0; pfRuim(); hernieuw() } // kies een foto die er al ligt

// ---------- aanwijzen, slepen, groter maken en draaien ----------
function pfOnder(e, D = kijk3()) { // ligt er een foto onder je muis?
  if (!delen.some(p => p.f)) return null; const h = raak3(D, ...plek(e)), p = h && delen.find(p => p.id == h.deel); for (const f of [...p?.f || []].reverse()) { const b = pfB(f.b), w = h.p.map((v, a) => v - f.c[a]), [x, y, z] = f.as.map(a => dot3(a, w) / dot3(a, a)); if (!b || Math.abs(z) > 1 || dot3(f.as[2], h.n) <= 0) continue; const P = b.P, X = (x + 1) / 2, Y = (1 - y) / 2; let in_ = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > Y != P[j][1] > Y && X < (P[j][0] - P[i][0]) * (Y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) in_ = !in_; if (in_) return { ...f, deel: p.id } } return null;
}
function pfHoeken(q) { const f = pfNaar(q), [a, b] = f.as, P = (x, y) => naarScherm(f.c.map((v, i) => v + a[i] * x + b[i] * y)), B = [P(-1, 1), P(1, 1), P(1, -1), P(-1, -1)], m = naarScherm(f.c), t = P(0, 1), l = Math.hypot(t[0] - m[0], t[1] - m[1]) || 1; return { B, m, t, knop: [0, 1].map(i => t[i] + (t[i] - m[i]) / l * 24) } }
const pfZicht = q => dot3(q.as[2], kijkAs().N) > .05, pfToonS = () => PF.live?.weg ? PF.live.S : pfPlekken();
function pfGreep(e) { // de hoeken en het rondje van de gekozen foto
  const S = pfToonS(); if (T.modus != 'foto' || !S.length) return null; const q = S[pfWelke(S)]; if (!pfZicht(q)) return null; zetCam(); const r = doek.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, m = e.pointerType == 'touch' ? 24 : 12, bij = p => Math.hypot(p[0] - x, p[1] - y) < m, H = pfHoeken(q); return bij(H.knop) ? 'draai' : H.B.some(bij) ? 'maat' : null;
}
function pfAs() { // het kader rond de gekozen foto
  if (T.modus != 'foto' || !PF.sl) return ''; const S = pfToonS(), i = S.length ? pfWelke(S) : -1, n = v => v.map(k => k.toFixed(1)).join(' '); return S.map((q, j) => { if (!pfZicht(q)) return ''; const { B, t, knop } = pfHoeken(q), lijn_ = d => `<path d="${d}" fill="none" stroke="#fff" stroke-width="3.500" stroke-opacity="${i == j ? .8 : .25}"/><path d="${d}" fill="none" stroke="#e5431d" stroke-width="1.500" stroke-opacity="${i == j ? 1 : .5}"/>`, vak_ = lijn_(`M${B.map(n).join('L')}Z`); return i != j ? vak_ : lijn_(`M${n(t)}L${n(knop)}`) + vak_ + B.map(p => `<rect x="${(p[0] - 5).toFixed(1)}" y="${(p[1] - 5).toFixed(1)}" width="10" height="10" rx="2" fill="#fff" stroke="#e5431d" stroke-width="1.500"/>`).join('') + `<circle cx="${knop[0].toFixed(1)}" cy="${knop[1].toFixed(1)}" r="6" fill="#fff" stroke="#e5431d" stroke-width="1.500"/>` }).join('');
}
function pfDruk(e) {
  const hoe = pfGreep(e), D = kijk3(), f = !hoe && pfOnder(e, D); if (!hoe && !f) { geb = { schuif: doel3 < .5, tikF: [e.clientX, e.clientY] }; return } if (f && f.sl != PF.sl || f) { PF.sl = f.sl; PF.c = pfVan(f).c; pfRuim(); hernieuw() }
  const S = pfPlekken(), i = pfWelke(S), q = S[i]; if (!q) return; const r = doek.getBoundingClientRect(), m = naarScherm(q.c); PF.sleep = { wijzer: e.pointerId, hoe: hoe || 'plek', S, i, D, van: [e.clientX, e.clientY], dx: m[0] + r.left - e.clientX, dy: m[1] + r.top - e.clientY, g: pfHoek(D, e, q), O: pfBolVan(S) };
}
const pfHoek = (D, e, q) => { const w = vlakPunt(D, ...plek(e), q.c, q.as[2]).map((v, a) => v - q.c[a]), x = dot3(w, q.as[0]), y = dot3(w, q.as[1]); return [Math.hypot(x, y) || 1e-6, Math.atan2(y, x)] };
function pfSleep(e) {
  const s = PF.sleep, q = s.S[s.i]; if (!s.los && Math.hypot(e.clientX - s.van[0], e.clientY - s.van[1]) < 4) return; s.los = true; let n;
  if (s.hoe == 'plek') { const v = pfVlak(s.D, ...plek({ clientX: e.clientX + s.dx, clientY: e.clientY + s.dy }), q.m, s.O); if (!v) return; n = s.S.map(p => p == q ? pfKantel(q, v) : pfDoor(pfKantel(q, v), pfMee(q, p), { i: p.i, laag: p.laag, deel: p.deel })) }
  else { const [l, g] = pfHoek(s.D, e, q); if (s.hoe == 'maat') { const k = klem(l / s.g[0], .03 / q.m, 1.5 / q.m); n = s.S.map(p => ({ ...p, m: p.m * k })) } else { let d = g - s.g[1]; if (e.shiftKey) d = Math.round((d * 180 / Math.PI + q.r) / 15) * Math.PI / 12 - q.r * Math.PI / 180; const r = q.r + d * 180 / Math.PI; n = s.S.map(p => ({ ...pfDraai(p, d), r: ((r + 180) % 360 + 360) % 360 - 180 })) } }
  s.n = n; pfWijzig(n, s.i); pfMaten();
}
function pfLos(weg) { const s = PF.sleep; PF.sleep = null; if (!s?.los || !s.n) return; if (weg) { pfRuim(); return pfMaten() } pfWijzig(s.n, s.i, true) }
let pfT0 = 0; function pfWijs(e) { // laat vooraf zien hoe je foto op die plek staat
  if (T.modus != 'foto' || PF.sleep || P.size || PF.live?.wacht || e.pointerType == 'touch' || V.d3 != doel3) return; const nu = performance.now(); if (nu - pfT0 < 30) return; pfT0 = nu; if (e.target.closest?.('button,#balk,#lagenvak,#kiesbalk,#weergave')) return pfRuim(); const g = pfGreep(e), f = !g && pfOnder(e), b = !g && !f && !(PF.im && PF.doel == 'lijn') && pfNu(), S = b && delen.length && pfSpot(e, b);
  doek.style.cursor = g == 'draai' ? WIJS.draai : g ? 'nwse-resize' : f ? 'move' : S ? 'crosshair' : doel3 > .5 ? 'grab' : 'default'; if (S) pfToon(S); else pfRuim();
}

// ---------- uitknippen ----------
const PFV = { rond: Array.from({ length: 48 }, (_, i) => [.5 + Math.cos(i / 24 * Math.PI) / 2, .5 + Math.sin(i / 24 * Math.PI) / 2]), oog: Array.from({ length: 48 }, (_, i) => { const x = i < 24 ? i / 12 - 1 : 3 - i / 12, y = 1 - x * x; return [.5 + x / 2, .5 + (i < 24 ? -y : y) / 2] }), heel: [[0, 0], [1, 0], [1, 1], [0, 1]] };
const pfOmtrek = () => PF.vorm == 'zelf' ? PF.lijn : PFV[PF.vorm].map(p => [PF.vak[0] + p[0] * PF.vak[2], PF.vak[1] + p[1] * PF.vak[3]]); // in punten van de foto
function pfVak() { const { width: w, height: h } = PF.im, k = Math.min(w, h) * .7; PF.vak = PF.vorm == 'heel' ? [0, 0, w, h] : PF.vorm == 'oog' ? (b => [(w - b) / 2, (h - b * .52) / 2, b, b * .52])(Math.min(w * .8, h * .8 / .52)) : [(w - k) / 2, (h - k) / 2, k, k]; PF.lijn = null; PF.nu = null }
function pfNu() { // het stuk dat je nu uitknipt, als een eigen beeldje
  if (PF.nu || !PF.im) return PF.nu; const L = pfOmtrek(); if (!L || L.length < 3) return null; const { width: W, height: H } = PF.im, X = L.map(p => klem(p[0], 0, W)), Y = L.map(p => klem(p[1], 0, H)), x = Math.min(...X), y = Math.min(...Y), w = Math.max(...X) - x, h = Math.max(...Y) - y; if (w < 4 || h < 4) return null;
  const k = Math.min(1, 1024 / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.max(2, Math.round(w * k)); c.height = Math.max(2, Math.round(h * k)); const d = c.getContext('2d'); d.imageSmoothingQuality = 'high'; d.drawImage(PF.im, x, y, w, h, 0, 0, c.width, c.height); return PF.nu = pfKlein({ id: 'f' + (Math.random() * 1e9 | 0).toString(36) + Date.now().toString(36), im: c, k: w / h, P: X.map((v, i) => [pfR((v - x) / w), pfR((Y[i] - y) / h)]) });
}
function pfKlein(b) { // het plaatje voor de tegel, en de kleur aan de rand van de knip (die krijgt de oogbol)
  const S = 96, c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), w = S * Math.min(1, b.k), h = S * Math.min(1, 1 / b.k), l = (S - w) / 2, t = (S - h) / 2, pad = k => { x.beginPath(); b.P.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](S / 2 + (p[0] - .5) * w * k, S / 2 + (p[1] - .5) * h * k)); x.closePath() }; c.width = c.height = S; x.save(); pad(1); x.clip(); x.drawImage(b.im, l, t, w, h); x.restore(); b.t = c.toDataURL(); if (b.rk) return b;
  x.globalCompositeOperation = 'destination-out'; pad(.8); x.fill(); const D = x.getImageData(0, 0, S, S).data, s = [0, 0, 0, 0]; for (let i = 0; i < D.length; i += 4) { const a = D[i + 3]; for (let q = 0; q < 3; q++) s[q] += D[i + q] * a; s[3] += a } b.rk = '#' + [0, 1, 2].map(q => Math.round(s[3] ? s[q] / s[3] : 240).toString(16).padStart(2, '0')).join(''); return b;
}
async function pfOpen(f) { let im; try { im = await bestandBeeld(f) } catch { return meld('Deze foto kan ik niet openen. Kies een PNG, JPG of WebP.') } const k = Math.min(1, 1800 / Math.max(im.width, im.height)); PF.im = opDoek(im, Math.max(1, Math.round(im.width * k)), Math.max(1, Math.round(im.height * k))); const d = PF.im.getContext('2d').getImageData(0, 0, PF.im.width, PF.im.height).data; PF.vorm = [0, PF.im.width - 1].every(x => d[x * 4 + 3] < 20) ? 'heel' : PF.vorm == 'heel' ? 'rond' : PF.vorm; pfVak(); PF.sl = 0; if (T.modus != 'foto') naarModus('foto'); else hernieuw() } // staat de foto al los op een doorzichtige achtergrond, dan hoef je niets te knippen
const pfCtx = $('pfdoek').getContext('2d'); let pfK = null;
function pfTeken() { // de foto in het paneel, met de knip erop
  const c = $('pfdoek'); if (!PF.im || c.hidden) return; const { width: w, height: h } = PF.im, W = 496, s = Math.min(W / w, 440 / h), H = Math.round(h * s), x = pfCtx; c.width = W; c.height = H; PF.oog = [s, (W - w * s) / 2]; x.translate(PF.oog[1], 0); x.scale(s, s); x.drawImage(PF.im, 0, 0); const L = PF.trek || pfOmtrek(), pad = () => { x.beginPath(); L.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...p)); if (!PF.trek) x.closePath() };
  if (!L?.length) return; if (!PF.trek) { x.fillStyle = '#ffffffb8'; pad(); x.rect(0, 0, w, h); x.fill('evenodd') } x.lineJoin = 'round'; for (const [k, b] of [['#fff', 7], ['#e5431d', 3.5]]) { x.strokeStyle = k; x.lineWidth = b / s; pad(); x.stroke() } if (/rond|oog/.test(PF.vorm)) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const r = 8 / s, X = PF.vak[0] + a * PF.vak[2], Y = PF.vak[1] + b * PF.vak[3]; x.fillStyle = '#fff'; x.lineWidth = 3 / s; x.beginPath(); x.rect(X - r, Y - r, 2 * r, 2 * r); x.fill(); x.stroke() }
}
const pfOp = e => { const r = $('pfdoek').getBoundingClientRect(), k = 496 / r.width; return [((e.clientX - r.left) * k - PF.oog[1]) / PF.oog[0], (e.clientY - r.top) * k / PF.oog[0]] };
$('pfdoek').onpointerdown = e => { if (!PF.im) return; $('pfdoek').setPointerCapture(e.pointerId); const q = pfOp(e), v = PF.vak, m = 26 / PF.oog[0]; if (PF.sl) { PF.sl = 0; hernieuw() } if (PF.vorm == 'zelf') PF.trek = [q]; else if (PF.vorm != 'heel') { const h = [[0, 0], [1, 0], [1, 1], [0, 1]].find(([a, b]) => Math.hypot(v[0] + a * v[2] - q[0], v[1] + b * v[3] - q[1]) < m); pfK = { h, q, v: [...v] } } pfTeken() };
$('pfdoek').onpointermove = e => { const q = pfOp(e), { width: w, height: h } = PF.im || {}; if (PF.trek) { const l = PF.trek[PF.trek.length - 1]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) > 5 / PF.oog[0]) PF.trek.push([klem(q[0], 0, w), klem(q[1], 0, h)]) } else if (pfK) { const { h: k, v } = pfK, dx = q[0] - pfK.q[0], dy = q[1] - pfK.q[1]; if (!k) PF.vak = [klem(v[0] + dx, 0, w - v[2]), klem(v[1] + dy, 0, h - v[3]), v[2], v[3]]; else { const X = k[0] ? v[0] : v[0] + v[2], Y = k[1] ? v[1] : v[1] + v[3], sx = k[0] ? 1 : -1, sy = k[1] ? 1 : -1; let b = klem((v[2] + dx * sx), 12, k[0] ? w - X : X), o = klem((v[3] + dy * sy), 12, k[1] ? h - Y : Y); if (PF.vorm == 'rond' && !e.shiftKey) b = o = Math.min(Math.max(b, o), k[0] ? w - X : X, k[1] ? h - Y : Y); PF.vak = [k[0] ? X : X - b, k[1] ? Y : Y - o, b, o] } PF.nu = null } else return; pfTeken() };
$('pfdoek').onpointerup = $('pfdoek').onpointercancel = () => { if (PF.trek) { const L = PF.trek, n = Math.max(1, L.length / 64); PF.trek = null; if (L.length > 7) { PF.lijn = Array.from({ length: Math.min(64, L.length) }, (_, i) => L[Math.floor(i * n)]); PF.nu = null } } pfK = null; pfTeken(); hint() };

// ---------- het paneel ----------
const PFS = { sticker: 'Een scherpe rand, zoals een sticker.', smelt: 'De rand loopt zacht over in de kleur van je figuur.', bol: 'Een echte oogbol met glans, half in je figuur. Je foto zit vooraan.' }, PFU = { rond: 'Sleep de cirkel op het stuk dat je wilt. Een hoek maakt ze groter.', oog: 'Sleep de oogvorm op het stuk dat je wilt. Een hoek rekt ze uit.', zelf: 'Teken zelf een lijn rond het stuk dat je wilt.', heel: 'Je hele foto. Wat al doorzichtig is, blijft weg.' };
function pfMaten() { const S = pfToonS(), q = PF.sl && S[pfWelke(S)]; schuif_($('pfmaat'), [['m', 'Grootte', 3, 150, q ? Math.round(q.m * 100) : PF.m], ['r', 'Draaien', -180, 180, Math.round(q ? q.r : PF.r)], ['z', 'Zachte rand', 0, 100, q ? Math.round(q.z * 100) : PF.z[PF.s]]], (k, w) => pfSchuif(k, w)) }
let pfBeurt = 0; function pfSchuif(k, w, klaar_) { // de schuiven gelden voor de gekozen foto, en anders voor de volgende
  if (!PF.sl) { if (k == 'z') PF.z[PF.s] = w; else PF[k] = w; return } const S = pfPlekken(), i = pfWelke(S); if (!S[i]) return; if (k == 'z') PF.z[S[i].s] = w; const N = S.map(p => k == 'm' ? { ...p, m: Math.max(.02, w / 100) } : k == 'z' ? { ...p, z: klem(w / 100, 0, 1) } : { ...pfDraai(p, (w - S[i].r) * Math.PI / 180), r: w }); pfWijzig(N, i, klaar_);
}
$('pfmaat').addEventListener('change', e => { if (PF.sl) pfSchuif(e.target.dataset.k, +e.target.value, true) });
const pfVakken = () => { const L = !!PF.im && PF.doel == 'lijn'; $('pfdoel').hidden = !PF.im; zet('pfdoel', 'g', PF.doel || 'plak'); $('pfknip').hidden = !PF.im || L; $('pfzet').hidden = L; $('pflijn').hidden = !L; if (L) lfUI() }; // wat je met je foto wilt, bepaalt welke stappen je ziet
function pfUI() {
  if (T.modus != 'foto') { PF.sleep = null; if (PF.live && !PF.live.wacht) pfRuim(); return } const S = pfPlekken(), q = PF.sl && S[pfWelke(S)], oud = !PF.im && PF.nu;  $('pfopen').textContent = PF.im || oud ? 'Andere foto openen' : 'Foto openen'; $('pfsleep').hidden = !!PF.im; zet('pfvorm', 'v', PF.vorm); $('pfuit').textContent = PFU[PF.vorm]; zet('pfsoort', 's', q ? q.s : PF.s); $('pfsuit').textContent = PFS[q ? q.s : PF.s]; $('o_pf').value = q ? 'Gekozen' : ''; $('pfweg').hidden = !q; pfMaten(); pfRijUI(); pfTeken();
}
function pfRijUI() { // de knipsels die je al gebruikte
  const B = Object.values(EIG.beelden || {}).filter(b => b.t && !b.weg); $('pfrij').hidden = !B.length; $('pfrij').replaceChildren(...B.reverse().map(b => { const d = document.createElement('div'); d.innerHTML = `<button class="pfb" aria-label="Kies dit knipsel" title="Kies dit knipsel"><i></i></button>` + ico(BAK, 'Verwijder dit knipsel', 'pw', b.id); d.lastChild.className = 'ik'; d.querySelector('i').style.backgroundImage = `url(${b.t})`; d.firstChild.setAttribute('aria-pressed', PF.nu == b && !PF.sl); d.firstChild.onclick = () => { PF.nu = b; PF.im = null; PF.sl = 0; hernieuw() }; d.lastChild.onclick = () => { b.weg = true; if (PF.nu == b) PF.nu = null; stuurExtra(); hernieuw() }; /* zit het nog op je figuur, dan blijft het daar */ return d }));
}
$('pfopen').onclick = () => $('pff').click(); $('pff').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) pfOpen(f) }; $('pfweg').onclick = pfWeg;
groep('pfdoel', 'g', g => { PF.doel = g; PF.sl = 0; hernieuw() });
groep('pfvorm', 'v', v => { PF.vorm = v; pfVak(); PF.sl = 0; hernieuw() });
groep('pfsoort', 's', s => { const S = pfPlekken(), i = pfWelke(S), q = PF.sl && S[i]; PF.s = s; if (q && q.s != s) { const N = S.map(p => { if (p.s != 'bol') return { ...p, s, z: PF.z[s] / 100 }; const N_ = p.as[2], h = huidOp(p.c.map((v, a) => v + N_[a] * p.m), N_.map(v => -v), zichtbaar().filter(k => !pfBolVan(S).has(k.id))); return { ...p, s, z: PF.z[s] / 100, ...h && ver3(h.p, p.c) < p.m * 2 && { c: h.p, deel: h.deel, laag: h.laag } } }); pfWijzig(N, i, true) } else hernieuw() });

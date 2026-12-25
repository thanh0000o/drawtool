// ---------- kneden ----------
// Het scherm vervormt elke stap meteen in het schaduwprogramma. De werker rekent dezelfde stappen daarna precies uit in het volume.
// naam, tekening, uitleg, soort stap (zie vervorm.js), wat Andersom doet
const GEREI = {
  trek: ['Trekken', 'M4 16c3 0 4-9 6-9s3 9 6 9M10 7V2M7.500 4.500 10 2l2.500 2.500', 'Pak een stuk vast en sleep het naar zijn plek.', 7],
  haak: ['Haak', 'M3 17c4 0 4-4 5-8s4-6 7-4 1 6-2 5', 'Trek er een hoorn of tentakel uit, zo lang en krom als je sleept.', 0],
  duw: ['Duwen', 'M3 10h9M9 6.500 12.500 10 9 13.500M16 4v12', 'Veeg het opzij, zoals met je vinger door klei.', 0],
  rek: ['Rekken', 'M7 7h6v6H7zM5 10H1.500M15 10h3.500M3.500 8l-2 2 2 2M16.500 8l2 2-2 2', 'Maak een stuk langer in de richting waarin je sleept.', 6],
  draai: ['Draaien', 'M15.500 7A6.500 6.500 0 1 0 16.500 11M16 3v4h-4', 'Sleep naar links of rechts. Alles in de cirkel draait mee.', 1],
  knijp: ['Knijpen', 'M2 10h5M5 7.500 7.500 10 5 12.500M18 10h-5M15 7.500 12.500 10l2.500 2.500M10 3v14', 'Trekt alles naar het midden van de cirkel. Goed voor scherpe randen.', 2, 'Uitzetten'],
  blaas: ['Opblazen', 'M10 5.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9M10 1v2M10 17v2M1 10h2M17 10h2M4 4l1 1M15 15l1 1M16 4l-1 1M5 15l-1 1', 'Maakt dikker waar je overgaat. Blijf stil om te laten groeien.', 3, 'Slinken'],
  groef: ['Groef', 'M2 6h5l3 8 3-8h5', 'Kerft een smalle lijn in de huid.', 3, 'Ribbel'],
  glad: ['Glad', 'M2 13c2-6 4-6 5-3s3 3 4 1 3-3 7-3M2 17h16', 'Strijkt bobbels en scherpe randen zacht.', 5],
  plat: ['Plat', 'M2 14h16M4 14V8h12v6M7 5h6', 'Schaaft vlak wat uitsteekt, op de hoogte waar je begint.', 4],
}, KD = { g: 'trek', r: 35, k: 50, z: 70, om: false, ...LS.get('kneed', {}) }; if (!GEREI[KD.g]) KD.g = 'trek';
const KR = [], uKneed = { uKr: { value: Array.from({ length: 48 }, () => new THREE.Vector4) }, uKa: { value: Array.from({ length: 32 }, () => new THREE.Vector4) }, uKb: { value: Array.from({ length: 32 }, () => new THREE.Vector4) }, uKg: { value: new THREE.Vector4 }, uKv: { value: new THREE.Vector4(0, 2, 1, 0) }, uKi: { value: new Int32Array(4) } }; // KR = de grepen die nog niet helemaal uitgerekend zijn, de eerste staat op het scherm
const KNEED_GL = `
uniform int uKn;uniform vec4 uKr[48],uKa[32],uKb[32],uKg,uKv;uniform ivec4 uKi;
float kS(vec3 x,float R,out vec3 g){float r=length(x),t=(r/R-uKv.x)/(1.-uKv.x);g=vec3(0.);if(t>=1.)return 0.;if(t<=0.)return 1.;float b=1.-t*t;g=x*(-2.*uKv.y*t*pow(b,uKv.y-1.)/(R*(1.-uKv.x)*max(r,1e-6)));return pow(b,uKv.y);}
vec3 kH(vec3 n,vec3 u,vec3 g){return (1.+dot(u,g))*n-g*dot(u,n);}
void kneed(inout vec3 p,inout vec3 no){vec3 w=p+modelMatrix[3].xyz,pl=vec3(1.,1.,float(uKi.w));
for(int k=0;k<16;k++){if(k>=uKi.x)break;vec4 A=uKr[k*3],B=uKr[k*3+1],C=uKr[k*3+2];vec3 q=vec3(dot(A.xyz,w)-A.w,dot(B.xyz,w)-B.w,dot(C.xyz,w)-C.w),z=(q-uKg.xyz)*pl;if(dot(z,z)>uKg.w*uKg.w)continue;vec3 m=vec3(dot(A.xyz,no),dot(B.xyz,no),dot(C.xyz,no));
for(int i=0;i<32;i++){if(i>=uKi.y)break;vec3 c=uKa[i].xyz,d=uKb[i].xyz,x=(q-c)*pl,g;float s=kS(x,uKa[i].w,g);if(s<=0.)continue;
if(uKi.z==0||uKi.z==7){m=kH(m,d,g);q+=d*s;}
else if(uKi.z==1){m=kH(m,vec3(-x.y,x.x,0.)*d.x,g);float h=d.x*s,o=cos(h),n=sin(h);m.xy=vec2(o*m.x-n*m.y,n*m.x+o*m.y);q.xy=c.xy+vec2(o*x.x-n*x.y,n*x.x+o*x.y);}
else if(uKi.z==2){float f=1.-d.x*s;m=kH(m,x*(-d.x/f),g)/mix(vec3(1.),vec3(f),pl);q-=x*d.x*s;}
else if(uKi.z==3){m=normalize(m);s=kS((q+m*d.x*s-c)*pl,uKa[i].w,g);q+=m*d.x*s;m-=g*d.x;}
else if(uKi.z==4){float h=dot(q,d)-uKb[i].w;if(h>0.){s=min(1.,s*uKv.z);q-=d*h*s;m=normalize(mix(normalize(m),d,s));}}
else if(uKi.z==6){float L=length(d);vec3 e=d/max(L,1e-6);float h=dot(e,q-c);m=kH(m,e,L*(s*e+h*g));q+=e*L*h*s;}}
m=normalize(m);no=A.xyz*m.x+B.xyz*m.y+C.xyz*m.z;w=A.xyz*(q.x+A.w)+B.xyz*(q.y+B.w)+C.xyz*(q.z+C.w);}
p=w-modelMatrix[3].xyz;}`;
const kstof = stof.clone(); kstof.onBeforeCompile = s => { stof.onBeforeCompile(s); s.uniforms.uKn = { value: 1 } }; kstof.customProgramCacheKey = stof.customProgramCacheKey = () => 'kneed'; // zelfde materiaal en zelfde programma op de videokaart, alleen staat het vervormen hier aan
function kneedToon() {
  const aan = T.modus == 'kneed' || KR.length, G = KR[0]; if (aan) { const v = stof.version; THREE.MeshPhysicalMaterial.prototype.copy.call(kstof, stof); if (kstof.van != v) { kstof.van = v; kstof.needsUpdate = true } }
  for (const p of delen) { const m = aan && (!G || p.laag == G.laag) ? kstof : stof; for (const t of deelG.get(p.id)?.children || []) if (t.material != m && !vorst) t.material = m }
  const i = uKneed.uKi.value; vuil = true; if (!G) { i[0] = i[1] = 0; return } const S = [...G.weg.flatMap(w => w.S), ...G.wacht].slice(0, 32), g = uKneed.uKg.value; i[0] = G.t == 5 ? 0 : Math.min(16, G.Ts.length); i[1] = S.length; i[2] = G.t; i[3] = G.m.kant ? 0 : 1; if (!S.length) return;
  G.Ts.slice(0, 16).forEach((T, k) => { const A = T.as || G.m.as || G.as, [a, b, c] = [0, 1, 2].map(n => uKneed.uKr.value[k * 3 + n]); a.set(...[0, 1, 2].map(j => T.a * A[0][j] + T.b * A[1][j]), T.a * T.x + T.b * T.y); b.set(...[0, 1, 2].map(j => T.c * A[0][j] + T.d * A[1][j]), T.c * T.x + T.d * T.y); c.set(...A[2], T.z || 0) });
  const c = [0, 1, 2].map(a => S.reduce((t, s) => t + s.c[a], 0) / S.length); let r = 0; S.forEach((s, k) => { uKneed.uKa.value[k].set(...s.c, s.R); uKneed.uKb.value[k].set(s.d?.[0] || 0, s.d?.[1] || 0, s.d?.[2] || 0, s.o || 0); r = Math.max(r, Math.hypot(...s.c.map((v, a) => v - c[a])) + s.R + (G.t == 0 || G.t == 7 ? Math.hypot(...s.d) : G.t == 6 ? s.R * 2 : 0)) }); g.set(...c, r); uKneed.uKv.value.set(S[0].h, S[0].e, S[0].k || 1, 0);
}
const kStraal = new THREE.Raycaster(), kPlat = () => V.d3 == 0;
function kneedOp(e, laag) { // wat ligt er onder je pen? { p: plaats in de assen van je beeld, laag, n: richting van de huid }
  const as = kPlat() ? [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(v => vecK(KT, v)) : (({ R, U, N }) => [R, U, N])(kijkAs()), L = zichtbaar().filter(p => laag == null || p.laag == laag);
  if (kPlat()) { const q = plek(e), r = KD.r / 100; for (const f of [0, .3, .6, .9]) for (let i = 0; i < (f ? 8 : 1); i++) { const x = q[0] + Math.cos(i * .7854) * r * f, y = q[1] + Math.sin(i * .7854) * r * f; let h = -1e8, b = null; for (const p of L) { const z = hoogte(x, y, [p]); if (z > h) { h = z; b = p } } if (b) return { as, p: [...q, h], laag: b.laag, n: [0, 0, 1] } } return { as, p: [...q, 0] } }
  const d = doek.getBoundingClientRect(); zetCam(); kStraal.setFromCamera(new THREE.Vector2((e.clientX - d.left) / W_ * 2 - 1, 1 - (e.clientY - d.top) / H_ * 2), cam); const h = kStraal.intersectObjects(L.flatMap(p => deelG.get(p.id)?.children || []), false)[0], o = kStraal.ray.origin.toArray(), s = kStraal.ray.direction.toArray(), in_ = v => as.map(a => dot3(a, v));
  if (h) return { as, p: in_(h.point.toArray()), laag: delen.find(p => p.id == h.object.parent.deel)?.laag, n: in_(h.face.normal.toArray()) }; return { as, straal: z => { const k = (z - dot3(as[2], o)) / dot3(as[2], s); return in_(o.map((v, i) => v + s[i] * k)) } };
}
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], kneedNu = () => { const G = KR[KR.length - 1]; return G && !G.los ? G : null };
function kneedDruk(e) { // geeft false als er niets te kneden valt
  if (kneedNu()) return true; const H = kneedOp(e); if (H.laag == null) return false; const g = e.shiftKey ? 'glad' : KD.g, t = GEREI[g][3], om = KD.om != (e.ctrlKey || e.metaKey) && GEREI[g][4], schuift = t < 3 || t > 5, R = KD.r / 100 * (g == 'groef' ? .5 : 1), smal = g == 'groef';
  const m = kPlat() && schuift ? { kant: KT } : { as: H.as }; if (m.kant) H.p[2] = 0; const Ts = kPlat() ? kopieen() : kopieen().map(k => { const w = v => { const [u, h, n] = naarK(KT, v); return vecK(KT, [k.a * u + k.c * h, k.b * u + k.d * h, n]) }, as = H.as.map(w), s = vecK(KT, [k.x, k.y, 0]), o = as.map(a => dot3(a, s)); return { a: 1, b: 0, c: 0, d: 1, x: o[0], y: o[1], z: o[2], as } });
  KR.push({ g, t, om, m, Ts, as: H.as, laag: H.laag, wijzer: e.pointerId, van: H.p, p: H.p, n: H.n, vlak: dot3(H.n, H.p) - R * .04, R, h: smal ? 0 : g == 'haak' ? .6 - KD.z / 330 : .7 * (1 - KD.z / 100), e: smal ? 3 : 1 + KD.z / 50, een: t == 1 || t > 5, wacht: [], weg: [], druk: druk(e), tijd: 0, beurt: ++kneedNr }); kneedStap(KR[KR.length - 1], 1); return true;
} let kneedNr = 0;
function kneedStap(G, keer) { // één tik van een gereedschap dat opbouwt
  if (G.een || G.t == 0) return; if (kPlat()) { const h = hoogte(G.p[0], G.p[1], zichtbaar().filter(p => p.laag == G.laag)); if (h > -1e8) G.p[2] = h } const k = KD.k / 50 * G.druk * keer, s = { t: G.t, c: G.p.slice(), R: G.R, h: G.h, e: G.e, k: 1 }, om = G.om ? -1 : 1, l = G.wacht[G.wacht.length - 1];
  if (G.t == 2) s.d = [om * Math.min(.3, .07 * k), 0, 0]; else if (G.t == 3) s.d = [(G.g == 'groef' ? -.12 : .08) * om * k * G.R, 0, 0]; else if (G.t == 4) { s.d = G.n; s.o = G.vlak; s.k = Math.min(1, .3 * k) } else s.k = Math.min(1, .5 * k);
  if (l && (G.wacht.length > 24 || G.t != 2 && Math.hypot(...l.c.map((v, i) => v - s.c[i])) < G.R * .04)) { if (G.t == 3) l.d[0] += s.d[0]; else if (G.t > 3) l.k = Math.min(1, l.k + s.k); else l.d[0] = Math.max(-.6, Math.min(.6, l.d[0] + s.d[0])) } else G.wacht.push(s); G.tijd = performance.now();
}
function kneedBeweeg(e) {
  const G = kneedNu(); if (G?.wijzer != e.pointerId) return; G.druk = druk(e, G.druk); let p; if (kPlat()) { const q = plek(e); p = [...q, G.p[2]] } else { const H = kneedOp(e, G.laag); p = G.t == 0 || G.een || !H.p ? (H.straal || kneedLijn(e))(G.p[2]) : H.p }
  const d = p.map((v, i) => v - G.p[i]), L = Math.hypot(...d), s = { t: G.t, c: G.van.slice(), R: G.R, h: G.h, e: G.e };
  if (G.een) { const D = p.map((v, i) => v - G.van[i]), l = Math.hypot(...D); G.p = p.slice(); G.p[2] = G.van[2]; if (l < .004) G.wacht = []; else G.wacht = [{ ...s, d: G.t == 1 ? [-D[0] / G.R * 1.6, 0, 0] : G.t == 6 ? D.map(v => v / l * Math.min(3, l / G.R)) : D }] }
  else if (G.t == 0) { if (L < G.R * .04) return; const n = Math.max(1, Math.ceil(L / (G.R * (G.g == 'haak' ? .16 : .28)))), f = G.g == 'duw' ? .2 + KD.k / 200 : 1; for (let i = 0; i < n; i++) G.wacht.push({ ...s, c: G.p.map((v, a) => v + d[a] * i / n), d: d.map(v => v / n * f) }); G.p = p }
  else { const w = G.R * .16, n = Math.floor(L / w), v = G.p; for (let i = 1; i <= Math.min(n, 40); i++) { G.p = v.map((x, a) => x + d[a] * i * w / L); kneedStap(G, 1) } }
  kneedStuur(G); kneedToon();
}
const kneedLijn = e => { const d = doek.getBoundingClientRect(); kStraal.setFromCamera(new THREE.Vector2((e.clientX - d.left) / W_ * 2 - 1, 1 - (e.clientY - d.top) / H_ * 2), cam); const as = kneedNu().as, o = kStraal.ray.origin.toArray(), s = kStraal.ray.direction.toArray(); return z => { const k = (z - dot3(as[2], o)) / dot3(as[2], s); return as.map(a => dot3(a, o.map((v, i) => v + s[i] * k))) } };
function kneedStuur(G) { if (!G.wacht.length || !G.los && (G.een || G.weg.length)) return; const nr = ++kneedNr; G.weg.push({ nr, S: G.wacht }); werk({ t: 'kneed', S: G.wacht, m: G.m, Ts: G.Ts, laag: G.laag, kneed: nr, beurt: G.beurt }); G.wacht = [] } // één pakje tegelijk, zo loopt de werker nooit achter
function kneedLos() { const G = kneedNu(); if (!G) return; G.los = true; kneedStuur(G); kneedKlaar() }
function kneedKlaar(nr) { if (nr) for (const G of KR) G.weg = G.weg.filter(w => w.nr > nr); const G = kneedNu(); if (G) kneedStuur(G); while (KR.length && KR[0].los && !KR[0].weg.length) KR.shift(); kneedToon() }
const kneedTik = nu => { const G = kneedNu(); if (G && !G.een && G.t && nu - G.tijd > 60) { kneedStap(G, .5); kneedStuur(G); kneedToon() } }, kneedMaat = f => { KD.r = Math.round(klem(KD.r * f + (f > 1 ? .5 : -.5), 4, 150)); kneedUI() };
function kneedUI() {
  LS.set('kneed', KD); const g = GEREI[KD.g]; zet('gerei', 'g', KD.g); $('o_gerei').value = KD.om && g[4] || g[0]; $('gereiuitleg').textContent = g[2]; $('kneedoml').hidden = !g[4]; if (g[4]) $('kneedoml').firstChild.textContent = 'Andersom: ' + g[4].toLowerCase(); $('kneedom').checked = KD.om;
  schuif_($('kneedmaten'), [['r', 'Grootte', 4, 150, KD.r], ...(g[3] == 1 || g[3] > 5 || KD.g == 'haak' ? [] : [['k', 'Kracht', 5, 100, KD.k]]), ...(KD.g == 'groef' ? [] : [['z', 'Zachte rand', 0, 100, KD.z]])], (k, v) => { KD[k] = v; LS.set('kneed', KD) });
}
$('gerei').innerHTML = Object.entries(GEREI).map(([k, [n, d]]) => `<button data-g="${k}"><svg class="i" viewBox="0 0 20 20"><path d="${d}"/></svg>${n}</button>`).join(''); groep('gerei', 'g', g => { KD.g = g; KD.om = false; kneedUI(); hint() }); $('kneedom').onchange = e => { KD.om = e.target.checked; kneedUI() };

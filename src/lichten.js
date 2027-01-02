// ---------- zelf gemaakte lichten, je eigen HDRI en je eigen foto als achtergrond ----------
// Een licht is een lucht (hoogte in graden, kleur, sterkte) met lampen erin: [opzij, hoogte, breed, hoog (graden), sterkte, kleur, vorm]. 0 opzij = recht voor je tekening, 90 = rechts.
// De lamp die de schaduw maakt staat altijd op -40 graden, zodat 'Draai het licht' bij elk licht hetzelfde doet.
const lichtDir = (a, e) => { a *= Math.PI / 180; e *= Math.PI / 180; return [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)] }, lichtKl = (h, s) => new THREE.Color(h).convertSRGBToLinear().toArray().map(v => v * s);
const tintKl = i => '#' + new THREE.Color().setHSL(i, 1, .5).getHexString();
const maakLicht = (n, i, hoog, lucht, lampen, kleur = '#ffffff') => ({ n, z: lichtDir(-40, hoog), k: lichtKl(kleur, 1), i, lucht, lampen, eigen: 1 });
const LICHT = {
  softbox: maakLicht('Softboxen', .6, 38, [[-90, '#ffffff', .16], [-8, '#ffffff', .05], [20, '#ffffff', .07], [90, '#ffffff', .2]], [[-46, 34, 62, 58, 3.4], [72, 12, 30, 96, 3.2], [0, 88, 90, 50, 2.2], [-140, 22, 34, 90, 3.2], [150, 40, 50, 40, 2], [16, -42, 90, 24, .8]]),
  strepen: maakLicht('Lichtstrepen', .7, 40, [[-90, '#ffffff', .12], [0, '#ffffff', .03], [90, '#ffffff', .1]], [...Array.from({ length: 12 }, (_, i) => [i * 30 - 160, 8, 5, 112, 8]), [-40, 64, 60, 26, 3.4]]),
  ring: maakLicht('Ringlamp', .55, 30, [[-90, '#eef0ff', .2], [0, '#eef0ff', .1], [90, '#eef0ff', .34]], [[0, 4, 88, 88, 9, '#ffffff', 'ring'], [-40, 70, 80, 40, 1.8], [178, 10, 120, 60, .7]]),
  raam: maakLicht('Raam', 1, 30, [[-90, '#6b4a32', .42], [-6, '#8a6a50', .3], [30, '#e8d6c0', .34], [90, '#f4e8da', .5]], [...[-62, -44, -26].flatMap(a => [44, 20].map(h => [a, h, 15, 20, 9, '#f4f8ff'])), [118, 16, 26, 34, 2.6, '#ffc58a', 'rond'], [60, 60, 60, 40, .8, '#fff0dc']], '#fff7ea'),
  chroom: maakLicht('Chroom', .9, 44, [[-90, '#e9c79a', .9], [-30, '#7a4a28', .42], [-3, '#180d08', .3], [-1, '#1a0f0a', .3], [1, '#ffffff', 2.4], [12, '#cfe6ff', 1.3], [38, '#4b8fe6', .8], [90, '#0b2f8f', .5]], [[-40, 44, 20, 20, 15, '#ffffff', 'rond'], [80, 30, 16, 70, 3]]),
  buizen: maakLicht('Neonbuizen', .6, 24, [[-90, '#3a1470', .5], [0, '#12071f', .5], [90, '#231056', .6]], [[-48, 10, 9, 104, 12, '#ff2fa8'], [54, 6, 9, 104, 12, '#22c8ff'], [6, 62, 100, 9, 9, '#8a5bff'], [150, 10, 60, 14, 9, '#ff7a2f'], [-150, 24, 14, 80, 8, '#3f6bff'], [0, -48, 90, 10, 4, '#ff3fd0']], '#ffb0dc'),
  snoep: maakLicht('Zoet', .7, 46, [[-90, '#bdf2dc', .8], [-12, '#fff0c9', .8], [16, '#ffc4dc', .8], [50, '#d9c6ff', .8], [90, '#ffffff', 1]], [[-42, 44, 60, 60, 3.2, '#fff6ea', 'rond'], [84, 20, 40, 80, 2, '#ffd3ea'], [-150, 30, 60, 50, 2.2, '#cfe4ff']], '#fff3e2'),
  regenboog: maakLicht('Regenboog', .6, 40, [[-90, '#ffffff', .26], [0, '#ffffff', .05], [90, '#ffffff', .22]], [...Array.from({ length: 18 }, (_, i) => [i * 20 - 170, 4 + 14 * Math.sin(i * 1.7), 15, 74, 3.4, tintKl(i / 18)]), [-40, 66, 70, 34, 4.4]]),
};
function lichtVan({ lucht, lampen }) { // geeft een functie die zegt hoeveel licht er uit een richting komt
  const G = lucht.map(([e, k, s]) => [e, lichtKl(k, s)]), P = lampen.map(([a, e, b, h, s, k, vorm]) => { const n = lichtDir(a, e), r = lichtDir(a + 90, 0), t = v => Math.tan(Math.min(86, v / 2) * Math.PI / 180); return { n, r, u: [n[1] * r[2] - n[2] * r[1], n[2] * r[0] - n[0] * r[2], n[0] * r[1] - n[1] * r[0]], b: t(b), h: t(h), k: lichtKl(k || '#ffffff', s), vorm } });
  return (x, y, z, uit) => {
    const e = Math.asin(Math.max(-1, Math.min(1, y))) * 180 / Math.PI; let i = 1; while (i < G.length - 1 && G[i][0] < e) i++; const [a, A] = G[i - 1], [b, B] = G[i], f = Math.max(0, Math.min(1, (e - a) / (b - a))); for (let c = 0; c < 3; c++) uit[c] = A[c] + (B[c] - A[c]) * f;
    for (const l of P) { const d = x * l.n[0] + y * l.n[1] + z * l.n[2]; if (d < .02) continue; const p = (x * l.r[0] + y * l.r[1] + z * l.r[2]) / d / l.b, q = (x * l.u[0] + y * l.u[1] + z * l.u[2]) / d / l.h, m = l.vorm ? Math.hypot(p, q) : Math.max(Math.abs(p), Math.abs(q)); if (m >= 1 || l.vorm == 'ring' && m < .72) continue; const w = Math.min(1, (1 - m) * 8, l.vorm == 'ring' ? (m - .72) * 16 : 9) * (l.vorm == 'ring' ? 1 : 1 - .3 * (p * p + q * q) / 2); /* een softbox is in het midden feller dan aan de rand */ for (let c = 0; c < 3; c++) uit[c] += (l.k[c] - uit[c]) * w }
    return uit };
}
function lichtDoek(L, W = 1024) { // het licht als beeld rondom, op dezelfde manier ingepakt als de HDRI-foto's (zie leesHdr)
  const H = W / 2, f = lichtVan(L), c = document.createElement('canvas'), im = new ImageData(W, H), o = [0, 0, 0], P = Math.PI, C = Array.from({ length: W }, (_, x) => { const u = ((x + .5) / W - .5) * 2 * P; return [Math.cos(u), Math.sin(u)] }); c.width = W; c.height = H;
  for (let y = 0, i = 0; y < H; y++) { const v = (.5 - (y + .5) / H) * P, k = Math.cos(v), s = Math.sin(v); for (let x = 0; x < W; x++, i += 4) { f(k * C[x][0], s, k * C[x][1], o); for (let q = 0; q < 3; q++) im.data[i + q] = Math.log2(1 + 4 * o[q]) / 6.0223678 * 255; im.data[i + 3] = 255 } } c.getContext('2d').putImageData(im, 0, 0); return c;
}
function lichtStaal(L) { // tegeltje: een metalen bol in dit licht
  const f = lichtVan(L), t = [0, 0, 0], o = [0, 0, 0], doek_ = (W, H, kleur) => { const c = document.createElement('canvas'), im = new ImageData(W, H); c.width = W; c.height = H; for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) { const a = kleur((x + .5 - W / 2) / (H * .36), (H / 2 - y - .5) / (H * .36)); for (let q = 0; q < 3; q++) im.data[i + q] = 255 * Math.min(1, t[q]) ** .4545; im.data[i + 3] = 255 * a } c.getContext('2d').putImageData(im, 0, 0); return c };
  const waas = doek_(24, 15, (X, Y) => { t.fill(0); for (let k = 0; k < 40; k++) { const h = k * 2.4, d = Math.sqrt((k + .5) / 40) * .6, a = X * .34 + Math.cos(h) * d, b = Y * .34 + Math.sin(h) * d, l = Math.hypot(a, b, 1); f(a / l, b / l, -1 / l, o); for (let q = 0; q < 3; q++) t[q] += o[q] / 40 } return 1 }), bol = doek_(360, 224, (X, Y) => { const r = Math.hypot(X, Y); if (r >= 1) return 0; const n = Math.sqrt(1 - r * r); f(2 * n * X, 2 * n * Y, 2 * n * n - 1, t); return Math.min(1, (1 - r) * 60) });
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 180; c.height = 112; x.imageSmoothingQuality = 'high'; x.drawImage(waas, 1, 1, 22, 13, 0, 0, 180, 112); x.drawImage(bol, 0, 0, 180, 112); return c.toDataURL();
}
// EIG = wat je zelf meebracht. Het zit in je tekening, dus ook in het bestand dat je bewaart. foto = achtergrond, hdri = licht rondom, beelden = wat je uit foto's knipte om op je figuur te plakken
let EIG = { foto: null, hdri: null, beelden: {} }, plaatNr = 0; const isBeeld = s => typeof s == 'string' && /^data:image\/(webp|png|jpeg);base64,/.test(s);
const beeldVan = async src => { const im = new Image; im.src = src; await im.decode(); return im }, opDoek = (im, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, 0, w, h); return c }, alsTekst = c => c.toDataURL('image/webp', .9);
const bestandBeeld = async f => { const u = URL.createObjectURL(f); try { return await beeldVan(u) } finally { URL.revokeObjectURL(u) } };
const goedeBeelden = B => Object.fromEntries(Object.entries(B || {}).slice(0, 200).filter(([id, b]) => /^\w{1,24}$/.test(id) && isBeeld(b?.src) && b.k > .01 && b.k < 100 && /^#[0-9a-f]{6}$/i.test(b.rk) && Array.isArray(b.P) && b.P.length > 2 && b.P.length < 200 && b.P.every(p => Array.isArray(p) && p.length == 2 && p.every(v => v >= 0 && v <= 1))).map(([id, b]) => [id, { id, src: b.src, k: b.k, rk: b.rk, P: b.P }]));
const laadBeelden = L => Promise.all(L.map(async b => { try { b.im = await beeldVan(b.src); pfKlein(b) } catch { } })).then(L => { if (L.length) hernieuw() });
const neemBeelden = B => { const L = Object.values(goedeBeelden(B)).filter(b => !EIG.beelden[b.id]); for (const b of L) EIG.beelden[b.id] = b; return laadBeelden(L) }; // foto's die op een asset geplakt zijn
const goedEig = x => { // uit een bestand: alleen aannemen wat klopt
  const h = x?.hdri, E = { foto: null, hdri: null }; if (isBeeld(x?.foto?.src)) E.foto = { src: x.foto.src }; if (isBeeld(h?.src) && [h.z, h.k].every(v => Array.isArray(v) && v.length == 3 && v.every(Number.isFinite)) && h.i >= 0) E.hdri = { n: String(h.n).slice(0, 24), src: h.src, z: h.z, k: h.k, i: Math.min(1.5, h.i) }; return E;
};
async function zetEig(x) {
  const E = { ...goedEig(x), beelden: {}, lg: {} }, nr = ++plaatNr; for (const [i, q] of Object.entries(x?.lg || {}).slice(0, 8)) { const g = goedEig({ foto: q?.foto == 1 ? x.foto : q?.foto, hdri: q?.hdri == 1 ? x.hdri : q?.hdri }); if (g.foto || g.hdri) E.lg[i] = g }
  E.beelden = goedeBeelden(x?.beelden);
  EIG = E; hdriTegels(); laadBeelden(Object.values(E.beelden)); if (E.foto) try { const im = await beeldVan(E.foto.src); if (nr == plaatNr) { E.foto.im = im; nieuwDecor() } } catch { if (EIG == E) E.foto = null }
}
const eigUit = () => EIG.foto || EIG.hdri || Object.keys(EIG.beelden).length || Object.keys(EIG.lg || {}).length ? { beelden: Object.fromEntries(Object.values(EIG.beelden).filter(pfNodig).map(({ id, src, k, rk, P }) => [id, { src, k, rk, P }])), ...(EIG.foto && { foto: { src: EIG.foto.src } }), ...(EIG.hdri && { hdri: EIG.hdri }), ...(EIG.lg && { lg: Object.fromEntries(Object.entries(EIG.lg).map(([i, q]) => [i, { foto: q.foto && (q.foto.src == EIG.foto?.src ? 1 : { src: q.foto.src }), hdri: q.hdri && (q.hdri == EIG.hdri ? 1 : q.hdri) }])) }) } : undefined; // lg = wat bij de andere versies van licht en achtergrond hoort, 1 = hetzelfde als nu
async function eigenFoto(f) { // je eigen foto als achtergrond, verkleind tot wat een scherm en een A4 nodig hebben
  let im; try { im = await bestandBeeld(f) } catch { return meld('Deze foto kan ik niet openen. Kies een PNG, JPG of WebP.') }
  const k = Math.min(1, 2400 / Math.max(im.width, im.height)), c = opDoek(im, Math.max(1, Math.round(im.width * k)), Math.max(1, Math.round(im.height * k))); EIG = { ...EIG, foto: { src: alsTekst(c), im: c } }; plaatNr++; naarPlaat();
}
function naarPlaat() { DL.p = true; DL.f = false; zetLand('') }
async function eigenHdri(f) { // .hdr heeft echte lichtsterktes; bij een gewone foto rond ik de lichte plekken op tot lampen
  try { let m; if (/\.hdr$/i.test(f.name)) m = leesHdr(await f.arrayBuffer()); else { const W = 1024, H = 512, d = opDoek(await bestandBeeld(f), W, H).getContext('2d').getImageData(0, 0, W, H).data, S = new Float32Array(W * H * 3); for (let i = 0; i < W * H; i++) { const [r, g, b] = [0, 1, 2].map(c => (d[i * 4 + c] / 255) ** 2.2), l = 1 + 14 * Math.max(0, (.2126 * r + .7152 * g + .0722 * b - .7) / .3) ** 2; S.set([r * l, g * l, b * l], i * 3) } m = meetLicht(S, W, H) }
    const c = document.createElement('canvas'); c.width = m.w; c.height = m.h; c.getContext('2d').putImageData(new ImageData(m.px, m.w, m.h), 0, 0); EIG = { ...EIG, hdri: { n: f.name.replace(/\.\w+$/, '').slice(0, 24), src: alsTekst(c), z: m.z, k: m.k, i: m.i } }; hdriTegels(); DL.l = ''; await zetHdri('eigen') } catch (x) { console.warn(x); meld('Dit bestand lukt niet. Kies een .hdr of een gewone foto.') }
}
const plaatAan = () => !!(DL.p && EIG.foto?.im && !landAan());
function plaatOp(x, X, Y, W, H) { // vult het hele vak, wat te veel is valt eraf
  const im = EIG.foto.im, r = (DL.pb / 100) ** 2 * .06 * H, k = Math.max((W + 4 * r) / im.width, (H + 4 * r) / im.height), w = im.width * k, h = im.height * k; x.save(); x.beginPath(); x.rect(X, Y, W, H); x.clip(); if (r > .3) x.filter = `blur(${r}px)`; /* shortcut: zonder ctx.filter (oude Safari) blijft de foto scherp */ x.imageSmoothingQuality = 'high'; x.drawImage(im, X + (W - w) / 2, Y + (H - h) / 2, w, h); x.restore();
}
function tekenPlaat() { // op het scherm vult de foto het beeld, of precies je vel als je een formaat koos. Zo krijg je bij het bewaren wat je ziet
  const v = plat() && KT == 'voor' && velMaat(), p = ppe(), q = cv.width / W_, R = (v ? [W_ / 2 - (v.w / 2 + mx()) * p, H_ / 2 - (v.h / 2 - my()) * p, v.w * p, v.h * p] : [0, 0, W_, H_]).map(a => a * q), c = $('achter'), s = ['plaat', plaatNr, DL.pb, cv.width, cv.height, ...R.map(Math.round)].join(); if (s == fotoSleutel) return; fotoSleutel = s; c.width = cv.width; c.height = cv.height; plaatOp(axt, ...R);
}
function hdriTegels() { // de studiolamp, wat je zelf opende, de zelf gemaakte lichten en de foto's
  const F = Object.keys(HDRI).filter(k => !HDRI[k].eigen); $('hdris').innerHTML = `<button data-h=""><i class="hd leeg"></i>Studiolamp</button>` + (EIG.hdri ? `<button data-h="eigen" translate="no"><i class="hd vlak"></i><span></span></button>` : '') + Object.entries(HDRI).map(([k, m]) => `<button data-h="${k}"><i class="hd${m.eigen ? ' vlak' : ''}"${m.eigen ? '' : ` style="background-position:${F.indexOf(k) / (F.length - 1) * 100}% 0"`}></i>${m.n}</button>`).join('');
  for (const b of $$('#hdris button')) { const k = b.dataset.h, i = b.firstElementChild; if (k == 'eigen') { i.style.backgroundImage = `url(${EIG.hdri.src})`; b.lastChild.textContent = EIG.hdri.n } else if (HDRI[k]?.eigen) hdriTegels.t.has(k) ? i.style.backgroundImage = hdriTegels.t.get(k) : setTimeout(() => { const u = `url(${lichtStaal(HDRI[k])})`; hdriTegels.t.set(k, u); i.style.backgroundImage = u }, 900) } zet('hdris', 'h', DL.h);
}
hdriTegels.t = new Map;

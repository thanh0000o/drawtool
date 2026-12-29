// ---------- camerastanden en het voorbeeld bij het opslaan ----------
// Een shot is een kijkrichting (y, p), een lens (l: .5 is bijna plat, 1.25 is groothoek), hoe dichtbij (z) en waar het midden ligt (h).
// Alles is gemeten rond je tekening. Een eigen shot past daardoor op elke tekening en staat op deze computer, niet in je bestand.
const SHOTS = { nu: ['Zoals nu'], voor: ['Voor', 0, 0, .6], links: ['Schuin links', -.62, .12, .8], rechts: ['Schuin rechts', .62, .12, .8], opzij: ['Opzij', Math.PI / 2, .04, .7], achter: ['Achter', Math.PI - .5, .12, .8], onder: ['Van onder', -.4, -.34, 1.15], boven: ['Van boven', -.35, .75, 1.2], dicht: ['Dichtbij', -.22, .04, .9, 1.7, [0, .25]] };
const FORM = { pas: ['Passend'], vel: ['Mijn vel'], vier: ['Vierkant', 1], post: ['4:5', 1.25], verhaal: ['9:16', 16 / 9], breed: ['16:9', 9 / 16] };
let SH = null, shK = 'nu', shF = 'pas', shMijn = LS.get('shots', []).filter(s => [s?.y, s?.p, s?.l, s?.z, ...(s?.h || [NaN])].every(Number.isFinite)), shT = 0, shRij = 0;
const shVan = k => { if (/^m\d/.test(k)) return structuredClone(shMijn[+k.slice(1)]); const [, y, p, l, z = 1, h = [0, 0]] = SHOTS[k]; return y == null ? null : { y, p, l, z, h: [...h] } };
function metShot(s, fn) { // zet de camera even anders, maak het beeld en zet alles terug
  if (!s) return fn({}); const oud = { ...V, t: V.t.slice() }, [a, d, lk] = [anim, doel3, LK];
  try { anim = null; doel3 = 1; LK = 'voor'; Object.assign(V, { yaw: s.y, pitch: s.p, d3: s.l }); passen(true); licht(); vlakken(); return fn({ zoom: s.z, schuif: s.h }) } finally { Object.assign(V, oud); anim = a; doel3 = d; LK = lk; licht(); vlakken(); zetCam() }
}
const velF = () => shF == 'vel' && velMaat(), velPrecies = () => velF() && !SH && plat() && KT == 'voor';
function maakBeeld(w, n, s = SH, f = velF() ? velMaat().py / velMaat().px : FORM[shF][1], dicht) { // het plaatje dat je opslaat; het voorbeeld is hetzelfde, maar kleiner
  return metShot(s, hoe => { const door = $('trans').checked && !dicht, bg = door ? null : 1, schaduw = !door && $('schaduw').checked && !grondAan() && !(fotoAan() && V.d3 < .5), vm = velMaat(), o = { bg, schaduw, beurten: n, ...hoe };
    if (velPrecies() && s == SH && f != 1) return kiekje(w, Math.round(w * vm.py / vm.px), { ...o, heel: 1, marge: 0, vak: { lo: [-vm.w / 2, -vm.h / 2, 0], hi: [vm.w / 2, vm.h / 2, 0] } });
    if (!s && !f && bg && (grondAan() || plaatAan())) return kiekje(w, Math.round(w * H_ / W_), { ...o, scherm: 1 });
    return kiekje(w, f ? Math.round(w * f) : 0, { ...o, marge: .05 }) });
}
const shOpen = () => $('dlg').open && !$('camrij').hidden && zichtbaar().length;
const beeldBreed = () => velPrecies() ? velMaat().px : Math.round(Math.min($('px').value, 8000 * $('beeldv').width / $('beeldv').height)); // ook een hoog beeld wordt nooit langer dan 8000
const beeldMaat = () => { const v = $('beeldv').height / $('beeldv').width, w = beeldBreed(), h = Math.round(w * v), cm = q => String(Math.round(q / $('dpi').value * 25.4) / 10).replace('.', ','); $('beeldm').textContent = `${w} × ${h} pixels, op papier ${cm(w)} × ${cm(h)} cm` };
function shToon(snel) { // snel tijdens het slepen, daarna nog eens netjes
  if (!shOpen()) return; clearTimeout(shT); if (vidOpen()) return vidVoor(); const kaartje = !$$('.blad[data-b=kaart]')[0].hidden; if (kaartje) kaart(snel ? 1 : 6); else { const v = $('beeldv'), c = maakBeeld(velPrecies() ? 900 : 760, snel ? 1 : 12); v.width = c.width; v.height = c.height; v.getContext('2d').drawImage(c, 0, 0); v.classList.toggle('door', $('trans').checked); beeldMaat() }
  if (snel) shT = setTimeout(shToon, 180);
}
function shUI() {
  const vm = velMaat(); if (shF == 'vel' && !vm) shF = 'pas'; $$('#formaat button').forEach(b => { b.hidden = b.dataset.f == 'vel' && !vm; b.setAttribute('aria-pressed', b.dataset.f == shF) }); $('pxl').hidden = !!velPrecies(); $$('#shots [data-s]').forEach(b => b.setAttribute('aria-pressed', b.dataset.s == shK)); $('shbij').hidden = shK != 'eigen'; $('shopties').hidden = !SH; if (!SH) return;
  for (const [id, v] of [['shz', SH.z * 100], ['shl', (SH.l - .5) / .75 * 100]]) { $(id).value = v; $(id).previousElementSibling.textContent = Math.round(v) }
}
function shTegels() { // de rij shots, met je eigen tekening op elk tegeltje
  $('shots').innerHTML = [...Object.keys(SHOTS), ...shMijn.map((_, i) => 'm' + i)].map(k => `<div><button data-s="${k}" aria-pressed="false"><canvas width="128" height="128"></canvas><span>${SHOTS[k]?.[0] || 'Shot ' + (+k.slice(1) + 1)}</span></button>${SHOTS[k] ? '' : ico(BAK, 'Verwijder', 'w', k)}</div>`).join(''); shUI();
  const nr = ++shRij, L = $$('#shots [data-s]'), stap = i => { if (nr != shRij || !shOpen() || !L[i]) return; if (shPak.size) return setTimeout(stap, 200, i); L[i].querySelector('canvas').getContext('2d').drawImage(maakBeeld(128, zwak ? 1 : 3, shVan(L[i].dataset.s), 1), 0, 0); setTimeout(stap, 16, i + 1) }; setTimeout(stap, 60, 0);
}
function shZet(k) { shK = k; if (k != 'eigen') SH = shVan(k); shUI(); shToon() }
const shNu = () => { const h = plat() ? HOEK[KT] : [V.yaw, V.pitch]; return { y: h[0], p: klem(h[1], -1.5, 1.5), l: klem(V.d3, .6, 1.25), z: 1, h: [0, 0] } }; // wat je nu ziet, als shot
function shEigen() { SH ||= shNu(); shK = 'eigen' }
const shZoom = z => { const oud = SH.z; SH.z = klem(z, .4, 6); SH.h = SH.h.map(v => v * SH.z / oud) }, shSchuif = (dx, dy, el) => { const r = el.getBoundingClientRect(); SH.h[0] = klem(SH.h[0] - dx / r.width * 2, -6, 6); SH.h[1] = klem(SH.h[1] + dy / r.height * 2, -6, 6) };
const shPak = new Map(); // de vingers of de muis op het voorbeeld
for (const el of [$('beeldv'), $('kaartv')]) {
  el.onpointerdown = e => { e.preventDefault(); el.focus({ preventScroll: true }); el.setPointerCapture(e.pointerId); shPak.set(e.pointerId, [e.clientX, e.clientY]) };
  el.onpointermove = e => { const a = shPak.get(e.pointerId); if (!a) return; const [dx, dy] = [e.clientX - a[0], e.clientY - a[1]]; if (!dx && !dy) return; shEigen(); if (shPak.size > 1) { const b = [...shPak].find(([i]) => i != e.pointerId)[1], m = q => Math.max(20, Math.hypot(q[0] - b[0], q[1] - b[1])); shZoom(SH.z * m([e.clientX, e.clientY]) / m(a)); shSchuif(dx / 2, dy / 2, el) } else if (e.shiftKey || e.buttons & 2) shSchuif(dx, dy, el); else { SH.y -= dx * .008; SH.p = klem(SH.p + dy * .008, -1.5, 1.5) } shPak.set(e.pointerId, [e.clientX, e.clientY]); shUI(); shVlug() };
  el.onpointerup = el.onpointercancel = e => shPak.delete(e.pointerId); el.oncontextmenu = e => e.preventDefault();
  el.addEventListener('wheel', e => { e.preventDefault(); shEigen(); shZoom(SH.z * Math.exp(-klem(e.deltaY, -200, 200) * .0015)); shUI(); shVlug() }, { passive: false });
  el.onkeydown = e => { const p = { ArrowLeft: [.1, 0], ArrowRight: [-.1, 0], ArrowUp: [0, -.1], ArrowDown: [0, .1] }[e.key], z = { '+': 1.1, '=': 1.1, '-': 1 / 1.1 }[e.key]; if (!p && !z) return; e.preventDefault(); shEigen(); if (p) { SH.y += p[0]; SH.p = klem(SH.p + p[1], -1.5, 1.5) } else shZoom(SH.z * z); shUI(); shVlug() };
}
let shWacht = 0; const shVlug = () => { shWacht ||= requestAnimationFrame(() => { shWacht = 0; shToon(true) }) }; // hoogstens één beeld per keer
$('formaat').innerHTML = Object.entries(FORM).map(([k, v]) => `<button data-f="${k}">${v[0]}</button>`).join(''); groep('formaat', 'f', f => { shF = f; shUI(); shToon() });
$('shots').onclick = e => { const w = e.target.closest('[data-w]')?.dataset.w, k = e.target.closest('[data-s]')?.dataset.s; if (w) { shMijn.splice(+w.slice(1), 1); LS.set('shots', shMijn); if (/^m/.test(shK)) shK = SH ? 'eigen' : 'nu'; shTegels() } else if (k) shZet(k) };
$('shbij').onclick = () => { shMijn.push(structuredClone(SH)); LS.set('shots', shMijn); shK = 'm' + (shMijn.length - 1); shTegels(); $('shots').scrollLeft = 1e5 };
$('shz').oninput = e => { shK = 'eigen'; shZoom(e.target.value / 100); shUI(); shVlug() }; $('shl').oninput = e => { shK = 'eigen'; SH.l = .5 + e.target.value / 100 * .75; shUI(); shVlug() };
$('trans').onchange = () => shToon(); for (const i of ['px', 'dpi']) $(i).addEventListener('input', beeldMaat);

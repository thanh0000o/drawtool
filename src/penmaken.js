// ---------- je eigen penselen: maken, bewaren en kiezen ----------
// Het rekenwerk staat in stempel.js. Hier: de knoppen, de tegels en de opslag in deze browser.
const PEN = new Map(), penIn = new Set(), inst0 = LS.get('inst3'), pen0 = T.pen; // PEN: id → { t, kop, foto, blob }, blob = het stempel ingepakt. penIn = de stempels die beide rekenaars al hebben
async function penDb(doe) { const d = await db(); try { return await new Promise((r, x) => { const s = d.transaction('t', 'readwrite'), q = doe(s.objectStore('t')); s.oncomplete = () => r(q.result); s.onabort = s.onerror = () => x(s.error) }) } finally { d.close() } } // elk penseel op zijn eigen plek, zo wissen twee open tabbladen niets van elkaar
const penBewaar = id => penDb(t => t.put(PEN.get(id), 'pen:' + id)).catch(() => meld('Deze browser kan je penseel niet bewaren. In een tekening waarin je het gebruikt, gaat het wel mee.'));
function penTegel(id) { // maak of ververs de tegel
  let b = $('pens').querySelector(`[data-p="${id}"]`); if (!b) { b = document.createElement('button'); b.dataset.p = id; b.translate = false; b.append(document.createElement('i'), ''); b.firstChild.className = 'pl'; $('gok').before(b) } b.firstChild.style.cssText = vak(id); b.lastChild.data = BR[id].naam;
}
function voegPen(q, lijst) { // het scherm leert het penseel kennen. lijst = zet het ook bij je eigen penselen
  const id = zetPen(q.kop); if (!id) return false; if (!T.set[id]) { const i = inst0 || {}, kl = (k, d) => /^#[0-9a-f]{6}$/i.test(k) ? k : d; T.set[id] = { ...begin(id), ...i.set?.[id] }; T.kleur[id] = kl(i.kleur?.[id], BR[id].kleur); T.kleur2[id] = kl(i.kleur2?.[id], BR[id].kleur2) }
  if (lijst) { PEN.set(id, q); if (!FAM.Eigen.includes(id)) FAM.Eigen.push(id); penTegel(id) } return true;
}
function stuurPen(E) { const m = { t: 'pen', E }; werk(m); proefWerk(m); penIn.add(E.id) }
async function zorgPen(id) { // het zware deel gaat pas naar de rekenaars als je het penseel kiest
  if (!BR[id].eigen || penIn.has(id)) return true; try { stuurPen(penUit(PEN.get(id).kop, await ungz(PEN.get(id).blob))); return true } catch { meld('Dit penseel is beschadigd. Maak het opnieuw.'); return false }
}
async function nieuwePen(E) { // foto maken, bewaren en in de lijst zetten. Beide rekenaars kennen E al
  const q = { t: Date.now(), kop: penKop(E), foto: '', blob: await penGz(E) }; if (!voegPen(q, true)) return false; q.foto = await bakPlaat([S_(E.id, 'lijn', [[0, 0, 0, 1]], { size: .4 })], 216, 144, 0, .01, 4); penTegel(E.id); await penBewaar(E.id); return true;
}
function neemPennen(L, nieuw) { // penselen die in een tekening zaten. nieuw = je opende een bestand, dan komen ze ook bij jouw penselen
  for (const E of L) { if (!penIn.has(E.id)) { proefWerk({ t: 'pen', E }); penIn.add(E.id) } if (PEN.has(E.id)) continue; voegPen({ kop: penKop(E) }); if (nieuw) nieuwePen(E).then(hernieuw) }
}
let penBezig = false; async function maakPen(x, naam) {
  if (penBezig) return; penBezig = true; meld('Ik maak je penseel…'); try {
    const E = await vraag('penseel', { ...x, id: 'e:' + Array.from(crypto.getRandomValues(new Uint8Array(12)), v => (v % 36).toString(36)).join(''), naam: naam || (taal == 'nl' ? 'Penseel ' : 'Brush ') + (PEN.size + 1) });
    if (!E) return meld('Hier kan ik geen penseel van maken. Een waas van spuitverf heeft geen vorm, en een plaatje heeft een duidelijke vorm nodig.'); proefWerk({ t: 'pen', E }); penIn.add(E.id); if (!await nieuwePen(E)) return; naarModus('teken'); kies(E.id); toonFam('Eigen'); $('penvak').open = true; meld('Je penseel is klaar. Teken er meteen mee.');
  } finally { penBezig = false }
}
function penVanKeuze() { // wat je koos, anders het figuur waar je aan werkt, anders alles wat je ziet
  const g = gekozen(), f = figVan(T.laag), F = f ? zichtbaar().filter(p => figVan(p.laag) == f) : [], L = g ? [g, ...samenMet(g).filter(ziet)] : F.length ? F : zichtbaar(); if (!L.length) return meld('Teken eerst iets. Daarna maakt deze knop er een penseel van.'); maakPen({ ids: L.map(p => p.id), kant: KT });
}
$('penteken').onclick = () => { stopPunten(); penVanKeuze() }; $('penplaat').onclick = () => $('penf').click();
$('penf').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; const l = f && await leesPlaat(f); if (l) maakPen({ plaat: { h: l.h, s: l.s, k: l.k } }, f.name.replace(/\.\w+$/, '')) };
$('pennaam').onchange = e => { const id = T.pen, q = PEN.get(id); if (!q) return; if (!e.target.value.trim()) return penUI(); const E = { ...q.kop, naam: e.target.value }; zetPen(E); q.kop = { ...q.kop, naam: BR[id].naam }; stuurPenNaam(q.kop); penTegel(id); penBewaar(id); hernieuw() };
const stuurPenNaam = E => { werk({ t: 'pen', E }); proefWerk({ t: 'pen', E }) };
let penWegT = 0; $('penweg').onclick = () => { // twee keer tikken, want dit kan je niet terugdraaien. Tekeningen met dit penseel blijven heel
  const id = T.pen; if (!PEN.has(id)) return; if (!penWegT) { $('penweg').textContent = 'Zeker weten?'; penWegT = setTimeout(penWegUit, 3500); return } penWegUit(); PEN.delete(id); FAM.Eigen = FAM.Eigen.filter(k => k != id); $('pens').querySelector(`[data-p="${id}"]`)?.remove(); T.vorig = T.vorig.filter(k => k != id); penDb(t => t.delete('pen:' + id)).catch(console.error); kies(FAM.Eigen[0] || 'rondlijn'); T.vorig = T.vorig.filter(k => k != id); toonFam('Eigen'); hernieuw();
};
const penWegUit = () => { clearTimeout(penWegT); penWegT = 0; $('penweg').textContent = 'Verwijder' };
const HOET = { herhaal: 'Zet je penseel telkens opnieuw neer langs je lijn.', rek: 'Rekt je penseel één keer uit over je hele lijn.', een: 'Zet je penseel één keer neer, waar je loslaat.' };
function penUI() { // wat er alleen bij een eigen penseel staat
  const N = nuPen(), e = !!BR[N.pen].eigen, los = T.modus == 'teken' && !T.verf && PEN.has(T.pen); $('penrij').hidden = !los; if (!los && penWegT) penWegUit(); if (los && document.activeElement != $('pennaam')) $('pennaam').value = BR[T.pen].naam; $('penuitleg').hidden = !!PEN.size;
  for (const k of ['penhoe', 'penhoeuit', 'penvolgl']) $(k).hidden = !e; if (!e) return; zet('penhoe', 'h', N.set.hoe); $('penhoeuit').textContent = HOET[N.set.hoe]; $('penvolgl').hidden = N.set.hoe != 'herhaal'; $('penvolg').checked = !!N.set.volg;
}
const penZet = (k, v) => { if (inStreek()) wijzig({ set: { [k]: v } }); else { T.set[T.pen][k] = v; bewaarInst() } schuiven(); penUI() };
groep('penhoe', 'h', v => penZet('hoe', v)); $('penvolg').onchange = e => penZet('volg', e.target.checked ? 1 : 0);
// bij het openen: je bewaarde penselen, oudste eerst
penDb(t => t.getAll(IDBKeyRange.bound('pen:', 'pen:\uffff'))).then(L => { for (const q of L.sort((a, b) => a.t - b.t)) voegPen(q, true); if (!L.length) return; if (T.pen == pen0 && PEN.has(inst0?.pen) && !streek && !T.verf && !T.gom) return kies(inst0.pen); hernieuw() }).catch(console.error);

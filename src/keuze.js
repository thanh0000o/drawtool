// ---------- kiezen: aantikken, wijzers, draaien en de lijst met lijnen in het lagenpaneel ----------
// In het lagenpaneel staat onder elke laag alles wat erop getekend is. Je tikt een lijn daar aan of op je tekening. SK is de gekozen lijn, SKO zijn de andere die meedoen.
let SKO = [], kiesNr = 0, HV = null, RIJEN = []; const OPN = new Map(), alleSK = () => SK ? [SK, ...SKO] : [], nummers = () => alleSK().map(k => k.sl); // HV = wat er onder je muis ligt: een deel of een lijn
for (const k in BIB) { const f = BIB[k][2]; BIB[k][2] = () => f().map(o => ({ ...o, nm: k })) } // een lijn uit de klare vormen onthoudt haar naam
const pijl = (d, x, y, val) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 26 26" stroke-linejoin="round" stroke-linecap="round">${d}</svg>`)}") ${x} ${y}, ${val}`, PUNT = 'M4 3v16.500l4.300-3.900 2.900 6.600 3-1.300-2.900-6.500 5.900-.4z', DUBBEL = (d, w) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w + 2.4}"/><path d="${d}" fill="none" stroke="#131316" stroke-width="${w}"/>`;
const WIJS = { // zwarte pijl kiest een deel, witte pijl met penseeltje kiest een lijn, de kromme pijl draait
  deel: pijl(`<path d="${PUNT}" fill="#131316" stroke="#fff" stroke-width="1.500"/>`, 4, 3, 'default'),
  lijn: pijl(`<path d="${PUNT}" fill="#fff" stroke="#131316" stroke-width="1.500"/><path d="M17 8c2.500-4 3 2 6-2" fill="none" stroke="#e5431d" stroke-width="2"/>`, 4, 3, 'default'),
  draai: pijl(DUBBEL('M6 16a7.500 7.500 0 1 1 4.500 4M6 16l-2.500-3.500M6 16l3.700-2', 1.8), 13, 13, 'grab'),
  pipet: pijl(`<path d="M4 22l1.200-4L15 8.200l2.800 2.800L8 20.800zM13.500 6.700l5.800 5.800M16 7.500l2.700-2.700a2 2 0 0 1 2.800 2.800L18.800 10.300z" fill="#fff" stroke="#131316" stroke-width="1.500"/>`, 4, 22, 'copy'),
};
const lijnNaam = r => r.nm == 'gom' ? 'Gom' : r.nm == 'lijf' ? 'Lijf' : Object.hasOwn(BIB, r.nm) ? BIB[r.nm][0] : r.st == 'snij' ? 'Gat' : (r.st == 'druk' ? 'Groef, ' : '') + BR[r.pen].naam + (r.vorm != 'vrij' && Object.hasOwn(ICO, r.vorm) ? ', ' + ICO[r.vorm][0].toLowerCase() : '');
function lijnenVan(id) { // de rijen onder een laag, het laatste bovenaan. Lijnen van één klare vorm in dezelfde kleur staan samen op één rij
  const R = [], Z = new Set(); for (const p of delen.filter(p => p.laag == id).reverse()) {
    if (p.bron || !p.s?.length) { R.push({ deel: p.id, uit: p.uit, ...p.kop, woord: p.bron ? String(p.bron.w || '').slice(0, 24) : null }); continue }
    for (const [sl, pen, kleur, nm, st, vorm, u] of p.s) { if (Z.has(sl)) continue; Z.add(sl); const v = R[R.length - 1]; if (nm && v?.sl && v.van == p.id && v.nm == nm && v.pen == pen && v.kleur == kleur && v.st == st && v.uit == u) v.sl.push(sl); else R.push({ sl: [sl], van: p.id, pen, kleur, nm, st, vorm, uit: u }) }
  } return R;
}
const LMAX = 80, isOpen = id => OPN.get(id) ?? id == (gekozen()?.laag || T.laag); // shortcut: niet meer dan 80 rijen per laag in beeld, bouw een lijst die meescrolt als iemand daar vaak op botst
function lijnRij(r, i) {
  const d = document.createElement('div'), K = nummers(), kies = r.sl ? r.sl.some(s => K.includes(s)) && T.modus == 'schik' : r.deel == sel && !SK; d.dataset.lijn = i; d.className = 'lijn' + (kies ? ' kies' : '') + (!kies && r.van && r.van == sel && !SK ? ' hoort' : '') + (r.uit ? ' uit' : '');
  d.innerHTML = ico(OOG[r.uit ? 1 : 0], r.uit ? 'Toon deze lijn' : 'Verberg deze lijn', 'zie', i) + `<button class="nm" data-kl="${i}" aria-pressed="${!!kies}"><i class="stip"></i><i class="pl"></i><b></b><small translate="no"></small></button>` + (kies ? ico(BAK, 'Verwijder', 'lw', i) : SK && r.sl ? ico('M10 5v10M5 10h10', 'Kies deze erbij', 'le', i) : ''); d.querySelectorAll('.i').forEach(i => i.parentNode.classList.add('ik'));
  d.querySelector('.stip').style.background = r.st == 'snij' ? 'none' : r.kleur; d.querySelector('.pl').style.cssText = r.st == 'snij' ? 'background:none' : vak(r.pen); const b = d.querySelector('b'); b.textContent = r.sl ? lijnNaam(r) : r.woord ?? 'Vorm'; if (r.woord != null) b.translate = false; const n = kies && r.sl?.filter(s => K.includes(s)).length; if (r.sl?.length > 1) d.querySelector('small').textContent = n && n < r.sl.length ? n + '/' + r.sl.length : '×' + r.sl.length; return d;
}
function lijnUI(id) { // de rijen van een open laag
  const R = lijnenVan(id), L = R.slice(0, LMAX).map(r => lijnRij(r, RIJEN.push(r) - 1)); if (R.length > LMAX) { const p = document.createElement('p'); p.className = 'uitleg'; p.textContent = `En nog ${R.length - LMAX} lijnen. Tik ze aan op je tekening.`; L.push(p) } return L;
}
async function kiesLijnen(N, p) { // kies lijnen op nummer. De eerste is die waar je aan trekt
  const nr = ++kiesNr, x = p?.[0] ?? mx(), y = p?.[1] ?? my(), D = (await Promise.all(N.map(sl => vraag('streek', { sl, x, y, kant: KT })))).filter(Boolean); if (nr != kiesNr) return; streekVrij(); T.pak = 'streek'; zet('pak', 'pk', 'streek'); if (!D.length) { SK = null; SKO = []; return hernieuw() }
  sel = D[0].id; zetSK(D[0], p || D[0].lijnen[0][0]); SKO = D.slice(1); hernieuw();
}
function naarKies() { stopPunten(); zetGom(false); if (T.verf) zetVerf(); zetMidden = false; T.modus = 'schik' }
function zieRij(r) { // het oogje van een rij: even niet tonen, of weer wel
  stopPunten(); if (!r.uit && (r.sl ? r.sl.some(s => nummers().includes(s)) : r.deel == sel)) { SK = null; SKO = []; sel = 0 } werk({ t: 'oog', ...r.sl ? { sl: r.sl } : { ids: [r.deel] }, uit: !r.uit });
}
function tikRij(r, e) { // een rij in het lagenpaneel
  if (r.uit) return meld('Deze lijn staat uit. Tik op het oogje om ze weer te tonen.');
  if (r.sl) { const K = T.modus == 'schik' ? nummers() : [], er = r.sl.every(s => K.includes(s)), meer = K.length && (e.ctrlKey || e.metaKey || e.shiftKey || e.erbij); naarKies(); return kiesLijnen(!meer ? r.sl : er ? K.filter(s => !r.sl.includes(s)) : [...K, ...r.sl.filter(s => !K.includes(s))]) }
  const p = delen.find(p => p.id == r.deel); naarKies(); SK = null; SKO = []; if (p?.bron) { naar2D(); pakWoord(p); T.modus = 'tekst' } else { sel = r.deel; if (T.pak == 'streek') T.pak = 'deel' } hernieuw();
}
$('lagen').addEventListener('click', e => { const b = e.target.closest('button'), { kl, lw, le, open, zie } = b?.dataset || {}; if (zie != null) zieRij(RIJEN[zie]); else if (kl != null) tikRij(RIJEN[kl], e); else if (le != null) tikRij(RIJEN[le], { erbij: 1 }); else if (lw != null) RIJEN[lw].sl ? streekWeg() : doeDeel('weg'); else if (open) { OPN.set(+open, !isOpen(+open)); lagenUI() } });
$('lagen').addEventListener('pointerover', e => { if (e.pointerType == 'touch') return; const r = RIJEN[e.target.closest('[data-lijn]')?.dataset.lijn]; zweef(r?.sl ? { sl: r.sl[0] } : r ? { deel: r.deel } : null) }); $('lagen').addEventListener('pointerleave', () => zweef(null));
let zweefB = false, zweefW = null; async function zweef(w) { // toon licht wat je zou kiezen
  if (!w || w.deel) { zweefW = null; const n = w?.deel || null; if ((HV?.deel || null) != n || HV?.W) { HV = n ? { deel: n } : null; vuil = true } return } zweefW = w; if (zweefB) return; zweefB = true; const d = await vraag('streek', { x: mx(), y: my(), kant: KT, ...w }); zweefB = false; if (zweefW == w) { HV = d; vuil = true } else if (zweefW) zweef(zweefW);
}
// ---------- aantikken op je tekening ----------
let kiesT = [0, 0, 0, 0]; // wanneer, waar en welk deel je het laatst aantikte
const tweede = (e, b) => { const t = performance.now(), ja = b && b.id == kiesT[3] && t - kiesT[0] < 380 && Math.hypot(e.clientX - kiesT[1], e.clientY - kiesT[2]) < 9; kiesT = [ja ? 0 : t, e.clientX, e.clientY, b?.id]; return ja }, deelOp = q => { let b = null, h = -1e8; for (const p of zichtbaar()) { const z = hoogte(q[0], q[1], [p]); if (z > h) { h = z; b = p } } return b };
function kiesPak(e, q) { // plat: aantikken en meteen verslepen. Twee keer tikken op een deel kiest de lijn zelf
  const b = deelOp(q); if (tweede(e, b) && T.pak != 'streek' && !b.bron) T.pak = 'streek'; HV = null; const lijn = T.pak == 'streek' && b; if (T.modus == 'vormen' && b) T.modus = 'schik';
  if (lijn && SK && (e.shiftKey || e.ctrlKey || e.metaKey)) return void vraag('streek', { id: b.id, x: q[0], y: q[1], kant: KT }).then(d => d && tikRij({ sl: [d.sl] }, { erbij: 1 }));
  const oud = nummers(); sel = b?.id || 0; SK = null; SKO = []; if (!lijn) hernieuw(); if (!b) { geb = { schuif: 1 }; return } sleep = { id: b.id, van: q, wijzer: e.pointerId, d: [0, 0], ook: samenMet(b).map(p => p.id), G: rekVakNu() }; if (lijn) pakStreek(b, q, sleep, oud);
}
function kies3(e) { // hetzelfde in het 3D-beeld: tikken kiest, slepen draait
  const h = raak3(kijk3(), ...plek(e)), b = h && delen.find(p => p.id == h.deel); if (tweede(e, b) && T.pak != 'streek' && !b.bron) T.pak = 'streek'; if (b && T.modus == 'vormen') T.modus = 'schik'; HV = null; if (!b || T.pak != 'streek') { sel = b?.id || 0; SK = null; SKO = []; return hernieuw() }
  const k = naasteKant(), q = naarK(k, h.p), meer = SK && (e.shiftKey || e.ctrlKey || e.metaKey); vraag('streek', { id: b.id, x: q[0], y: q[1], kant: k, w: h.p }).then(d => d && tikRij({ sl: [d.sl] }, { erbij: meer }));
}
const boven_ = () => { if (inStreek()) { SK = null; SKO = []; T.pak = 'deel'; zet('pak', 'pk', 'deel') } else sel = 0; hernieuw() }; // Escape: van lijn naar deel, van deel naar niets
function doeDeel(d, x = {}) { // een knop voor het gekozen deel. Koos je een laag of groep, dan doet alles daarvan mee
  const g = gekozen(); if (!g) return; const L = laagMet(g.laag); if (T.pak != 'deel' && T.pak != 'streek' && /^(weg|kopie)$/.test(d)) { LKS.clear(); LKS.add(T.pak == 'groep' && L?.g || g.laag); sel = 0; return LAAG[d]() } werk({ t: 'deel', id: g.id, wat: d, kant: KT, ook: samenMet(g).map(p => p.id), ...x });
}
function overkant() { // zet een kopie op elke andere plek van de spiegel
  const G = rekVakNu(1); if (!G) return; if (SP.m == 'uit') zetSpiegel(SP.laatst); const c = [0, 1].map(a => (G.lo[a] + G.hi[a]) / 2), Ts = kopieen().slice(1).filter(T => Math.hypot(T.a * c[0] + T.c * c[1] + T.x - c[0], T.b * c[0] + T.d * c[1] + T.y - c[1]) > .04); if (!Ts.length) return meld('Je vorm ligt op de spiegellijn. Sleep ze eerst opzij.'); doeDeel('overkant', { Ts, c: [SP.x, SP.y] });
}
// ---------- de knoppen bij wat je koos ----------
const KB = $('kiesbalk'); KB.addEventListener('pointerdown', e => e.stopPropagation()); KB.onclick = e => { const k = e.target.closest('button')?.dataset.kb; if (!k) return; const lijn = inStreek(); if (k == 'min' || k == 'plus') lijn ? dikte(k == 'plus' ? 1.2 : 1 / 1.2) : doeDeel(k == 'plus' ? 'groter' : 'kleiner'); else if (k == 'weg') lijn ? streekWeg() : doeDeel('weg'); else if (k == 'over') overkant(); else if (k == 'bind') verbind(); else if (k == 'pen') penVanKeuze(); else if (k == 'lijn') { T.pak = lijn ? 'deel' : 'streek'; pakSoort(T.pak) } else doeDeel(k) };
{ const k = $('kbkleur'); k.oninput = () => k.parentNode.style.background = k.value; k.onchange = () => kiesKleur(k.value) }
function kiesbalkUI() { const g = gekozen(), lijn = !!inStreek(), h = huidig(); KB.hidden = !g; zet('pak', 'pk', T.pak); if (lijn && SKO.length) $('o_streek').value = SKO.length + 1 + ' lijnen gekozen'; if (!g) return; const L = T.lagen.filter(l => !l.map); $('deellaagl').hidden = L.length < 2 || lijn; $('deellaag').replaceChildren(...L.reverse().map(l => Object.assign(new Option(l.n, l.id, false, l.id == g.laag), { translate: vasteNaam(l.n) }))); KB.querySelectorAll('[data-deel]').forEach(b => b.hidden = lijn); KB.querySelector('[data-kb=min]').title = lijn ? 'Dunner ([)' : 'Kleiner'; KB.querySelector('[data-kb=plus]').title = lijn ? 'Dikker (])' : 'Groter'; KB.querySelector('[data-kb=bind]').hidden = !lijn || verbindMet() == null; const b = KB.querySelector('[data-kb=lijn]'); b.hidden = !!g.bron; b.textContent = lijn ? 'Heel deel' : 'Lijnen'; $('kbkleur').parentNode.hidden = h.pen == 'regenboog'; $('kbkleur').value = $('kbkleur').parentNode.style.background = h.kleur }
function kiesbalkPlek(v) { // onder wat je koos, en nooit onder een paneel. v = [links, boven, rechts, onder] op het scherm
  if (KB.hidden) return; KB.style.visibility = !v || sleep?.los || sleep?.streek || glij ? 'hidden' : ''; if (!v) return; const b = KB.offsetWidth, h = KB.offsetHeight, rechts = $('lagenvak').offsetParent ? 252 : 12, y = v[3] + 16 + h > H_ - 8 ? v[1] - h - 40 : v[3] + 16; KB.style.transform = `translate(${Math.round(klem((v[0] + v[2] - b) / 2, 102, Math.max(102, W_ - b - rechts)))}px,${Math.round(klem(y, 8, H_ - h - 8))}px)`;
}
function pakSoort(k) { // Lijn, Deel, Laag of Groep
  T.pak = k; SK = null; SKO = []; hernieuw(); const g = gekozen(); if (g && k == 'streek' && !g.bron) { const q = inKant(g); pakStreek(g, [0, 1].map(i => (q.lo[i] + q.hi[i]) / 2)) }
}
// ---------- wat je koos op het scherm: het kader en de blauwe lijnen ----------
const naarScherm = (() => { const v = new THREE.Vector3(); return w => { v.set(...w).project(cam); return [(v.x + 1) / 2 * W_, (1 - v.y) / 2 * H_] } })();
const weg_ = (P, dicht) => P.length > 1 ? 'M' + P.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + (dicht ? 'Z' : '') : `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}h.1`, blauw = (L, dicht, licht) => (licht ? [['#fff', 4, .7], ['#6f86ff', 2, .9]] : [['#fff', 4.500, .75], ['#2338c4', 2, 1]]).map(([k, w, o]) => `<path d="${L.map(P => weg_(P, dicht)).join('')}" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="${k}" stroke-width="${w}" stroke-opacity="${o}"/>`).join('');
const RIBBEN = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], hoeken8 = (lo, hi) => Array.from({ length: 8 }, (_, i) => naarScherm([i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]]));
function keuzeAs(X, Y) { // tekent in de laag met hulplijnen
  const drie = doel3 > .5 || V.d3 != 0, plat2 = P => P.map(p => [+X(p[0]), +Y(p[1])]), W3 = P => P.map(naarScherm); let s = '', vak = null; const neem = P => { for (const [x, y] of P) vak = vak ? [Math.min(vak[0], x), Math.min(vak[1], y), Math.max(vak[2], x), Math.max(vak[3], y)] : [x, y, x, y] }, elk = k => k.W.flatMap((L, i) => drie ? L.map(W3) : i == k.wi && k.lijnen ? k.lijnen.map(plat2) : L.map(P => plat2(P.map(w => naarK(KT, w)))));
  if (HV && T.modus != 'teken' || HV?.W) { if (HV.W) s += blauw(elk({ W: HV.W }), HV.dicht, 1); else { const p = delen.find(p => p.id == HV.deel); if (p && p.id != sel) { const H = hoeken8(p.lo, p.hi); s += drie ? RIBBEN.map(([a, b]) => `<path d="${weg_([H[a], H[b]])}" stroke="#e5431d" stroke-opacity=".45"/>`).join('') : (g => `<rect x="${+X(g.lo[0]) - 4}" y="${+Y(g.hi[1]) - 4}" width="${X(g.hi[0]) - X(g.lo[0]) + 8}" height="${Y(g.lo[1]) - Y(g.hi[1]) + 8}" rx="3" fill="none" stroke="#e5431d" stroke-opacity=".5"/>`)(inKant(p)) } } }
  if (inStreek()) for (const k of alleSK()) { const L = elk(k); L.forEach(neem); s += blauw(L, k.dicht) } else if (gekozen()) { const g = gekozen(), G = [g, ...samenMet(g).filter(ziet)]; if (drie) for (const p of G) { const H = hoeken8(p.lo, p.hi); neem(H); s += RIBBEN.map(([a, b]) => `<path d="${weg_([H[a], H[b]])}" stroke="#e5431d" stroke-width="1.500" stroke-opacity=".8"/>`).join('') } else { const q = rekVakNu(); if (q) neem([[+X(q.lo[0]), +Y(q.hi[1])], [+X(q.hi[0]), +Y(q.lo[1])]]) } } kiesbalkPlek(vak); return s;
}

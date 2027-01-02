// ---------- licht, look, effecten en achtergrond als rijen bij je lagen ----------
// Zet je er een uit, dan gaat zijn instelling naar DL.uit. Zo hoeft niets anders te weten dat hij even weg is, en komt hij precies zo terug.
const SFX = () => Object.keys(FX).filter(k => DL[k] || DL.uit[k]), SFV = () => ['achter', 'licht', 'look', 'gl', ...Object.keys(FX), 'schaduw']; // SFV = in deze volgorde gaan ze samen uit, en andersom weer aan: een achtergrond kan zijn licht nodig hebben, en onder een effect of landschap is de schaduw vergrendeld
function netUit(u) { // uit een bestand: alleen aannemen wat klopt
  const r = {}, hex = v => /^#[0-9a-f]{6}$/i.test(v); if (!u || typeof u != 'object') return r; for (const k in FX) if (hex(u[k])) r[k] = u[k];
  if (Array.isArray(u.al)) r.al = SFV().filter(k => u.al.includes(k)); const g = netGl(u.gl); if (g.length) r.gl = g;
  if (u.look?.w) r.look = netLook(u.look); if (HDRI[u.licht?.h] || u.licht?.h == 'eigen') r.licht = { h: u.licht.h, f: u.licht.f === true, a: klem(+u.licht.a || 0, 0, 360), s: klem(+u.licht.s || 100, 20, 250) };
  if (u.achter?.d) r.achter = { d: hex(u.achter.d.e) ? { e: u.achter.d.e } : { k: DECOR[u.achter.d.k] ? u.achter.d.k : 'studio' }, f: u.achter.f === true, p: u.achter.p === true, l: LAND[u.achter.l] ? u.achter.l : '', su: STUDIO[u.achter.su] ? u.achter.su : '', m: Object.fromEntries(Object.entries({ ...LANDM, ...STUDM }).map(([k, v]) => [k, klem(+(u.achter.m?.[k] ?? v[3]) || v[1], v[1], v[2])])) }; return r;
}
const achterNaam = () => landAan() ? LAND[DL.l].n : suAan() ? 'Studio' : plaatAan() ? 'Eigen foto' : fotoAan() ? 'HDRI' : decorK.e ? 'Kleur' : decor.n, achterAan = () => beeldAan() || decor != DECOR.wit;
function sfeerL() {
  const u = DL.uit; for (const k of SFX()) if (DL[k]) delete u[k]; if (lookAan()) delete u.look; if (DL.h) delete u.licht; if (achterAan()) delete u.achter; if (DL.gl.length) delete u.gl; // je koos intussen iets nieuws
  return [...DL.gl.length || u.gl ? [{ k: 'gl', n: 'Sterretjes', v: String((u.gl || DL.gl).length), aan: !!DL.gl.length, oog: 1, bak: 1, p: 'ster' }] : [], ...SFX().map(k => ({ k, n: FX[k][0], v: '', kl: k == 'st' && DL.sk.length ? `linear-gradient(90deg,${stipKl().map((c, i, L) => `${c} ${i / L.length * 100}% ${(i + 1) / L.length * 100}%`).join()})` : DL[k] || u[k], aan: !!DL[k], oog: 1, bak: 1, p: 'fx' })),
    { k: 'look', n: 'Look', v: u.look ? lookNaam(u.look) : lookNaam(DL), aan: !u.look, oog: lookAan() || u.look, bak: lookAan() || u.look, p: 'look' },
    { k: 'licht', n: 'Licht', v: landAan() ? 'Van het landschap' : u.licht ? (HDRI[u.licht.h] || EIG.hdri)?.n : hdri?.n || 'Studiolamp', aan: !u.licht, oog: !landAan() && (DL.h || u.licht), bak: !landAan() && (DL.h || u.licht), p: 'hdri' },
    { k: 'schaduw', n: 'Schaduw op het blad', v: '', aan: $('schaduw').checked && !$('schaduw').disabled, oog: !$('schaduw').disabled, p: 'achtergrond' },
    { k: 'achter', n: 'Achtergrond', v: u.achter ? u.achter.l ? LAND[u.achter.l].n : u.achter.su ? 'Studio' : u.achter.p ? 'Eigen foto' : u.achter.f ? 'HDRI' : u.achter.d.e ? 'Kleur' : DECOR[u.achter.d.k].n : achterNaam(), aan: !u.achter, oog: achterAan() || u.achter, bak: beeldAan(), p: 'achtergrond' }];
}
const SFI = { gl: 'M10 2l1.500 6.500L18 10l-6.500 1.500L10 18l-1.500-6.500L2 10l6.500-1.500z', look: 'M10 3a7 7 0 1 0 0 14zM10 3a7 7 0 0 1 0 14', licht: 'M10 6.500a3.500 3.500 0 1 0 .01 0M10 2v1.500M10 16.500V18M2 10h1.500M16.500 10H18M4.500 4.500l1 1M14.500 14.500l1 1M4.500 15.500l1-1M14.500 5.500l1-1', schaduw: 'M10 3a4 4 0 1 0 .01 0M3 15.500c0 2 14 2 14 0s-14-2-14 0', achter: 'M3 4h14v12H3zM3 13.500l4-4 3 3 3-4 4 5' };
let SFD = LS.get('sfeerdicht', false); // dichtgeklapt?
// ---------- versies: nog een licht en achtergrond bij dezelfde tekening, om met de oogjes te vergelijken ----------
// LGN = alle versies, LGI = welke je ziet. Die ene staat gewoon in DL, de andere bewaren hun stand in d. Een eigen foto of HDRI van zo een andere versie staat in EIG.lg
let LGN = [], LGI = 0, lgTik = [-1, 0]; const LGM = 8, lgUit = () => LGN.length > 1 ? { lgn: LGN.map((l, i) => ({ i: l.i, n: l.n, ...(i != LGI && { d: l.d }) })), lgi: LGI } : {};
function lgIn(x) { // ook uit een bestand van iemand anders. Wat in d staat kijkt neemDecor na, op het moment dat je die versie toont
  const A = Array.isArray(x?.lgn) ? x.lgn : [], nu = A[x?.lgi], L = A.filter((l, i) => l && l.i > 0 && (l == nu || l.d && typeof l.d == 'object') && A.findIndex(q => q?.i == l.i) == i).slice(0, LGM).map(l => ({ i: +l.i, n: String(l.n).slice(0, 24), d: l.d })); LGI = L.findIndex(l => l.i == nu?.i); LGN = LGI < 0 || L.length < 2 ? [] : L; if (!LGN.length) LGI = 0;
}
const lgVol = () => { const { lgn, lgi, ...d } = decorNu(); return LGN.map((l, i) => i == LGI ? { ...l, d: JSON.parse(JSON.stringify(d)) } : l) }, lgEig = (i, weg) => { // je eigen foto's wisselen mee
  const lg = { ...EIG.lg }, { i: a } = LGN[LGI], { i: b } = LGN[i], q = lg[b]; delete lg[b]; if (!weg && (EIG.foto || EIG.hdri)) lg[a] = { foto: EIG.foto, hdri: EIG.hdri }; return q || EIG.foto || EIG.hdri ? { ...EIG, foto: q?.foto || null, hdri: q?.hdri || null, lg } : EIG;
};
async function decorStap(d, E = EIG) { // een hele stand in één keer, en één stap voor terug
  if (decorStap.nu) return; decorStap.nu = true; try { stelKijk(); const was = [JSON.stringify(decorNu()), EIG]; if (E != EIG) { EIG = E; plaatNr++; hdriTegels() } await neemDecor(d); const nu = JSON.stringify(decorNu()); if (nu != was[0] || EIG != was[1]) stelBij({ d: [was[0], nu], e: [was[1], EIG] }) } finally { decorStap.nu = false }
}
async function lgZet(i) { const l = LGN[i], f = l && EIG.lg?.[l.i]?.foto; if (!l || i == LGI || decorStap.nu) return; if (f && !f.im) try { f.im = await beeldVan(f.src) } catch (x) { console.warn(x) } await decorStap({ ...l.d, lgn: lgVol(), lgi: i }, lgEig(i)); if (DL.uit.al) await sfeerAlles() } // je vroeg om hem te zien, dus staat daar alles uit, dan gaat het weer aan
function lgNieuw() { // een kopie van wat je nu ziet: er verspringt niets, en je verandert alleen wat je wil proberen
  if (LGN.length >= LGM) return meld('Meer dan acht versies past niet.'); stelKijk(); if (!LGN.length) { LGN = [{ i: 1, n: 'Versie 1' }]; LGI = 0 } const L = lgVol(), i = Math.max(...L.map(l => l.i)) + 1; if (EIG.foto || EIG.hdri) EIG = { ...EIG, lg: { ...EIG.lg, [L[LGI].i]: { foto: EIG.foto, hdri: EIG.hdri } } };
  LGN = [...L, { i, n: 'Versie ' + i }]; LGI = L.length; if (SFD) LS.set('sfeerdicht', SFD = false); bewaarDecor(); meld('Dit is een kopie. Verander het licht of de achtergrond en vergelijk met de oogjes.');
}
async function lgWeg(i) {
  if (i == LGI) { const j = i ? i - 1 : 1; return decorStap({ ...LGN[j].d, lgn: LGN.filter((_, q) => q != i), lgi: i ? j : 0 }, lgEig(j, true)) }
  const { [LGN[i].i]: _, ...lg } = EIG.lg || {}; if (_) EIG = { ...EIG, lg }; LGN = LGN.filter((_, q) => q != i); if (i < LGI) LGI--; if (LGN.length < 2) { LGN = []; LGI = 0 } bewaarDecor();
}
function lgNoem(i) {
  const nm = $('sfeer').querySelector(`[data-lg="${i}"]`), l = LGN[i], v = document.createElement('input'); v.value = l.n; v.maxLength = 24; v.setAttribute('aria-label', 'Naam'); nm.replaceWith(v); v.focus(); v.select(); let af = false;
  const stop = goed => { if (af) return; af = true; if (goed) l.n = v.value.trim() || l.n; sfeerUI.s = ''; bewaarDecor() }; v.onblur = () => stop(true); v.onkeydown = e => { e.stopPropagation(); if (e.key == 'Enter') stop(true); if (e.key == 'Escape') stop(false) };
}
function sfeerUI() {
  $('lookfxl').hidden = !fxRond() || !lookAan(); $('lookfx').checked = DL.fl;
  const L = sfeerL().filter(l => T.modus == 'decor' || l.oog), kan = L.some(l => l.oog), aan = L.some(l => l.oog && l.aan), V = LGN.length, s = JSON.stringify([L, SFD, LGI, LGN.map(l => l.n)]); // buiten de stap Licht zie je alleen wat je aan of uit kunt zetten
  if (s == sfeerUI.s) return; sfeerUI.s = s; $('lagenvak').style.setProperty('--sf', (SFD ? 0 : (L.length + V) * 31) + 'px'); $('sfeerkop').hidden = !L.length && !V; $('sfeer').hidden = !L.length && !V || SFD;
  $('sfeerkop').className = kan && !aan && !V ? 'uit' : ''; $('sfeerkop').innerHTML = ico(SFD ? 'M8 6l4 4-4 4' : 'M6 8l4 4 4-4', SFD ? 'Klap open' : 'Klap dicht', 'skop', 'klap') + '<button class="nm" data-skop="klap"><b>Licht en achtergrond</b></button>' + ico('M10 4v12M4 10h12', 'Nog een versie, om te vergelijken', 'skop', 'bij') + (kan && (!V || SFD) ? ico(OOG[aan ? 0 : 1], aan ? 'Zet licht en achtergrond uit' : 'Zet alles weer aan', 'skop', 'oog') : ''); $('sfeerkop').querySelectorAll('button>.i').forEach(i => i.parentNode.classList.add('ik'));
  const R = L.map(l => { const d = document.createElement('div'); d.className = (l.aan ? '' : 'uit') + (V ? ' kind' : ''); d.innerHTML = `<button class="nm" data-snaar="${l.p}" title="Pas aan bij Licht"><i class="mi">${l.kl ? '' : `<svg class="i" viewBox="0 0 20 20"><path d="${SFI[l.k]}"/></svg>`}</i><b>${l.n}</b><small></small></button>` + (l.bak ? ico(BAK, 'Verwijder', 'sbak', l.k) : '') + (l.oog ? ico(OOG[l.aan ? 0 : 1], l.aan ? 'Zet uit' : 'Zet aan', 'soog', l.k) : '<span class="ik"></span>'); const m = d.querySelector('small'); m.textContent = l.v || ''; m.translate = l.v != EIG.hdri?.n; if (l.kl) d.querySelector('.mi').style.background = l.kl; d.querySelectorAll('button>.i').forEach(i => i.parentNode.classList.add('ik')); return d });
  $('sfeer').replaceChildren(...V ? LGN.flatMap((l, i) => { const nu = i == LGI, oog = nu && (aan || !kan), d = document.createElement('div'); d.className = 'lg' + (nu ? ' kies' : '') + (oog ? '' : ' uit'); d.innerHTML = `<button class="nm" data-lg="${i}" title="Tik om te tonen, dubbeltik voor een andere naam" aria-pressed="${nu}"><b></b></button>` + ico(BAK, 'Verwijder', 'lgbak', i) + ico(OOG[oog ? 0 : 1], oog ? 'Zet uit' : 'Toon deze versie', 'lgoog', i); const b = d.querySelector('b'); b.textContent = l.n; b.translate = vasteNaam(l.n); d.querySelectorAll('button>.i').forEach(i => i.parentNode.classList.add('ik')); return nu ? [d, ...R] : [d] }) : R);
}
async function sfeerZet(k, weg) { // oogje of prullenbak
  const u = DL.uit, aan = weg || !u[k]; if (FX[k]) { if (weg) { DL[k] = ''; delete u[k] } else if (DL[k]) { u[k] = DL[k]; DL[k] = '' } else { DL[k] = u[k]; delete u[k] } return fxNu() }
  if (k == 'gl') { if (weg) { DL.gl = []; delete u.gl } else if (DL.gl.length) { u.gl = DL.gl; DL.gl = [] } else glTerug(); return glNu() }
  if (k == 'schaduw') { $('schaduw').checked = !$('schaduw').checked; vlakken(); return bewaarDecor() }
  if (k == 'look') { const oud = { look: DL.look, hoe: DL.hoe, w: { ...DL.w }, rk: DL.rk }, t = u.look; delete u.look; if (!aan) lookIn(t); else { const w = DL.r.ww; zetLook('gewoon'); DL.r.ww = DL.w.ww = w; DL.rk = '#ffffff'; if (!weg) u.look = oud } return nieuwDecor() }
  if (k == 'licht') { const oud = { h: DL.h, a: DL.a, s: DL.s, f: DL.f }, t = u.licht; delete u.licht; if (!aan) { DL.s = t.s; await zetHdri(t.h); DL.a = t.a; DL.f = t.f && !achterAan(); $('laz').value = t.a; return nieuwDecor() } await zetHdri(''); if (!weg) u.licht = oud; return nieuwDecor() }
  const oud = { d: decorK, f: DL.f, p: DL.p, l: DL.l, su: suAan() ? DL.su : '', m: Object.fromEntries(Object.keys({ ...LANDM, ...STUDM }).map(k => [k, DL[k]])) }, t = u.achter; delete u.achter; if (aan) { DL.f = DL.p = false; DL.su = ''; if (DL.l) zetLand(''); zetDecor(weg ? 'studio' : 'wit'); if (!weg) u.achter = oud; return nieuwDecor() }
  if (t.d.e) zetDecor(0, t.d.e); else zetDecor(t.d.k); DL.su = t.su || ''; if (t.l) zetLand(t.l); Object.assign(DL, t.m); DL.f = t.f && !!hdri; DL.p = t.p && !!EIG.foto; nieuwDecor();
}
async function sfeerAlles() { // het oogje van de hele groep: alles uit om rustig te werken, nog een tik en precies dat staat weer aan. DL.uit.al onthoudt wat, voor terug is het één stap
  if (sfeerAlles.nu) return; sfeerAlles.nu = true; stelKijk(); STEL.stil++; const is = (k, aan) => sfeerL().some(l => l.k == k && l.oog && l.aan == aan);
  try { if (SFV().some(k => is(k, true))) { const al = (DL.uit.al || []).filter(k => is(k, false)); for (const k of SFV()) if (is(k, true)) { await sfeerZet(k); al.push(k) } DL.uit.al = al } else { const al = DL.uit.al?.length ? DL.uit.al : SFV(); for (const k of SFV().reverse()) if (al.includes(k) && is(k, false)) await sfeerZet(k); delete DL.uit.al } } finally { STEL.stil--; sfeerAlles.nu = false; bewaarDecor() }
}
$('sfeerkop').addEventListener('click', e => { const a = e.target.closest('button')?.dataset.skop; if (a == 'oog') sfeerAlles(); else if (a == 'bij') lgNieuw(); else if (a) { SFD = !SFD; LS.set('sfeerdicht', SFD); sfeerUI() } });
$('sfeer').addEventListener('click', e => { const { soog, sbak, snaar, lg, lgoog, lgbak } = e.target.closest('button')?.dataset || {}; if (sfeerAlles.nu || decorStap.nu) return;
  if (lg) { const n = performance.now(), nog = lgTik[0] == lg && n - lgTik[1] < 400; lgTik = [lg, n]; return nog ? lgNoem(+lg) : lgZet(+lg) } if (lgoog) return +lgoog == LGI ? sfeerAlles() : lgZet(+lgoog); if (lgbak) return lgWeg(+lgbak);
  if ((soog || sbak) && DL.uit.al) DL.uit.al = DL.uit.al.filter(k => k != (soog || sbak)); if (soog || sbak) sfeerZet(soog || sbak, !!sbak); else if (snaar) { naarModus('decor'); naarVak(snaar) } });
// ---------- een look: hoe sterk, en zijn eigen schuiven ----------
// DL.w is waar de look naartoe wil, DL.r is wat je ziet: gewoon + (w - gewoon) x hoe sterk
const lookKan = (q, v) => klem(Math.round(v), RV[q][1], RV[q][2]), lookAnders = d => Object.keys(RV).some(q => q != 'ww' && q != 'kw' && Math.round(d.w[q]) != RGEWOON[q]), lookAan = () => lookAnders(DL) || DL.rk.toLowerCase() != '#ffffff', lookNaam = d => d.look ? LOOK[d.look][0] : 'Eigen';
function lookReken() { for (const q in RV) DL.r[q] = q == 'ww' || q == 'kw' ? DL.w[q] : lookKan(q, RGEWOON[q] + (DL.w[q] - RGEWOON[q]) * DL.hoe / 100) }
function zetLook(k) { const w = DL.r.ww; DL.look = k; DL.hoe = 100; DL.w = { ...RGEWOON, ...LOOK[k][1], ww: w }; lookReken() }
function zetR(q, v) { if (q != 'ww' && q != 'kw' && DL.hoe < 5) DL.hoe = 5; DL.w[q] = q == 'ww' || q == 'kw' ? v : RGEWOON[q] + (v - RGEWOON[q]) * 100 / DL.hoe; lookReken() }
function netLook(d) { // ook tekeningen van vroeger, die alleen r kennen
  const g = (v, a, b, s) => v != null && Number.isFinite(+v) ? klem(+v, a, b) : s, r = {}, w = {}; for (const q in RV) { r[q] = g(d?.r?.[q], RV[q][1], RV[q][2], RGEWOON[q]); w[q] = g(d?.w?.[q], -9999, 9999, r[q]) } const past = Object.keys(LOOK).find(k => Object.keys(RV).every(q => q == 'ww' || w[q] == (LOOK[k][1][q] ?? RGEWOON[q])));
  return { look: LOOK[d?.look] ? d.look : past || '', hoe: g(d?.hoe, 0, 200, 100), w, rk: /^#[0-9a-f]{6}$/i.test(d?.rk) ? d.rk : '#ffffff' };
}
function lookIn(d) { const { look, hoe, w, rk } = netLook(d); Object.assign(DL, { look, hoe, w, rk }); lookReken() }
function lookUI() {
  const raak = (k, w) => { if (k == 'hoe') { DL.hoe = w; lookReken() } else zetR(k, w); if (k == 'ww') { clearTimeout(lookUI.t); lookUI.t = setTimeout(nieuwDecor, 120) } else lampen(); bewaarDecor(); lookUI() }; for (const [n, L] of Object.entries(FIJNR)) schuif_($('look' + n), Object.entries(L).map(([k, v]) => [k, v[0], v[1], v[2], DL.r[k]]), raak);
  const E = LOOK[DL.look]?.[2] || []; schuif_($('lookmaat'), [...DL.look != 'gewoon' ? [['hoe', 'Hoe sterk', 0, 200, DL.hoe]] : [], ...E.map(q => [q, RV[q][0], RV[q][1], RV[q][2], DL.r[q]])], raak); const puur = DL.look && DL.hoe == 100 && Object.keys(RV).every(q => q == 'ww' || Math.round(DL.w[q]) == (LOOK[DL.look][1][q] ?? RGEWOON[q])); $('lookterug').disabled = !!puur; $('rlk').value = DL.rk; zet('looks', 'l', DL.look); $('o_look').value = lookNaam(DL);
}
$('looks').innerHTML = Object.entries(LOOK).map(([k, v]) => `<button data-l="${k}">${v[0]}</button>`).join(''); $('looks').onclick = e => { const k = e.target.dataset.l; if (k) { zetLook(k); nieuwDecor() } }; $('lookterug').onclick = () => { zetLook(DL.look || 'gewoon'); nieuwDecor() }; $('lookfx').onchange = e => { DL.fl = e.target.checked; bewaarDecor(); vuil = true }; $('rlk').oninput = e => { DL.rk = e.target.value; lampen(); bewaarDecor() };
// ---------- één tijdlijn voor terug: wat je tekent houdt de werker bij, wat je instelt staat hier ----------
// Elke stap van de werker heeft een nummer dat altijd oploopt. bij = het nummer van de laatste stap toen je iets instelde, zo weet terug wat het laatst kwam.
const STEL = { S: [], R: [], was: '', eig: null, top: 0, max: 0, stil: 0, neer: null, oud: null };
const stelPlek = el => [T.pen, KD.g, PF.sl, el.closest('details')?.dataset.k].join(), isStand = el => !!el.closest('[data-als=decor],[data-k=fx]');
function stelKnop() { $$('[data-doe=terug]').forEach(b => b.disabled = !kanTerug && !STEL.S.length); $$('[data-doe=opnieuw]').forEach(b => b.disabled = !kanOpnieuw && !STEL.R.length) }
function stelBij(x) { STEL.S.push({ bij: STEL.top, ...x }); if (STEL.S.length > 100) STEL.S.shift(); STEL.R.length = 0; stelKnop() }
function stelKijk() { // is er iets aan licht, look, effect of achtergrond veranderd sinds de vorige keer? Dan is dat één stap
  clearTimeout(stelMerk.t); if (STEL.stil || STEL.neer || !klaar) return; const nu = JSON.stringify(decorNu()); if (nu == STEL.was && EIG == STEL.eig) return; if (STEL.was) stelBij({ d: [STEL.was, nu], e: [STEL.eig, EIG] }); STEL.was = nu; STEL.eig = EIG;
}
function stelMerk() { clearTimeout(stelMerk.t); stelMerk.t = setTimeout(stelKijk, 200) }
function stelVast() { STEL.was = JSON.stringify(decorNu()); STEL.eig = EIG } // dit is het nieuwe begin, zonder stap
function stelStand(m) { STEL.top = m.top || 0; if (STEL.top > STEL.max) { STEL.max = STEL.top; STEL.R.length = 0 } if (m.geopend || m.begin) STEL.S.length = STEL.R.length = 0 }
function stelTerug(a) { // geeft waar als de laatste stap een instelling was
  STEL.neer = null; stelKijk(); const [van, naar, i] = a == 'terug' ? [STEL.S, STEL.R, 0] : [STEL.R, STEL.S, 1];
  for (;;) { const x = van[van.length - 1]; if (!x || (i ? x.bij > STEL.top && kanOpnieuw : x.bij < STEL.top && kanTerug)) return false; van.pop(); const el = x.k && document.querySelector(x.k); if (x.k && (!el || stelPlek(el) != x.m)) continue; /* de schuif van een ander penseel */ naar.push(x);
    if (el) { STEL.stil++; el.value = x.w[i]; for (const t of ['input', 'change']) el.dispatchEvent(new Event(t, { bubbles: true })); STEL.stil-- } else { if (EIG != x.e[i]) { EIG = x.e[i]; plaatNr++; hdriTegels() } neemDecor(JSON.parse(x.d[i])) } stelKnop(); return true }
}
const stelOud = e => { const el = e.target; if (el.type == 'range' && !el.closest('dialog')) STEL.oud = { el, w: el.value, n: werk.n } };
for (const t of ['pointerdown', 'keydown']) document.addEventListener(t, e => { if (STEL.neer && STEL.neer != e.target) { STEL.neer = null; stelMerk() } stelOud(e) }, true);
document.addEventListener('input', e => { if (!STEL.stil && /range|color/.test(e.target.type)) STEL.neer = e.target }, true); // nog bezig: pas bij loslaten telt het als één stap
document.addEventListener('pointerup', () => { if (STEL.neer?.type == 'range') { STEL.neer = null; stelMerk() } }, true);
document.addEventListener('change', e => {
  const el = e.target, o = STEL.oud; if (STEL.stil || !/range|color/.test(el.type)) return; STEL.neer = null; if (el.type == 'color' || isStand(el)) return stelMerk(); if (o?.el != el || o.w == el.value) return;
  const x = { k: el.id ? '#' + el.id : `#${el.closest('[id]').id} [data-k="${el.dataset.k}"]`, w: [o.w, el.value], m: stelPlek(el) }; STEL.oud = { el, w: el.value, n: werk.n }; setTimeout(() => { if (werk.n == o.n) stelBij(x) }, 350); // ging er werk naar de werker, dan is die schuif daar al een stap
}, true);
// ---------- tik op het getal naast een schuif en typ het zelf ----------
document.addEventListener('click', e => {
  const uit = e.target.closest('label.s output'), r = uit?.parentNode.querySelector('input[type=range]'); if (!r || r.disabled) return; e.preventDefault(); if (uit.isContentEditable) return; const was = uit.textContent; let af = false;
  uit.contentEditable = 'true'; uit.inputMode = 'decimal'; uit.focus(); getSelection().selectAllChildren(uit); STEL.oud = { el: r, w: r.value, n: werk.n };
  const stop = goed => { if (af) return; af = true; uit.contentEditable = 'false'; uit.onkeydown = uit.onblur = null; getSelection().removeAllRanges(); const v = parseFloat(uit.textContent.replace(',', '.')); uit.textContent = was; if (!goed || !Number.isFinite(v)) return; STEL.oud = { el: r, w: r.value, n: werk.n }; zetR_(r, v); for (const t of ['input', 'change']) r.dispatchEvent(new Event(t, { bubbles: true })) }; // de schuif houdt het zelf binnen zijn grenzen
  uit.onblur = () => stop(true); uit.onkeydown = k => { k.stopPropagation(); if (k.key == 'Enter') { k.preventDefault(); stop(true); uit.blur() } else if (k.key == 'Escape') { k.preventDefault(); stop(false); uit.blur() } };
});

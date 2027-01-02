
// ---------- houdingen: kies hoe je figuur staat, zit of springt ----------
// Richtingen zijn [naar buiten, omhoog, naar je toe]. arm en been: 1 = rechts op je scherm, -1 = links. Staat er maar één, dan doet de andere kant hetzelfde.
// u = bovenarm of dijbeen, v = onderarm of scheenbeen. naar = de hand komt op die plek uit, grond = ze steunt op de vloer, knie = ze ligt op een knie. lijf, heup, romp en hoofd zijn draaien in graden: knikken, opzij kijken, scheef
const HANG = { u: [.4, -1, .06], v: [.24, -1, .2] }, HOUDING = {
  zwaai: ['Zwaaien', { arm: { 1: { u: [1, .3, .15], v: [.35, 1, .15] }, [-1]: HANG }, hoofd: [0, 0, 8], romp: [0, 0, 3] }],
  hoera: ['Hoera', { arm: { 1: { u: [.8, .75, .05], v: [.35, 1, .05] } }, been: { 1: { u: [.42, -1, 0], v: [.3, -1, 0] } }, hoofd: [-8] }],
  heup: ['Handen in de zij', { arm: { 1: { naar: [.29, -.27, .13], pool: [1, 0, -.35] } }, been: { 1: { u: [.34, -1, 0], v: [.26, -1, 0] } } }],
  denken: ['Nadenken', { arm: { 1: { naar: [.13, .16, .4], pool: [.6, -1, 0] }, [-1]: { naar: [-.12, -.14, .33], pool: [1, -.5, 0] } }, hoofd: [4, 0, -9] }],
  kruis: ['Armen over elkaar', { arm: { 1: { naar: [-.15, -.04, .37], pool: [1, -.4, .1] }, [-1]: { naar: [-.16, -.13, .33], pool: [1, -.4, .1] } }, romp: [-3], hoofd: [3] }],
  wijs: ['Wijzen', { arm: { 1: { u: [.75, .12, .8], v: [.7, .22, .85] }, [-1]: { naar: [.29, -.27, .13], pool: [1, 0, -.35] } }, romp: [0, 14], hoofd: [0, 12] }],
  vuist: ['Vuist in de lucht', { arm: { 1: { u: [1, .55, .05], v: [.3, 1, .05] }, [-1]: { naar: [.29, -.27, .13], pool: [1, 0, -.35] } }, been: { 1: { u: [.4, -1, .1], v: [.3, -1, 0] } }, hoofd: [-10, 10] }],
  geef: ['Iets aanbieden', { arm: { 1: { u: [.3, -.6, .75], v: [.12, .12, 1] } }, romp: [4], hoofd: [4] }],
  sip: ['Verdrietig', { arm: { 1: { u: [.22, -1, .3], v: [.02, -1, .32] } }, been: { 1: { u: [.12, -1, .04], v: [.12, -1, -.02], teen: -14 } }, romp: [16], hoofd: [20] }],
  loop: ['Lopen', { arm: { 1: { u: [.35, -1, -.55], v: [.2, -1, .05] }, [-1]: { u: [.35, -1, .55], v: [.1, -.5, .9] } }, been: { 1: { u: [.12, -1, .6], v: [.1, -1, .22], voet: 'plat' }, [-1]: { u: [.12, -1, -.35], v: [.1, -.8, -.75], voet: 5 } }, romp: [5, 6], hoofd: [-3, -6], beide: 1 }],
  ren: ['Rennen', { arm: { 1: { u: [.4, -.6, -.75], v: [.25, -.35, .9] }, [-1]: { u: [.35, -.5, .75], v: [.05, .85, .6] } }, been: { 1: { u: [.12, -.3, 1], v: [.1, -1, -.15], voet: 0 }, [-1]: { u: [.12, -.85, -.75], v: [.1, -.12, -1] } }, heup: [12], romp: [14, 10], hoofd: [-16, -10] }],
  sluip: ['Sluipen', { arm: { 1: { u: [.45, -.55, .6], v: [.1, .55, .75] }, [-1]: { u: [.45, -.75, .5], v: [.1, .3, .95] } }, been: { 1: { u: [.25, -.45, 1], v: [.1, -1, -.25], voet: 'plat' }, [-1]: { u: [.2, -1, .05], v: [.1, -.75, -.85], voet: 5 } }, romp: [24], hoofd: [-14], beide: 1 }],
  uitval: ['Grote stap opzij', { arm: { 1: { u: [1, .2, .1], v: [1, .5, .2] }, [-1]: { u: [.9, -.45, .35], v: [.35, .3, .9] } }, been: { 1: { u: [.95, -.65, .15], v: [1, -.75, .05], voet: 'plat', teen: 30 }, [-1]: { u: [.85, -.42, .6], v: [-.1, -1, -.12], voet: 'plat', teen: 25 } }, romp: [6, 0, -14], hoofd: [0, -8, 10], beide: 1 }],
  spring: ['Springen', { arm: { 1: { u: [.85, .6, .1], v: [.5, 1, .1] } }, been: { 1: { u: [.45, -.7, .55], v: [.25, -.5, -.95] } }, hoofd: [-10], op: .3 }],
  dans: ['Dansen', { arm: { 1: { u: [1, .45, .1], v: [.3, 1, .2] }, [-1]: { u: [1, -.15, .2], v: [.75, -.7, .2] } }, been: { 1: { u: [1, -.75, .25], v: [.75, -1, .1], voet: 'mee' }, [-1]: { u: [.2, -1, .28], v: [.05, -1, -.3], voet: 'plat' } }, heup: [0, 0, -6], romp: [0, 0, 14], hoofd: [0, 0, 6], beide: 1 }],
  zit: ['Zitten op de grond', { arm: { 1: { grond: [.16, -.1] } }, been: { 1: { u: [.32, -.02, 1], v: [.2, -.06, 1] } }, romp: [-8], hoofd: [6], rok: 1 }],
  zithand: ['Leunen op een hand', { arm: { 1: { knie: 1 }, [-1]: { grond: [.24, -.2] } }, been: { 1: { u: [.42, .72, .85], v: [.08, -1, .42], voet: 'plat' }, [-1]: { u: [.75, -.03, .8], v: [-.75, -.05, .7] } }, romp: [-12, 0, 8], hoofd: [6, 8, -8], rok: 1 }],
  kleer: ['Kleermakerszit', { arm: { 1: { knie: 1 } }, been: { 1: { u: [1, .06, .5], v: [-.62, -.2, .8], voet: 'plat', teen: 14 } }, hoofd: [2], rok: 1 }],
  stoel: ['Zitten op een stoel', { arm: { 1: { knie: 1 } }, been: { 1: { u: [.16, 0, 1], v: [.04, -1, .04], voet: 'plat' } }, romp: [-3], rok: 1 }],
  schouder: ['Op iemands schouders', { arm: { 1: { u: [.9, .55, .2], v: [.4, 1, .1] }, [-1]: { u: [.35, -.5, .85], v: [.1, -.35, 1] } }, been: { 1: { u: [.45, -.28, 1], v: [-.02, -1, .12], voet: 12 } }, romp: [4], rok: 1 }],
  hurk: ['Hurken', { arm: { 1: { knie: 1 } }, been: { 1: { u: [.62, .12, .9], v: [.02, -1, -.32], voet: 'plat' } }, romp: [14], hoofd: [-8], rok: 1 }],
  kniel: ['Op een knie', { arm: { 1: { knie: 1 }, [-1]: HANG }, been: { 1: { u: [.18, -.04, 1], v: [.02, -1, .02], voet: 'plat' }, [-1]: { u: [.08, -1, -.04], v: [.04, -.04, -1], voet: 75 } }, romp: [6], rok: 1, beide: 1 }],
  vlieg: ['Vliegen', { arm: { 1: { u: [.3, 1, .15], v: [.1, 1, .1] }, [-1]: { u: [.35, -1, -.1], v: [.2, -1, .1] } }, been: { 1: { u: [.14, -1, 0], v: [.1, -1, -.12], voet: 60 }, [-1]: { u: [.12, -1, .28], v: [.1, -.7, -.75], voet: 50 } }, lijf: [58, 0, 0], hoofd: [-42], op: .35 }],
  vrij: ['Zelf gezet', {}], // rechtop, en van daar trek je zelf aan de punten
  lig: ['Liggen', { arm: { 1: { u: [1, .35, 0], v: [.2, 1, -.1] } }, been: { 1: { u: [.25, -1, .12], v: [.12, -1, -.1] }, [-1]: { u: [.3, -.55, .9], v: [.1, -1, -.6] } }, lijf: [-86], hoofd: [8] }],
};
// <scherm>
const HSOORT = { ...KITS }; for (const k in BIB) if (BIB[k][3] == 'gezicht') HSOORT[k] = 'gez'; else if (eindK(k)) HSOORT[k] = 'eind';
const HOUDR = [['m', 'Hoe ver', 0, 130, 100], ['dr', 'Hoofd draaien', -70, 70, 0], ['kn', 'Hoofd knikken', -45, 45, 0], ['sc', 'Hoofd scheef', -35, 35, 0]];
const popJ = { arm: Object.fromEntries([1, -1].map(k => [k, { S: [.18 * k, .1, 0], E: [.34 * k, -.12, .03], H: [.4 * k, -.4, .09] }])), been: Object.fromEntries([1, -1].map(k => [k, { S: [.13 * k, -.34, 0], E: [.165 * k, -.67, 0], H: [.2 * k, -1, 0] }])) };
function popTek(z, hd) { // een klein mannetje in deze houding, getekend uit dezelfde getallen als je figuur
  const B = skelet(popJ, z || {}, hd), voet = Math.min(...[1, -1].flatMap(k => [stP(B['been' + k].a, [.13 * k, -.42, 0]), stP(B['been' + k].b, popJ.been[k].E), stP(B['been' + k].c, [.2 * k, -1.08, 0])].map(p => p[1]))); B.armen(voet);
  const plat = ([x, y, z]) => [x * .88 - z * .47, -y + z * .2 + x * .1], lijn = (P, d, w) => ({ d, s: `<path d="M${P.map(p => plat(p).map(v => v.toFixed(3)).join(' ')).join('L')}" stroke-width="${w}"/>` }), L = [lijn([stP(B.bekken, [0, -.32, 0]), stP(B.romp, [0, .1, 0])], 0, .3)], K = stP(B.hoofd, [0, .55, 0]);
  for (const k of [1, -1]) { const a = B['arm' + k], b = B['been' + k], j = popJ.arm[k], q = popJ.been[k], ver = -k * .3 /* deze kant ligt verder weg */; L.push(lijn([stP(a.a, j.S), stP(a.a, j.E), a.H], ver, .13), lijn([stP(b.a, q.S), stP(b.a, q.E), b.H, stP(b.c, [.2 * k, -1.03, .16])], ver * .9, .16)) }
  const [x, y] = plat(K), M = L.sort((a, b) => a.d - b.d).map(l => l.d < -.1 ? `<g class="ver">${l.s}</g>` : l.s).join(''), P = [K, ...[1, -1].flatMap(k => [B['arm' + k].H, stP(B['arm' + k].a, popJ.arm[k].E), stP(B['been' + k].a, popJ.been[k].E), stP(B['been' + k].c, [.2 * k, -1.05, .1])])].map(plat), lo = [0, 1].map(a => Math.min((a ? y : x) - .27, ...P.map(p => p[a] - .1))), hi = [0, 1].map(a => Math.max(...P.map(p => p[a] + .1), a ? -9 : x + .27)), m = Math.max(1.75, hi[0] - lo[0], hi[1] - lo[1]);
  return `<svg class="pop" viewBox="${[(lo[0] + hi[0] - m) / 2, hi[1] - m, m, m].map(v => v.toFixed(3)).join(' ')}" aria-hidden="true">${M}<circle cx="${x.toFixed(3)}" cy="${y.toFixed(3)}" r=".27"/></svg>`;
}
const houdZ = hd => hd && (hd.z ? netHouding(hd.z) : HOUDING[hd.k]?.[1]); // hd.z = wat je er zelf van maakte
const houdVraag = (vs, oud) => { // wat de werker nodig heeft om het figuur rechtop terug te vinden
  const F = kitFig().R.filter(r => r.vs == vs && KITS[r.nm]), orde = 'trui broek schoenen hoofd armen', N = [...new Map(F.map(r => [r.nm, r])).values()].filter(r => orde.includes(KITS[r.nm])).sort((a, b) => orde.indexOf(KITS[a.nm]) - orde.indexOf(KITS[b.nm]));
  return { vs, soort: HSOORT, ref: N.map(r => { const o = BIB[r.nm][2](r.rg || {})[0]; return { nm: r.nm, sn: o.sn, P: o.pts, r: o.set.size } }), oud: houdZ(oud) && { z: houdZ(oud), hd: oud } } };
let HB = 0; const houdStuur = async (vs, hd) => { // zet dit figuur in een houding, of rechtop als hd leeg is
  const F = kitFig().R.filter(r => r.vs == vs && KITS[r.nm]), oud = F.find(r => r.hd)?.hd; if (!F.length || !hd && !oud) return; werk({ t: 'houding', ...houdVraag(vs, oud), z: houdZ(hd), hd, beurt: HB || 'houd' + ++popNr }); await vraag('einden', { kant: KT }) };
const houdLos = hd => !!hd && (hd.k != 'vrij' || !!hd.z?.arm), houdWissel = hd => { const { F, H, hd: nu } = kitFig(), trui = F.find(r => KITS[r.nm] == 'trui')?.nm; return !!trui && (ZAKARM.test(trui) || !!KIT[trui][3]) && houdLos(hd) != (nu ? houdLos(nu) : !!H.los) }; // moeten de handen uit de zak, of er weer in?
async function inHouding(fn, beurt) { // iets wisselen aan een figuur dat zit: het staat even recht, krijgt het nieuwe stuk, en gaat weer zitten. Met één keer terug is alles weer zoals het was
  const { een, hd } = HB ? {} : kitFig(); if (!hd) return fn(); HB = beurt || 'houd' + ++popNr; const nood = setTimeout(() => { HOUD = 0 }, 9000); HOUD = 1; try { await houdStuur(een.vs); return await fn() } finally { await vraag('einden', { kant: KT }); await houdStuur(een.vs, hd); HB = 0; clearTimeout(nood); HOUD = 0; vuil = true }
}
async function zetHouding(hd) { // hd = { k: welke houding, m, dr, kn, sc: de schuiven, om: andersom }, of niets voor rechtop
  const { een, F } = kitFig(); if (!een) return; const trui = F.find(r => KITS[r.nm] == 'trui')?.nm, zak = houdWissel(hd), nood = setTimeout(() => { HOUD = 0 }, 9000); HB = 'houd' + ++popNr; HOUD = zak ? 1 : 0;
  try { if (zak) { await houdStuur(een.vs); const nu = kitFig(), wil = houdLos(hd); if (!!nu.H.los != wil) { const { los, ...h } = nu.H; await zetKit_(trui, { H: wil ? { ...h, los: 1 } : h, beurt: HB }); await vraag('einden', { kant: KT }) } } /* handen uit de zak, of er weer in */ await houdStuur(een.vs, hd) } finally { HB = 0; clearTimeout(nood); HOUD = 0; vuil = true; hernieuw() }
}
let HWIL = null, HBEZIG = 0; async function houdZet(hd) { HWIL = { hd }; houdUI(); mhUI(); if (HBEZIG) return; HBEZIG = 1; try { while (HWIL && !HWIL.af) { const nu = HWIL; nu.af = 1; await zetHouding(nu.hd) } } finally { HBEZIG = 0; HWIL = null; HP.sig = ''; houdUI(); hpUI(); mhUI() } } // schuif je door, dan telt alleen de laatste stand
$('houds').innerHTML = [['', ['Rechtop']], ...Object.entries(HOUDING).filter(([k]) => k != 'vrij')].map(([k, [n, z]]) => `<button data-h="${k}">${popTek(z, {})}${n}</button>`).join('');
function houdUI() {
  const vak = $('houdvak'); $('houdleeg').hidden = true; if (T.modus != 'houding') return void (vak.hidden = true); const { een, F, hd: nu } = kitFig(); vak.hidden = !een || !F.some(r => /^(trui|broek|armen)$/.test(KITS[r.nm])); $('houdleeg').hidden = !vak.hidden; if (vak.hidden) return; const hd = HWIL ? HWIL.hd : nu;
  $('o_houding').value = hd && HOUDING[hd.k] ? HOUDING[hd.k][0] + (hd.z && hd.k != 'vrij' ? ', aangepast' : '') : ''; zet('houds', 'h', hd?.z ? '-' : hd?.k || ''); $('houdm').hidden = $('houdoml').hidden = !hd; if (hd) { schuif_($('houdm'), HOUDR.map(([k, n, a, z, v]) => [k, n, a, z, hd[k] ?? v]), (k, v) => { houdUI.wil = { ...houdUI.wil || hd, [k]: v }; const b = $('houds').querySelector('[aria-pressed=true]'); if (b) b.firstElementChild.outerHTML = popTek(HOUDING[hd.k][1], houdUI.wil) }); $('houdom').checked = !!hd.om }
  $('houds').querySelectorAll('button').forEach(b => { const h = b.dataset.h, s = h && h == hd?.k && !hd.z ? JSON.stringify(hd) : ''; if ((b.dataset.s || '') != s) { b.dataset.s = s; b.firstElementChild.outerHTML = popTek(HOUDING[h]?.[1], s ? hd : {}) } });
}
$('houdm').onchange = () => { const w = houdUI.wil; houdUI.wil = null; if (w) houdZet(w) }; $('houdom').onchange = e => { const hd = HWIL ? HWIL.hd : kitFig().hd; if (hd) houdZet({ ...hd, om: e.target.checked ? 1 : 0 }) };
$('houdkies').onclick = () => { toonBib('Personages'); naarModus('vormen') }; groep('houds', 'h', k => { const hd = HWIL ? HWIL.hd : kitFig().hd; const { z, ...r } = hd || {}; houdZet(k ? { ...r, k } : null) });

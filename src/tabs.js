// ---------- tabs in het paneel ----------
// Elk gereedschap toont een paar tabs in plaats van één lange kolom. Per tab de secties (data-k) die erbij horen.
// Een sectie die hier niet staat, blijft bij elke tab in beeld.
const TABS = {
  teken: { Penseel: 'klei pen kleur streek', Vorm: 'vorm stapel diepte', Extra: 'creatief oppervlak fijn', Vel: 'spiegel detail licht' },
  vormen: { Vormen: 'klei regel oogstreep gloeien bib', Materiaal: 'pen kleur', Houding: 'houding', Vel: 'spiegel detail licht' },
  tekst: { Woord: 'klei woord stijl', Letters: 'font warp vervorm erbij', Kleur: 'pen kleur', Vel: 'detail licht' },
  foto: { Foto: 'pf1 pflijn pf2 pf3', Vel: 'spiegel' },
  schik: { Aanpassen: 'regel oogstreep gloeien deel warpd', Houding: 'houding', Combineer: 'samen vast herhaal', Materiaal: 'pen kleur streek creatief oppervlak', Vel: 'spiegel detail licht' },
  kneed: { Gereedschap: 'gerei', Vel: 'spiegel detail licht' },
  kleur: { Verf: 'verfin pen kleur streek', Materiaal: 'laagmat', Vel: 'spiegel' },
  decor: { Licht: 'hdri fijnlicht', Achtergrond: 'achtergrond camera', Look: 'look korrel materiaal', Effecten: 'fx ster' },
};
// <scherm>
const VAKKEN = $$('#paneel>[data-k]'), tabM = () => T.verf && T.modus == 'teken' ? 'kleur' : T.modus, tabVan = k => Object.keys(TABS[tabM()] || {}).find(n => TABS[tabM()][n].split(' ').includes(k)), TAB = LS.get('tabs', {});
function tabUI() { // een tab zonder iets erin toon ik niet, en met maar één tab over is er geen rij nodig
  const m = tabM(), vol = Object.keys(TABS[m] || {}).filter(n => VAKKEN.some(d => !d.hidden && tabVan(d.dataset.k) == n)), nu = vol.includes(TAB[m]) ? TAB[m] : vol[0];
  for (const d of VAKKEN) { const n = tabVan(d.dataset.k); d.classList.toggle('tabuit', !!n && n != nu); if (d.classList.contains('kopweg')) d.open = true /* de tab zelf is hier het kopje */ } $('vaktabs').hidden = vol.length < 2;
  const s = vol.join(); if (tabUI.s != s) { tabUI.s = s; $('vaktabs').innerHTML = vol.map(n => `<button data-n="${n}">${n}</button>`).join('') } zet('vaktabs', 'n', nu);
}
function naarVak(k) { const n = tabVan(k), d = VAKKEN.find(d => d.dataset.k == k); if (n) { TAB[tabM()] = n; hernieuw() } d.open = true; d.scrollIntoView({ block: 'start' }) } // toon één sectie, op welke tab ze ook staat
groep('vaktabs', 'n', n => { TAB[tabM()] = n; LS.set('tabs', TAB); $('paneel').scrollTop = 0; hernieuw() });

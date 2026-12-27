// ---------- inkleuren ----------
// De vorm staat vast, alleen haar huid verandert. T.verf = vul, kwast, spuit of gom. Verder werkt het als tekenen, dus ook in 3D en met de spiegel.
const VERF = {
  vul: ['Vul', 'M4 10 10 4l6 6-6 6zM4 10h12M17.500 13.500c1 1.500 1.500 2.200 1.500 3a1.500 1.500 0 0 1-3 0c0-.8.500-1.500 1.500-3z', 'Tik op je vorm. Ze krijgt de kleur die je hieronder kiest.'],
  kwast: ['Kwast', 'M12 8 17 3M4 16c0-3 1.500-5 4-5l2 2c0 2.500-2 4-6 3zM8 11l3-4 3 3-4 3', 'Schilder over je vorm. Elk penseel werkt, ook met een patroon.'],
  spuit: ['Spuitbus', 'M6 8h6v9H6zM7.500 8V5h3v3M14 4h.1M16.500 3h.1M16.500 5.500h.1M14 6.500h.1', 'Zachte randen, zoals met een airbrush.'],
  gom: ['Gom', 'M8 16 3.500 11.500a1.500 1.500 0 0 1 0-2.100l6-6a1.500 1.500 0 0 1 2.100 0l5 5a1.500 1.500 0 0 1 0 2.100L12 16zM6.500 6.500l7 7M6 16h11', 'Veegt de verf weg. Wat eronder zat komt terug.'],
}, VULW = { stuk: 'Alleen het stuk dat je aantikt, zoals een oor of een arm. Een woord is één stuk.', deel: 'Het hele deel in één keer.', alles: 'Je hele tekening in één keer.' };
let verfOud = null, verfPen = 'rondlijn'; const gomt = () => T.gom || T.verf == 'gom';
function zetVerf(v) { // naar het inkleuren en terug. De pen waarmee je tekent en de pen waarmee je verft staan los van elkaar
  v ||= ''; if (v == T.verf) return; stopPunten(); zetGom(false); pipet = false; if (v && !T.verf) { verfOud = [T.vorm, T.vul, T.pen]; T.vorm = 'vrij'; T.vul = 'lijn'; T.pen = verfPen } else if (!v) { if (!BR[T.pen].spuit) verfPen = T.pen; [T.vorm, T.vul, T.pen] = verfOud }
  if (v == 'spuit' && !BR[T.pen].spuit) { verfPen = T.pen; T.pen = 'spuit' } else if ((v == 'vul' || v == 'kwast') && BR[T.pen].spuit) T.pen = verfPen; if (v && v != 'gom') T.verfT = v; T.verf = v;
}
const verfPen_ = p => { if (T.verf) T.verf = T.verfT = BR[p].spuit ? 'spuit' : T.verf == 'vul' ? 'vul' : 'kwast' }; // kies je een spuitbus uit de lijst, dan spuit je
function verfStreek(s) { if (s.d3.laag == null) { const h = s.pts.reduce((h, q) => h || raak3(s.d3, q[0], q[1]), null); if (!h) return null; s.d3.laag = h.laag; s.d3.hit.clear() } const g = T.verf == 'gom', pen = g ? 'rondlijn' : T.pen; return opHuid({ pen, vul: 'lijn', vorm: 'vrij', stapel: 'verf', pts: s.recht ? [s.pts[0], s.pts[s.pts.length - 1]] : s.pts, dicht: false, vast: false, laag: s.d3.laag, set: g ? { ...NEUTRAAL, ...BR.rondlijn.set, size: GOM.size } : { ...T.set[pen] }, klei: g ? 1 : undefined, houd: T.houd && !g ? 1 : undefined, kleur: T.kleur[pen], kleur2: T.kleur2[pen], seed: s.seed, stempel: T.stempel }, s.d3) }
function vulHier(h) { const p = T.pen; werk({ t: 'vul', w: h.p, wat: T.vulw, pen: p, kleur: T.kleur[p], kleur2: T.kleur2[p], set: T.set[p], houd: T.houd, weg: verborgen() }) }
function verfUI() {
  const v = T.verf; $('klei').checked = T.klei; $('naarkleur').hidden ||= !T.klei || !delen.length; $('snelkl').hidden = T.klei && !v; if (T.klei && !v && (T.modus == 'teken' || T.modus == 'tekst' && !(B && isGewoon(B)))) $('kleurvak').hidden = true; if (!v) return; zet('verft', 'v', v); zet('vulw', 'w', T.vulw); zet('vulm', 'h', T.houd ? 1 : 0); $('vulm').hidden = v != 'vul' && v != 'kwast'; $('verfuit').textContent = v == 'vul' ? VULW[T.vulw] + (T.houd ? ' Het materiaal blijft.' : ' Het krijgt de kleur en het materiaal dat je hieronder kiest.') : VERF[v][2] + (v == 'kwast' && T.houd ? ' Het materiaal eronder blijft.' : ''); $('vulw').hidden = v != 'vul'; $('penkop').textContent = v == 'kwast' ? 'Penseel' : 'Materiaal'; for (const k of ['penvak', 'kleurvak']) $(k).hidden ||= v == 'gom'; $('penvak').hidden ||= v == 'vul' && T.houd; $('streekvak').hidden = v != 'kwast' && v != 'spuit';
}
$('verft').innerHTML = Object.entries(VERF).map(([k, [n, d]]) => `<button data-v="${k}"><svg class="i" viewBox="0 0 20 20"><path d="${d}"/></svg>${n}</button>`).join(''); groep('verft', 'v', v => { zetVerf(v); hernieuw() }); groep('vulw', 'w', w => { T.vulw = w; hernieuw() }); groep('vulm', 'h', h => { T.houd = h == '1'; bewaarInst(); hernieuw() }); $('naarkleur').onclick = () => naarModus('kleur');
$('klei').onchange = e => { T.klei = e.target.checked; bewaarInst(); hernieuw() };

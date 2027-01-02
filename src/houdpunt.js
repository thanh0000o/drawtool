// ---------- punten op je figuur: trek aan een hand, een voet of het hoofd ----------
// Zolang de stap Houding open staat, zie je de botten van je figuur met punten erop. Slepen toont meteen een snelle kopie die meebuigt, en bij het loslaten rekent de werker het netjes uit.
const HP = { wie: null, f: null, sig: '', nr: 0, sleep: null, wijs: null, tik: null, M: null }; // wie = het figuur dat je in de stap Houding aantikte. f = het figuur: zijn rechte lijnen, zijn houding en waar de punten zitten. M = de netten die nu meebuigen
const HPN = { neus: 'Hoofd', borst: 'Borst', heup: 'Heupen', hand: 'Hand', elleboog: 'Elleboog', voet: 'Voet', knie: 'Knie' }, hpNaam = p => HPN[p.replace(/-?1$/, '')], hpGroot = p => /neus|hand|voet/.test(p);
const hpAan = () => klaar && T.modus == 'houding' && !$('houdvak').hidden;
function hpUI() {
  if (!hpAan()) { HP.sig = ''; HP.f = null; if (HP.sleep) hpStop(); return hpTeken() } if (HBEZIG || HP.sleep) return; const { een, hd } = kitFig(), sig = JSON.stringify([een.vs, hd || 0, zichtbaar().map(p => p.id), werk.n]); if (sig == HP.sig) return hpTeken(); HP.sig = sig; const nr = ++HP.nr, H = houdVraag(een.vs, hd);
  vraag('geraamte', { H }).then(d => { if (nr != HP.nr || !hpAan()) return; if (!d) { HP.f = null; return hpTeken() } const z = houdZ(hd) || {}, h = hd || {}; HP.f = { vs: een.vs, ...d, z, hd: h, st: zetOp(d.E, z, h, HSOORT) }; HP.f.net = HP.f.st; HP.M = null; hpTeken() });
}
const hpWaar = () => { const P = houdPunten(HP.f.st), uit = {}; for (const k in P) uit[k] = naarScherm(stP(HP.f.G0, P[k])); return uit };
function hpTeken() {
  const el = $('hpn'); if (!HP.f) return el.firstChild && el.replaceChildren(); zetCam(); const P = hpWaar(), n = v => v.toFixed(1), nu = HP.sleep?.punt || HP.wijs, L = [['heup', 'borst'], ['borst', 'neus']]; for (const k of [1, -1]) { if (P['hand' + k]) L.push(['borst', 'schouder' + k, 'elleboog' + k, 'pols' + k, 'hand' + k]); if (P['voet' + k]) L.push(['heup', 'lies' + k, 'knie' + k, 'enkel' + k, 'voet' + k]) }
  const d = L.map(r => 'M' + r.map(k => P[k].map(n).join(' ')).join('L')).join(''); let s = `<path d="${d}" stroke="#fff" stroke-width="4.5"/><path d="${d}" stroke="#111" stroke-width="1.3"/>`; for (const k in P) if (hpNaam(k)) { const [x, y] = P[k].map(n), r = (hpGroot(k) ? 7 : 5) + (k == nu ? 2 : 0); s += `<circle cx="${x}" cy="${y}" r="${r + 1.6}" fill="#fff" stroke="none"/><circle cx="${x}" cy="${y}" r="${r}" fill="${k == nu ? '#111' : '#fff'}" stroke="#111" stroke-width="1.5"/>` }
  if (nu && P[nu]) s += `<text x="${n(P[nu][0] + 16)}" y="${n(P[nu][1] + 4)}">${hpNaam(nu)}</text>`; el.innerHTML = s;
}
function hpBij(e) { // het punt onder je vinger of muis. Liggen er twee op elkaar, dan wint de hand, de voet of het hoofd
  if (!HP.f || HBEZIG && !HP.f.af) return null; const r = doek.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, P = hpWaar(), max = e.pointerType == 'touch' ? 26 : 15; let b = null, m = max; for (const k in P) if (hpNaam(k)) { const d = Math.hypot(P[k][0] - x, P[k][1] - y); if (d < max && d - (hpGroot(k) ? 5 : 0) < m) { m = d - (hpGroot(k) ? 5 : 0); b = k } } return b;
}
function hpWijs(e) { if (e.buttons || e.pointerType == 'touch' || HP.sleep) return; const k = hpBij(e); if (k == HP.wijs) return; HP.wijs = k; if (k) doek.style.cursor = 'move'; else hernieuwWijzer(); hpTeken() }
const hpDoel = e => { const s = HP.sleep, D = kijk3(), q = plek(e); return { T: plus3(stP(HP.f.G, vlakPunt(D, ...q, s.w, D.as[2])), s.af), N: hpRicht(D.as[2]) } }, plus3 = (a, b) => a.map((v, i) => v + b[i]), hpRicht = v => { const G = HP.f.G, a = [0, 1, 2].map(i => G[0][i] * v[0] + G[1][i] * v[1] + G[2][i] * v[2]), l = Math.hypot(...a) || 1; return a.map(k => k / l) };
function hpPak(e) { // geeft waar als je een punt vastpakt
  const punt = hpBij(e); if (!punt) return false; const f = HP.f, w = stP(f.G0, houdPunten(f.st)[punt]); HP.sleep = { wijzer: e.pointerId, punt, x: e.clientX, y: e.clientY, w, af: [0, 0, 0], van: { st: f.st, ...losHouding(f.st, f.z, f.hd) } }; const T = hpDoel(e).T, p = houdPunten(f.st)[punt]; HP.sleep.af = p.map((v, i) => v - T[i]); hpTeken(); return true;
}
function hpTik(e) { // tik op een ander figuur, dan krijgt dat de punten
  const q = plek(e), p = doel3 > .5 ? delen.find(p => p.id == raak3(kijk3(), ...q)?.deel) : deelOp(q), r = p && lijnenIn(p).find(r => KITS[r.nm] && r.vs != null); if (r && r.vs != kitFig().een?.vs) { HP.wie = r.vs; hernieuw() }
}
function hpTrek(e) {
  const s = HP.sleep, f = HP.f; if (!s.los && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 4) return; s.los = true; s.e = { clientX: e.clientX, clientY: e.clientY }; if (s.wacht) return; s.wacht = requestAnimationFrame(() => { s.wacht = 0; if (HP.sleep != s) return; hpReken(s, f) }); // hoogstens één keer per beeld
}
function hpReken(s, f) { const { T, N } = hpDoel(s.e), n = trekHouding(s.van, s.punt, T, N); f.z = n.z; f.hd = n.hd; f.st = zetOp(f.E, n.z, n.hd, HSOORT); hpBuig(); hpTeken() }
function hpLos(e) {
  const s = HP.sleep, f = HP.f; if (!s) return; if (s.wacht) { cancelAnimationFrame(s.wacht); if (s.los) hpReken(s, f) } HP.sleep = null; HP.wijs = null; if (e.type == 'pointercancel') return hpStop(); let n = f;
  if (!s.los) { const t = performance.now(), T = HP.tik; HP.tik = { punt: s.punt, t }; if (T?.punt != s.punt || t - T.t > 380) return hpTeken(); HP.tik = null; n = puntTerug(s.van, HOUDING[f.hd.k]?.[1] || {}, s.punt); f.st = zetOp(f.E, n.z, n.hd, HSOORT); f.z = n.z; f.hd = n.hd; hpBuig() } // dubbeltik zet dit stuk terug
  hernieuwWijzer(); const { z: _, ...h } = f.hd, uit = { ...h, k: h.k || 'vrij', z: f.z }; f.af = !houdWissel(uit); hpTeken(); houdZet(uit);
}
function hpNa(m) { // de werker is klaar terwijl je alweer sleept: de kopie hangt voortaan aan het nieuwe net
  const f = HP.f; if (!f || !HP.sleep && !HBEZIG) return; const W = new Map(m.paren || []), hd = kitFig().hd; f.ids = [...new Set([...f.ids.map(i => W.get(i) ?? i), ...delen.filter(p => lijnenIn(p).some(r => r.vs == f.vs)).map(p => p.id)])]; f.net = zetOp(f.E, houdZ(hd) || {}, hd || {}, HSOORT);
}
function hpStop() { HP.sleep = null; HP.sig = ''; hpRecht(); if (hpAan()) hpUI(); else hpTeken() } // toch niet: alles staat weer zoals het was
// ---------- de snelle kopie ----------
function hpHang() { // hang elk puntje van het figuur aan zijn botten. Dat gebeurt één keer per figuur, bij de eerste beweging
  const f = HP.f, sc = Math.hypot(...f.G[0]) ? 1 / Math.hypot(...f.G[0]) : 1, { F, V } = botPunten(f.E, f.net, sc), L = []; for (const id of f.ids) { const G = deelG.get(id); if (!G || !V.length) continue; const off = G.position.toArray(), M = stM(f.G, [[1, 0, 0], [0, 1, 0], [0, 0, 1], off]); for (const m of G.children) { const g = m.geometry; if (m.speel || !g?.attributes.aM) continue; const q = { m, g, off, P: g.attributes.position.array.slice(), N: g.attributes.normal.array.slice(), ...hangAan(g.attributes.position.array, M, V) }; q.I = g.index?.array.slice(); q.vlies = q.I ? hpVlies(q, F) : []; L.push(q) } }
  HP.M = { F, was: standen(F, f.net).map(s => stM(stI(s), f.G)), L };
}
const hpVlies = ({ I, a }, F) => { const naam = F.map(([b]) => /^(arm|hand|stok|ding)$/.test(b[0]) ? b[1] : 0), uit = []; for (let i = 0; i < I.length; i += 3) if (naam[a[I[i]]] != naam[a[I[i + 1]]] || naam[a[I[i]]] != naam[a[I[i + 2]]]) uit.push(i); return uit }; // de driehoekjes tussen een arm en het lijf. Rekken die te ver uit, dan laat ik ze even weg
function hpBuig() { // zet elk puntje op zijn nieuwe plek
  if (!HP.M) hpHang(); const { F, was, L } = HP.M, f = HP.f, S = standen(F, f.st).map((s, i) => stM(f.G0, stM(s, was[i]))), stil = S.map(s => [0, 1, 2].every(i => [0, 1, 2].every(j => Math.abs(s[i][j] - (i == j)) < 1e-5) && Math.abs(s[3][i]) < 1e-5));
  for (const q of L) { const { g, P, N, a, b, w, off } = q, X = g.attributes.position.array, Y = g.attributes.normal.array, D = new Float32Array(S.length * 12); S.forEach((s, i) => { for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) D[i * 12 + c * 3 + r] = s[c][r]; for (let r = 0; r < 3; r++) D[i * 12 + 9 + r] = s[0][r] * off[0] + s[1][r] * off[1] + s[2][r] * off[2] + s[3][r] - off[r] }); let er = 0;
    for (let i = 0, n = a.length; i < n; i++) { const A = a[i], B = b[i], i3 = i * 3, i4 = i * 4; if (stil[A] && stil[B]) { if (q.er) { X[i3] = P[i3]; X[i3 + 1] = P[i3 + 1]; X[i3 + 2] = P[i3 + 2]; Y[i4] = N[i4]; Y[i4 + 1] = N[i4 + 1]; Y[i4 + 2] = N[i4 + 2] } continue } er = 1; const x = P[i3], y = P[i3 + 1], z = P[i3 + 2], u = N[i4], v = N[i4 + 1], o = N[i4 + 2], t = w[i], k = 1 - t, p = A * 12, r = B * 12;
      for (let c = 0; c < 3; c++) { const m0 = D[p + c] * k + D[r + c] * t, m1 = D[p + 3 + c] * k + D[r + 3 + c] * t, m2 = D[p + 6 + c] * k + D[r + 6 + c] * t; X[i3 + c] = m0 * x + m1 * y + m2 * z + D[p + 9 + c] * k + D[r + 9 + c] * t; Y[i4 + c] = m0 * u + m1 * v + m2 * o } }
    if (q.vlies.length) { const J = g.index.array, ver = (X, i, j) => Math.hypot(X[i * 3] - X[j * 3], X[i * 3 + 1] - X[j * 3 + 1], X[i * 3 + 2] - X[j * 3 + 2]), rekt = (i, j) => ver(X, i, j) > 1.8 * ver(P, i, j) + 2.5 * cel; for (const i of q.vlies) { const [k, l, m] = [q.I[i], q.I[i + 1], q.I[i + 2]], weg = er && (rekt(k, l) || rekt(l, m) || rekt(k, m)); J[i + 1] = weg ? k : l; J[i + 2] = weg ? k : m } g.index.needsUpdate = true } if (er || q.er) { g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; q.m.frustumCulled = false; for (const h of q.m.children) h.frustumCulled = false } q.er = er } vuil = schaduwVuil = true;
}
function hpRecht() { // het echte net terug, vlak voor de werker zijn versie geeft
  const M = HP.M; HP.M = null; if (!M) return; for (const q of M.L) { q.m.frustumCulled = true; for (const h of q.m.children) h.frustumCulled = true; if (!q.er) continue; if (q.vlies.length) { q.g.index.array.set(q.I); q.g.index.needsUpdate = true } q.g.attributes.position.array.set(q.P); q.g.attributes.normal.array.set(q.N); q.g.attributes.position.needsUpdate = q.g.attributes.normal.needsUpdate = true } vuil = schaduwVuil = true;
}
// ---------- mijn houdingen ----------
// Ze staan op deze computer (IndexedDB), en passen op elk figuur
const MHD = new Map(); let mhWegT = 0; const mhNu = () => { const hd = HWIL ? HWIL.hd : kitFig().hd, s = JSON.stringify(hd || 0); return [hd, [...MHD].find(([, q]) => JSON.stringify(q.hd) == s)?.[0]] }, mhWegUit = () => { clearTimeout(mhWegT); mhWegT = 0; $('mhweg').textContent = 'Verwijder' };
function mhUI() {
  const [hd, nu] = mhNu(); $('mhs').hidden = !MHD.size; const s = JSON.stringify([...MHD].map(([id, q]) => [id, q.n])); if (mhUI.s != s) { mhUI.s = s; $('mhs').innerHTML = [...MHD].map(([id, q]) => `<button data-h="${id}">${popTek(houdZ(q.hd), q.hd)}<span></span></button>`).join(''); [...MHD.values()].forEach((q, i) => { const e = $('mhs').children[i].lastChild; e.textContent = q.n; e.translate = vasteNaam(q.n) }) }
  zet('mhs', 'h', nu || '-'); $('mhrij').hidden = !nu; $('mhbewaar').hidden = !hd || !!nu || !Object.keys(hd).some(k => k != 'k' && k != 'vs' && (k == 'z' || hd[k] != (k == 'm' ? 100 : 0))); /* een gewone houding staat al in de lijst */ if ($('mhnaam') != document.activeElement) $('mhnaam').value = MHD.get(nu)?.n || ''; if (mhUI.nu != nu) { mhUI.nu = nu; mhWegUit() }
}
const mhDb = id => penDb(t => t.put(MHD.get(id), 'houding:' + id));
$('mhbewaar').onclick = async () => { const [hd] = mhNu(); if (!hd) return; const id = Date.now().toString(36); let i = 1; while ([...MHD.values()].some(q => q.n == 'Houding ' + i)) i++; MHD.set(id, { n: 'Houding ' + i, t: Date.now(), hd: JSON.parse(JSON.stringify(hd)) }); try { await mhDb(id) } catch { MHD.delete(id); meld('Deze browser kan je houding niet bewaren.') } mhUI() };
groep('mhs', 'h', id => { const q = MHD.get(id); if (q) houdZet(JSON.parse(JSON.stringify(q.hd))) });
$('mhnaam').onchange = e => { const id = mhNu()[1], q = MHD.get(id); if (!q) return; q.n = e.target.value.trim().slice(0, 24) || q.n; mhUI(); mhDb(id).catch(console.error) };
$('mhweg').onclick = () => { const id = mhNu()[1]; if (!id) return; if (!mhWegT) { $('mhweg').textContent = 'Zeker weten?'; mhWegT = setTimeout(mhWegUit, 3500); return } mhWegUit(); MHD.delete(id); mhUI(); penDb(t => t.delete('houding:' + id)).catch(console.error) };
{ const R = () => IDBKeyRange.bound('houding:', 'houding:\uffff'); penDb(t => t.getAllKeys(R())).then(async K => { const V = await penDb(t => t.getAll(R())); K.map((k, i) => [k.slice(8), V[i]]).filter(([, q]) => q?.hd).sort((a, b) => a[1].t - b[1].t).forEach(([id, q]) => MHD.set(id, q)); mhUI() }).catch(console.error) }

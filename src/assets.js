// ---------- je eigen assets: bewaren wat je koos, en later weer neerzetten ----------
// Een asset is een kleine tekening van Kneed met alleen dat ding erin. Ze staat in deze browser, en als bestand kun je ze meenemen of delen.
const ASD = new Map(); let AS = null; // ASD: id → { t, naam, foto, blob }, AS = de asset die je het laatst aantikte
const asTegel = id => { // maak of ververs de tegel
  let b = $('bib').querySelector(`[data-as="${id}"]`); if (!b) { b = document.createElement('button'); b.dataset.as = id; b.translate = false; b.append(document.createElement('i'), ''); b.firstChild.className = 'pl'; $('bib').prepend(b) } b.firstChild.style.cssText = `background:url(${ASD.get(id).foto}) center/contain no-repeat`; b.lastChild.data = ASD.get(id).naam;
};
const asBewaar = id => penDb(t => t.put(ASD.get(id), 'asset:' + id)).catch(() => meld('Deze browser kan je asset niet bewaren. Haal hem op als bestand.'));
const asNieuw = q => { const id = [...crypto.getRandomValues(new Uint8Array(9))].map(v => (v % 36).toString(36)).join(''); ASD.set(id, q); asTegel(id); AS = id; asUI(); return asBewaar(id) };
function asUI() { const hier = toonBib.f == MIJN_; $('mijnvak').hidden = !hier; if (!ASD.has(AS)) AS = null; $$('#bib [data-as]').forEach(b => { b.hidden = !hier; b.setAttribute('aria-pressed', b.dataset.as == AS) }); if (asWegT && !hier) asWegUit(); $('asrij').hidden = !AS; if (AS && document.activeElement != $('asnaam')) $('asnaam').value = ASD.get(AS).naam; $('asalles').hidden = ASD.size < 2 }
const asKeuze = () => { const g = gekozen(), sl = g && via() ? vormR() && !lijnstand() ? vormNu(true)?.sl : nummers() : null; return g && { ids: sl ? delen.filter(p => lijnenIn(p).some(r => sl.includes(r.sl))).map(p => p.id) : [g, ...samenMet(g)].filter(ziet).map(p => p.id), sl } };
let asBezig = false; async function maakAsset() { // van wat je koos, anders van alles wat je ziet
  if (asBezig) return; if (!zichtbaar().length) return meld('Teken eerst iets. Daarna bewaart deze knop het als asset.'); asBezig = true; try {
    const { ids, sl } = asKeuze() || { ids: zichtbaar().map(p => p.id) }, d = await vraag('asset', { ids, sl, kant: KT, extra: { lagen: [{ id: 1, n: 'Laag 1', aan: true }], laag: 1, eigen: eigUit() && { beelden: eigUit().beelden } } }); if (!d) return meld('Dat lukte niet. Kies een deel en probeer het nog eens.');
    await asNieuw({ t: Date.now(), naam: 'Asset ' + (ASD.size + 1), foto: (await plaatje(d.G, 216, 144, .05, 8)).toDataURL('image/webp', .9), blob: d.blob }); $('asbalk').hidden = true; toonBib(MIJN_); naarModus('vormen'); $('asnaam').focus(); $('asnaam').select(); meld('Bewaard bij Mijn assets. Tik hem aan om hem ergens neer te zetten.');
  } finally { asBezig = false }
}
async function zetAsset(id) { // op wat je koos, anders in het midden van je scherm
  AS = id; asUI(); naar2D(); const g = !VERS && gekozen(), G = g ? [g, ...samenMet(g)].map(inKant) : null, lo = G && [0, 1].map(a => Math.min(...G.map(k => k.lo[a]))), hi = G && [0, 1].map(a => Math.max(...G.map(k => k.hi[a]))), [x, y] = G ? [0, 1].map(a => (lo[a] + hi[a]) / 2) : opSpiegel(delen.length ? [mx(), my()] : [0, 0]).m;
  await nieuwKies(() => vraag('', { t: 'zetasset', blob: ASD.get(id).blob, x, y, max: G ? .8 * Math.min(hi[0] - lo[0], hi[1] - lo[1]) : 0, laag: T.laag, onder: onderLagen(), kant: KT }), null);
}
const asNaam = id => ASD.get(id).naam.replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'asset';
async function asPng(id) { // los, zonder achtergrond, klaar voor Photoshop
  const d = await vraag('assetnet', { blob: ASD.get(id).blob }); if (!d) return meld('Dat lukte niet. Probeer een kleinere maat.'); neemBeelden(d.beelden); const lo = [0, 1].map(a => Math.min(...d.G.map(t => t.lo[a]))), hi = [0, 1].map(a => Math.max(...d.G.map(t => t.hi[a]))), v = (hi[1] - lo[1]) / (hi[0] - lo[0]), w = Math.round(v > 1 ? 2400 / v : 2400); await geef(asNaam(id) + '.png', await plaatje(d.G, w, Math.round(w * v), .04, 40).then(c => new Promise(r => c.toBlob(r))));
}
async function uitZip(f) { // de bestanden uit een zip die Kneed zelf maakte: die zijn niet samengeperst
  const L = [], v = new DataView(await f.arrayBuffer()); for (let o = 0; o + 30 < v.byteLength && v.getUint32(o, true) == 0x04034b50;) { const n = v.getUint32(o + 18, true), a = v.getUint16(o + 26, true), x = o + 30 + a + v.getUint16(o + 28, true); if (v.getUint16(o + 8, true) || x + n > v.byteLength) break; L.push([new TextDecoder().decode(new Uint8Array(v.buffer, o + 30, a)), f.slice(x, x + n)]); o = x + n } return L;
}
let moBezig = false; async function neemModel(F) { // een model uit Blender of van ergens anders. Het komt bij Mijn assets en meteen op het blad
  if (moBezig) return; moBezig = true; const f = F.find(f => MODEL.test(f.name)); meld('Ik maak klei van je model. Dat kan even duren…'); try {
    const naam = f.name.replace(/\.\w+$/, '').slice(0, 24), d = await vraag('model', { naam, id: 'e:' + Array.from(crypto.getRandomValues(new Uint8Array(12)), v => (v % 36).toString(36)).join(''), F: await Promise.all(F.map(async f => [f.name, await f.arrayBuffer()])), extra: { lagen: [{ id: 1, n: 'Laag 1', aan: true }], laag: 1 } }); if (!d?.blob) return meld(d?.fout || 'Dit model kan ik niet openen. Bewaar het opnieuw als GLB, OBJ of STL.');
    await asNieuw({ t: Date.now(), naam, foto: (await plaatje(d.G, 216, 144, .05, 8)).toDataURL('image/webp', .9), blob: d.blob }); toonBib(MIJN_); naarModus('vormen'); await zetAsset(AS); meld('Je model is nu klei. Je kunt het smelten, uitsnijden, boetseren en inkleuren.');
  } finally { moBezig = false }
}
const MODEL = /\.(glb|obj|stl)$/i, VREEMD = /\.(fbx|blend|gltf|3mf|usdz?|dae|ply)$/i, neemBestanden = F => F.some(f => MODEL.test(f.name)) ? neemModel(F) : F.some(f => VREEMD.test(f.name)) ? meld('Dit soort bestand ken ik niet. Bewaar je model als GLB, OBJ of STL.') : neemAssets(F);
async function neemAssets(F) { // bestanden: losse .kneed, of een zip met meer
  let n = 0; for (const f of F) for (const [naam, blob] of /\.zip$/i.test(f.name) ? await uitZip(f) : [[f.name, f.slice()]]) { const d = await vraag('assetnet', { blob }); if (!d) continue; neemBeelden(d.beelden); await asNieuw({ t: Date.now() + n++, naam: naam.replace(/\.\w+$/, '').slice(0, 24), foto: (await plaatje(d.G, 216, 144, .05, 8)).toDataURL('image/webp', .9), blob: new Blob([await blob.arrayBuffer()]) }) } meld(n ? n == 1 ? 'Je asset staat klaar.' : 'Je assets staan klaar.' : 'Hier zit geen asset van Kneed in.');
}
const asBestand = async L => inClaude() || L.length > 1 ? geef('kneed-assets.zip', zip(await Promise.all(L.map(async (id, i) => [(L.length > 1 ? i + 1 + ' ' : '') + asNaam(id) + '.kneed', new Uint8Array(await ASD.get(id).blob.arrayBuffer())])))) : geef(asNaam(L[0]) + '.kneed', ASD.get(L[0]).blob);
$('asmaak').onclick = $('asklaar').onclick = maakAsset; $('asopen').onclick = () => $('asf').click(); $('asf').onchange = e => { const F = [...e.target.files]; e.target.value = ''; if (F.length) neemBestanden(F) }; $('modopen').onclick = () => $('modf').click(); $('modf').onchange = e => { const F = [...e.target.files]; e.target.value = ''; if (F.length) neemBestanden(F) };
$('asnaam').onchange = e => { const q = ASD.get(AS); if (!q) return; q.naam = e.target.value.trim().slice(0, 24) || q.naam; asTegel(AS); asBewaar(AS); asUI() };
$('aspng').onclick = e => bezig(e.currentTarget, () => asPng(AS)); $('asbest').onclick = () => asBestand([AS]); $('asalles').onclick = e => bezig(e.currentTarget, () => asBestand([...ASD.keys()]));
let asWegT = 0; const asWegUit = () => { clearTimeout(asWegT); asWegT = 0; $('asweg').textContent = 'Verwijder' }; $('asweg').onclick = () => { // twee keer tikken, want dit kan je niet terugdraaien. Wat al op je blad ligt, blijft
  if (!asWegT) { $('asweg').textContent = 'Zeker weten?'; asWegT = setTimeout(asWegUit, 3500); return } const id = AS; asWegUit(); ASD.delete(id); $('bib').querySelector(`[data-as="${id}"]`)?.remove(); penDb(t => t.delete('asset:' + id)).catch(console.error); asUI();
};
penDb(t => t.openCursor ? t.getAllKeys(IDBKeyRange.bound('asset:', 'asset:\uffff')) : []).then(async K => { const V = await penDb(t => t.getAll(IDBKeyRange.bound('asset:', 'asset:\uffff'))); K.map((k, i) => [k.slice(6), V[i]]).sort((a, b) => a[1].t - b[1].t).forEach(([id, q]) => { ASD.set(id, q); asTegel(id) }); asUI() }).catch(console.error);
// ---------- hoe wil je beginnen? ----------
const BEGIN = { teken: () => naarModus('teken'), sculpt: async () => { await nieuwKies(() => plaats(BIB.bol[2]().map(o => ({ ...o, pen: 'klei', kleur: BR.klei.kleur, kleur2: BR.klei.kleur2 }))), 'bol'); naarModus('kneed') }, tekst: () => { naarModus('tekst'); $('woord').focus() }, foto: () => $('pff').click(), logo: () => $('logof').click(), model: () => $('modf').click(), figuur: () => { toonBib('Personages'); naarModus('vormen') }, asset: () => { naarModus('teken'); $('asbalk').hidden = false } };
$('begin').onclick = e => BEGIN[e.target.closest('button')?.dataset.bg]?.(); $('asdicht').onclick = () => { $('asbalk').hidden = true };
$('klaarpng').onclick = e => bezig(e.currentTarget, async () => { if (!zichtbaar().length) return meld('Teken eerst iets.'); await elKlaar(); await geef('kneed-asset.png', await new Promise(r => { const t = $('trans'), was = t.checked; t.checked = true; try { maakBeeld(2400, 40, SH, 0).toBlob(r) } finally { t.checked = was } })) });

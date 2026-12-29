
// ---------- mijn licht: alles van de stap Licht bewaren en in elke tekening terugzetten ----------
// Het staat op deze computer (IndexedDB), met een plaatje, en met je eigen foto of HDRI als die meedoet.
const MLD = new Map(); let ML = '', mlBezig = false, mlWegT = 0;
const mlVan = () => { const { gl, uit, ...d } = decorNu(); return { d: JSON.parse(JSON.stringify(d)), e: { ...(d.p && EIG.foto && { foto: { src: EIG.foto.src } }), ...(d.h == 'eigen' && EIG.hdri && { hdri: EIG.hdri }) } } };
const mlNaam = () => { for (let i = 1; ; i++) if (![...MLD.values()].some(q => q.n == 'Licht ' + i)) return 'Licht ' + i };
const mlDb = id => penDb(t => t.put(MLD.get(id), 'licht:' + id));
function mlUI() {
  $('mls').hidden = !MLD.size; $('mls').replaceChildren(...[...MLD].map(([id, q]) => { const b = document.createElement('button'); b.dataset.i = id; b.setAttribute('aria-pressed', id == ML); b.innerHTML = '<i></i><span></span>'; if (isBeeld(q.p)) b.firstChild.style.backgroundImage = `url(${q.p})`; b.lastChild.textContent = q.n; b.lastChild.translate = vasteNaam(q.n); return b }));
  $('mlrij').hidden = !MLD.has(ML); $('mlnaam').value = MLD.get(ML)?.n || ''; mlWegUit();
}
async function mlBewaar() {
  let p = ''; try { if (zichtbaar().length) p = maakBeeld(168, zwak ? 1 : 4, null, 1, 1).toDataURL('image/webp', .85) } catch (x) { console.warn(x) } const id = Date.now().toString(36); MLD.set(id, { n: mlNaam(), t: Date.now(), p, ...mlVan() });
  try { await mlDb(id) } catch { MLD.delete(id); return meld('Deze browser kan je licht niet bewaren.') } ML = id; mlUI(); $('mls').lastChild.scrollIntoView({ block: 'nearest', inline: 'end' }); $('mlnaam').select();
}
async function mlZet(id) { // je sterretjes blijven staan, en met terug heb je je vorige licht weer
  const q = MLD.get(id); if (!q || mlBezig) return; mlBezig = true; stelKijk(); const was = [JSON.stringify(decorNu()), EIG];
  try { const E = { ...EIG }, f = q.e?.foto?.src; if (isBeeld(f)) E.foto = { src: f, im: await beeldVan(f) }; if (isBeeld(q.e?.hdri?.src)) E.hdri = q.e.hdri; EIG = E; plaatNr++; hdriTegels(); ML = id; mlUI(); await neemDecor({ ...q.d, gl: DL.gl, uit: DL.uit.gl ? { gl: DL.uit.gl } : {} }); const nu = JSON.stringify(decorNu()); if (nu != was[0] || EIG != was[1]) stelBij({ d: [was[0], nu], e: [was[1], EIG] }) } catch (x) { console.warn(x); meld('Dit licht kan ik niet openen.') } finally { mlBezig = false }
}
const mlWegUit = () => { clearTimeout(mlWegT); mlWegT = 0; $('mlweg').textContent = 'Verwijder' };
$('mlbewaar').onclick = e => bezig(e.currentTarget, mlBewaar); $('mls').onclick = e => { const id = e.target.closest('button')?.dataset.i; if (id) mlZet(id) };
$('mlnaam').onchange = e => { const q = MLD.get(ML); if (!q) return; q.n = e.target.value.trim().slice(0, 24) || q.n; mlUI(); mlDb(ML).catch(console.error) };
$('mlweg').onclick = () => { if (!mlWegT) { $('mlweg').textContent = 'Zeker weten?'; mlWegT = setTimeout(mlWegUit, 3500); return } const id = ML; ML = ''; MLD.delete(id); mlUI(); penDb(t => t.delete('licht:' + id)).catch(console.error) };
{ const R = () => IDBKeyRange.bound('licht:', 'licht:\uffff'); penDb(t => t.getAllKeys(R())).then(async K => { const V = await penDb(t => t.getAll(R())); K.map((k, i) => [k.slice(6), V[i]]).filter(([, q]) => q?.d).sort((a, b) => a[1].t - b[1].t).forEach(([id, q]) => MLD.set(id, q)); mlUI() }).catch(console.error) }

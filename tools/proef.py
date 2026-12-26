# Kneed op je eigen computer: python tools/proef.py [map], en open dan http://proef.localhost:8770/kneed.html
# Elke tekening komt ook als bestand in de map kopie. Raakt de browser zijn opslag kwijt, dan zet deze server de laatste kopie vanzelf terug.
import http.server, pathlib, sys, time, functools
B = pathlib.Path(__file__).resolve().parent.parent; MAP = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else B / 'dist'; POORT = int(sys.argv[2]) if len(sys.argv) > 2 else 8770; KOPIE = pathlib.Path(sys.argv[3]) if len(sys.argv) > 3 else B / 'kopie'; HIER = f'proef.localhost:{POORT}'
SCRIPT = b"""<script>(async () => { // alleen op de proefserver: bewaart een kopie op schijf
const db = (soort, f) => new Promise((r, x) => { const q = indexedDB.open('kneed', 2); q.onupgradeneeded = () => { if (!q.result.objectStoreNames.contains('t')) q.result.createObjectStore('t') }; q.onerror = () => x(q.error); q.onsuccess = () => { const t = q.result.transaction('t', soort), v = f(t.objectStore('t')); t.oncomplete = () => { q.result.close(); r(v.result) }; t.onerror = () => { q.result.close(); x(t.error) } } });
const lees = () => db('readonly', s => s.get('laatst3')); if (!await lees() && !sessionStorage.kopie) { sessionStorage.kopie = 1; const r = await fetch('/kopie'); if (r.status == 200) { const b = await r.blob(); await db('readwrite', s => s.put(b, 'laatst3')); location.reload(); return } }
let was = ''; const kijk = async () => { const b = await lees(); if (!b || b.size < 1000) return; const h = String(new Uint8Array(await crypto.subtle.digest('SHA-1', await b.arrayBuffer()))); if (h != was && (await fetch('/kopie', { method: 'POST', body: b })).ok) was = h }; setInterval(() => kijk().catch(() => {}), 4000) })()</script>"""

def bewaar(data): # hoogstens elke tien minuten een nieuw bestand, en ook als de tekening ineens veel kleiner is, zodat een oude nooit overschreven raakt door een bijna lege
    KOPIE.mkdir(exist_ok=True); L = sorted(KOPIE.glob('tekening *.kneed')); nu = time.time(); naam = KOPIE / time.strftime('tekening %Y-%m-%d %H.%M.%S.kneed', time.localtime(nu))
    if L and nu - time.mktime(time.strptime(L[-1].stem, 'tekening %Y-%m-%d %H.%M.%S')) < 600 and len(data) > L[-1].stat().st_size / 2: naam = L[-1]
    t = KOPIE / 'bezig.tmp'; t.write_bytes(data); t.replace(naam)
    for p in L[:-60]: p.unlink()

class H(http.server.SimpleHTTPRequestHandler):
    def stuur(s, code, data=b'', soort='application/octet-stream'): s.send_response(code); s.send_header('Content-Type', soort); s.send_header('Content-Length', str(len(data))); s.end_headers(); s.wfile.write(data)
    def do_GET(s):
        pad = s.path.split('?')[0]
        if pad == '/kopie': L = sorted(KOPIE.glob('tekening *.kneed')); return s.stuur(200, L[-1].read_bytes()) if L and s.headers.get('Host') == HIER else s.stuur(204)
        if pad == '/kneed.html': return s.stuur(200, (MAP / 'kneed.html').read_bytes().replace(b'<head>', b'<head>' + SCRIPT, 1), 'text/html; charset=utf-8')
        super().do_GET()
    def do_POST(s):
        l = int(s.headers.get('Content-Length') or 0)
        if s.path != '/kopie' or not 1000 <= l < 5e8 or s.headers.get('Origin') != 'http://' + HIER: return s.stuur(400)
        bewaar(s.rfile.read(l)); s.stuur(204)
    def end_headers(s): s.send_header('Cache-Control', 'no-store'); super().end_headers()
    def log_message(s, *a): pass
if __name__ == '__main__': http.server.ThreadingHTTPServer(('127.0.0.1', POORT), functools.partial(H, directory=str(MAP))).serve_forever()

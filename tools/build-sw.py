"""Regenera service-worker.js con la lista completa de archivos a precargar.
Ejecútalo después de agregar archivos (por ejemplo audios en assets/audio):
    python3 tools/build-sw.py
"""
import os, hashlib, json
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SKIP_DIRS = {'tools', 'tests', 'docs', '.git', 'node_modules'}
SKIP_FILES = {'service-worker.js', 'serve.py', 'server.js', 'start-windows.bat', 'start-mac-linux.sh', 'README.md', '.DS_Store'}
files, h = [], hashlib.sha1()
for d, dirs, fs in os.walk(ROOT):
    dirs[:] = sorted(x for x in dirs if x not in SKIP_DIRS)
    for f in sorted(fs):
        if f in SKIP_FILES or f.endswith('.txt') or f.endswith('.zip'): continue
        p = os.path.relpath(os.path.join(d, f), ROOT).replace(os.sep, '/')
        files.append('./' + p)
        with open(os.path.join(d, f), 'rb') as fh: h.update(fh.read())
files = ['./'] + files
version = h.hexdigest()[:10]
sw = f"""/* UVM English: The Campus Quest — Service Worker (generado por tools/build-sw.py)
   Precarga todos los archivos del juego para funcionar 100% offline.
   Requiere servirse desde http://localhost o https:// (no funciona con file://). */
const CACHE = 'uvm-campus-quest-{version}';
const ASSETS = {json.dumps(files, indent=2)};

self.addEventListener('install', (e) => {{
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
}});
self.addEventListener('activate', (e) => {{
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('uvm-campus-quest-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
}});
self.addEventListener('fetch', (e) => {{
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(caches.match(req, {{ ignoreSearch: true }}).then((hit) => hit || fetch(req).then((res) => {{
    if (res && res.status === 200 && res.type === 'basic') {{ const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }}
    return res;
  }}).catch(() => (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
}});
"""
open(os.path.join(ROOT, 'service-worker.js'), 'w').write(sw)
print('service-worker.js:', len(files), 'archivos, versión', version)

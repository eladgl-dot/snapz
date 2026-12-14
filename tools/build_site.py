"""Prepare a release of the site (site/ is the source since v2.0).

Run:  python -I tools/build_site.py
- puts VERSION into the on-screen version label in site/index.html
- writes site/sw.js: the offline cache with every file the game needs
Then: node --test tests/logic.test.mjs, commit, push (GitHub Actions publishes site/).

three.js: site/vendor/three-lite.js is a one-time bundle of only the parts the game uses
(tools/three-entry.js, bundled with esbuild --bundle --format=esm --minify). Rebuild it only to update three.js.
"""
import pathlib, re

VERSION = '2.0.0'
SITE = pathlib.Path(__file__).resolve().parent.parent / 'site'

idx = SITE / 'index.html'
s = idx.read_text(encoding='utf-8')
s, n = re.subn(r'<span>v[0-9][^<]*</span>', f'<span>v{VERSION}</span>', s)
if n < 2:
    raise SystemExit('build: version label not found in index.html')
idx.write_text(s, encoding='utf-8')

files = ['./', 'index.html', 'manifest.webmanifest', 'js/logic.js', 'js/view3d.js', 'vendor/three-lite.js', 'fonts/Fredoka.ttf',
         'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png']
for f in files[1:]:
    if not (SITE / f).exists():
        raise SystemExit('build: missing ' + f)
(SITE / 'sw.js').write_text(f'''// SNAPZ offline cache. VERSION comes from tools/build_site.py; bump it on every release.
const CACHE = 'snapz-v{VERSION}';
const FILES = {files!r};
self.addEventListener('install', e => {{ e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {{ cache:'reload' }})))).then(() => self.skipWaiting())); }});
self.addEventListener('activate', e => {{ e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); }});
self.addEventListener('fetch', e => {{
  if (e.request.method !== 'GET') return;
  // cache first (works offline), refresh the cache in the background
  e.respondWith(caches.match(e.request, {{ ignoreSearch:true }}).then(hit => {{
    const net = fetch(e.request).then(r => {{ if (r.ok && new URL(e.request.url).origin === location.origin) {{ const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }} return r; }}).catch(() => hit);
    return hit || net;
  }}));
}});
''', encoding='utf-8')
print(f'release ready: v{VERSION}, {len(files)} files cached offline')

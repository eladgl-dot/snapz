"""Build the release site (site/) from the playable mockup.

Run:  python -I tools/build_site.py
- copies docs/mockups/2026-12-14-snap-sum-screen.html -> site/index.html
- hides the mockup bar and demo buttons, adds the PWA tags + service worker
- copies the font, writes sw.js with a cache version from VERSION
Icons in site/icons are made once (see README) and are kept.
"""
import pathlib, shutil, re

VERSION = '1.0.0'
ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'docs' / 'mockups' / '2026-12-14-snap-sum-screen.html'
SITE = ROOT / 'site'

s = SRC.read_text(encoding='utf-8')

def rep(a, b):
    global s
    if s.count(a) != 1:
        raise SystemExit(f'build: expected exactly one match for: {a[:70]!r} (found {s.count(a)})')
    s = s.replace(a, b)

rep(re.search(r'<title>.*?</title>', s).group(0), '<title>SNAPZ</title>')
rep('<meta name="viewport"', '''<meta name="description" content="SNAPZ: a tiny, very satisfying math game. Tap blocks that add up to the target.">
<meta name="theme-color" content="#f3e6dc">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="SNAPZ">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icons/favicon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<link rel="preload" href="fonts/Fredoka.ttf" as="font" type="font/ttf" crossorigin>
<meta name="viewport"''')
# release: no mockup bar; centre the phone frame on big screens; respect phone notches
rep('</style>', '''  .mockbar { display:none !important; }
  .stagewrap { padding-top:12px; }
  @media (max-width:500px) { .stagewrap { padding-top:0; } .game { padding-top:max(14px, env(safe-area-inset-top)); padding-bottom:max(16px, env(safe-area-inset-bottom)); } .homecol { padding-top:max(26px, env(safe-area-inset-top)); } }
</style>''')
rep('(innerHeight - 56 - 12) / h', '(innerHeight - 24) / h')
rep(re.search(r'<span>v0\.[^<]*</span>', s).group(0), f'<span>v{VERSION}</span>')
rep('</body>', f'''<script>
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js');
</script>
</body>''')

SITE.mkdir(exist_ok=True)
(SITE / 'fonts').mkdir(exist_ok=True)
shutil.copy2(SRC.parent / 'fonts' / 'Fredoka.ttf', SITE / 'fonts' / 'Fredoka.ttf')
(SITE / 'index.html').write_text(s, encoding='utf-8')

files = ['./', 'index.html', 'manifest.webmanifest', 'fonts/Fredoka.ttf',
         'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png']
(SITE / 'sw.js').write_text(f'''// SNAPZ offline cache. Bump VERSION (tools/build_site.py) on every release.
const CACHE = 'snapz-v{VERSION}';
const FILES = {files!r};
self.addEventListener('install', e => {{ e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); }});
self.addEventListener('activate', e => {{ e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); }});
self.addEventListener('fetch', e => {{
  if (e.request.method !== 'GET') return;
  // cache first (works offline), refresh the cache in the background
  e.respondWith(caches.match(e.request, {{ ignoreSearch:true }}).then(hit => {{
    const net = fetch(e.request).then(r => {{ if (r.ok && new URL(e.request.url).origin === location.origin) caches.open(CACHE).then(c => c.put(e.request, r.clone())); return r; }}).catch(() => hit);
    return hit || net;
  }}));
}});
''', encoding='utf-8')
(SITE / 'manifest.webmanifest').write_text('''{
  "name": "SNAPZ",
  "short_name": "SNAPZ",
  "description": "A tiny, very satisfying math game.",
  "start_url": "./",
  "scope": "./",
  "display": "standalone",
  "orientation": "portrait",
  "background_color": "#f3e6dc",
  "theme_color": "#f3e6dc",
  "lang": "he",
  "dir": "rtl",
  "icons": [
    { "src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any" },
    { "src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any" },
    { "src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
}
''', encoding='utf-8')
(SITE / '.nojekyll').write_text('', encoding='utf-8')
print(f'site built: v{VERSION}, {len(s)} bytes')

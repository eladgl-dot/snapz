// SNAPZ offline cache. VERSION comes from tools/build_site.py; bump it on every release.
const CACHE = 'snapz-v2.0.0';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'js/logic.js', 'js/view3d.js', 'vendor/three-lite.js', 'fonts/Fredoka.ttf', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache:'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // cache first (works offline), refresh the cache in the background
  e.respondWith(caches.match(e.request, { ignoreSearch:true }).then(hit => {
    const net = fetch(e.request).then(r => { if (r.ok && new URL(e.request.url).origin === location.origin) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; }).catch(() => hit);
    return hit || net;
  }));
});

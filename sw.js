// Offline support: serve from cache, refresh the cache in the background.
// Network fetches bypass the browser's HTTP cache (GitHub Pages lets it keep files 10 min),
// otherwise a new version could be cached with old files.
// Bump VERSION whenever files change so old caches are dropped.
const VERSION = 'v13'; // keep equal to APP_VERSION in js/app.js
const CACHE = 'tocalatecla-' + VERSION;
const ASSETS = [
  './', 'index.html', 'css/app.css', 'js/app.js', 'js/logic.js', 'js/synth.js', 'js/pitch.js', 'js/mic.js',
  'data/songs.json', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('tocalatecla-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const hit = await cache.match(req, { ignoreSearch: true });
    const net = fetch(req.url, { cache: 'no-cache' }).then(res => {
      if (res.ok) cache.put(req, res.clone());
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});

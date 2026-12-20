// App files are fetched network first with the browser cache bypassed, so a normal reload shows the newest push.
// The cache below is only the offline fallback. Bump the name when the list of files changes.
const CACHE = 'greprep-v12';
const FILES = ['./', 'index.html', 'data/core.json', 'data/games.json', 'gregmat.json', 'cloud.js', 'firebase-config.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
// Only these other hosts get cached (Firebase SDK files and fonts). Firebase data traffic is never cached.
const CDN = ['www.gstatic.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  // cache: 'reload' skips the browser's HTTP cache, which GitHub Pages fills for 10 minutes.
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const keep = (req, res) => {
  if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
  return res;
};

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const own = url.origin === self.location.origin;
  if (!own && !CDN.includes(url.host)) return;
  if (own && url.pathname.includes('/data/img/')) {
    // Word pictures are cache first. Bump CACHE when a picture file is replaced.
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => keep(e.request, res))));
  } else if (own) {
    // App files: always ask the server (revalidating past the HTTP cache), fall back to the cache when offline.
    e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(res => keep(e.request, res))
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(hit => hit || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
  } else {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => keep(e.request, res))));
  }
});

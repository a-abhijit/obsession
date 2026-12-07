// Obsession service worker: keeps the app, the AI engine and the model on the phone for offline use.
const CACHE = 'obsession-v1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-180.png', './vendor/vision_bundle.mjs'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET' || req.url.startsWith('blob:')) return;
  const isPage = req.mode === 'navigate';
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const hit = await c.match(req, { ignoreSearch: isPage });
    const net = fetch(req).then((res) => { if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone()); return res; });
    if (isPage) return net.catch(() => hit || c.match('./index.html'));   // fresh page when online
    return hit || net;                                                  // cache-first for heavy assets
  }));
});

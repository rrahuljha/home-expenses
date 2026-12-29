// Keeps the app's own files on the phone, so it opens without internet. It never touches the calls to the sheet.
const CACHE = 'home-expenses-1';
const FILES = ['./', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', ev => {
  ev.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', ev => {
  ev.waitUntil(caches.keys().then(all => Promise.all(all.filter(k => k.startsWith('home-expenses-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// The kept copy at once, and a fresh one for next time.
self.addEventListener('fetch', ev => {
  const req = ev.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  const key = req.mode === 'navigate' ? './' : req;
  ev.respondWith(caches.open(CACHE).then(async c => {
    const kept = await c.match(key, { ignoreSearch: true });
    const fresh = fetch(req).then(r => { if (r.ok && !r.redirected) ev.waitUntil(c.put(key, r.clone())); return r; });
    if (!kept) return fresh;
    ev.waitUntil(fresh.catch(() => {}));
    return kept;
  }));
});

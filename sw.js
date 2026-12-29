// Keeps the app on the phone, so it opens without internet. It never touches the calls to the sheet.
// To publish a new version, change the number. The phone then gets it the next time it is opened.
const CACHE = 'home-expenses-2';
// The page is start.html. index.html and app.js are the first version of this app: its helper swaps files one by one,
// so they stay as they were until no phone uses it any more. Then start.html can become index.html.
const PAGE = 'start.html';
const FILES = [PAGE, 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', ev => {
  ev.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', ev => {
  ev.waitUntil(caches.keys().then(all => Promise.all(all.filter(k => k.startsWith('home-expenses-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', ev => {
  const req = ev.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  ev.respondWith(caches.open(CACHE).then(c => c.match(req.mode === 'navigate' ? PAGE : req, { ignoreSearch: true })).then(kept => kept || fetch(req)));
});

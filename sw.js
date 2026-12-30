// Keeps the app on the phone, so it opens without internet. It never touches the calls to the sheet.
// To publish a new version, change the number. The phone then gets it the next time it is opened.
const CACHE = 'home-expenses-7';
const PAGE = './';
const FILES = [PAGE, 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'badge.png'];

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

// ---------- Reminders ----------
// The script wakes the phone up without any text. The words are asked for here, so they never pass through anyone else.
function kept() {
  return new Promise((yes, no) => {
    const open = indexedDB.open('home-expenses', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('kept');
    open.onerror = no;
    open.onsuccess = () => {
      const get = open.result.transaction('kept').objectStore('kept').get('link');
      get.onsuccess = () => { open.result.close(); yes(get.result); };
      get.onerror = no;
    };
  });
}
self.addEventListener('push', ev => ev.waitUntil((async () => {
  // Something has to be shown each time, also when the words do not come.
  let say = { title: 'Home expenses', body: 'Anything to write down today?', add: true };
  try {
    const link = await kept(), stop = new AbortController(), timer = setTimeout(() => stop.abort(), 20000);
    const r = await fetch(link.url, { method: 'POST', body: JSON.stringify({ fn: 'reminderText', args: [link.key], lean: true }), credentials: 'omit', signal: stop.signal });
    clearTimeout(timer);
    say = JSON.parse(await r.text()).say || say;
  } catch (e) { /* the words above */ }
  await self.registration.showNotification(String(say.title), { body: String(say.body), icon: 'icon-192.png', badge: 'badge.png', tag: 'home-expenses', data: { add: !!say.add } });
})()));
self.addEventListener('notificationclick', ev => {
  ev.notification.close();
  const add = ev.notification.data && ev.notification.data.add;
  ev.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(all => {
    const app = all.find(c => c.url.startsWith(self.registration.scope));
    if (!app) return self.clients.openWindow(add ? './#add' : './');
    if (add) app.postMessage('add');
    return app.focus();
  }));
});

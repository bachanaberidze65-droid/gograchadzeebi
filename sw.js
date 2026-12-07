// გოგრაჭაძეთა საგვარეულო — offline cache
const C = 'gograchadze-v1';
const CORE = ['./', 'index.html', 'psalter.json', 'manifest.webmanifest', 'icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // Firebase & Google: always network
  if (u.pathname.endsWith('psalter.json')) {                                   // psalter text: cache first
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { caches.open(C).then(c => c.put(e.request, res.clone())); return res; })));
    return;
  }
  e.respondWith(fetch(e.request).then(res => { caches.open(C).then(c => c.put(e.request, res.clone())); return res; })     // others: network first
    .catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});

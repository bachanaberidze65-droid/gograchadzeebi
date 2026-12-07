// გოგრაჭაძეთა საგვარეულო — offline cache
const C = 'gograchadze-v2';
const CORE = ['./', 'index.html', 'psalter.json', 'manifest.webmanifest', 'icon-192.png'];
const BIG = ['psalter.json', 'cal.json', 'calt.json'];   // უცვლელი ტექსტები: ჯერ ქეშიდან
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // Firebase & Google: always network
  if (BIG.some(f => u.pathname.endsWith('/' + f))) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(C).then(c => c.put(e.request, copy)); }
      return res; })));
    return;
  }
  e.respondWith(fetch(e.request).then(res => {                                // others: network first
    if (res.ok) { const copy = res.clone(); caches.open(C).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});

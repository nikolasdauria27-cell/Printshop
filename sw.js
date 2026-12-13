// Print Shop Simulator – offline cache. index.html: network first (updates arrive), everything else: cache first.
const C = 'printshop-v2';
const CORE = ['./', 'index.html', 'three.min.js', 'manifest.json', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'RoomEnvironment.js', 'dg-logo.png', 'dg-emblem.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  const isPage = r.mode === 'navigate' || u.pathname.endsWith('/') || u.pathname.endsWith('index.html');
  if (isPage) {
    e.respondWith(fetch(r, {cache: 'no-store'}).then(res => { const cp = res.clone(); caches.open(C).then(c => c.put('index.html', cp)); return res; })
      .catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok && (u.origin === location.origin || u.host.includes('fonts.g'))) { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); } return res; })));
});

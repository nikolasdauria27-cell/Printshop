// Ötting Open World: eigener Offline-Speicher, getrennt vom Print Shop. Seite und Code zuerst aus dem Netz, Modelle zuerst aus dem Speicher.
const C='oetting-v1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('oetting-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 const fest=u.pathname.includes('/m/')||u.host==='cdn.jsdelivr.net'||u.host.endsWith('gstatic.com');
 const netz=()=>fetch(r,fest?{}:{cache:'no-cache'}).then(a=>{if(a.ok){const k=a.clone();caches.open(C).then(c=>c.put(r,k))}return a});
 e.respondWith(caches.open(C).then(c=>c.match(r)).then(h=>fest?h||netz():netz().catch(()=>h||Response.error())))});

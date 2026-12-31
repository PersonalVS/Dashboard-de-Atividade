// Faz o painel abrir sem internet. Com sinal, sempre busca a versão mais nova.
const CACHE = 'painel-v1';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './index.html'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(n => n.startsWith('painel-') && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  const own = u.origin === location.origin, font = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (r.method !== 'GET' || (!own && !font)) return;
  e.respondWith(fetch(r).then(res => {
    if (res.ok || res.type === 'opaque') { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(r, copy))); }
    return res;
  }).catch(() => caches.match(r, { ignoreSearch: own }).then(hit => hit || (r.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
});

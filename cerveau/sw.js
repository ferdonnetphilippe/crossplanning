// Hors ligne : le réseau d'abord, la copie locale sinon.
const C = 'pollen-8', F = ['./', 'index.html', 'data.js', 'cuisson.js', 'gestes.js', 'fiche.js', 'engine.js', 'app.js', 'manifest.webmanifest', 'icone.svg', 'fonts/caprasimo.woff2', 'fonts/figtree.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => /^(pollen|demeter|latronche)-/.test(x) && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin) e.respondWith(fetch(e.request).then(r => { if (r.ok) { const d = r.clone(); caches.open(C).then(c => c.put(e.request, d)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }))); });

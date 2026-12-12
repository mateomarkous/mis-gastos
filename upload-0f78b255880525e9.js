// Guarda solo la "cáscara" de la app (íconos y esta página) para que abra rápido y se vea sin señal.
// Los datos siempre vienen en vivo de tu planilla.
const CACHE = 'mis-gastos-v2';
const SHELL = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png',
  './upload-2ca10578595bbe94.png', './upload-aea2d502b7d2016e.png', './upload-f596ac9a92c39766.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // Google va directo
  e.respondWith(fetch(e.request)
    .then(r => { if (!url.search) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; })
    // sin señal: los atajos (?go=...) abren la misma página guardada
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
});

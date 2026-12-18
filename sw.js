// Guarda la app en el teléfono para que abra sin internet.
const C = 'mi-rutina-v1';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;

  // La página: abre al instante desde el teléfono y se actualiza por detrás cuando hay internet.
  if (r.mode === 'navigate') {
    e.respondWith(caches.match('./index.html').then(hit => {
      const net = fetch(r).then(res => {
        if (res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put('./index.html', cp)); }
        return res;
      }).catch(() => hit);
      return hit || net;
    }));
    return;
  }

  // Íconos y letras: del teléfono si ya están; si no, se bajan y se guardan.
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => {
    if (res.ok || res.type === 'opaque') { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); }
    return res;
  }).catch(() => hit)));
});

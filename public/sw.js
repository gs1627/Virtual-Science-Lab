// Aurora Science Lab — Production Offline Service Worker
// Precache list and build version injected automatically at `vite build` closeBundle.
const CACHE_VERSION = '__AURORA_CACHE_VERSION__';
const CACHE_NAME = `aurora-lab-${CACHE_VERSION}`;
const PRECACHE_URLS = __AURORA_PRECACHE_URLS__;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('aurora-lab-') && k !== CACHE_NAME)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Navigation requests (e.g. deep link /experiment/ohms-law) fallback to cached /index.html
  if (request.mode === 'navigate') {
    event.respondWith(
      caches.match('/index.html').then((cached) => {
        if (cached) {
          return fetch(request)
            .then((networkRes) => {
              if (networkRes && networkRes.ok) {
                const clone = networkRes.clone();
                caches.open(CACHE_NAME).then((c) => c.put('/index.html', clone));
              }
              return networkRes;
            })
            .catch(() => cached);
        }
        return fetch(request).catch(() => caches.match('/index.html'));
      })
    );
    return;
  }

  // Static assets: Cache-first, fallback to network and populate cache
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((networkRes) => {
        if (networkRes && networkRes.status === 200 && networkRes.type === 'basic') {
          const clone = networkRes.clone();
          caches.open(CACHE_NAME).then((c) => c.put(request, clone));
        }
        return networkRes;
      });
    })
  );
});

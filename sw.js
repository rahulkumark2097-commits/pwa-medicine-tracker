const CACHE_NAME = 'meds-shell-v1';
const APP_SHELL = [
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-256.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.map(k => (k !== CACHE_NAME ? caches.delete(k) : null)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) {
        // Return fast, then quietly refresh the cache in the background.
        event.waitUntil(
          fetch(request).then(resp => {
            if (resp && resp.status === 200) {
              caches.open(CACHE_NAME).then(cache => cache.put(request, resp.clone()));
            }
          }).catch(() => {})
        );
        return cached;
      }
      // Not cached: go to network
      return fetch(request).catch(() => caches.match('./index.html'));
    })
  );
});

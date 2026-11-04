const CACHE_NAME = '100toolcrate-v79-2026-11-03';
const PRECACHE_URLS = ['/', '/assets/css/style.css', '/assets/js/theme.js', '/assets/js/main.js'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .catch(() => {
        // A missing optional asset must not block service worker installation.
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

function putInCache(request, response) {
  if (response.ok && response.type === 'basic') {
    const clone = response.clone();
    caches.open(CACHE_NAME)
      .then((cache) => cache.put(request, clone))
      .catch(() => {});
  }
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  // Never cache API traffic or non-http(s) requests.
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;

  // Network first for navigations and code/style assets so deploys land instantly.
  if (event.request.mode === 'navigate' || url.pathname.endsWith('.css') || url.pathname.endsWith('.js') || url.pathname.endsWith('.html')) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          putInCache(event.request, response);
          return response;
        })
        .catch(() => caches.match(event.request).then((cached) => {
          if (cached) return cached;
          if (event.request.mode === 'navigate') {
            return caches.match('/').then((shell) => shell || new Response('Offline', {
              status: 503,
              headers: { 'Content-Type': 'text/plain;charset=utf-8' }
            }));
          }
          return new Response('Offline', {
            status: 503,
            headers: { 'Content-Type': 'text/plain;charset=utf-8' }
          });
        }))
    );
    return;
  }

  // Cache first with network fallback for images, fonts and other static assets.
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          putInCache(event.request, response);
          return response;
        })
        .catch(() => new Response('Offline', {
          status: 504,
          headers: { 'Content-Type': 'text/plain;charset=utf-8' }
        }));
    })
  );
});

const CACHE_NAME = '100toolcrate-v5';
const ASSET_VERSION = '2026-05-29-ui33';
const MAX_CACHE_ITEMS = 60;

const PRECACHE = [
  '/',
  '/tools.html',
  '/about.html',
  '/contact.html',
  '/disclaimer.html',
  '/privacy-policy.html',
  '/terms.html',
  '/manifest.json',
  '/sitemap.xml',
  `/assets/css/style.css?v=${ASSET_VERSION}`,
  `/assets/js/main.js?v=${ASSET_VERSION}`,
  `/assets/js/search.js?v=${ASSET_VERSION}`,
  `/assets/js/theme.js?v=${ASSET_VERSION}`,
  `/assets/js/tools-logic.js?v=${ASSET_VERSION}`
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(PRECACHE.map((url) => cache.add(url).catch(() => {})))
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.pathname.startsWith('/api/')) return;

  event.respondWith(
    fetch(event.request).then((response) => {
      if (response.ok && response.type === 'basic') {
        const clone = response.clone();
        const cacheWork = caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, clone);
          cache.keys().then((keys) => {
            if (keys.length > MAX_CACHE_ITEMS) {
              return Promise.all(
                keys.slice(0, keys.length - MAX_CACHE_ITEMS).map((request) => cache.delete(request))
              );
            }
            return Promise.resolve();
          });
        });
        event.waitUntil(cacheWork);
      }
      return response;
    }).catch(() => caches.match(event.request).then(r => r || new Response('Offline', { status: 503 })))
  );
});

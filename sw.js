const CACHE_NAME = '100toolcrate-v4';
const ASSET_VERSION = '2026-05-28-ui19';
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
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE).catch(() => {}))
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
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, clone);
          cache.keys().then((keys) => {
            if (keys.length > MAX_CACHE_ITEMS) {
              const oldest = keys.sort((a, b) =>
                (a.headers?.get?.('date') || '') > (b.headers?.get?.('date') || '') ? 1 : -1
              );
              oldest.slice(0, keys.length - MAX_CACHE_ITEMS).forEach((k) => cache.delete(k));
            }
          });
        });
      }
      return response;
    }).catch(() => caches.match(event.request) || new Response('Offline', { status: 503 }))
  );
});

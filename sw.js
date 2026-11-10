const CACHE_NAME = '100toolcrate-v88-agent-growth-2026-11-10';
const OFFLINE_URL = '/offline';
const PRECACHE_URLS = [
  '/',
  OFFLINE_URL,
  '/manifest.json',
  '/assets/css/style.css',
  '/assets/js/theme.js',
  '/assets/js/main.js',
  '/assets/js/pwa.js',
  '/assets/pwa/icon-192.png',
  '/assets/pwa/apple-touch-icon.png',
  '/assets/favicon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) =>
        // Cache each entry independently: one optional asset failing must not
        // block the app shell or the offline page from being cached.
        Promise.allSettled(PRECACHE_URLS.map((url) => cache.add(url)))
      )
      .catch(() => {
        // Storage can be unavailable in private modes; the runtime cache still
        // fills as the user browses.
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

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

function putInCache(request, response) {
  if (!response || !response.ok || response.type !== 'basic') return;
  const clone = response.clone();
  caches.open(CACHE_NAME)
    .then((cache) => cache.put(request, clone))
    .catch(() => {});
}

function offlineResponse() {
  return caches.match(OFFLINE_URL, { ignoreSearch: true }).then((cached) => {
    if (cached) return cached;
    return new Response(
      '<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline - 100ToolCrate</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0B0E14;color:#E8EDF6;font-family:system-ui,sans-serif;text-align:center;padding:1.5rem"><main><h1>You are offline</h1><p style="color:#96A2B8">Reconnect and try again.</p><p><a href="/" style="color:#3B82F6">Reload 100ToolCrate</a></p></main></body></html>',
      { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  });
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Never cache API traffic, cross-origin requests, media range requests or
  // extension protocols. The browser handles those normally.
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;
  if (request.headers.has('range')) return;

  // Navigations and code/style documents: network first so deployments land
  // immediately, cache second so the installed app opens without a connection.
  if (
    request.mode === 'navigate' ||
    url.pathname.endsWith('.css') ||
    url.pathname.endsWith('.js') ||
    url.pathname.endsWith('.html') ||
    url.pathname === '/manifest.json'
  ) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          putInCache(request, response);
          return response;
        })
        .catch(() =>
          caches.match(request, { ignoreSearch: true })
            .then((cached) => {
              if (cached) return cached;
              if (request.mode === 'navigate') return offlineResponse();
              return new Response('', { status: 504, statusText: 'Offline' });
            })
        )
    );
    return;
  }

  // Cache first with network fallback for images, fonts and other static assets.
  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(request)
        .then((response) => {
          putInCache(request, response);
          return response;
        })
        .catch(() => new Response('', { status: 504, statusText: 'Offline' }));
    })
  );
});

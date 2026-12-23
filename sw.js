/* ═══════════════════════════════════════════════════════
   HAPPY BIRTHDAY SHEIKH ALI — SERVICE WORKER  (sw.js)
   Ladla Sheikh web jaisa: precache + offline fallback.
═══════════════════════════════════════════════════════ */

const CACHE_NAME = 'happy-birthday-sheikh-ali-v4';

const CACHE_FILES = [
  '/',
  '/index.html',
  '/manifest.json',
  '/sheikh-ali.jpg',
  '/birthday-qr.png',
  '/birthday-qr-card.png',
  '/favicon-16x16.png',
  '/favicon-32x32.png',
  '/apple-touch-icon.png',
  '/web-app-manifest-192x192.png',
  '/web-app-manifest-512x512.png'
];

/* ── INSTALL: cache all files ── */
self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      /* aik file miss ho to poora install fail na ho */
      return Promise.allSettled(CACHE_FILES.map(function (f) { return cache.add(f); }));
    })
  );
  self.skipWaiting();
});

/* ── ACTIVATE: remove old caches ── */
self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys
          .filter(function (key) { return key !== CACHE_NAME; })
          .map(function (key) { return caches.delete(key); })
      );
    })
  );
  self.clients.claim();
});

/* ── FETCH: serve from cache, fallback to network ── */
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  if (e.request.url.startsWith('chrome-extension')) return;

  e.respondWith(
    caches.match(e.request).then(function (cached) {
      if (cached) {
        fetch(e.request).then(function (response) {
          if (response && response.status === 200) {
            caches.open(CACHE_NAME).then(function (cache) {
              cache.put(e.request, response);
            });
          }
        }).catch(function () {});
        return cached;
      }

      return fetch(e.request).then(function (response) {
        if (!response || response.status !== 200) return response;

        var responseClone = response.clone();
        caches.open(CACHE_NAME).then(function (cache) {
          cache.put(e.request, responseClone);
        });
        return response;
      }).catch(function () {
        return caches.match('/index.html');
      });
    })
  );
});

/* skillhac.com service worker: retirement build.
   The site needs no offline layer. The old cache-first worker kept serving stale
   pages and stale build files to returning visitors. This worker's only job is to
   delete every cache, unregister itself, and then stop existing.
   It does not intercept fetches and it never reloads a page. */
self.addEventListener('install', function () { self.skipWaiting(); });

self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.map(function (k) { return caches.delete(k); }));
    } catch (e) {}
    try { await self.registration.unregister(); } catch (e) {}
  })());
});

self.addEventListener('fetch', function () { /* no offline layer, ever */ });

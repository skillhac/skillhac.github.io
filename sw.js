/* Self-destructing service worker (2026-12-11).
   The site needs no offline layer; the cached one kept serving stale pages.
   On install and activate: delete every cache, unregister, do not reload anything. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    try { var keys = await caches.keys(); await Promise.all(keys.map(function (k) { return caches.delete(k); })); } catch (e) {}
    try { await self.registration.unregister(); } catch (e) {}
  })());
});
self.addEventListener('fetch', function () {});

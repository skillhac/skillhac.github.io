/* skillhac.com service worker: retirement build, second revision.
   The site needs no offline layer. The old cache-first worker kept serving stale
   pages and stale build files to returning visitors.
   This worker never intercepts a fetch (no respondWith anywhere), so every request
   goes straight to the network, and it unregisters itself on activate.
   It deliberately does NOT delete caches from here: deleting a cache while an older
   worker is still serving an open page is what makes a navigation fail hard.
   The browser reclaims the orphaned caches on its own schedule. */
self.addEventListener('install', function () { self.skipWaiting(); });

self.addEventListener('activate', function (event) {
  event.waitUntil(self.registration.unregister().catch(function () {}));
});

self.addEventListener('fetch', function () { /* pass everything to the network */ });

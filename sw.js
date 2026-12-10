/* skillhac.com service worker.
   Safe by design: pages are network-first (always fresh when online), hashed build files are
   cache-first, other same-site files are stale-while-revalidate. Videos, forms, other sites and
   non-GET requests are never touched. Bump VERSION to drop every old cache. */
const VERSION = "v14-202612110052";
const PAGES = "pages-" + VERSION;
const ASSETS = "assets-" + VERSION;
const KEEP = [PAGES, ASSETS];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(PAGES).then((c) => c.addAll(["/", "/offline.html", "/learn/", "/journey/", "/gallery/", "/skydive/", "/news/", "/about/", "/speaking/"]).catch(() => {})).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => !KEEP.includes(k)).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

const limit = async (name, max) => {
  const c = await caches.open(name);
  const ks = await c.keys();
  if (ks.length > max) await Promise.all(ks.slice(0, ks.length - max).map((k) => c.delete(k)));
};

const timeout = (ms) => new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms));

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (/\.(mp4|webm|mov)$/i.test(url.pathname) || req.headers.has("range")) return;
  if (url.pathname === "/sw.js") return;

  if (req.mode === "navigate") {
    e.respondWith((async () => {
      try {
        // no-store: never let the browser's own 10-minute HTML cache hand back last deploy's page.
        const res = await Promise.race([fetch(req, { cache: "no-store" }), timeout(6000)]);
        if (res && res.ok) { const c = await caches.open(PAGES); c.put(req, res.clone()); limit(PAGES, 80); }
        return res;
      } catch (err) {
        const hit = (await caches.match(req, { ignoreSearch: true })) || (await caches.match("/offline.html")) || (await caches.match("/"));
        if (hit) return hit;
        return new Response("<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><title>Offline</title><body style='font-family:sans-serif;text-align:center;padding:3rem'><h1>You are offline</h1><p>Reconnect and reload to see skillhac.com.</p>", { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } });
      }
    })());
    return;
  }

  if (url.pathname.startsWith("/_next/static/")) {
    e.respondWith(caches.open(ASSETS).then(async (c) => {
      const hit = await c.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) c.put(req, res.clone());
      return res;
    }));
    return;
  }

  e.respondWith(caches.open(ASSETS).then(async (c) => {
    const hit = await c.match(req);
    const net = fetch(req).then((res) => { if (res.ok) { c.put(req, res.clone()); limit(ASSETS, 300); } return res; }).catch(() => hit);
    return hit || net;
  }));
});

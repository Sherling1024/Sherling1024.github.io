// 静态站 Service Worker：回访秒开（HTML 过期返回同时后台更新；静态资源缓存优先）
const CACHE = "sherling-site-v1";
const isHashed = (p) => p.startsWith("/_astro/");

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith("sherling-site-") && k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === "/sw.js") return;

  if (req.mode === "navigate") {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const key = url.origin + url.pathname;
      const cached = await cache.match(key);
      const network = fetch(req).then((res) => {
        if (res && res.ok) cache.put(key, res.clone());
        return res;
      }).catch(() => null);
      if (cached) {
        event.waitUntil(network);
        return cached;
      }
      return (await network) || Response.error();
    })());
    return;
  }

  const staticAsset = isHashed(url.pathname) || url.pathname === "/city-bounds-all.json" || /\.(css|js|webp|jpe?g|png|svg|ico|woff2?)$/i.test(url.pathname);
  if (!staticAsset) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(req);
    if (cached) {
      if (!isHashed(url.pathname)) {
        event.waitUntil(fetch(req).then((r) => { if (r && r.ok) cache.put(req, r.clone()); }).catch(() => {}));
      }
      return cached;
    }
    try {
      const res = await fetch(req);
      if (res && res.ok) cache.put(req, res.clone());
      return res;
    } catch {
      return cached || Response.error();
    }
  })());
});

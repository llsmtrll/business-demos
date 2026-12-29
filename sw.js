const CACHE_NAME = "v3-business-demos-pwa-v3";
const PRECACHE_URLS = [
  "/",
  "/index.html",
  "/privacy.html",
  "/sales-inventory/index.html",
  "/sales-inventory/styles.css",
  "/sales-inventory/app.js",
  "/sales-inventory/manifest.webmanifest",
  "/manifest.webmanifest",
  "/shared/v3-theme.css",
  "/shared/xlsx-export.js",
  "/shared/pwa-install.js",
  "/assets/icons/icon-192.png",
  "/assets/icons/icon-512.png",
  "/assets/icons/apple-touch-icon.png",
  "/projects-costing/index.html",
  "/projects-costing/styles.css",
  "/projects-costing/app.js",
  "/projects-costing/manifest.webmanifest",
  "/receivables-cashflow/index.html",
  "/receivables-cashflow/styles.css",
  "/receivables-cashflow/app.js",
  "/receivables-cashflow/manifest.webmanifest",
  "/compliance-radar/index.html",
  "/compliance-radar/styles.css",
  "/compliance-radar/app.js",
  "/compliance-radar/manifest.webmanifest"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then((cached) => {
          if (cached) return cached;
          if (req.mode === "navigate") {
            return caches.match(url.pathname) || caches.match("/index.html");
          }
          return new Response("غير متاح دون اتصال حالياً", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
        })
      )
  );
});

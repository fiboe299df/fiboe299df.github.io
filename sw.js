const CACHE_PREFIX = "hsv-player-guide-intern-";
const SHELL_CACHE = `${CACHE_PREFIX}v102-shell`;
const IMAGE_CACHE = `${CACHE_PREFIX}v102-images`;
const DATA_CACHE = `${CACHE_PREFIX}v102-data`;
const ACTIVE_CACHES = [SHELL_CACHE, IMAGE_CACHE, DATA_CACHE];
const APP_SHELL = [
  "/", "/restaurants/", "/cafes/", "/events/", "/reservieren/", "/karte/",
  "/manifest.webmanifest", "/favicon-r93.png", "/pwa-icon-192.png", "/pwa-icon-512.png"
];
const LIMITS = { [SHELL_CACHE]: 180, [IMAGE_CACHE]: 64, [DATA_CACHE]: 12 };

async function store(cacheName, request, response) {
  if (!response || !response.ok || response.type === "opaque") return;
  try {
    const cache = await caches.open(cacheName);
    await cache.put(request, response);
    const keys = await cache.keys();
    const limit = LIMITS[cacheName];
    await Promise.all(keys.slice(0, Math.max(0, keys.length - limit)).map((key) => cache.delete(key)));
  } catch {
    // Quota/private browsing errors must not break an online request.
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    await Promise.all(APP_SHELL.map(async (path) => {
      const response = await fetch(path, { cache: "reload" });
      if (!response.ok) throw new Error(`App-Shell konnte nicht geladen werden: ${path}`);
      await cache.put(path, response);
    }));
    try {
      const response = await fetch("/", { cache: "no-store" });
      if (response.ok) {
        const html = await response.text();
        const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^" ]+\.(?:js|css))"/g)].map((match) => match[1]);
        await cache.addAll([...new Set(assets)]);
      }
    } catch { /* The next online visit fills the runtime cache. */ }
    for (const path of ["/data/hamburg-districts.geojson", "/manus-routes.json"]) {
      try { await store(DATA_CACHE, path, await fetch(path, { cache: "no-store" })); } catch { /* Optional. */ }
    }
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith(CACHE_PREFIX) && !ACTIVE_CACHES.includes(key)).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

function isCacheable(request) {
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return false;
  return !["/api/", "/__manus", "/manus-oauth", "/manus-storage"].some((prefix) => url.pathname.startsWith(prefix));
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (!isCacheable(request)) return;
  const path = new URL(request.url).pathname;
  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const response = await fetch(request, { cache: "reload" });
        if (response.ok) event.waitUntil(store(SHELL_CACHE, path, response.clone()));
        return response;
      } catch {
        return await caches.match(request, { ignoreSearch: true })
          || await caches.match(path)
          || await caches.match("/")
          || new Response("Der Guide ist offline noch nicht gespeichert.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
      }
    })());
    return;
  }
  if (path.startsWith("/data/") || path === "/manus-routes.json" || path === "/manifest.webmanifest") {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) event.waitUntil(store(DATA_CACHE, request, response.clone()));
        else { const cached = await caches.match(request); if (cached) return cached; }
        return response;
      } catch { return await caches.match(request) || Response.error(); }
    })());
    return;
  }
  const image = /\.(png|jpg|jpeg|webp|avif|svg)$/i.test(path);
  if (path.startsWith("/assets/") || image || /\.woff2?$/i.test(path)) {
    const cacheName = image ? IMAGE_CACHE : SHELL_CACHE;
    event.respondWith((async () => {
      const cached = await caches.match(request);
      if (cached) return cached;
      const response = await fetch(request, { cache: "reload" });
      if (response.ok) event.waitUntil(store(cacheName, request, response.clone()));
      return response;
    })());
  }
});

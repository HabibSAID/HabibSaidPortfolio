const cacheName = "room-80e1565b9c5508";
const contentToCache = [
    "Build/Builds.loader.js",
    "Build/Builds.framework.js.gz",
    "Build/Builds.data.gz",
    "Build/Builds.wasm.gz",
    "TemplateData/style.css"

];

self.addEventListener('install', function (e) {
    console.log('[Service Worker] Install');
    
    e.waitUntil((async function () {
      const cache = await caches.open(cacheName);
      console.log('[Service Worker] Caching all: app shell and content');
      await cache.addAll(contentToCache);
    })());
});

self.addEventListener('fetch', function (e) {
    if(e.request.method !== "GET" || e.request.headers.has("Range") || e.request.url.includes("/StreamingAssets/") || !contentToCache.some(path => new URL(path, self.registration.scope).href === e.request.url)) return;
    e.respondWith((async function () {
      let response = await (await caches.open(cacheName)).match(e.request);
      console.log(`[Service Worker] Fetching resource: ${e.request.url}`);
      if (response) { return response; }

      response = await fetch(e.request);
      const cache = await caches.open(cacheName);
      console.log(`[Service Worker] Caching new resource: ${e.request.url}`);
      cache.put(e.request, response.clone());
      return response;
    })());
});

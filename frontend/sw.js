const CACHE_NAME = "bacolod-commute-v2";
const FILES = ["./", "./index.html", "./app.js", "./admin.html", "./manifest.json"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(FILES)));
});

self.addEventListener("fetch", (e) => {
  if (e.request.url.includes("/api/")) return; // Let app.js handle API caching
  e.respondWith(
    caches.match(e.request).then((cached) => cached || fetch(e.request))
  );
});
const CACHE = "hombeauty-poc-v1";
const HOME = new URL("./index.html", self.location).href;

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE).then(cache =>
      cache.addAll(["./index.html", "./manifest.json"])
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key =>
          key.startsWith("hombeauty-poc-") && key !== CACHE
        ).map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request, {cache: "no-store"})
        .then(response => {
          if (response.ok) {
            const copy = response.clone();
            return caches.open(CACHE).then(cache =>
              cache.put(HOME, copy)
            ).then(() => response);
          }
          return caches.match(HOME)
            .then(saved => saved || response);
        })
        .catch(() => caches.match(HOME))
    );
  }
});

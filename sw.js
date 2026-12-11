const CACHE = "hombeauty-poc-v3";
const HOME = new URL("./index.html", self.location).href;

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE).then(cache =>
      cache.addAll([
        new Request("./index.html", {cache: "reload"}),
        new Request("./manifest.json", {cache: "reload"})
      ])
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
        .then(async response => {
          if (response.ok) {
            const copy = response.clone();
            try {
              const cache = await caches.open(CACHE);
              await cache.put(HOME, copy);
            } catch (error) {
              console.error(error);
            }
            return response;
          }
          return (await caches.match(HOME)) || response;
        })
        .catch(async () =>
          (await caches.match(HOME)) ||
          new Response("Không thể mở ứng dụng ngoại tuyến.", {
            status: 503,
            headers: {
              "Content-Type": "text/plain; charset=utf-8"
            }
          })
        )
    );
  }
});

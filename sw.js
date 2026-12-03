const CACHE_PREFIX = "english-time-static";
const CACHE_NAME = `${CACHE_PREFIX}-1.3.10`;
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/style.css?v=1.3.10",
  "./css/admin.css?v=1.3.10",
  "./js/data.js?v=1.3.10",
  "./js/rewards-config.js?v=1.3.10",
  "./js/rewards.js?v=1.3.10",
  "./js/backpack-ball.js?v=1.3.10",
  "./js/clock-scanner.js?v=1.3.10",
  "./js/seasons-elevator.js?v=1.3.10",
  "./js/missing-data.js?v=1.3.10",
  "./js/alphabet-games.js?v=1.3.10",
  "./js/admin.js?v=1.3.10",
  "./js/asteroid-game.js?v=1.1.0",
  "./js/app.js?v=1.3.10",
  "./admin.html"
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(APP_SHELL);
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    event.waitUntil(self.skipWaiting());
  }
});

async function networkFirst(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) {
      return cached;
    }
    if (request.mode === "navigate") {
      return cache.match("./index.html");
    }
    return Response.error();
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request, { ignoreSearch: true });
  if (cached) {
    return cached;
  }
  try {
    const response = await fetch(request);
    if (response.ok) {
      await cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    return Response.error();
  }
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") {
    return;
  }
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }
  if (request.mode === "navigate"
    || request.destination === "script"
    || request.destination === "style"
    || request.destination === "manifest") {
    event.respondWith(networkFirst(request));
    return;
  }
  if (request.destination === "audio"
    || request.destination === "image"
    || request.destination === "font") {
    event.respondWith(cacheFirst(request));
  }
});

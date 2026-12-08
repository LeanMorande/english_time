const CACHE_PREFIX = "english-time-static";
const CACHE_NAME = `${CACHE_PREFIX}-1.3.35`;
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/tokens-base.css?v=1.3.32",
  "./css/dashboard.css?v=1.3.32",
  "./css/minigames-core.css?v=1.3.32",
  "./css/asteroid-hud.css?v=1.3.32",
  "./css/minigames.css?v=1.3.32",
  "./css/practice.css?v=1.3.32",
  "./css/overlays-rewards.css?v=1.3.32",
  "./css/motion.css?v=1.3.32",
  "./css/responsive.css?v=1.3.32",
  "./css/dashboard-numbers.css?v=1.3.32",
  "./css/guides-rewards.css?v=1.3.32",
  "./css/dashboard-games.css?v=1.3.32",
  "./css/navigation-responsive.css?v=1.3.32",
  "./css/game-effects.css?v=1.3.32",
  "./css/admin.css?v=1.3.32",
  "./js/data/vocabulary.js?v=1.3.23",
  "./js/data/number-levels.js?v=1.3.23",
  "./js/data/game-catalog.js?v=1.3.23",
  "./js/data.js?v=1.3.23",
  "./js/i18n.js?v=1.3.26",
  "./js/rewards-config.js?v=1.3.22",
  "./js/game-orchestrator.js?v=1.3.35",
  "./js/rewards.js?v=1.3.29",
  "./js/backpack-ball.js?v=1.3.22",
  "./js/clock-scanner.js?v=1.3.22",
  "./js/seasons-elevator.js?v=1.3.22",
  "./js/missing-data.js?v=1.3.22",
  "./js/alphabet-games.js?v=1.3.34",
  "./js/admin-state.js?v=1.3.33",
  "./js/admin-diagnostics.js?v=1.3.33",
  "./js/admin-resources.js?v=1.3.33",
  "./js/admin-ui.js?v=1.3.33",
  "./js/admin.js?v=1.3.33",
  "./js/asteroid-game.js?v=1.1.2",
  "./js/games/cartridge-registry.js?v=1.3.34",
  "./js/games/asteroid-cartridge.js?v=1.3.34",
  "./js/games/cartridge-host.js?v=1.3.34",
  "./js/audio.js?v=1.3.27",
  "./js/session-nav.js?v=1.3.28",
  "./js/practice-views.js?v=1.3.31",
  "./js/app.js?v=1.3.34",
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

function isUsableResponse(request, response) {
  if (!response || !response.ok) {
    return false;
  }
  const contentType = response.headers.get("content-type") || "";
  if (request.destination === "audio"
    || request.destination === "image"
    || request.destination === "font"
    || request.destination === "script"
    || request.destination === "style"
    || request.destination === "manifest") {
    return !/text\/html/i.test(contentType);
  }
  return true;
}

async function applyRangeResponse(request, response) {
  const range = request.headers.get("range");
  if (!range || !/^bytes=/i.test(range) || response.status === 206) {
    return response;
  }
  try {
    const body = await response.arrayBuffer();
    const match = range.match(/^bytes=(\d*)-(\d*)$/i);
    if (!match) {
      return new Response("", {
        status: 416,
        statusText: "Requested Range Not Satisfiable",
        headers: { "Content-Range": `bytes */${body.byteLength}` }
      });
    }
    let start;
    let end;
    if (!match[1] && match[2]) {
      const suffixLength = Number(match[2]);
      start = Math.max(body.byteLength - suffixLength, 0);
      end = body.byteLength - 1;
    } else {
      start = match[1] ? Number(match[1]) : 0;
      end = match[2] ? Number(match[2]) : body.byteLength - 1;
    }
    if (!Number.isInteger(start) || !Number.isInteger(end)
      || start < 0 || end < start || start >= body.byteLength) {
      return new Response("", {
        status: 416,
        statusText: "Requested Range Not Satisfiable",
        headers: { "Content-Range": `bytes */${body.byteLength}` }
      });
    }
    end = Math.min(end, body.byteLength - 1);
    const headers = new Headers(response.headers);
    headers.set("Accept-Ranges", "bytes");
    headers.set("Content-Length", String(end - start + 1));
    headers.set("Content-Range", `bytes ${start}-${end}/${body.byteLength}`);
    return new Response(body.slice(start, end + 1), {
      status: 206,
      statusText: "Partial Content",
      headers
    });
  } catch (error) {
    return response;
  }
}

async function networkFirst(request) {
  try {
    const response = await fetch(request);
    if (isUsableResponse(request, response)) {
      const cache = await caches.open(CACHE_NAME);
      if (request.destination !== "audio" || !request.headers.get("range")) {
        await cache.put(request.url, response.clone());
      }
    } else if (request.destination === "audio") {
      return new Response("", {
        status: 404,
        statusText: "Audio asset not found",
        headers: { "Content-Type": "text/plain; charset=utf-8" }
      });
    }
    return response;
  } catch (error) {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request.url, { ignoreSearch: true });
    if (cached && isUsableResponse(request, cached)) {
      if (request.destination === "audio") {
        return applyRangeResponse(request, cached);
      }
      return cached;
    }
    if (cached) {
      await cache.delete(request.url, { ignoreSearch: true });
    }
    if (request.mode === "navigate") {
      return cache.match("./index.html");
    }
    return Response.error();
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request.url, { ignoreSearch: true });
  if (cached && isUsableResponse(request, cached)) {
    return applyRangeResponse(request, cached);
  }
  if (cached) {
    await cache.delete(request.url, { ignoreSearch: true });
  }
  try {
    const response = await fetch(request);
    if (isUsableResponse(request, response)) {
      await cache.put(request.url, response.clone());
      return applyRangeResponse(request, response);
    }
    if (request.destination === "audio") {
      return new Response("", {
        status: 404,
        statusText: "Audio asset not found",
        headers: { "Content-Type": "text/plain; charset=utf-8" }
      });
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
  if (request.destination === "audio") {
    event.respondWith(networkFirst(request));
    return;
  }
  if (request.destination === "image"
    || request.destination === "font") {
    event.respondWith(cacheFirst(request));
  }
});

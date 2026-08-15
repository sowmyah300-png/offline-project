/**
 * AEGIS Service Worker — Offline-First Caching
 *
 * STRATEGY:
 * - Static assets (JS, CSS, fonts): Cache-first (fast loads)
 * - API calls: Network-first with cache fallback (fresh data when possible)
 * - HTML: Network-first (always get latest)
 *
 * This enables the app to work even when completely offline.
 */

const CACHE_NAME = "aegis-v3";
const API_CACHE = "aegis-api-v3";

// Static assets to pre-cache on install
const STATIC_ASSETS = [
  "/",
  "/index.html",
];

// Install: pre-cache the app shell
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("[AEGIS SW] Pre-caching app shell");
      return cache.addAll(STATIC_ASSETS);
    })
  );
  // Activate immediately (don't wait for old SW to finish)
  self.skipWaiting();
});

// Activate: clean up old caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME && key !== API_CACHE)
          .map((key) => {
            console.log("[AEGIS SW] Removing old cache:", key);
            return caches.delete(key);
          })
      );
    })
  );
  // Take control of all pages immediately
  self.clients.claim();
});

// Fetch: handle requests with appropriate strategy
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== "GET") return;

  // API requests: network-first with cache fallback
  if (url.pathname.startsWith("/api/")) {
    event.respondWith(networkFirstWithCache(request));
    return;
  }

  // Static assets: cache-first
  event.respondWith(cacheFirstWithNetwork(request));
});

/**
 * Network-first: Try network, fall back to cache.
 * Used for API calls — we want fresh data but can use stale if offline.
 */
async function networkFirstWithCache(request) {
  const cache = await caches.open(API_CACHE);

  try {
    const response = await fetch(request);
    // Cache successful API responses
    if (response.ok) {
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    // Network failed — try cache
    const cached = await cache.match(request);
    if (cached) {
      console.log("[AEGIS SW] Serving cached API:", request.url);
      return cached;
    }
    // Nothing in cache either — return offline JSON
    return new Response(
      JSON.stringify({ error: "offline", message: "You are currently offline" }),
      {
        status: 503,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}

/**
 * Cache-first: Try cache, fall back to network.
 * Used for static assets — they don't change often.
 */
async function cacheFirstWithNetwork(request) {
  const cached = await caches.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    // Cache the new response for next time
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    // Both cache and network failed — return the offline page
    if (request.headers.get("accept")?.includes("text/html")) {
      const offlineCache = await caches.match("/");
      if (offlineCache) return offlineCache;
    }
    return new Response("Offline", { status: 503 });
  }
}

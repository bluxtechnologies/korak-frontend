/**
 * Korak Digitals minimal install-ready Service Worker.
 *
 * Security boundary (Doc 04 & Doc 14):
 * - NEVER caches authenticated API responses, wallet data, or dynamic dashboard pages.
 * - ONLY precaches the branded /connection-lost offline fallback page and app icons.
 */

const CACHE_NAME = "korak-offline-v2";
const OFFLINE_URL = "/connection-lost";
const PRECACHE_ASSETS = [
  OFFLINE_URL,
  "/icons/icon-192x192.png",
  "/icons/icon-512x512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .catch(() => {
        // Non-blocking: install should not fail if an optional asset is temporarily unavailable
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("korak-offline-") && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;

  // Only intercept top-level GET page navigations on the same origin
  if (request.method !== "GET" || request.mode !== "navigate") {
    return;
  }

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  // Strictly never intercept API or Sanctum endpoints
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/sanctum/")) {
    return;
  }

  event.respondWith(
    fetch(request).catch(async () => {
      const cached = await caches.match(OFFLINE_URL);
      if (cached) {
        return cached;
      }

      return new Response(
        `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Connection Lost — Korak Digitals</title><style>body{font-family:system-ui,-apple-system,sans-serif;display:flex;min-height:100vh;margin:0;align-items:center;justify-content:center;background:#fff;color:#141416;padding:24px;text-align:center}.card{max-width:400px;border:1px solid #e8e8e8;border-radius:16px;padding:32px}h1{font-size:20px;margin:0 0 8px}p{color:#666;font-size:14px;line-height:1.5;margin:0 0 20px}button{background:#F5C400;color:#141416;border:none;border-radius:10px;padding:10px 20px;font-size:14px;font-weight:600;cursor:pointer;width:100%}</style></head><body><div class="card"><h1>Connection lost</h1><p>You appear to be offline. Check your internet connection and try again.</p><button onclick="window.location.reload()">Try again</button></div></body></html>`,
        {
          status: 503,
          headers: { "Content-Type": "text/html; charset=utf-8" },
        }
      );
    })
  );
});

const CACHE_NAME = "smartpay-cache-v1";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./admin.html",
  "./style.css",
  "./script.js",
  "./manifest.json"
];

// Install: Cache core app files
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(CORE_ASSETS);
    })
  );
  self.skipWaiting();
});

// Activate: Clean old caches and take control immediately
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Fetch: Network-first for dynamic/Firebase/HTML requests, cache-first for static assets
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);

  // Always let Firebase Realtime Database & external API calls go directly to network
  if (url.hostname.includes("firebaseio.com") || url.hostname.includes("googleapis.com") || url.hostname.includes("gstatic.com")) {
    return;
  }

  // Same-origin requests
  if (url.origin === self.location.origin) {
    const isHtml = req.mode === "navigate" || url.pathname.endsWith(".html");

    if (isHtml) {
      event.respondWith(
        fetch(req)
          .then((res) => {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
            return res;
          })
          .catch(() => caches.match(req).then((cached) => cached || caches.match("./index.html")))
      );
      return;
    }

    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        });
      })
    );
  }
});

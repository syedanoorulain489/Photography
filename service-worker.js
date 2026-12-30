const CACHE_NAME = "pixelframe-v3";
const OFFLINE_URL = "./offline.html";

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./portfolio.html",
  "./services.html",
  "./about.html",
  "./booking.html",
  "./contact.html",
  "./offline.html",
  "./style.css",
  "./script.js",
  "./manifest.json",
  "./images/icon-192.png",
  "./images/icon-512.png",
  "./images/icon-maskable-512.png",
  "./images/apple-touch-icon.png",
  "./images/favicon-32.png",
  "./images/hero-wedding.jpg",
  "./images/cat-wedding.jpg",
  "./images/cat-portrait.jpg",
  "./images/cat-fashion.jpg",
  "./images/cat-commercial.jpg",
  "./images/feat-traditional.jpg",
  "./images/feat-suit.jpg",
  "./images/feat-event.jpg",
  "./images/studio-workspace.jpg",
  "./images/hero-portfolio.jpg",
  "./images/port-wedding-1.jpg",
  "./images/port-wedding-2.jpg",
  "./images/port-portrait-1.jpg",
  "./images/port-portrait-2.jpg",
  "./images/port-fashion-1.jpg",
  "./images/port-fashion-2.jpg",
  "./images/port-product-1.jpg",
  "./images/port-product-2.jpg",
  "./images/port-event-2.jpg",
  "./images/event-floral.jpg",
  "./images/nature-forest.jpg",
  "./images/nature-lake.jpg",
  "./images/hero-services.jpg",
  "./images/svc-wedding.jpg",
  "./images/svc-portrait.jpg",
  "./images/svc-fashion.jpg",
  "./images/svc-product.jpg",
  "./images/svc-event.jpg",
  "./images/svc-commercial.jpg",
  "./images/hero-about.jpg",
  "./images/wedding-hands.jpg",
  "./images/team-alex.jpg",
  "./images/team-sam.jpg",
  "./images/team-jamie.jpg",
  "./images/studio-camera.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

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

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() =>
          caches.match(request).then((cached) => cached || caches.match(OFFLINE_URL))
        )
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const fetchPromise = fetch(request)
        .then((response) => {
          if (response && response.status === 200 && response.type === "basic") {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);

      return cached || fetchPromise;
    })
  );
});

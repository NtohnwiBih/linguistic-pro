// Minimal service worker: makes the app installable without caching anything,
// so it can't serve stale pages or interfere with auth and API requests.

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// Pass-through fetch handler (satisfies installability checks).
self.addEventListener("fetch", () => {
  // Intentionally empty: the browser handles the request normally.
});
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim());
});

self.addEventListener('fetch', (event) => {
  // Pass through everything, just need SW for basic PWA installability requirements
  // In a real production app, you would add offline caching strategies here
  event.respondWith(fetch(event.request));
});

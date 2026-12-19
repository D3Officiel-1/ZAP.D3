// Service Worker minimal pour reconnaissance PWA par iOS
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim());
});

self.addEventListener('fetch', (event) => {
  // Stratégie pass-through : se comporte comme un site web standard
  return;
});

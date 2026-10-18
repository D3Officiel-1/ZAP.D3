const CACHE_NAME = 'd3-objectif-v1';
const ASSETS_TO_CACHE = [
  '/',
  '/history',
  '/settings',
  '/stats',
  '/manifest.json',
  '/logo.svg',
];

// Installation : Mise en cache des routes prioritaires
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// Activation : Nettoyage des anciens caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Interception des requêtes : Réseau en priorité, Cache en secours
self.addEventListener('fetch', (event) => {
  // On ne met pas en cache les requêtes non-GET ou les API externes spécifiques si nécessaire
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // Si la réponse est valide, on la clone et on met à jour le cache
        if (response.status === 200) {
          const responseToCache = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return response;
      })
      .catch(() => {
        // En cas d'échec réseau, on cherche dans le cache
        return caches.match(event.request).then((cachedResponse) => {
          if (cachedResponse) {
            return cachedResponse;
          }
          // Si rien n'est en cache et que c'est une navigation, on pourrait renvoyer la home
          if (event.request.mode === 'navigate') {
            return caches.match('/');
          }
        });
      })
  );
});

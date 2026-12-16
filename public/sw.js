// Lightweight PWA Service Worker for ScanGo Invoice
// Enables native "Install app" support without caching stale HTML or interfering with Firebase Auth/Firestore.

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/__/') || url.pathname.startsWith('/api/')) return;

  // Network pass-through keeps deployments and live billing data always up to date.
  event.respondWith(fetch(event.request));
});

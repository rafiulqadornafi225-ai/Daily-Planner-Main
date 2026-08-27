// Progressive Web App (PWA) Service Worker for Lifetime Offline Capabilities
const CACHE_NAME = 'my-daily-planner-offline-v3';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/manifest.json'
];

// Install Event - Pre-cache minimal shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Service Worker] Pre-caching core shell assets...');
      return cache.addAll(ASSETS_TO_CACHE).catch((error) => {
        console.warn('[Service Worker] Pre-cache failed (this is fine as they will be cached on first load):', error);
      });
    })
  );
  self.skipWaiting();
});

// Activate Event - Clean up older caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            console.log('[Service Worker] Cleaning up old cache:', key);
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch Event - Dynamic Cache-First & Stale-While-Revalidate Strategy
self.addEventListener('fetch', (event) => {
  const request = event.request;
  
  // Only handle GET requests
  if (request.method !== 'GET') {
    return;
  }

  // Filter out non-http protocols (like chrome-extension://, data:// etc.)
  try {
    const url = new URL(request.url);
    if (!url.protocol.startsWith('http')) {
      return;
    }
  } catch (err) {
    return;
  }

  // Skip caching Firestore/Firebase requests, securetokens, identitytoolkits, or Chrome extensions
  if (
    request.url.includes('firestore.googleapis.com') || 
    request.url.includes('identitytoolkit') || 
    request.url.includes('securetoken') ||
    request.url.includes('googleapis.com/v1') ||
    request.url.includes('firebaseapp.com')
  ) {
    return;
  }

  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      // Return cached asset if found
      if (cachedResponse) {
        // Fetch in background to update cache silently (Stale-While-Revalidate)
        fetch(request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200 && (networkResponse.type === 'basic' || networkResponse.type === 'cors')) {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(request, responseToCache);
            });
          }
        }).catch(() => {
          // Ignore background fetch errors when offline
        });
        return cachedResponse;
      }

      // If not cached, fetch from network and cache for subsequent offline accesses
      return fetch(request).then((networkResponse) => {
        if (!networkResponse || networkResponse.status !== 200 || (networkResponse.type !== 'basic' && networkResponse.type !== 'cors')) {
          return networkResponse;
        }

        const responseToCache = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(request, responseToCache);
        });

        return networkResponse;
      }).catch((err) => {
        console.log('[Service Worker] Fetch failed, device is probably offline:', err);
        // If navigate request fails, fallback to index.html shell
        if (request.mode === 'navigate') {
          return caches.match('/');
        }
      });
    })
  );
});

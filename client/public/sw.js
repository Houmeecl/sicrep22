// Service Worker for SICREP PWA
const CACHE_NAME = 'sicrep-v2';
const OFFLINE_PAGE = '/offline.html';

const urlsToCache = [
  '/',
  '/index.html',
  '/nfc-scanner',
  '/generate-seal',
  '/nfc-traceability',
  '/manifest.json',
  OFFLINE_PAGE,
];

// Install event - cache resources
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[SW] Opened cache v2');
        return cache.addAll(urlsToCache).catch(err => {
          console.error('[SW] Cache addAll failed:', err);
        });
      })
  );
  self.skipWaiting();
});

// Fetch event - estrategias diferenciadas por tipo de recurso
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // API requests: Network-first (datos frescos)
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(networkFirst(request));
  }
  // Assets estáticos (JS, CSS, imágenes): Cache-first (rendimiento)
  else if (request.destination === 'script' ||
           request.destination === 'style' ||
           request.destination === 'image' ||
           request.destination === 'font') {
    event.respondWith(cacheFirst(request));
  }
  // Navegación (HTML): Stale-while-revalidate con offline fallback
  else if (request.mode === 'navigate') {
    event.respondWith(staleWhileRevalidate(request));
  }
  // Otros: estrategia por defecto
  else {
    event.respondWith(cacheFirst(request));
  }
});

// Network-first: Intenta red, fallback a cache
async function networkFirst(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    const cached = await caches.match(request);
    if (cached) {
      console.log('[SW] Serving API from cache (offline):', request.url);
      return cached;
    }
    // Si no hay cache, retornar respuesta offline
    return new Response(JSON.stringify({
      error: 'Sin conexión',
      offline: true
    }), {
      headers: { 'Content-Type': 'application/json' },
      status: 503
    });
  }
}

// Cache-first: Cache primero, fallback a red
async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) {
    return cached;
  }

  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    console.error('[SW] Cache-first fetch failed:', error);
    return new Response('Offline', { status: 503 });
  }
}

// Stale-while-revalidate: Retorna cache pero actualiza en background
async function staleWhileRevalidate(request) {
  const cached = await caches.match(request);

  const fetchPromise = fetch(request).then(response => {
    if (response.ok) {
      const cache = caches.open(CACHE_NAME);
      cache.then(c => c.put(request, response.clone()));
    }
    return response;
  }).catch(async () => {
    // Si falla la red y tenemos cache, usarlo
    if (cached) {
      return cached;
    }
    // Si no hay cache, mostrar página offline
    return caches.match(OFFLINE_PAGE);
  });

  // Retorna cache inmediatamente si existe, sino espera la red
  return cached || fetchPromise;
}

// Activate event - cleanup old caches
self.addEventListener('activate', (event) => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Background sync for offline NFC scans
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-nfc-scans') {
    event.waitUntil(syncNFCScans());
  }
});

async function syncNFCScans() {
  // Get pending scans from IndexedDB
  const db = await openDB();
  const tx = db.transaction('pendingScans', 'readonly');
  const store = tx.objectStore('pendingScans');
  const scans = await store.getAll();

  // Sync each scan
  for (const scan of scans) {
    try {
      const response = await fetch('/api/nfc-events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(scan.data),
      });

      if (response.ok) {
        // Remove from pending
        const deleteTx = db.transaction('pendingScans', 'readwrite');
        const deleteStore = deleteTx.objectStore('pendingScans');
        await deleteStore.delete(scan.id);
      }
    } catch (error) {
      console.error('Error syncing scan:', error);
    }
  }
}

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('SICREP', 1);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains('pendingScans')) {
        db.createObjectStore('pendingScans', { keyPath: 'id', autoIncrement: true });
      }
    };
  });
}

// Push notifications for certification updates
self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : {};
  const title = data.title || 'SICREP Notification';
  const options = {
    body: data.body || 'Nueva actualización disponible',
    icon: '/icon-192x192.png',
    badge: '/icon-72x72.png',
    vibrate: [200, 100, 200],
    data: data,
    actions: [
      { action: 'view', title: 'Ver' },
      { action: 'close', title: 'Cerrar' }
    ]
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'view') {
    event.waitUntil(
      clients.openWindow(event.notification.data.url || '/')
    );
  }
});

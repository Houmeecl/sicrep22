// SICREP Service Worker - Production Ready
// Version 2.0.0 - Advanced PWA with offline-first strategy

const VERSION = '2.0.0';
const CACHE_NAME = `sicrep-v${VERSION}`;
const CACHE_URLS = {
  // Core app shell
  APP_SHELL: `sicrep-shell-v${VERSION}`,
  // Static assets
  STATIC: `sicrep-static-v${VERSION}`,
  // API responses
  API: `sicrep-api-v${VERSION}`,
  // Images and media
  MEDIA: `sicrep-media-v${VERSION}`,
};

// Files to precache immediately
const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.json',
  // Critical routes for offline
  '/login',
  '/esg',
  '/reports',
  '/nfc-scanning',
  '/validate-nfc',
];

// API endpoints to cache (Network-first strategy)
const API_CACHE_PATTERNS = [
  '/api/stats',
  '/api/certifications',
  '/api/providers',
  '/api/esg-metrics',
  '/api/cps',
];

// Static assets patterns (Cache-first strategy)
const STATIC_CACHE_PATTERNS = [
  /\.js$/,
  /\.css$/,
  /\.woff2?$/,
  /\.png$/,
  /\.jpg$/,
  /\.svg$/,
];

// ========================================
// INSTALL - Precache critical resources
// ========================================
self.addEventListener('install', (event) => {
  console.log('[SW] Installing version:', VERSION);
  
  event.waitUntil(
    (async () => {
      // Open cache and add precache URLs
      const cache = await caches.open(CACHE_URLS.APP_SHELL);
      
      try {
        await cache.addAll(PRECACHE_URLS);
        console.log('[SW] Precached app shell');
      } catch (error) {
        console.warn('[SW] Precache failed for some resources:', error);
        // Continue anyway - partial cache is better than none
      }
      
      // Skip waiting to activate immediately
      self.skipWaiting();
    })()
  );
});

// ========================================
// ACTIVATE - Cleanup old caches
// ========================================
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating version:', VERSION);
  
  event.waitUntil(
    (async () => {
      // Get all cache names
      const cacheNames = await caches.keys();
      
      // Delete old caches
      const validCaches = Object.values(CACHE_URLS);
      await Promise.all(
        cacheNames.map(cacheName => {
          if (!validCaches.includes(cacheName)) {
            console.log('[SW] Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
      
      // Claim all clients immediately
      await self.clients.claim();
      console.log('[SW] Now controlling all clients');
    })()
  );
});

// ========================================
// FETCH - Smart caching strategies
// ========================================
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  
  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }
  
  // Skip chrome-extension and other special URLs
  if (!url.protocol.startsWith('http')) {
    return;
  }
  
  // Determine strategy based on request type
  if (url.pathname.startsWith('/api/')) {
    // API: Network-first with cache fallback
    event.respondWith(networkFirstStrategy(request, CACHE_URLS.API));
  } else if (STATIC_CACHE_PATTERNS.some(pattern => pattern.test(url.pathname))) {
    // Static assets: Cache-first with network fallback
    event.respondWith(cacheFirstStrategy(request, CACHE_URLS.STATIC));
  } else {
    // HTML pages: Stale-while-revalidate
    event.respondWith(staleWhileRevalidateStrategy(request, CACHE_URLS.APP_SHELL));
  }
});

// ========================================
// CACHING STRATEGIES
// ========================================

/**
 * Network-first: Try network, fallback to cache
 * Best for: API calls that need fresh data
 */
async function networkFirstStrategy(request, cacheName) {
  try {
    const response = await fetch(request);
    
    // Clone and cache successful responses
    if (response && response.status === 200) {
      const cache = await caches.open(cacheName);
      cache.put(request, response.clone());
    }
    
    return response;
  } catch (error) {
    // Network failed, try cache
    const cachedResponse = await caches.match(request);
    
    if (cachedResponse) {
      console.log('[SW] Serving from cache (offline):', request.url);
      return cachedResponse;
    }
    
    // No cache available, return offline page or error
    return new Response(
      JSON.stringify({ 
        error: 'Offline', 
        message: 'No se pudo conectar y no hay datos en caché' 
      }),
      { 
        status: 503,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}

/**
 * Cache-first: Try cache, fallback to network
 * Best for: Static assets that rarely change
 */
async function cacheFirstStrategy(request, cacheName) {
  const cachedResponse = await caches.match(request);
  
  if (cachedResponse) {
    return cachedResponse;
  }
  
  // Not in cache, fetch from network
  try {
    const response = await fetch(request);
    
    // Cache successful responses
    if (response && response.status === 200) {
      const cache = await caches.open(cacheName);
      cache.put(request, response.clone());
    }
    
    return response;
  } catch (error) {
    console.error('[SW] Failed to fetch:', request.url);
    return new Response('Offline', { status: 503 });
  }
}

/**
 * Stale-while-revalidate: Return cache immediately, update in background
 * Best for: HTML pages - fast response + freshness
 */
async function staleWhileRevalidateStrategy(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cachedResponse = await cache.match(request);
  
  // Fetch fresh version in background
  const fetchPromise = fetch(request).then(response => {
    if (response && response.status === 200) {
      cache.put(request, response.clone());
    }
    return response;
  }).catch(() => {
    // Network error, that's ok - we have cache
    return null;
  });
  
  // Return cached version immediately if available
  return cachedResponse || fetchPromise;
}

// ========================================
// BACKGROUND SYNC (for offline operations)
// ========================================
self.addEventListener('sync', (event) => {
  console.log('[SW] Background sync:', event.tag);
  
  if (event.tag === 'sync-offline-scans') {
    event.waitUntil(syncOfflineScans());
  } else if (event.tag === 'sync-pending-operations') {
    event.waitUntil(syncPendingOperations());
  }
});

async function syncOfflineScans() {
  try {
    // This will be handled by IndexedDB module
    console.log('[SW] Syncing offline NFC scans...');
    
    // Notify all clients to sync their offline data
    const clients = await self.clients.matchAll();
    clients.forEach(client => {
      client.postMessage({ type: 'SYNC_OFFLINE_DATA' });
    });
  } catch (error) {
    console.error('[SW] Sync failed:', error);
  }
}

async function syncPendingOperations() {
  console.log('[SW] Syncing pending operations...');
  // Will integrate with queue system
}

// ========================================
// PUSH NOTIFICATIONS (for future use)
// ========================================
self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : {};
  
  const title = data.title || 'SICREP Notification';
  const options = {
    body: data.body || 'Nueva actualización disponible',
    icon: '/icon-192.png',
    badge: '/badge-72.png',
    data: data.url,
  };
  
  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  
  if (event.notification.data) {
    event.waitUntil(
      clients.openWindow(event.notification.data)
    );
  }
});

// ========================================
// MESSAGE HANDLING
// ========================================
self.addEventListener('message', (event) => {
  console.log('[SW] Message received:', event.data);
  
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  } else if (event.data && event.data.type === 'CLEAR_CACHE') {
    event.waitUntil(clearAllCaches());
  } else if (event.data && event.data.type === 'GET_VERSION') {
    event.ports[0].postMessage({ version: VERSION });
  }
});

async function clearAllCaches() {
  const cacheNames = await caches.keys();
  await Promise.all(cacheNames.map(name => caches.delete(name)));
  console.log('[SW] All caches cleared');
}

console.log('[SW] Service Worker loaded, version:', VERSION);

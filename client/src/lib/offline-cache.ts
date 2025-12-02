/**
 * Offline Cache Service for NFC Scans
 * Uses IndexedDB for persistent storage with better performance than localStorage
 */

export interface CachedNFCScan {
  id: string;
  tagId: string;
  serialNumber: string;
  certificationCode?: string;
  data: any;
  timestamp: number;
  synced: boolean;
  syncAttempts: number;
  location?: string;
  userId?: string;
  action?: string;
}

export interface SyncStats {
  totalPending: number;
  totalSynced: number;
  lastSyncTime: number | null;
}

const DB_NAME = 'sicrep_offline_cache';
const DB_VERSION = 1;
const STORE_NAME = 'nfc_scans';

class OfflineCacheService {
  private db: IDBDatabase | null = null;
  private isInitialized: boolean = false;

  /**
   * Initialize IndexedDB
   */
  async init(): Promise<void> {
    if (this.isInitialized) return;

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => {
        console.error('[OfflineCache] Error opening IndexedDB:', request.error);
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        this.isInitialized = true;
        console.log('[OfflineCache] IndexedDB initialized');
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Create object store if it doesn't exist
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });

          // Create indexes
          store.createIndex('synced', 'synced', { unique: false });
          store.createIndex('timestamp', 'timestamp', { unique: false });
          store.createIndex('certificationCode', 'certificationCode', { unique: false });
          store.createIndex('tagId', 'tagId', { unique: false });

          console.log('[OfflineCache] Object store created');
        }
      };
    });
  }

  /**
   * Save an NFC scan to offline cache
   */
  async saveScan(scan: Omit<CachedNFCScan, 'id' | 'synced' | 'syncAttempts'>): Promise<string> {
    await this.init();

    const scanWithMeta: CachedNFCScan = {
      ...scan,
      id: `scan_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      synced: false,
      syncAttempts: 0,
    };

    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.add(scanWithMeta);

      request.onsuccess = () => {
        console.log('[OfflineCache] Scan saved:', scanWithMeta.id);
        resolve(scanWithMeta.id);
      };

      request.onerror = () => {
        console.error('[OfflineCache] Error saving scan:', request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Get all unsynced scans
   */
  async getUnsyncedScans(): Promise<CachedNFCScan[]> {
    await this.init();

    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        const allScans = request.result as CachedNFCScan[];
        const unsynced = allScans.filter(scan => !scan.synced);
        resolve(unsynced);
      };

      request.onerror = () => {
        console.error('[OfflineCache] Error getting unsynced scans:', request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Get all scans (synced and unsynced)
   */
  async getAllScans(): Promise<CachedNFCScan[]> {
    await this.init();

    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        const scans = request.result as CachedNFCScan[];
        // Sort by timestamp descending
        scans.sort((a, b) => b.timestamp - a.timestamp);
        resolve(scans);
      };

      request.onerror = () => {
        console.error('[OfflineCache] Error getting all scans:', request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Mark a scan as synced
   */
  async markAsSynced(scanId: string): Promise<void> {
    await this.init();

    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const getRequest = store.get(scanId);

      getRequest.onsuccess = () => {
        const scan = getRequest.result as CachedNFCScan;
        if (scan) {
          scan.synced = true;
          const putRequest = store.put(scan);

          putRequest.onsuccess = () => {
            console.log('[OfflineCache] Scan marked as synced:', scanId);
            resolve();
          };

          putRequest.onerror = () => {
            console.error('[OfflineCache] Error marking scan as synced:', putRequest.error);
            reject(putRequest.error);
          };
        } else {
          reject(new Error('Scan not found'));
        }
      };

      getRequest.onerror = () => {
        reject(getRequest.error);
      };
    });
  }

  /**
   * Increment sync attempt counter
   */
  async incrementSyncAttempts(scanId: string): Promise<void> {
    await this.init();

    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const getRequest = store.get(scanId);

      getRequest.onsuccess = () => {
        const scan = getRequest.result as CachedNFCScan;
        if (scan) {
          scan.syncAttempts += 1;
          const putRequest = store.put(scan);

          putRequest.onsuccess = () => {
            resolve();
          };

          putRequest.onerror = () => {
            reject(putRequest.error);
          };
        } else {
          reject(new Error('Scan not found'));
        }
      };

      getRequest.onerror = () => {
        reject(getRequest.error);
      };
    });
  }

  /**
   * Delete a scan from cache
   */
  async deleteScan(scanId: string): Promise<void> {
    await this.init();

    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(scanId);

      request.onsuccess = () => {
        console.log('[OfflineCache] Scan deleted:', scanId);
        resolve();
      };

      request.onerror = () => {
        console.error('[OfflineCache] Error deleting scan:', request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Clear all synced scans older than specified days
   */
  async clearOldSyncedScans(daysOld: number = 30): Promise<number> {
    await this.init();

    const cutoffTime = Date.now() - (daysOld * 24 * 60 * 60 * 1000);
    const allScans = await this.getAllScans();
    const toDelete = allScans.filter(scan =>
      scan.synced && scan.timestamp < cutoffTime
    );

    let deleted = 0;
    for (const scan of toDelete) {
      try {
        await this.deleteScan(scan.id);
        deleted++;
      } catch (error) {
        console.error('[OfflineCache] Error deleting old scan:', error);
      }
    }

    console.log(`[OfflineCache] Cleared ${deleted} old synced scans`);
    return deleted;
  }

  /**
   * Get sync statistics
   */
  async getSyncStats(): Promise<SyncStats> {
    await this.init();

    const allScans = await this.getAllScans();
    const unsynced = allScans.filter(scan => !scan.synced);
    const synced = allScans.filter(scan => scan.synced);

    // Find most recent sync time
    const lastSyncTime = synced.length > 0
      ? Math.max(...synced.map(s => s.timestamp))
      : null;

    return {
      totalPending: unsynced.length,
      totalSynced: synced.length,
      lastSyncTime,
    };
  }

  /**
   * Sync pending scans to server
   */
  async syncPendingScans(): Promise<{ synced: number; failed: number }> {
    const unsyncedScans = await this.getUnsyncedScans();

    let synced = 0;
    let failed = 0;

    for (const scan of unsyncedScans) {
      try {
        // Attempt to sync with server
        const response = await fetch('/api/nfc-events', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            certificationId: scan.certificationCode,
            tagId: scan.tagId,
            action: scan.action || 'scan',
            location: scan.location,
            userId: scan.userId,
            data: scan.data,
            timestamp: new Date(scan.timestamp),
          }),
        });

        if (response.ok) {
          await this.markAsSynced(scan.id);
          synced++;
          console.log(`[OfflineCache] Synced scan ${scan.id}`);
        } else {
          await this.incrementSyncAttempts(scan.id);
          failed++;
          console.error(`[OfflineCache] Failed to sync scan ${scan.id}:`, response.status);
        }
      } catch (error) {
        await this.incrementSyncAttempts(scan.id);
        failed++;
        console.error(`[OfflineCache] Error syncing scan ${scan.id}:`, error);
      }
    }

    console.log(`[OfflineCache] Sync complete: ${synced} synced, ${failed} failed`);
    return { synced, failed };
  }

  /**
   * Export all scans as JSON
   */
  async exportScans(): Promise<string> {
    const scans = await this.getAllScans();
    return JSON.stringify(scans, null, 2);
  }

  /**
   * Get database size estimate
   */
  async estimateSize(): Promise<{ usage: number; quota: number }> {
    if ('storage' in navigator && 'estimate' in navigator.storage) {
      const estimate = await navigator.storage.estimate();
      return {
        usage: estimate.usage || 0,
        quota: estimate.quota || 0,
      };
    }
    return { usage: 0, quota: 0 };
  }
}

// Singleton instance
export const offlineCache = new OfflineCacheService();

// Auto-sync every 5 minutes when online
if (typeof window !== 'undefined') {
  let syncInterval: number | null = null;

  const startAutoSync = () => {
    if (syncInterval) clearInterval(syncInterval);

    syncInterval = window.setInterval(async () => {
      if (navigator.onLine) {
        try {
          const result = await offlineCache.syncPendingScans();
          if (result.synced > 0) {
            console.log(`[OfflineCache] Auto-sync: ${result.synced} scans synced`);
          }
        } catch (error) {
          console.error('[OfflineCache] Auto-sync error:', error);
        }
      }
    }, 5 * 60 * 1000); // 5 minutes
  };

  // Sync when coming back online
  window.addEventListener('online', async () => {
    console.log('[OfflineCache] Network online - syncing...');
    try {
      await offlineCache.syncPendingScans();
    } catch (error) {
      console.error('[OfflineCache] Sync on online error:', error);
    }
  });

  // Start auto-sync
  startAutoSync();

  // Clean up old synced scans on load (once per session)
  offlineCache.init().then(() => {
    offlineCache.clearOldSyncedScans(30).catch(console.error);
  });
}

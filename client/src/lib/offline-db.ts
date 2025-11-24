/**
 * SICREP Offline Database - IndexedDB Manager
 * Production-ready offline-first data persistence
 */

const DB_NAME = 'sicrep-offline';
const DB_VERSION = 1;

// Store names
export const STORES = {
  OFFLINE_SCANS: 'offline-scans',
  PENDING_PDFS: 'pending-pdfs',
  CACHED_CERTIFICATIONS: 'cached-certifications',
  CACHED_ESG_METRICS: 'cached-esg-metrics',
  CACHED_PROVIDERS: 'cached-providers',
  PENDING_OPERATIONS: 'pending-operations',
  SYNC_QUEUE: 'sync-queue',
} as const;

export interface OfflineScan {
  id: string;
  nfcTag: string;
  tagId: string;
  latitude?: number;
  longitude?: number;
  timestamp: string;
  synced: boolean;
  userId?: string;
}

export interface PendingPDF {
  id: string;
  type: 'certification' | 'retc' | 'report';
  certificationId?: string;
  reportType?: string;
  timestamp: string;
  status: 'pending' | 'processing' | 'failed';
  retryCount: number;
  error?: string;
}

export interface PendingOperation {
  id: string;
  type: 'create' | 'update' | 'delete';
  entity: string;
  data: any;
  timestamp: string;
  retries: number;
  maxRetries: number;
  lastError?: string;
}

export interface SyncQueueItem {
  id: string;
  operation: string;
  payload: any;
  timestamp: string;
  priority: number;
  retries: number;
}

/**
 * Initialize IndexedDB with all required object stores
 */
export function initDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;

      // Offline NFC Scans store
      if (!db.objectStoreNames.contains(STORES.OFFLINE_SCANS)) {
        const scanStore = db.createObjectStore(STORES.OFFLINE_SCANS, {
          keyPath: 'id',
        });
        scanStore.createIndex('synced', 'synced', { unique: false });
        scanStore.createIndex('timestamp', 'timestamp', { unique: false });
      }

      // Pending PDFs store
      if (!db.objectStoreNames.contains(STORES.PENDING_PDFS)) {
        const pdfStore = db.createObjectStore(STORES.PENDING_PDFS, {
          keyPath: 'id',
        });
        pdfStore.createIndex('status', 'status', { unique: false });
        pdfStore.createIndex('timestamp', 'timestamp', { unique: false });
      }

      // Cached Certifications store
      if (!db.objectStoreNames.contains(STORES.CACHED_CERTIFICATIONS)) {
        const certStore = db.createObjectStore(STORES.CACHED_CERTIFICATIONS, {
          keyPath: 'id',
        });
        certStore.createIndex('status', 'status', { unique: false });
        certStore.createIndex('providerId', 'providerId', { unique: false });
      }

      // Cached ESG Metrics store
      if (!db.objectStoreNames.contains(STORES.CACHED_ESG_METRICS)) {
        const esgStore = db.createObjectStore(STORES.CACHED_ESG_METRICS, {
          keyPath: 'id',
        });
        esgStore.createIndex('month', 'month', { unique: false });
        esgStore.createIndex('companyId', 'companyId', { unique: false });
      }

      // Cached Providers store
      if (!db.objectStoreNames.contains(STORES.CACHED_PROVIDERS)) {
        db.createObjectStore(STORES.CACHED_PROVIDERS, { keyPath: 'id' });
      }

      // Pending Operations store (for offline mutations)
      if (!db.objectStoreNames.contains(STORES.PENDING_OPERATIONS)) {
        const opStore = db.createObjectStore(STORES.PENDING_OPERATIONS, {
          keyPath: 'id',
        });
        opStore.createIndex('timestamp', 'timestamp', { unique: false });
        opStore.createIndex('retries', 'retries', { unique: false });
      }

      // Sync Queue store
      if (!db.objectStoreNames.contains(STORES.SYNC_QUEUE)) {
        const syncStore = db.createObjectStore(STORES.SYNC_QUEUE, {
          keyPath: 'id',
        });
        syncStore.createIndex('priority', 'priority', { unique: false });
        syncStore.createIndex('timestamp', 'timestamp', { unique: false });
      }

      console.log('[IndexedDB] Database initialized with all stores');
    };
  });
}

/**
 * Generic CRUD operations for any store
 */
export class OfflineDB {
  private dbPromise: Promise<IDBDatabase>;

  constructor() {
    this.dbPromise = initDB();
  }

  async getDB(): Promise<IDBDatabase> {
    return this.dbPromise;
  }

  /**
   * Add item to store
   */
  async add<T>(storeName: string, item: T): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.add(item);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Get item by ID
   */
  async get<T>(storeName: string, id: string): Promise<T | undefined> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.get(id);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Get all items from store
   */
  async getAll<T>(storeName: string): Promise<T[]> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Update item (put = add or update)
   */
  async put<T>(storeName: string, item: T): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.put(item);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Delete item by ID
   */
  async delete(storeName: string, id: string): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Clear entire store
   */
  async clear(storeName: string): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.clear();

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Query by index
   */
  async getAllByIndex<T>(
    storeName: string,
    indexName: string,
    value: any
  ): Promise<T[]> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const index = store.index(indexName);
      const request = index.getAll(value);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Count items in store
   */
  async count(storeName: string): Promise<number> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.count();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
}

// Singleton instance
export const offlineDB = new OfflineDB();

/**
 * Specialized operations for offline scans
 */
export const offlineScans = {
  async add(scan: Omit<OfflineScan, 'id' | 'synced'>): Promise<void> {
    const fullScan: OfflineScan = {
      id: `scan-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      ...scan,
      synced: false,
    };
    await offlineDB.add(STORES.OFFLINE_SCANS, fullScan);
  },

  async getUnsynced(): Promise<OfflineScan[]> {
    return offlineDB.getAllByIndex(STORES.OFFLINE_SCANS, 'synced', false);
  },

  async markSynced(id: string): Promise<void> {
    const scan = await offlineDB.get<OfflineScan>(STORES.OFFLINE_SCANS, id);
    if (scan) {
      scan.synced = true;
      await offlineDB.put(STORES.OFFLINE_SCANS, scan);
    }
  },

  async clearSynced(): Promise<void> {
    const allScans = await offlineDB.getAll<OfflineScan>(
      STORES.OFFLINE_SCANS
    );
    for (const scan of allScans) {
      if (scan.synced) {
        await offlineDB.delete(STORES.OFFLINE_SCANS, scan.id);
      }
    }
  },
};

/**
 * Specialized operations for pending operations
 */
export const pendingOperations = {
  async add(operation: Omit<PendingOperation, 'id' | 'timestamp' | 'retries'>): Promise<void> {
    const op: PendingOperation = {
      id: `op-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      retries: 0,
      ...operation,
    };
    await offlineDB.add(STORES.PENDING_OPERATIONS, op);
  },

  async getAll(): Promise<PendingOperation[]> {
    return offlineDB.getAll(STORES.PENDING_OPERATIONS);
  },

  async incrementRetry(id: string): Promise<void> {
    const op = await offlineDB.get<PendingOperation>(
      STORES.PENDING_OPERATIONS,
      id
    );
    if (op) {
      op.retries++;
      await offlineDB.put(STORES.PENDING_OPERATIONS, op);
    }
  },

  async remove(id: string): Promise<void> {
    await offlineDB.delete(STORES.PENDING_OPERATIONS, id);
  },
};

/**
 * Cache management for certifications
 */
export const certificationCache = {
  async set(certification: any): Promise<void> {
    await offlineDB.put(STORES.CACHED_CERTIFICATIONS, certification);
  },

  async get(id: string): Promise<any> {
    return offlineDB.get(STORES.CACHED_CERTIFICATIONS, id);
  },

  async getAll(): Promise<any[]> {
    return offlineDB.getAll(STORES.CACHED_CERTIFICATIONS);
  },

  async clear(): Promise<void> {
    await offlineDB.clear(STORES.CACHED_CERTIFICATIONS);
  },
};

/**
 * Cache management for ESG metrics
 */
export const esgMetricsCache = {
  async set(metrics: any): Promise<void> {
    await offlineDB.put(STORES.CACHED_ESG_METRICS, metrics);
  },

  async getByMonth(month: string): Promise<any[]> {
    return offlineDB.getAllByIndex(STORES.CACHED_ESG_METRICS, 'month', month);
  },

  async getAll(): Promise<any[]> {
    return offlineDB.getAll(STORES.CACHED_ESG_METRICS);
  },
};

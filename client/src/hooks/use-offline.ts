/**
 * useOffline Hook - Manage offline state and sync
 * Auto-detects online/offline and syncs pending operations
 */

import { useState, useEffect, useCallback } from 'react';
import { 
  offlineDB, 
  offlineScans, 
  pendingOperations, 
  fieldEvaluations,
  STORES,
  type FieldEvaluation,
  type FieldPhoto,
  type NFCScanRecord,
  type ChecklistItem,
} from '@/lib/offline-db';
import { useToast } from '@/hooks/use-toast';

export function useOffline() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingCount, setPendingCount] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const { toast } = useToast();

  // Update online status
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast({
        title: 'Conexión restaurada',
        description: 'Sincronizando datos pendientes...',
      });
      syncPendingData();
    };

    const handleOffline = () => {
      setIsOnline(false);
      toast({
        title: 'Sin conexión',
        description: 'Los datos se guardarán localmente',
        variant: 'destructive',
      });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Count pending operations
  useEffect(() => {
    updatePendingCount();
  }, [isOnline]);

  const updatePendingCount = async () => {
    try {
      const scans = await offlineScans.getUnsynced();
      const ops = await pendingOperations.getAll();
      const evals = await fieldEvaluations.getUnsynced();
      setPendingCount(scans.length + ops.length + evals.length);
    } catch (error) {
      console.error('Error counting pending operations:', error);
    }
  };

  // Sync pending data to server
  const syncPendingData = useCallback(async () => {
    if (!navigator.onLine || syncing) return;

    setSyncing(true);
    try {
      // Sync offline NFC scans
      const unsynced = await offlineScans.getUnsynced();
      for (const scan of unsynced) {
        try {
          const response = await fetch('/api/nfc/web-scan', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              nfcTag: scan.nfcTag,
              latitude: scan.latitude,
              longitude: scan.longitude,
              timestamp: scan.timestamp,
            }),
          });

          if (response.ok) {
            await offlineScans.markSynced(scan.id);
          }
        } catch (error) {
          console.error('Failed to sync scan:', scan.id, error);
        }
      }

      // Sync pending operations
      const ops = await pendingOperations.getAll();
      for (const op of ops) {
        if (op.retries >= op.maxRetries) {
          // Max retries reached, remove
          await pendingOperations.remove(op.id);
          continue;
        }

        try {
          // Attempt to execute operation
          const response = await fetch(`/api/${op.entity}`, {
            method: op.type === 'create' ? 'POST' : op.type === 'update' ? 'PUT' : 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(op.data),
          });

          if (response.ok) {
            await pendingOperations.remove(op.id);
          } else {
            await pendingOperations.incrementRetry(op.id);
          }
        } catch (error) {
          await pendingOperations.incrementRetry(op.id);
        }
      }

      // Sync field evaluations
      const unsyncedEvals = await fieldEvaluations.getUnsynced();
      let syncedEvalCount = 0;
      for (const evalItem of unsyncedEvals) {
        try {
          const response = await fetch('/api/field-evaluations', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(evalItem),
          });

          if (response.ok) {
            await fieldEvaluations.markSynced(evalItem.id);
            syncedEvalCount++;
          }
        } catch (error) {
          console.error('Failed to sync field evaluation:', evalItem.id, error);
        }
      }

      // Clean up synced data
      await offlineScans.clearSynced();
      await fieldEvaluations.clearSynced();
      
      await updatePendingCount();
      
      const totalSynced = unsynced.length + ops.length + syncedEvalCount;
      if (totalSynced > 0) {
        toast({
          title: 'Sincronización completa',
          description: `${totalSynced} operaciones sincronizadas`,
        });
      }
    } catch (error) {
      console.error('Sync error:', error);
      toast({
        title: 'Error de sincronización',
        description: 'No se pudieron sincronizar todos los datos',
        variant: 'destructive',
      });
    } finally {
      setSyncing(false);
    }
  }, [syncing, toast]);

  // Listen for service worker sync event
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data && event.data.type === 'SYNC_OFFLINE_DATA') {
          syncPendingData();
        }
      });
    }
  }, [syncPendingData]);

  // Save offline scan
  const saveOfflineScan = useCallback(async (scanData: {
    nfcTag: string;
    tagId: string;
    latitude?: number;
    longitude?: number;
  }) => {
    try {
      await offlineScans.add({
        ...scanData,
        timestamp: new Date().toISOString(),
      });
      
      await updatePendingCount();
      
      toast({
        title: 'Scan guardado offline',
        description: 'Se sincronizará cuando haya conexión',
      });

      // Register background sync if available (Chromium only)
      if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.ready;
        if ('sync' in registration) {
          try {
            await registration.sync.register('sync-offline-scans');
          } catch (error) {
            console.warn('Background Sync not supported:', error);
          }
        }
      }
    } catch (error) {
      console.error('Error saving offline scan:', error);
      toast({
        title: 'Error',
        description: 'No se pudo guardar el scan offline',
        variant: 'destructive',
      });
    }
  }, [toast]);

  // Save pending operation
  const savePendingOperation = useCallback(async (operation: {
    type: 'create' | 'update' | 'delete';
    entity: string;
    data: any;
    maxRetries?: number;
  }) => {
    try {
      await pendingOperations.add({
        ...operation,
        maxRetries: operation.maxRetries || 3,
      });
      
      await updatePendingCount();
      
      toast({
        title: 'Operación guardada',
        description: 'Se ejecutará cuando haya conexión',
      });
    } catch (error) {
      console.error('Error saving pending operation:', error);
    }
  }, [toast]);

  // Create a new field evaluation (offline)
  const createFieldEvaluation = useCallback(async (data: {
    certificationId: string;
    evaluatorId: string;
    visitDate: string;
    location: { latitude: number; longitude: number; accuracy?: number; address?: string };
    checklist?: ChecklistItem[];
    notes?: string;
  }): Promise<FieldEvaluation | null> => {
    try {
      const evaluation = await fieldEvaluations.create({
        ...data,
        checklist: data.checklist || [],
        photos: [],
        nfcScans: [],
        signature: null,
      });
      
      await updatePendingCount();
      
      toast({
        title: 'Evaluación creada',
        description: 'Guardada localmente, lista para completar',
      });

      return evaluation;
    } catch (error) {
      console.error('Error creating field evaluation:', error);
      toast({
        title: 'Error',
        description: 'No se pudo crear la evaluación',
        variant: 'destructive',
      });
      return null;
    }
  }, [toast]);

  // Add photo to field evaluation
  const addEvaluationPhoto = useCallback(async (
    evaluationId: string,
    photo: FieldPhoto
  ): Promise<boolean> => {
    try {
      const success = await fieldEvaluations.addPhoto(evaluationId, photo);
      if (success) {
        toast({
          title: 'Foto agregada',
          description: 'Guardada en la evaluación',
        });
      }
      return success;
    } catch (error) {
      console.error('Error adding photo:', error);
      return false;
    }
  }, [toast]);

  // Add NFC scan to field evaluation
  const addEvaluationNFCScan = useCallback(async (
    evaluationId: string,
    scan: NFCScanRecord
  ): Promise<boolean> => {
    try {
      const success = await fieldEvaluations.addNFCScan(evaluationId, scan);
      if (success) {
        toast({
          title: 'Escaneo NFC registrado',
          description: 'Agregado a la evaluación',
        });
      }
      return success;
    } catch (error) {
      console.error('Error adding NFC scan:', error);
      return false;
    }
  }, [toast]);

  // Update evaluation checklist
  const updateEvaluationChecklist = useCallback(async (
    evaluationId: string,
    checklist: ChecklistItem[]
  ): Promise<boolean> => {
    try {
      return await fieldEvaluations.updateChecklist(evaluationId, checklist);
    } catch (error) {
      console.error('Error updating checklist:', error);
      return false;
    }
  }, []);

  // Complete field evaluation (ready for sync)
  const completeFieldEvaluation = useCallback(async (
    evaluationId: string,
    signature: { evaluatorSignature: string; providerSignature?: string; signedAt: string }
  ): Promise<boolean> => {
    try {
      await fieldEvaluations.setSignature(evaluationId, signature);
      const success = await fieldEvaluations.markCompleted(evaluationId);
      
      if (success) {
        await updatePendingCount();
        toast({
          title: 'Evaluación completada',
          description: isOnline ? 'Sincronizando...' : 'Se sincronizará cuando haya conexión',
        });

        // Try to sync immediately if online
        if (isOnline) {
          syncPendingData();
        } else {
          // Register background sync if available
          if ('serviceWorker' in navigator) {
            const registration = await navigator.serviceWorker.ready;
            if ('sync' in registration) {
              try {
                await registration.sync.register('sync-field-evaluations');
              } catch (error) {
                console.warn('Background Sync not supported:', error);
              }
            }
          }
        }
      }
      
      return success;
    } catch (error) {
      console.error('Error completing evaluation:', error);
      toast({
        title: 'Error',
        description: 'No se pudo completar la evaluación',
        variant: 'destructive',
      });
      return false;
    }
  }, [isOnline, syncPendingData, toast]);

  // Get field evaluation by ID
  const getFieldEvaluation = useCallback(async (id: string): Promise<FieldEvaluation | undefined> => {
    return fieldEvaluations.get(id);
  }, []);

  // Get all evaluations for a certification
  const getEvaluationsByCertification = useCallback(async (
    certificationId: string
  ): Promise<FieldEvaluation[]> => {
    return fieldEvaluations.getByCertification(certificationId);
  }, []);

  // Get draft evaluations
  const getDraftEvaluations = useCallback(async (): Promise<FieldEvaluation[]> => {
    return fieldEvaluations.getDrafts();
  }, []);

  return {
    isOnline,
    pendingCount,
    syncing,
    syncPendingData,
    saveOfflineScan,
    savePendingOperation,
    createFieldEvaluation,
    addEvaluationPhoto,
    addEvaluationNFCScan,
    updateEvaluationChecklist,
    completeFieldEvaluation,
    getFieldEvaluation,
    getEvaluationsByCertification,
    getDraftEvaluations,
  };
}

/**
 * useServiceWorker Hook - Manage service worker lifecycle
 */
export function useServiceWorker() {
  const [swRegistration, setSwRegistration] = useState<ServiceWorkerRegistration | null>(null);
  const [swVersion, setSwVersion] = useState<string>('');
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      // Register service worker
      navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => {
          setSwRegistration(registration);

          // Check for updates
          registration.addEventListener('updatefound', () => {
            const newWorker = registration.installing;
            if (newWorker) {
              newWorker.addEventListener('statechange', () => {
                if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                  setUpdateAvailable(true);
                  toast({
                    title: 'Actualización disponible',
                    description: 'Hay una nueva versión de la aplicación',
                  });
                }
              });
            }
          });

          // Get current version
          if (navigator.serviceWorker.controller) {
            navigator.serviceWorker.controller.postMessage({ type: 'GET_VERSION' });
          }
        })
        .catch((error) => {
          console.error('SW registration failed:', error);
        });

      // Listen for version response
      navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data && event.data.version) {
          setSwVersion(event.data.version);
        }
      });
    }
  }, [toast]);

  const updateServiceWorker = useCallback(() => {
    if (swRegistration && swRegistration.waiting) {
      swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
      window.location.reload();
    }
  }, [swRegistration]);

  const clearCache = useCallback(() => {
    if (navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({ type: 'CLEAR_CACHE' });
      toast({
        title: 'Cache limpiado',
        description: 'Se ha limpiado el cache de la aplicación',
      });
    }
  }, [toast]);

  return {
    swRegistration,
    swVersion,
    updateAvailable,
    updateServiceWorker,
    clearCache,
  };
}

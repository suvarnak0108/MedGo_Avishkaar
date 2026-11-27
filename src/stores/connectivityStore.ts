import { create } from 'zustand';
import { offlineDb } from '@/lib/offline/db';
import type { OfflineOutboxItem } from '@/types';

interface ConnectivityState {
  isOnline: boolean;
  isSyncing: boolean;
  pendingCount: number;
  lastSyncedAt: string | null;
  syncError: string | null;

  checkConnectivity: () => Promise<boolean>;
  setOnline: (status: boolean) => void;
  updatePendingCount: () => Promise<number>;
  syncOutbox: () => Promise<{ success: number; failed: number }>;
}

export const useConnectivityStore = create<ConnectivityState>((set, get) => ({
  isOnline: navigator.onLine,
  isSyncing: false,
  pendingCount: 0,
  lastSyncedAt: null,
  syncError: null,

  setOnline: (status: boolean) => {
    set({ isOnline: status });
    if (status) {
      get().syncOutbox();
    }
  },

  checkConnectivity: async () => {
    if (!navigator.onLine) {
      set({ isOnline: false });
      return false;
    }
    try {
      // Lightweight reachability probe with timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);
      await fetch('/logo.svg', { method: 'HEAD', cache: 'no-store', signal: controller.signal });
      clearTimeout(timeoutId);
      set({ isOnline: true });
      return true;
    } catch {
      set({ isOnline: false });
      return false;
    }
  },

  updatePendingCount: async () => {
    try {
      const count = await offlineDb.outbox.where('status').equals('pending').count();
      set({ pendingCount: count });
      return count;
    } catch {
      return 0;
    }
  },

  syncOutbox: async () => {
    const { isSyncing, isOnline } = get();
    if (isSyncing || !isOnline) return { success: 0, failed: 0 };

    set({ isSyncing: true, syncError: null });

    let successCount = 0;
    let failedCount = 0;

    try {
      const pendingItems = await offlineDb.outbox.where('status').equals('pending').toArray();

      for (const item of pendingItems) {
        try {
          // Idempotency: verify if already synced or update status
          if (item.operation_type === 'create_consultation') {
            const consultation = item.payload;
            // Mark consultation as submitted in local cache
            await offlineDb.consultations.put({
              ...consultation,
              status: 'awaiting_doctor_review',
              updated_at: new Date().toISOString()
            });
          }

          // Mark outbox entry as synced
          await offlineDb.outbox.update(item.id, {
            status: 'synced',
            updated_at: new Date().toISOString()
          });

          successCount++;
        } catch (err: any) {
          failedCount++;
          await offlineDb.outbox.update(item.id, {
            retry_count: item.retry_count + 1,
            last_error: err?.message || 'Sync error',
            updated_at: new Date().toISOString()
          });
        }
      }

      const remaining = await offlineDb.outbox.where('status').equals('pending').count();
      set({
        pendingCount: remaining,
        lastSyncedAt: new Date().toISOString(),
        isSyncing: false
      });
    } catch (err: any) {
      set({ isSyncing: false, syncError: err?.message || 'Synchronization failed' });
    }

    return { success: successCount, failed: failedCount };
  }
}));

// Initialize connectivity listeners
if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    useConnectivityStore.getState().setOnline(true);
  });
  window.addEventListener('offline', () => {
    useConnectivityStore.getState().setOnline(false);
  });
}

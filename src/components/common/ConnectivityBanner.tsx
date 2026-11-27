import React from 'react';
import { Wifi, WifiOff, RefreshCw, AlertCircle } from 'lucide-react';
import { useConnectivityStore } from '@/stores/connectivityStore';
import { useTranslation } from 'react-i18next';

export const ConnectivityBanner: React.FC = () => {
  const { isOnline, isSyncing, pendingCount, syncOutbox, lastSyncedAt } = useConnectivityStore();
  const { t } = useTranslation();

  return (
    <div
      className={`w-full px-4 py-1.5 text-xs font-medium flex items-center justify-between transition-colors ${
        !isOnline
          ? 'bg-amber-600 text-white'
          : pendingCount > 0
          ? 'bg-medgo-teal-50 text-medgo-teal-dark border-b border-medgo-teal-100'
          : 'bg-emerald-50 text-emerald-800 border-b border-emerald-100'
      }`}
    >
      <div className="flex items-center gap-2 max-w-7xl mx-auto w-full justify-between">
        <div className="flex items-center gap-2">
          {!isOnline ? (
            <>
              <WifiOff className="w-3.5 h-3.5 animate-pulse text-amber-200" />
              <span>{t('offline.offlineNotice')}</span>
            </>
          ) : (
            <>
              <Wifi className="w-3.5 h-3.5 text-emerald-600" />
              <span>{t('offline.onlineReady')}</span>
            </>
          )}

          {pendingCount > 0 && (
            <span className="ml-2 inline-flex items-center gap-1 bg-white/20 px-2 py-0.5 rounded-full text-[11px] font-semibold">
              <AlertCircle className="w-3 h-3" />
              {t('offline.pendingSyncCount', { count: pendingCount })}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {pendingCount > 0 && (
            <button
              onClick={() => syncOutbox()}
              disabled={isSyncing || !isOnline}
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-white text-medgo-teal-dark rounded shadow-sm hover:bg-slate-50 transition text-xs font-semibold disabled:opacity-50"
            >
              <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Syncing...' : t('offline.syncNow')}</span>
            </button>
          )}

          {lastSyncedAt && isOnline && pendingCount === 0 && (
            <span className="text-[10px] opacity-75 hidden sm:inline">
              Synced {new Date(lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

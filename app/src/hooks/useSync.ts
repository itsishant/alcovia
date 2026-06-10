import { useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';

/** Auto-sync when coming back online. */
export function useSyncOnReconnect() {
  const isOnline = useAppStore((s) => s.isOnline);
  const syncNow = useAppStore((s) => s.syncNow);
  const isHydrated = useAppStore((s) => s.isHydrated);

  useEffect(() => {
    if (isHydrated && isOnline) {
      void syncNow();
    }
  }, [isOnline, isHydrated, syncNow]);
}

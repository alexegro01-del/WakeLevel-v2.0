import { useEffect, useState } from 'react';
import { ALL_336_TRICKS } from '../data/tricksDataset';
import { Trick } from '../types';

const TRICK_CACHE_STORAGE_KEY = 'wakelevel_cached_tricks_v2';
const LAST_OFFLINE_SYNC_KEY = 'wakelevel_last_offline_sync';

/**
 * Register Service Worker for offline capability
 */
export function registerOfflineServiceWorker(): void {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return;
  }

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((registration) => {
        // Cache the trick database into local storage as an extra resilience layer
        cacheTricksLocally(ALL_336_TRICKS);

        // Check for updates
        registration.addEventListener('updatefound', () => {
          const installingWorker = registration.installing;
          if (installingWorker) {
            installingWorker.addEventListener('statechange', () => {
              if (installingWorker.state === 'installed' && navigator.serviceWorker.controller) {
                console.log('WakeLevel: New version available for offline use');
              }
            });
          }
        });
      })
      .catch((err) => {
        console.warn('Service Worker registration skipped or failed:', err);
      });
  });
}

/**
 * Cache all trick definitions locally so they are guaranteed available offline
 */
export function cacheTricksLocally(tricks: Trick[]): void {
  try {
    if (tricks && tricks.length > 0) {
      localStorage.setItem(TRICK_CACHE_STORAGE_KEY, JSON.stringify(tricks));
      localStorage.setItem(LAST_OFFLINE_SYNC_KEY, new Date().toISOString());
    }
  } catch (err) {
    console.warn('Failed to cache tricks to localStorage:', err);
  }
}

/**
 * Retrieve cached tricks or fallback to embedded dataset
 */
export function getCachedTricks(): Trick[] {
  try {
    const raw = localStorage.getItem(TRICK_CACHE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Failed to read cached tricks, using bundled dataset', e);
  }
  return ALL_336_TRICKS;
}

/**
 * React hook to track online/offline status with instant reactive state
 */
export function useNetworkStatus(): {
  isOnline: boolean;
  wasOffline: boolean;
  lastSyncTime: string | null;
} {
  const [isOnline, setIsOnline] = useState<boolean>(() => {
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  });
  const [wasOffline, setWasOffline] = useState<boolean>(false);
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(() => {
    return localStorage.getItem(LAST_OFFLINE_SYNC_KEY);
  });

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setWasOffline(true);
      const now = new Date().toISOString();
      localStorage.setItem(LAST_OFFLINE_SYNC_KEY, now);
      setLastSyncTime(now);
      // Auto-hide "back online" banner after 4 seconds
      const t = setTimeout(() => setWasOffline(false), 4000);
      return () => clearTimeout(t);
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return { isOnline, wasOffline, lastSyncTime };
}

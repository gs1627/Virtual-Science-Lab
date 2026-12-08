import { create } from 'zustand';

const hasSW = typeof navigator !== 'undefined' && 'serviceWorker' in navigator;

export const usePwaStore = create((set) => ({
  isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
  // 'ready' | 'downloading' | 'unsupported' | 'dev'
  offlineStatus: !hasSW ? 'unsupported' : import.meta.env.PROD ? 'downloading' : 'dev',
  swStatusText: !hasSW
    ? 'Not supported in this browser'
    : import.meta.env.PROD
      ? 'Caching assets for offline use…'
      : 'Dev server (offline cache enabled in production build)',
  needRefresh: false,
  dismissedUpdate: false,
  updateFn: null,

  setOnline: (isOnline) => set({ isOnline }),
  setNeedRefresh: (updateFn) => set({ needRefresh: true, dismissedUpdate: false, updateFn }),
  dismissUpdate: () => set({ dismissedUpdate: true }),
  setOfflineReady: () =>
    set({
      offlineStatus: 'ready',
      swStatusText: 'Active & cached for offline classrooms',
    }),
  setUnsupported: (reason) =>
    set({
      offlineStatus: 'unsupported',
      swStatusText: reason || 'Not supported',
    }),
}));

let initialized = false;

export function initOfflinePwa() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  const store = usePwaStore.getState();

  window.addEventListener('online', () => usePwaStore.getState().setOnline(true));
  window.addEventListener('offline', () => usePwaStore.getState().setOnline(false));

  if (!hasSW) {
    store.setUnsupported('Service Worker API unavailable');
    return;
  }

  // Register ONLY in production builds (never in `npm run dev`)
  if (!import.meta.env.PROD) {
    return;
  }

  let refreshing = false;
  let userRequestedReload = false;

  const triggerUserUpdate = (worker) => {
    if (!worker) return;
    userRequestedReload = true;
    worker.postMessage({ type: 'SKIP_WAITING' });
  };

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!userRequestedReload || refreshing) return;
    refreshing = true;
    window.location.reload();
  });

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then((reg) => {
        if (reg.waiting) {
          usePwaStore.getState().setNeedRefresh(() => triggerUserUpdate(reg.waiting));
        } else if (reg.active) {
          usePwaStore.getState().setOfflineReady();
        }

        reg.addEventListener('updatefound', () => {
          const installing = reg.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed') {
              if (navigator.serviceWorker.controller) {
                usePwaStore.getState().setNeedRefresh(() => triggerUserUpdate(installing));
              } else {
                usePwaStore.getState().setOfflineReady();
              }
            }
          });
        });
      })
      .catch(() => {
        usePwaStore.getState().setUnsupported('Service worker registration blocked or HTTPS required');
      });
  });
}

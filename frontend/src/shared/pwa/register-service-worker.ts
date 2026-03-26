import { registerSW } from 'virtual:pwa-register';

const UPDATE_CHECK_INTERVAL_MS = 60 * 1000;

interface PwaRuntimeState {
  needRefresh: boolean;
  offlineReady: boolean;
}

let isInitialized = false;
let updateServiceWorker: ((reloadPage?: boolean) => Promise<void>) | null = null;
const listeners = new Set<() => void>();
const pwaRuntimeState: PwaRuntimeState = {
  needRefresh: false,
  offlineReady: false,
};

function notifyListeners() {
  for (const listener of listeners) {
    listener();
  }
}

export function initServiceWorkerRegistration() {
  if (isInitialized) {
    return;
  }

  isInitialized = true;

  updateServiceWorker = registerSW({
    immediate: true,
    onNeedRefresh() {
      pwaRuntimeState.needRefresh = true;
      notifyListeners();
    },
    onOfflineReady() {
      pwaRuntimeState.offlineReady = true;
      notifyListeners();
    },
    onRegisteredSW(_swScriptUrl, registration) {
      if (!registration) {
        return;
      }

      // Periodic update checks keep "new version available" reliable on long sessions.
      setInterval(() => {
        void registration.update();
      }, UPDATE_CHECK_INTERVAL_MS);
    },
    onRegisterError(error) {
      console.error('[PWA] Service worker registration failed', error);
    },
  });
}

export function getPwaRuntimeState() {
  return pwaRuntimeState;
}

export function subscribePwaRuntimeState(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export async function applyServiceWorkerUpdate() {
  if (!updateServiceWorker) {
    return;
  }

  await updateServiceWorker(true);
}

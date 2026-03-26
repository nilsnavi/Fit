const INSTALL_PROMPT_DISMISS_KEY = 'fittracker-install-dismissed-at';
const OFFLINE_READY_SEEN_KEY = 'fittracker-offline-ready-seen';
const INSTALL_PROMPT_DISMISS_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function wasInstallPromptDismissedRecently() {
  if (typeof window === 'undefined') {
    return false;
  }

  const saved = window.localStorage.getItem(INSTALL_PROMPT_DISMISS_KEY);
  if (!saved) {
    return false;
  }

  const dismissedAt = Number(saved);
  if (!Number.isFinite(dismissedAt)) {
    return false;
  }

  return Date.now() - dismissedAt < INSTALL_PROMPT_DISMISS_TTL_MS;
}

export function markInstallPromptDismissedNow() {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(INSTALL_PROMPT_DISMISS_KEY, String(Date.now()));
}

export function clearInstallPromptDismissed() {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.removeItem(INSTALL_PROMPT_DISMISS_KEY);
}

export function wasOfflineReadySeen() {
  if (typeof window === 'undefined') {
    return false;
  }

  return window.localStorage.getItem(OFFLINE_READY_SEEN_KEY) === '1';
}

export function markOfflineReadySeen() {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(OFFLINE_READY_SEEN_KEY, '1');
}

export function resetPwaHints() {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.removeItem(INSTALL_PROMPT_DISMISS_KEY);
  window.localStorage.removeItem(OFFLINE_READY_SEEN_KEY);
}

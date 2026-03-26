import WebApp from '@twa-dev/sdk';

type ImpactStyle = 'light' | 'medium' | 'heavy' | 'rigid' | 'soft';
type NotificationType = 'error' | 'success' | 'warning';

function isTelegramAvailable() {
  return typeof WebApp !== 'undefined' && Boolean(WebApp.HapticFeedback);
}

export function triggerSelectionHaptic() {
  if (!isTelegramAvailable()) {
    return;
  }

  try {
    WebApp.HapticFeedback.selectionChanged();
  } catch {
    // Ignore unsupported versions and browser contexts.
  }
}

export function triggerImpactHaptic(style: ImpactStyle = 'light') {
  if (!isTelegramAvailable()) {
    return;
  }

  try {
    WebApp.HapticFeedback.impactOccurred(style);
  } catch {
    // Ignore unsupported versions and browser contexts.
  }
}

export function triggerNotificationHaptic(type: NotificationType) {
  if (!isTelegramAvailable()) {
    return;
  }

  try {
    WebApp.HapticFeedback.notificationOccurred(type);
  } catch {
    // Ignore unsupported versions and browser contexts.
  }
}

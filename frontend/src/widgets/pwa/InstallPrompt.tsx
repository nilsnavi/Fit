import { useEffect, useState } from 'react';
import {
  clearInstallPromptDismissed,
  markInstallPromptDismissedNow,
  wasInstallPromptDismissedRecently,
} from '../../shared/pwa/hints-storage';

function isStandaloneMode() {
  const displayModeStandalone = window.matchMedia?.('(display-mode: standalone)').matches;
  const iOSStandalone = navigator.standalone;
  return Boolean(displayModeStandalone || iOSStandalone);
}

function isIOSDevice() {
  const userAgentIOS = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
  // iPadOS can expose desktop-like UA, so keep an additional touch-based heuristic.
  const iPadDesktopMode = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  return userAgentIOS || iPadDesktopMode;
}

export function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(() => (typeof window !== 'undefined' ? isStandaloneMode() : false));
  const [isInstalling, setIsInstalling] = useState(false);
  const [dismissed, setDismissed] = useState(() => wasInstallPromptDismissedRecently());

  useEffect(() => {
    function onBeforeInstallPrompt(event: Event) {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    }

    function onInstalled() {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setDismissed(true);
      clearInstallPromptDismissed();
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const canShowNativePrompt = !isInstalled && !dismissed && Boolean(deferredPrompt);
  const canShowIosHelp = !isInstalled && !dismissed && !deferredPrompt && isIOSDevice();

  async function installApp() {
    if (!deferredPrompt) {
      return;
    }

    setIsInstalling(true);
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      clearInstallPromptDismissed();
    }
    setIsInstalling(false);
  }

  function dismissPrompt() {
    setDismissed(true);
    markInstallPromptDismissedNow();
  }

  if (!canShowNativePrompt && !canShowIosHelp) {
    return null;
  }

  if (canShowIosHelp) {
    return (
      <div className="status-banner install-banner">
        <span>On iOS: Share {'->'} Add to Home Screen.</span>
        <button className="small-btn touch-icon-btn" type="button" onClick={dismissPrompt}>
          Hide
        </button>
      </div>
    );
  }

  return (
    <div className="status-banner install-banner">
      <span>Install FitTracker for faster access.</span>
      <div className="inline-actions">
        <button className="small-btn touch-icon-btn" type="button" onClick={() => void installApp()} disabled={isInstalling}>
          {isInstalling ? 'Installing...' : 'Install'}
        </button>
        <button className="small-btn touch-icon-btn" type="button" onClick={dismissPrompt}>
          Later
        </button>
      </div>
    </div>
  );
}

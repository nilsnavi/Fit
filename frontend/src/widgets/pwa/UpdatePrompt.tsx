import { useEffect, useState } from 'react';
import {
  applyServiceWorkerUpdate,
  getPwaRuntimeState,
  subscribePwaRuntimeState,
} from '../../shared/pwa/register-service-worker';
import { markOfflineReadySeen, wasOfflineReadySeen } from '../../shared/pwa/hints-storage';

export function UpdatePrompt() {
  const [dismissed, setDismissed] = useState(false);
  const [offlineReadyShown, setOfflineReadyShown] = useState(() => wasOfflineReadySeen());
  const [runtimeState, setRuntimeState] = useState(getPwaRuntimeState());

  useEffect(() => {
    return subscribePwaRuntimeState(() => {
      setRuntimeState({ ...getPwaRuntimeState() });
    });
  }, []);

  const { needRefresh, offlineReady } = runtimeState;

  function acknowledgeOfflineReady() {
    setOfflineReadyShown(true);
    markOfflineReadySeen();
  }

  if (offlineReady && !offlineReadyShown) {
    return (
      <div className="status-banner info-banner">
        <span>Offline mode is ready.</span>
        <button className="small-btn touch-icon-btn" type="button" onClick={acknowledgeOfflineReady}>
          OK
        </button>
      </div>
    );
  }

  if (!needRefresh || dismissed) {
    return null;
  }

  return (
    <div className="status-banner update-banner">
      <span>New version available.</span>
      <div className="inline-actions">
        <button className="small-btn touch-icon-btn" type="button" onClick={() => void applyServiceWorkerUpdate()}>
          Update
        </button>
        <button className="small-btn touch-icon-btn" type="button" onClick={() => setDismissed(true)}>
          Later
        </button>
      </div>
    </div>
  );
}

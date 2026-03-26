import { Card } from '../shared/ui/card/Card';

export function OfflinePage() {
  return (
    <Card>
      <h2>Offline mode</h2>
      <p>No connection right now. Open Workout to keep logging your active session locally.</p>
      <button className="primary-btn touch-btn" type="button" onClick={() => window.location.reload()}>
        Retry connection
      </button>
    </Card>
  );
}

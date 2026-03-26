import { Workout } from '../../entities/workout/model/types';
import { WorkoutSyncStatus } from '../../entities/workout/model/workout.store';
import { Card } from '../../shared/ui/card/Card';

interface ActiveWorkoutStatusCardProps {
  currentWorkout: Workout | null;
  busy: boolean;
  sharing: boolean;
  workoutLocked: boolean;
  syncStatus: WorkoutSyncStatus;
  pendingSyncCount: number;
  canSyncNow: boolean;
  onCreateWorkout: () => void;
  onFinishWorkout: () => void;
  onShareResult: () => void;
  onSyncNow: () => void;
}

export function ActiveWorkoutStatusCard({
  currentWorkout,
  busy,
  sharing,
  workoutLocked,
  syncStatus,
  pendingSyncCount,
  canSyncNow,
  onCreateWorkout,
  onFinishWorkout,
  onShareResult,
  onSyncNow,
}: ActiveWorkoutStatusCardProps) {
  const syncStatusLabel =
    syncStatus === 'saved_locally'
      ? 'saved locally'
      : syncStatus === 'syncing'
        ? 'syncing'
        : syncStatus === 'synced'
          ? 'synced'
          : syncStatus === 'failed'
            ? 'failed'
            : 'idle';

  return (
    <Card>
      <h2>Активная тренировка</h2>
      <div className={`sync-pill sync-pill-${syncStatus}`}>
        Sync: {syncStatusLabel}
        {pendingSyncCount > 0 ? ` (${pendingSyncCount})` : ''}
      </div>
      {canSyncNow ? (
        <button className="secondary-btn touch-btn" type="button" onClick={onSyncNow} disabled={busy}>
          Sync now
        </button>
      ) : null}
      {!currentWorkout ? (
        <button className="primary-btn touch-btn" type="button" onClick={onCreateWorkout} disabled={busy}>
          Начать тренировку
        </button>
      ) : (
        <>
          <p>Статус: {currentWorkout.status === 'IN_PROGRESS' ? 'В процессе' : 'Завершена'}</p>
          <p>
            Упражнений: {currentWorkout.items.length} | Общий объем: {currentWorkout.analytics.totalVolume}
          </p>
          <button
            className="primary-btn touch-btn"
            type="button"
            onClick={onFinishWorkout}
            disabled={busy || workoutLocked}
          >
            Завершить тренировку
          </button>
          {workoutLocked ? (
            <button
              className="secondary-btn touch-btn"
              type="button"
              onClick={onShareResult}
              disabled={busy || sharing}
            >
              {sharing ? 'Готовим карточку...' : 'Поделиться результатом'}
            </button>
          ) : null}
        </>
      )}
    </Card>
  );
}

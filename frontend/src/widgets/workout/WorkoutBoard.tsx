import { useEffect, useMemo, useState } from 'react';
import { useSessionStore } from '../../entities/session/model/session.store';
import { getWorkoutShareCard } from '../../entities/workout/api/workout.api';
import { WorkoutExerciseItem, WorkoutShareCard } from '../../entities/workout/model/types';
import { useWorkoutStore } from '../../entities/workout/model/workout.store';
import {
  triggerImpactHaptic,
  triggerNotificationHaptic,
  triggerSelectionHaptic,
} from '../../shared/lib/telegram/haptics';
import { shareWorkoutToTelegram } from '../../shared/lib/telegram/share';
import { Card } from '../../shared/ui/card/Card';
import type { SetDraft } from './QuickSetInput';
import { ActiveWorkoutStatusCard } from './ActiveWorkoutStatusCard';
import { AddExerciseCard } from './AddExerciseCard';
import { WorkoutExerciseCard } from './WorkoutExerciseCard';

const DEFAULT_DRAFT: SetDraft = {
  weight: 60,
  reps: 8,
  rpe: 8,
};

function getLastSetValues(item: WorkoutExerciseItem): SetDraft | null {
  const lastSet = item.sets[item.sets.length - 1];
  if (!lastSet) {
    return null;
  }

  return {
    weight: lastSet.weight,
    reps: lastSet.reps,
    rpe: lastSet.rpe,
  };
}

export function WorkoutBoard() {
  const exercises = useWorkoutStore((state) => state.exercises);
  const currentWorkout = useWorkoutStore((state) => state.currentWorkout);
  const selectedExerciseId = useWorkoutStore((state) => state.selectedExerciseId);
  const selectedWorkoutExerciseId = useWorkoutStore((state) => state.selectedWorkoutExerciseId);
  const busy = useWorkoutStore((state) => state.busy);
  const message = useWorkoutStore((state) => state.message);
  const syncStatus = useWorkoutStore((state) => state.syncStatus);
  const pendingSyncCount = useWorkoutStore((state) => state.pendingSyncCount);
  const authStatus = useSessionStore((state) => state.authStatus);

  const initialize = useWorkoutStore((state) => state.initialize);
  const createNewWorkout = useWorkoutStore((state) => state.createNewWorkout);
  const addExerciseToCurrentWorkout = useWorkoutStore((state) => state.addExerciseToCurrentWorkout);
  const finishCurrentWorkout = useWorkoutStore((state) => state.finishCurrentWorkout);
  const moveWorkoutItem = useWorkoutStore((state) => state.moveWorkoutItem);
  const addSetToWorkoutExercise = useWorkoutStore((state) => state.addSetToWorkoutExercise);
  const removeSetFromWorkoutExercise = useWorkoutStore((state) => state.removeSetFromWorkoutExercise);
  const setSelectedExerciseId = useWorkoutStore((state) => state.setSelectedExerciseId);
  const setSelectedWorkoutExerciseId = useWorkoutStore((state) => state.setSelectedWorkoutExerciseId);
  const syncPendingActions = useWorkoutStore((state) => state.syncPendingActions);

  const [setDrafts, setSetDrafts] = useState<Record<string, SetDraft>>({});
  const [sharing, setSharing] = useState(false);
  const [shareStatusMessage, setShareStatusMessage] = useState('');
  const [sharePreview, setSharePreview] = useState<WorkoutShareCard | null>(null);

  useEffect(() => {
    if (exercises.length === 0 && authStatus === 'authenticated') {
      void initialize();
    }
  }, [authStatus, exercises.length, initialize]);

  useEffect(() => {
    if (!currentWorkout) {
      setSetDrafts({});
      return;
    }

    setSetDrafts((previous) => {
      const nextDrafts = { ...previous };
      for (const item of currentWorkout.items) {
        if (!nextDrafts[item.id]) {
          nextDrafts[item.id] = getLastSetValues(item) ?? DEFAULT_DRAFT;
        }
      }
      return nextDrafts;
    });
  }, [currentWorkout]);

  useEffect(() => {
    const onReconnect = () => {
      void syncPendingActions();
    };

    window.addEventListener('online', onReconnect);
    return () => {
      window.removeEventListener('online', onReconnect);
    };
  }, [syncPendingActions]);

  useEffect(() => {
    if (navigator.onLine && pendingSyncCount > 0) {
      void syncPendingActions();
    }
  }, [pendingSyncCount, syncPendingActions]);

  const workoutLocked = currentWorkout?.status === 'COMPLETED';

  const selectedWorkoutItem = useMemo(
    () => currentWorkout?.items.find((item) => item.id === selectedWorkoutExerciseId) ?? null,
    [currentWorkout, selectedWorkoutExerciseId],
  );

  function updateDraft(itemId: string, key: keyof SetDraft, value: number) {
    setSetDrafts((previous) => ({
      ...previous,
      [itemId]: {
        ...(previous[itemId] ?? DEFAULT_DRAFT),
        [key]: value,
      },
    }));
  }

  async function createSetFromDraft(itemId: string) {
    const draft = setDrafts[itemId] ?? DEFAULT_DRAFT;
    await addSetToWorkoutExercise(
      {
        weight: draft.weight,
        reps: draft.reps,
        rpe: draft.rpe,
      },
      itemId,
    );
    triggerImpactHaptic('medium');
  }

  async function repeatLastSet(item: WorkoutExerciseItem) {
    const lastSet = getLastSetValues(item);
    if (!lastSet) {
      return;
    }

    await addSetToWorkoutExercise(lastSet, item.id);
    triggerImpactHaptic('heavy');
  }

  function copyPreviousValues(item: WorkoutExerciseItem) {
    const previousValues = getLastSetValues(item);
    if (!previousValues) {
      return;
    }

    setSetDrafts((previous) => ({
      ...previous,
      [item.id]: previousValues,
    }));
    triggerSelectionHaptic();
  }

  async function deleteSet(itemId: string, setId: string) {
    await removeSetFromWorkoutExercise(itemId, setId);
    triggerImpactHaptic('light');
  }

  async function openSharePreview() {
    if (!currentWorkout || currentWorkout.status !== 'COMPLETED') {
      return;
    }

    setSharing(true);
    setShareStatusMessage('');

    try {
      const shareCard = await getWorkoutShareCard(currentWorkout.id);
      setSharePreview(shareCard);
    } catch {
      triggerNotificationHaptic('error');
      setShareStatusMessage('Не удалось подготовить карточку результата.');
    } finally {
      setSharing(false);
    }
  }

  async function shareWorkoutResult() {
    if (!sharePreview) {
      return;
    }

    setSharing(true);
    setShareStatusMessage('');

    try {
      const shareResult = await shareWorkoutToTelegram(sharePreview);
      triggerNotificationHaptic('success');

      setShareStatusMessage(
        shareResult === 'copied'
          ? 'Текст карточки скопирован. Вставьте его в Telegram.'
          : 'Результат тренировки готов к отправке.',
      );
      setSharePreview(null);
    } catch {
      triggerNotificationHaptic('error');
      setShareStatusMessage('Не удалось подготовить шэринг результата.');
    } finally {
      setSharing(false);
    }
  }

  async function copyShareText() {
    if (!sharePreview) {
      return;
    }

    if (!navigator.clipboard?.writeText) {
      setShareStatusMessage('Буфер обмена недоступен на этом устройстве.');
      return;
    }

    try {
      await navigator.clipboard.writeText(sharePreview.telegramText);
      triggerNotificationHaptic('success');
      setShareStatusMessage('Текст карточки скопирован.');
    } catch {
      triggerNotificationHaptic('error');
      setShareStatusMessage('Не удалось скопировать текст карточки.');
    }
  }

  return (
    <div className="stack active-workout-screen">
      <ActiveWorkoutStatusCard
        currentWorkout={currentWorkout}
        busy={busy}
        sharing={sharing}
        workoutLocked={Boolean(workoutLocked)}
        syncStatus={syncStatus}
        pendingSyncCount={pendingSyncCount}
        canSyncNow={pendingSyncCount > 0 && navigator.onLine && syncStatus !== 'syncing'}
        onCreateWorkout={() => {
          triggerSelectionHaptic();
          void createNewWorkout();
        }}
        onFinishWorkout={() => {
          triggerSelectionHaptic();
          void finishCurrentWorkout();
        }}
        onShareResult={() => {
          triggerSelectionHaptic();
          void openSharePreview();
        }}
        onSyncNow={() => {
          triggerSelectionHaptic();
          void syncPendingActions();
        }}
      />
      {sharePreview ? (
        <Card>
          <h3>Предпросмотр карточки</h3>
          <img
            className="share-preview-image"
            src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(sharePreview.imageSvg)}`}
            alt="Карточка результата тренировки"
          />
          <p>{sharePreview.telegramText}</p>
          <div className="share-preview-actions">
            <button className="primary-btn touch-btn" type="button" onClick={() => void shareWorkoutResult()} disabled={sharing}>
              {sharing ? 'Отправляем...' : 'Отправить'}
            </button>
            <button
              className="secondary-btn touch-btn"
              type="button"
              onClick={() => void copyShareText()}
              disabled={sharing}
            >
              Скопировать текст
            </button>
            <button
              className="secondary-btn touch-btn"
              type="button"
              onClick={() => setSharePreview(null)}
              disabled={sharing}
            >
              Закрыть
            </button>
          </div>
        </Card>
      ) : null}

      <AddExerciseCard
        exercises={exercises}
        selectedExerciseId={selectedExerciseId}
        canInteract={Boolean(currentWorkout) && !workoutLocked}
        busy={busy}
        onSelectExercise={(exerciseId) => {
          setSelectedExerciseId(exerciseId);
          triggerSelectionHaptic();
        }}
        onAddExercise={() => {
          triggerSelectionHaptic();
          void addExerciseToCurrentWorkout();
        }}
      />

      {currentWorkout ? (
        <Card>
          <h2>Упражнения по порядку</h2>
          <ul className="list active-exercise-list">
            {currentWorkout.items.map((item, index) => (
              <WorkoutExerciseCard
                key={item.id}
                item={item}
                index={index}
                totalItems={currentWorkout.items.length}
                selected={item.id === selectedWorkoutExerciseId}
                draft={setDrafts[item.id] ?? DEFAULT_DRAFT}
                busy={busy}
                workoutLocked={Boolean(workoutLocked)}
                onMoveUp={() => void moveWorkoutItem(item.id, 'up')}
                onMoveDown={() => void moveWorkoutItem(item.id, 'down')}
                onFocusExercise={() => {
                  setSelectedWorkoutExerciseId(item.id);
                  triggerSelectionHaptic();
                }}
                onDraftChange={(key, value) => {
                  updateDraft(item.id, key, value);
                  if (key === 'rpe') {
                    setSelectedWorkoutExerciseId(item.id);
                    triggerSelectionHaptic();
                  }
                }}
                onQuickAdd={() => void createSetFromDraft(item.id)}
                onCopyPrevious={() => copyPreviousValues(item)}
                onRepeatLast={() => void repeatLastSet(item)}
                onDeleteSet={(setId) => void deleteSet(item.id, setId)}
              />
            ))}
          </ul>
          {selectedWorkoutItem ? <p>Текущее упражнение для логгинга: {selectedWorkoutItem.exercise.name}</p> : null}
        </Card>
      ) : null}
      {shareStatusMessage ? <p>{shareStatusMessage}</p> : null}
      {message ? <p>{message}</p> : null}
    </div>
  );
}

import { AxiosError } from 'axios';
import { create } from 'zustand';
import { extractApiErrorMessage } from '../../../shared/api/utils';
import {
  createActionId,
  enqueuePendingAction,
  findPendingAddSetAction,
  listPendingActions,
  PendingWorkoutAction,
  persistActiveWorkout,
  readPersistedActiveWorkout,
  removePendingAction,
  updatePendingActionAttempts,
} from '../lib/offline-workout.storage';
import {
  addWorkoutExercise,
  addWorkoutExerciseSet,
  createWorkout,
  deleteWorkoutExerciseSet,
  finishWorkout,
  getWorkout,
  listExercises,
  listWorkouts,
  reorderWorkoutExercises,
} from '../api/workout.api';
import { Exercise, Workout, WorkoutSet } from './types';

interface AddSetPayload {
  weight: number;
  reps: number;
  rpe: number;
  restTimeSec?: number;
  notes?: string;
}

export type WorkoutSyncStatus = 'idle' | 'saved_locally' | 'syncing' | 'synced' | 'failed';

interface WorkoutState {
  exercises: Exercise[];
  workouts: Workout[];
  currentWorkout: Workout | null;
  selectedExerciseId: string;
  selectedWorkoutExerciseId: string;
  busy: boolean;
  message: string;
  syncStatus: WorkoutSyncStatus;
  pendingSyncCount: number;
  reset: () => void;
  initialize: () => Promise<void>;
  setSelectedExerciseId: (exerciseId: string) => void;
  setSelectedWorkoutExerciseId: (workoutExerciseId: string) => void;
  createNewWorkout: () => Promise<void>;
  addExerciseToCurrentWorkout: () => Promise<void>;
  finishCurrentWorkout: () => Promise<void>;
  moveWorkoutItem: (itemId: string, direction: 'up' | 'down') => Promise<void>;
  addSetToWorkoutExercise: (payload: AddSetPayload, itemId?: string) => Promise<void>;
  removeSetFromWorkoutExercise: (itemId: string, setId: string) => Promise<void>;
  syncPendingActions: () => Promise<void>;
}

function isNetworkError(error: unknown) {
  const axiosError = error as AxiosError;
  return Boolean(axiosError?.isAxiosError) && !axiosError.response;
}

function buildLocalSet(workoutExerciseId: string, payload: AddSetPayload): WorkoutSet {
  const now = new Date().toISOString();
  return {
    id: `local-set-${createActionId()}`,
    workoutExerciseId,
    weight: payload.weight,
    reps: payload.reps,
    rpe: payload.rpe,
    restTimeSec: payload.restTimeSec ?? null,
    notes: payload.notes ?? null,
    volume: payload.weight * payload.reps,
    estimatedOneRepMax: payload.weight * (1 + payload.reps / 30),
    fatigueScore: Math.round(payload.rpe * payload.reps),
    createdAt: now,
  };
}

function withAddedSet(workout: Workout, itemId: string, newSet: WorkoutSet): Workout {
  return {
    ...workout,
    items: workout.items.map((item) =>
      item.id === itemId
        ? {
            ...item,
            sets: [...item.sets, newSet],
          }
        : item,
    ),
  };
}

function withRemovedSet(workout: Workout, itemId: string, setId: string): Workout {
  return {
    ...workout,
    items: workout.items.map((item) =>
      item.id === itemId
        ? {
            ...item,
            sets: item.sets.filter((set) => set.id !== setId),
          }
        : item,
    ),
  };
}

async function saveWorkoutSnapshot(workout: Workout | null) {
  await persistActiveWorkout(workout);
}

let syncPendingPromise: Promise<void> | null = null;

export const useWorkoutStore = create<WorkoutState>((set, get) => ({
  exercises: [],
  workouts: [],
  currentWorkout: null,
  selectedExerciseId: '',
  selectedWorkoutExerciseId: '',
  busy: false,
  message: '',
  syncStatus: 'idle',
  pendingSyncCount: 0,
  reset: () =>
    set({
      exercises: [],
      workouts: [],
      currentWorkout: null,
      selectedExerciseId: '',
      selectedWorkoutExerciseId: '',
      busy: false,
      message: '',
      syncStatus: 'idle',
      pendingSyncCount: 0,
    }),
  initialize: async () => {
    set({ busy: true, message: '' });
    try {
      const [exerciseData, workouts] = await Promise.all([listExercises(), listWorkouts()]);
      const inProgressWorkout = workouts.find((workout) => workout.status === 'IN_PROGRESS') ?? null;
      const pendingActions = await listPendingActions();

      set({
        exercises: exerciseData,
        workouts,
        currentWorkout: inProgressWorkout,
        selectedExerciseId: exerciseData[0]?.id ?? '',
        selectedWorkoutExerciseId: inProgressWorkout?.items[0]?.id ?? '',
        syncStatus: pendingActions.length > 0 ? 'saved_locally' : 'idle',
        pendingSyncCount: pendingActions.length,
      });
      await saveWorkoutSnapshot(inProgressWorkout);
      if (pendingActions.length > 0 && navigator.onLine) {
        void get().syncPendingActions();
      }
    } catch (error) {
      const localWorkout = await readPersistedActiveWorkout();
      const pendingActions = await listPendingActions();
      set({
        currentWorkout: localWorkout ?? null,
        selectedWorkoutExerciseId: localWorkout?.items[0]?.id ?? '',
        syncStatus: pendingActions.length > 0 ? 'saved_locally' : 'idle',
        pendingSyncCount: pendingActions.length,
        message: localWorkout
          ? 'Вы офлайн. Активная тренировка загружена из локального хранилища.'
          : extractApiErrorMessage(error, 'Не удалось загрузить тренировки и упражнения.'),
      });
    } finally {
      set({ busy: false });
    }
  },
  setSelectedExerciseId: (selectedExerciseId) => set({ selectedExerciseId }),
  setSelectedWorkoutExerciseId: (selectedWorkoutExerciseId) => set({ selectedWorkoutExerciseId }),
  createNewWorkout: async () => {
    set({ busy: true, message: '' });
    try {
      const workout = await createWorkout({});
      set({
        currentWorkout: workout,
        selectedWorkoutExerciseId: workout.items[0]?.id ?? '',
        message: 'Тренировка создана.',
        syncStatus: 'synced',
      });
      await saveWorkoutSnapshot(workout);
    } catch (error) {
      set({ message: extractApiErrorMessage(error, 'Не удалось создать тренировку.') });
    } finally {
      set({ busy: false });
    }
  },
  addExerciseToCurrentWorkout: async () => {
    const { currentWorkout, selectedExerciseId } = get();
    if (!currentWorkout || !selectedExerciseId || currentWorkout.status === 'COMPLETED') {
      return;
    }

    set({ busy: true, message: '' });
    try {
      await addWorkoutExercise(currentWorkout.id, { exerciseId: selectedExerciseId });
      const refreshed = await getWorkout(currentWorkout.id);
      set({
        currentWorkout: refreshed,
        selectedWorkoutExerciseId: refreshed.items[0]?.id ?? '',
        message: 'Упражнение добавлено.',
        syncStatus: 'synced',
      });
      await saveWorkoutSnapshot(refreshed);
    } catch (error) {
      set({ message: extractApiErrorMessage(error, 'Не удалось добавить упражнение.') });
    } finally {
      set({ busy: false });
    }
  },
  finishCurrentWorkout: async () => {
    const { currentWorkout } = get();
    if (!currentWorkout) {
      return;
    }

    set({ busy: true, message: '' });
    try {
      const finished = await finishWorkout(currentWorkout.id, {});
      set({ currentWorkout: finished, message: 'Тренировка завершена.', syncStatus: 'synced' });
      await saveWorkoutSnapshot(null);
    } catch (error) {
      set({ message: extractApiErrorMessage(error, 'Не удалось завершить тренировку.') });
    } finally {
      set({ busy: false });
    }
  },
  moveWorkoutItem: async (itemId, direction) => {
    const { currentWorkout } = get();
    if (!currentWorkout || currentWorkout.status === 'COMPLETED') {
      return;
    }

    const currentIds = currentWorkout.items.map((item) => item.id);
    const index = currentIds.indexOf(itemId);
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (index < 0 || targetIndex < 0 || targetIndex >= currentIds.length) {
      return;
    }

    const reordered = [...currentIds];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    set({ busy: true, message: '' });
    try {
      const updatedWorkout = await reorderWorkoutExercises(currentWorkout.id, {
        workoutExerciseIds: reordered,
      });
      set({ currentWorkout: updatedWorkout, message: 'Порядок упражнений обновлен.', syncStatus: 'synced' });
      await saveWorkoutSnapshot(updatedWorkout);
    } catch (error) {
      set({ message: extractApiErrorMessage(error, 'Не удалось изменить порядок упражнений.') });
    } finally {
      set({ busy: false });
    }
  },
  addSetToWorkoutExercise: async (payload, itemId) => {
    const { currentWorkout, selectedWorkoutExerciseId } = get();
    const targetWorkoutExerciseId = itemId ?? selectedWorkoutExerciseId;
    if (!currentWorkout || !targetWorkoutExerciseId) {
      set({ message: 'Сначала создайте тренировку и выберите упражнение.' });
      return;
    }

    set({ busy: true, message: '' });
    try {
      await addWorkoutExerciseSet(currentWorkout.id, targetWorkoutExerciseId, payload);
      const refreshed = await getWorkout(currentWorkout.id);
      set({
        currentWorkout: refreshed,
        selectedWorkoutExerciseId: targetWorkoutExerciseId,
        message: 'Подход сохранён.',
        syncStatus: 'synced',
      });
      await saveWorkoutSnapshot(refreshed);
    } catch (error) {
      if (!isNetworkError(error)) {
        set({ message: extractApiErrorMessage(error, 'Не удалось сохранить подход.'), syncStatus: 'failed' });
        return;
      }

      // Offline-first path: apply optimistic set immediately and enqueue server sync.
      const localSet = buildLocalSet(targetWorkoutExerciseId, payload);
      const optimisticWorkout = withAddedSet(currentWorkout, targetWorkoutExerciseId, localSet);
      const queuedAction: PendingWorkoutAction = {
        id: createActionId(),
        type: 'add-set',
        // Use optimistic local set id so repeated equal sets are not collapsed.
        dedupeKey: `add-set:${localSet.id}`,
        workoutId: currentWorkout.id,
        workoutExerciseId: targetWorkoutExerciseId,
        payload,
        optimisticSetId: localSet.id,
        createdAt: Date.now(),
        attempts: 0,
      };

      await enqueuePendingAction(queuedAction);
      const pendingAfter = await listPendingActions();
      set({
        currentWorkout: optimisticWorkout,
        selectedWorkoutExerciseId: targetWorkoutExerciseId,
        syncStatus: 'saved_locally',
        pendingSyncCount: pendingAfter.length,
        message: 'Нет сети. Подход сохранён локально и будет синхронизирован автоматически.',
      });
      await saveWorkoutSnapshot(optimisticWorkout);
    } finally {
      set({ busy: false });
    }
  },
  removeSetFromWorkoutExercise: async (itemId, setId) => {
    const { currentWorkout } = get();
    if (!currentWorkout) {
      return;
    }

    set({ busy: true, message: '' });
    try {
      await deleteWorkoutExerciseSet(currentWorkout.id, itemId, setId);
      const refreshed = await getWorkout(currentWorkout.id);
      set({ currentWorkout: refreshed, message: 'Подход удалён.', syncStatus: 'synced' });
      await saveWorkoutSnapshot(refreshed);
    } catch (error) {
      if (!isNetworkError(error)) {
        set({ message: extractApiErrorMessage(error, 'Не удалось удалить подход.'), syncStatus: 'failed' });
        return;
      }

      if (setId.startsWith('local-set-')) {
        // Local-only optimistic set can be removed without creating a delete action on server.
        const pendingAddAction = await findPendingAddSetAction(setId);
        if (pendingAddAction) {
          await removePendingAction(pendingAddAction.id);
          const optimisticWorkout = withRemovedSet(currentWorkout, itemId, setId);
          const pendingAfter = await listPendingActions();
          set({
            currentWorkout: optimisticWorkout,
            syncStatus: pendingAfter.length > 0 ? 'saved_locally' : 'synced',
            pendingSyncCount: pendingAfter.length,
            message: 'Локальный подход удалён.',
          });
          await saveWorkoutSnapshot(optimisticWorkout);
          return;
        }
      }

      const optimisticWorkout = withRemovedSet(currentWorkout, itemId, setId);
      const queuedAction: PendingWorkoutAction = {
        id: createActionId(),
        type: 'delete-set',
        dedupeKey: `delete-set:${currentWorkout.id}:${itemId}:${setId}`,
        workoutId: currentWorkout.id,
        workoutExerciseId: itemId,
        setId,
        createdAt: Date.now(),
        attempts: 0,
      };

      await enqueuePendingAction(queuedAction);
      const pendingAfter = await listPendingActions();
      set({
        currentWorkout: optimisticWorkout,
        syncStatus: 'saved_locally',
        pendingSyncCount: pendingAfter.length,
        message: 'Нет сети. Удаление подхода сохранено локально и будет синхронизировано.',
      });
      await saveWorkoutSnapshot(optimisticWorkout);
    } finally {
      set({ busy: false });
    }
  },
  syncPendingActions: async () => {
    if (syncPendingPromise) {
      await syncPendingPromise;
      return;
    }

    syncPendingPromise = (async () => {
      if (!navigator.onLine) {
        return;
      }

      const pending = await listPendingActions();
      if (pending.length === 0) {
        set({ pendingSyncCount: 0, syncStatus: 'synced' });
        return;
      }

      set({ syncStatus: 'syncing', pendingSyncCount: pending.length, message: '' });

      let hasFailure = false;
      for (const action of pending) {
        try {
          if (action.type === 'add-set' && action.payload) {
            await addWorkoutExerciseSet(action.workoutId, action.workoutExerciseId, action.payload);
          } else if (action.type === 'delete-set' && action.setId && !action.setId.startsWith('local-set-')) {
            await deleteWorkoutExerciseSet(action.workoutId, action.workoutExerciseId, action.setId);
          }

          await removePendingAction(action.id);
        } catch (error) {
          await updatePendingActionAttempts(action.id, action.attempts + 1);
          hasFailure = true;
          if (isNetworkError(error)) {
            break;
          }
        }
      }

      const remaining = await listPendingActions();
      const { currentWorkout } = get();

      if (currentWorkout && navigator.onLine) {
        try {
          const refreshed = await getWorkout(currentWorkout.id);
          set({
            currentWorkout: refreshed,
            selectedWorkoutExerciseId: refreshed.items[0]?.id ?? '',
          });
          await saveWorkoutSnapshot(refreshed);
        } catch {
          hasFailure = true;
        }
      }

      set({
        pendingSyncCount: remaining.length,
        syncStatus: hasFailure ? 'failed' : remaining.length > 0 ? 'saved_locally' : 'synced',
        message:
          hasFailure && remaining.length > 0
            ? 'Часть локальных изменений пока не синхронизирована.'
            : remaining.length === 0
              ? 'Локальные изменения синхронизированы.'
              : '',
      });
    })();

    try {
      await syncPendingPromise;
    } finally {
      syncPendingPromise = null;
    }
  },
}));

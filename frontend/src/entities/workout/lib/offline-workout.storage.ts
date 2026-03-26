import { openDB } from 'idb';
import { CreateWorkoutExerciseSetRequest, Workout } from '../model/types';

const DB_NAME = 'fittracker-offline';
const DB_VERSION = 1;
const KV_STORE = 'kv';
const ACTION_STORE = 'workout-actions';
const ACTIVE_WORKOUT_KEY = 'active-workout';

export type PendingWorkoutActionType = 'add-set' | 'delete-set';

export interface PendingWorkoutAction {
  id: string;
  type: PendingWorkoutActionType;
  dedupeKey: string;
  workoutId: string;
  workoutExerciseId: string;
  payload?: CreateWorkoutExerciseSetRequest;
  setId?: string;
  optimisticSetId?: string;
  createdAt: number;
  attempts: number;
}

async function getDb() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(KV_STORE)) {
        db.createObjectStore(KV_STORE);
      }

      if (!db.objectStoreNames.contains(ACTION_STORE)) {
        const actionStore = db.createObjectStore(ACTION_STORE, { keyPath: 'id' });
        actionStore.createIndex('by-createdAt', 'createdAt');
        actionStore.createIndex('by-dedupeKey', 'dedupeKey');
      }
    },
  });
}

export async function persistActiveWorkout(workout: Workout | null) {
  const db = await getDb();
  await db.put(KV_STORE, workout, ACTIVE_WORKOUT_KEY);
}

export async function readPersistedActiveWorkout() {
  const db = await getDb();
  return (await db.get(KV_STORE, ACTIVE_WORKOUT_KEY)) as Workout | null | undefined;
}

export async function enqueuePendingAction(action: PendingWorkoutAction) {
  const db = await getDb();
  if (action.dedupeKey.length > 0) {
    const existing = await db.getAllFromIndex(ACTION_STORE, 'by-dedupeKey', action.dedupeKey);
    if (existing.length > 0) {
      return false;
    }
  }

  await db.put(ACTION_STORE, action);
  return true;
}

export async function listPendingActions() {
  const db = await getDb();
  const items = (await db.getAllFromIndex(ACTION_STORE, 'by-createdAt')) as PendingWorkoutAction[];
  return items.sort((a, b) => a.createdAt - b.createdAt);
}

export async function removePendingAction(actionId: string) {
  const db = await getDb();
  await db.delete(ACTION_STORE, actionId);
}

export async function updatePendingActionAttempts(actionId: string, attempts: number) {
  const db = await getDb();
  const action = (await db.get(ACTION_STORE, actionId)) as PendingWorkoutAction | undefined;
  if (!action) {
    return;
  }

  await db.put(ACTION_STORE, {
    ...action,
    attempts,
  } satisfies PendingWorkoutAction);
}

export async function findPendingAddSetAction(optimisticSetId: string) {
  const actions = await listPendingActions();
  return actions.find((action) => action.type === 'add-set' && action.optimisticSetId === optimisticSetId) ?? null;
}

export function createActionId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

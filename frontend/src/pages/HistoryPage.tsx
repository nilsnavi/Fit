import { useEffect, useMemo, useState } from 'react';
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useSessionStore } from '../entities/session/model/session.store';
import { getCompletedWorkouts, getExerciseHistory } from '../entities/workout/lib/analytics';
import { useWorkoutStore } from '../entities/workout/model/workout.store';
import { Card } from '../shared/ui/card/Card';

type RangePreset = 30 | 90 | 'all';
type WorkoutScope = 'completed' | 'all';

const STORAGE_KEYS = {
  rangePreset: 'fittracker.history.rangePreset',
  workoutScope: 'fittracker.history.workoutScope',
  selectedExerciseId: 'fittracker.history.selectedExerciseId',
} as const;

function getStoredRangePreset(): RangePreset {
  const value = window.localStorage.getItem(STORAGE_KEYS.rangePreset);
  if (value === '30') {
    return 30;
  }
  if (value === '90') {
    return 90;
  }
  return 'all';
}

function getStoredWorkoutScope(): WorkoutScope {
  const value = window.localStorage.getItem(STORAGE_KEYS.workoutScope);
  return value === 'all' ? 'all' : 'completed';
}

export function HistoryPage() {
  const exercises = useWorkoutStore((state) => state.exercises);
  const workouts = useWorkoutStore((state) => state.workouts);
  const busy = useWorkoutStore((state) => state.busy);
  const message = useWorkoutStore((state) => state.message);
  const initialize = useWorkoutStore((state) => state.initialize);
  const authStatus = useSessionStore((state) => state.authStatus);
  const [selectedExerciseId, setSelectedExerciseId] = useState(
    () => window.localStorage.getItem(STORAGE_KEYS.selectedExerciseId) ?? '',
  );
  const [rangePreset, setRangePreset] = useState<RangePreset>(() => getStoredRangePreset());
  const [workoutScope, setWorkoutScope] = useState<WorkoutScope>(() => getStoredWorkoutScope());

  useEffect(() => {
    if (authStatus === 'authenticated' && (workouts.length === 0 || exercises.length === 0)) {
      void initialize();
    }
  }, [authStatus, exercises.length, initialize, workouts.length]);

  useEffect(() => {
    if (!selectedExerciseId && exercises.length > 0) {
      setSelectedExerciseId(exercises[0].id);
    }
  }, [exercises, selectedExerciseId]);

  useEffect(() => {
    if (!selectedExerciseId) {
      return;
    }

    const exists = exercises.some((exercise) => exercise.id === selectedExerciseId);
    if (!exists && exercises.length > 0) {
      setSelectedExerciseId(exercises[0].id);
    }
  }, [exercises, selectedExerciseId]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.rangePreset, String(rangePreset));
  }, [rangePreset]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.workoutScope, workoutScope);
  }, [workoutScope]);

  useEffect(() => {
    if (!selectedExerciseId) {
      return;
    }
    window.localStorage.setItem(STORAGE_KEYS.selectedExerciseId, selectedExerciseId);
  }, [selectedExerciseId]);

  const completedWorkouts = useMemo(() => getCompletedWorkouts(workouts), [workouts]);
  const baseWorkouts = useMemo(
    () => (workoutScope === 'completed' ? completedWorkouts : [...workouts].reverse()),
    [completedWorkouts, workoutScope, workouts],
  );
  const visibleWorkouts = useMemo(() => {
    if (rangePreset === 'all') {
      return baseWorkouts;
    }

    const cutoff = Date.now() - rangePreset * 24 * 60 * 60 * 1000;
    return baseWorkouts.filter((workout) => {
      const dateMs = new Date(workout.completedAt ?? workout.date).getTime();
      return Number.isFinite(dateMs) && dateMs >= cutoff;
    });
  }, [baseWorkouts, rangePreset]);

  const exerciseHistory = useMemo(
    () => getExerciseHistory(visibleWorkouts, selectedExerciseId),
    [selectedExerciseId, visibleWorkouts],
  );

  const selectedExerciseName =
    exercises.find((exercise) => exercise.id === selectedExerciseId)?.name ?? 'Выберите упражнение';

  const setHistory = useMemo(
    () =>
      visibleWorkouts.flatMap((workout) =>
        workout.items
          .filter((item) => item.exerciseId === selectedExerciseId)
          .flatMap((item) =>
            item.sets.map((set) => ({
              id: set.id,
              dateLabel: new Date(workout.completedAt ?? workout.date).toLocaleDateString('ru-RU', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
              }),
              exerciseName: item.exercise.name,
              weight: set.weight,
              reps: set.reps,
              rpe: set.rpe,
              volume: set.volume,
            })),
          ),
      ),
    [selectedExerciseId, visibleWorkouts],
  );

  return (
    <div className="stack">
      <Card>
        <h2>История упражнений</h2>
        <label>
          Упражнение
          <select value={selectedExerciseId} onChange={(event) => setSelectedExerciseId(event.target.value)}>
            {exercises.map((exercise) => (
              <option key={exercise.id} value={exercise.id}>
                {exercise.name}
              </option>
            ))}
          </select>
        </label>
        <div className="filters-row">
          <div className="segmented">
            <button
              className={workoutScope === 'completed' ? 'segment-btn active' : 'segment-btn'}
              type="button"
              onClick={() => setWorkoutScope('completed')}
            >
              Завершенные
            </button>
            <button
              className={workoutScope === 'all' ? 'segment-btn active' : 'segment-btn'}
              type="button"
              onClick={() => setWorkoutScope('all')}
            >
              Все
            </button>
          </div>
          <div className="segmented">
            <button
              className={rangePreset === 30 ? 'segment-btn active' : 'segment-btn'}
              type="button"
              onClick={() => setRangePreset(30)}
            >
              30д
            </button>
            <button
              className={rangePreset === 90 ? 'segment-btn active' : 'segment-btn'}
              type="button"
              onClick={() => setRangePreset(90)}
            >
              90д
            </button>
            <button
              className={rangePreset === 'all' ? 'segment-btn active' : 'segment-btn'}
              type="button"
              onClick={() => setRangePreset('all')}
            >
              Все время
            </button>
          </div>
        </div>
        {busy ? <p>Загружаем историю...</p> : null}
        {message ? <p>{message}</p> : null}
        {!busy && exerciseHistory.length === 0 ? <p>Для этого упражнения пока нет завершённых тренировок.</p> : null}
      </Card>

      {exerciseHistory.length > 0 ? (
        <>
          <Card>
            <h3>{selectedExerciseName}: estimated 1RM</h3>
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={exerciseHistory}>
                  <XAxis dataKey="workoutDateLabel" />
                  <YAxis />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="bestEstimatedOneRepMax"
                    stroke="#22d3ee"
                    strokeWidth={3}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card>
            <h3>{selectedExerciseName}: volume</h3>
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={exerciseHistory}>
                  <XAxis dataKey="workoutDateLabel" />
                  <YAxis />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="totalVolume"
                    stroke="#a78bfa"
                    strokeWidth={3}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </>
      ) : null}

      <Card>
        <h3>Исторические подходы</h3>
        {setHistory.length === 0 ? (
          <p>Подходы пока отсутствуют.</p>
        ) : (
          <ul className="list">
            {setHistory.map((set) => (
              <li key={set.id} className="set-history-row">
                <span>{set.dateLabel}</span>
                <span>
                  {set.weight} кг x {set.reps} (RPE {set.rpe})
                </span>
                <span>V: {set.volume.toFixed(1)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

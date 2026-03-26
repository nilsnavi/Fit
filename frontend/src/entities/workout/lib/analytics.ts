import { Workout, WorkoutSet } from '../model/types';

export interface ExerciseHistoryPoint {
  workoutId: string;
  workoutDateIso: string;
  workoutDateLabel: string;
  bestEstimatedOneRepMax: number;
  totalVolume: number;
  setCount: number;
}

export interface ProfileWorkoutSummary {
  workoutId: string;
  workoutDateIso: string;
  workoutDateLabel: string;
  exerciseCount: number;
  setCount: number;
  totalVolume: number;
}

export interface PersonalRecord {
  exerciseId: string;
  exerciseName: string;
  estimatedOneRepMax: number;
  workoutDateIso: string;
  workoutDateLabel: string;
}

function formatDateLabel(dateIso: string): string {
  return new Date(dateIso).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
  });
}

function sumSetVolume(sets: WorkoutSet[]): number {
  return sets.reduce((total, set) => total + set.volume, 0);
}

function sumSetCount(workout: Workout): number {
  return workout.items.reduce((total, item) => total + item.sets.length, 0);
}

function getWorkoutDateIso(workout: Workout): string {
  return workout.completedAt ?? workout.date;
}

export function getCompletedWorkouts(workouts: Workout[]): Workout[] {
  return workouts
    .filter((workout) => workout.status === 'COMPLETED')
    .sort(
      (left, right) => new Date(getWorkoutDateIso(right)).getTime() - new Date(getWorkoutDateIso(left)).getTime(),
    );
}

export function getExerciseHistory(workouts: Workout[], exerciseId: string): ExerciseHistoryPoint[] {
  if (!exerciseId) {
    return [];
  }

  return [...workouts]
    .reverse()
    .map((workout) => {
      const matchingItems = workout.items.filter((item) => item.exerciseId === exerciseId);
      if (matchingItems.length === 0) {
        return null;
      }

      const allSets = matchingItems.flatMap((item) => item.sets);
      const bestEstimatedOneRepMax = allSets.reduce(
        (maxValue, set) => Math.max(maxValue, set.estimatedOneRepMax),
        0,
      );
      const totalVolume = sumSetVolume(allSets);
      const workoutDateIso = getWorkoutDateIso(workout);

      return {
        workoutId: workout.id,
        workoutDateIso,
        workoutDateLabel: formatDateLabel(workoutDateIso),
        bestEstimatedOneRepMax: Number(bestEstimatedOneRepMax.toFixed(1)),
        totalVolume: Number(totalVolume.toFixed(1)),
        setCount: allSets.length,
      };
    })
    .filter((point): point is ExerciseHistoryPoint => Boolean(point));
}

export function getRecentWorkouts(workouts: Workout[], limit = 5): ProfileWorkoutSummary[] {
  return workouts.slice(0, limit).map((workout) => {
    const workoutDateIso = getWorkoutDateIso(workout);
    return {
      workoutId: workout.id,
      workoutDateIso,
      workoutDateLabel: new Date(workoutDateIso).toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }),
      exerciseCount: workout.items.length,
      setCount: sumSetCount(workout),
      totalVolume: Number(workout.analytics.totalVolume.toFixed(1)),
    };
  });
}

export function getPersonalRecords(workouts: Workout[]): PersonalRecord[] {
  const byExercise = new Map<string, PersonalRecord>();

  for (const workout of workouts) {
    const workoutDateIso = getWorkoutDateIso(workout);
    for (const item of workout.items) {
      if (item.sets.length === 0) {
        continue;
      }

      const bestSet = item.sets.reduce((best, current) =>
        current.estimatedOneRepMax > best.estimatedOneRepMax ? current : best,
      );
      const existing = byExercise.get(item.exerciseId);
      if (!existing || bestSet.estimatedOneRepMax > existing.estimatedOneRepMax) {
        byExercise.set(item.exerciseId, {
          exerciseId: item.exerciseId,
          exerciseName: item.exercise.name,
          estimatedOneRepMax: Number(bestSet.estimatedOneRepMax.toFixed(1)),
          workoutDateIso,
          workoutDateLabel: new Date(workoutDateIso).toLocaleDateString('ru-RU', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
          }),
        });
      }
    }
  }

  return [...byExercise.values()].sort((left, right) => right.estimatedOneRepMax - left.estimatedOneRepMax);
}

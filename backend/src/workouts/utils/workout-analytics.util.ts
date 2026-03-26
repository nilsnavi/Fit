export interface SetAnalyticsInput {
  weight: number;
  reps: number;
  rpe: number;
}

export interface SetAnalyticsResult {
  volume: number;
  estimatedOneRepMax: number;
  fatigueScore: number;
}

export interface ExerciseAnalyticsResult {
  volume: number;
  fatigueScore: number;
  bestEstimatedOneRepMax: number;
}

export interface WorkoutAnalyticsResult {
  totalVolume: number;
  totalFatigueScore: number;
  bestEstimatedOneRepMax: number;
}

export interface WorkoutSetLike extends SetAnalyticsInput {
  [key: string]: unknown;
}

export interface WorkoutItemLike {
  sets: WorkoutSetLike[];
  [key: string]: unknown;
}

export interface WorkoutLike {
  items: WorkoutItemLike[];
  [key: string]: unknown;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function calculateSetVolume(weight: number, reps: number): number {
  return round2(weight * reps);
}

export function calculateEstimatedOneRepMax(weight: number, reps: number): number {
  return round2(weight * (1 + reps / 30));
}

export function calculateFatigueScore(weight: number, reps: number, rpe: number): number {
  return round2(weight * reps * rpe);
}

export function calculateSetAnalytics(input: SetAnalyticsInput): SetAnalyticsResult {
  return {
    volume: calculateSetVolume(input.weight, input.reps),
    estimatedOneRepMax: calculateEstimatedOneRepMax(input.weight, input.reps),
    fatigueScore: calculateFatigueScore(input.weight, input.reps, input.rpe),
  };
}

export function calculateExerciseAnalytics(sets: SetAnalyticsInput[]): ExerciseAnalyticsResult {
  const setAnalytics = sets.map(calculateSetAnalytics);
  return {
    volume: round2(setAnalytics.reduce((acc, set) => acc + set.volume, 0)),
    fatigueScore: round2(setAnalytics.reduce((acc, set) => acc + set.fatigueScore, 0)),
    bestEstimatedOneRepMax: round2(
      setAnalytics.reduce((acc, set) => Math.max(acc, set.estimatedOneRepMax), 0),
    ),
  };
}

export function calculateWorkoutAnalytics(exercises: ExerciseAnalyticsResult[]): WorkoutAnalyticsResult {
  return {
    totalVolume: round2(exercises.reduce((acc, exercise) => acc + exercise.volume, 0)),
    totalFatigueScore: round2(exercises.reduce((acc, exercise) => acc + exercise.fatigueScore, 0)),
    bestEstimatedOneRepMax: round2(
      exercises.reduce((acc, exercise) => Math.max(acc, exercise.bestEstimatedOneRepMax), 0),
    ),
  };
}

export function attachWorkoutAnalytics<TWorkout extends WorkoutLike>(workout: TWorkout) {
  const items = workout.items.map((item) => {
    const sets = item.sets.map((set) => {
      const setAnalytics = calculateSetAnalytics(set);
      return {
        ...set,
        volume: setAnalytics.volume,
        estimatedOneRepMax: setAnalytics.estimatedOneRepMax,
        fatigueScore: setAnalytics.fatigueScore,
      };
    });

    const exerciseAnalytics = calculateExerciseAnalytics(item.sets);
    return {
      ...item,
      sets,
      analytics: {
        volume: exerciseAnalytics.volume,
        fatigueScore: exerciseAnalytics.fatigueScore,
        bestEstimatedOneRepMax: exerciseAnalytics.bestEstimatedOneRepMax,
      },
    };
  });

  const analytics = calculateWorkoutAnalytics(
    items.map((item) => ({
      volume: item.analytics.volume,
      fatigueScore: item.analytics.fatigueScore,
      bestEstimatedOneRepMax: item.analytics.bestEstimatedOneRepMax,
    })),
  );

  return {
    ...workout,
    items,
    analytics,
  };
}

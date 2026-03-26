import { calculateEstimatedOneRepMax } from '../../workouts/utils/workout-analytics.util';

export type RecommendationType = 'increase' | 'keep' | 'decrease' | 'plateau';

export interface WorkoutSetSnapshot {
  workoutId: string;
  weight: number;
  reps: number;
  rpe: number;
  estimatedOneRepMax: number;
  performedAt: Date;
}

export interface ExerciseRecommendation {
  recommendationType: RecommendationType;
  suggestedNextWeight: number | null;
  explanation: string;
}

const WEIGHT_STEP_KG = 2.5;

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function toSnapshotFromSet(input: {
  workoutId: string;
  performedAt: Date;
  weight: number;
  reps: number;
  rpe: number;
}): WorkoutSetSnapshot {
  return {
    workoutId: input.workoutId,
    performedAt: input.performedAt,
    weight: input.weight,
    reps: input.reps,
    rpe: input.rpe,
    estimatedOneRepMax: calculateEstimatedOneRepMax(input.weight, input.reps),
  };
}

function formatMetric(snapshot: WorkoutSetSnapshot): string {
  return `вес ${snapshot.weight} кг, повторения ${snapshot.reps}, RPE ${snapshot.rpe}, 1RM ${snapshot.estimatedOneRepMax} кг`;
}

function isPlateau(lastThreeChronological: WorkoutSetSnapshot[]): boolean {
  if (lastThreeChronological.length < 3) {
    return false;
  }

  return (
    lastThreeChronological[1].estimatedOneRepMax <= lastThreeChronological[0].estimatedOneRepMax &&
    lastThreeChronological[2].estimatedOneRepMax <= lastThreeChronological[1].estimatedOneRepMax
  );
}

export function buildExerciseRecommendation(
  snapshotsNewestFirst: WorkoutSetSnapshot[],
  targetReps?: number,
): ExerciseRecommendation {
  if (!snapshotsNewestFirst.length) {
    return {
      recommendationType: 'keep',
      suggestedNextWeight: null,
      explanation: 'Недостаточно данных: не найдено завершенных подходов по упражнению.',
    };
  }

  const latest = snapshotsNewestFirst[0];
  const repsTarget = targetReps ?? latest.reps;
  const chronological = [...snapshotsNewestFirst].reverse();
  const plateauDetected = isPlateau(chronological.slice(-3));

  if (plateauDetected) {
    return {
      recommendationType: 'plateau',
      suggestedNextWeight: round2(latest.weight),
      explanation: `Обнаружено плато за 3 тренировки: расчетный 1RM не растет. Последняя тренировка: ${formatMetric(
        latest,
      )}.`,
    };
  }

  if (latest.rpe <= 7 && latest.reps >= repsTarget) {
    return {
      recommendationType: 'increase',
      suggestedNextWeight: round2(latest.weight + WEIGHT_STEP_KG),
      explanation: `RPE <= 7 и достигнута цель по повторениям (${latest.reps}/${repsTarget}), можно увеличить рабочий вес. Последняя тренировка: ${formatMetric(
        latest,
      )}.`,
    };
  }

  if (latest.rpe >= 8 && latest.rpe <= 9) {
    return {
      recommendationType: 'keep',
      suggestedNextWeight: round2(latest.weight),
      explanation: `RPE в рабочем диапазоне 8-9, вес лучше сохранить. Последняя тренировка: ${formatMetric(
        latest,
      )}.`,
    };
  }

  return {
    recommendationType: 'decrease',
    suggestedNextWeight: round2(Math.max(0, latest.weight - WEIGHT_STEP_KG)),
    explanation: `RPE = 10, нагрузка на пределе: снизьте вес или уменьшите повторения. Последняя тренировка: ${formatMetric(
      latest,
    )}.`,
  };
}

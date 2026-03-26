export type WorkoutStatus = 'IN_PROGRESS' | 'COMPLETED';

export interface Exercise {
  id: string;
  name: string;
  muscleGroup: string;
  isCustom: boolean;
  userId: string | null;
  createdAt: string;
}

export interface WorkoutSet {
  id: string;
  workoutExerciseId: string;
  weight: number;
  reps: number;
  rpe: number;
  restTimeSec: number | null;
  notes: string | null;
  volume: number;
  estimatedOneRepMax: number;
  fatigueScore: number;
  createdAt: string;
}

export interface WorkoutExerciseAnalytics {
  volume: number;
  fatigueScore: number;
  bestEstimatedOneRepMax: number;
}

export interface WorkoutExerciseItem {
  id: string;
  workoutId: string;
  exerciseId: string;
  order: number;
  exercise: Exercise;
  sets: WorkoutSet[];
  analytics: WorkoutExerciseAnalytics;
}

export interface WorkoutAnalytics {
  totalVolume: number;
  totalFatigueScore: number;
  bestEstimatedOneRepMax: number;
}

export interface Workout {
  id: string;
  userId: string;
  date: string;
  status: WorkoutStatus;
  startedAt: string;
  completedAt: string | null;
  duration: number | null;
  notes: string | null;
  createdAt: string;
  items: WorkoutExerciseItem[];
  analytics: WorkoutAnalytics;
}

export interface WorkoutPrHighlight {
  exerciseName: string;
  metric: string;
  metricLabel: string;
  value: number;
  formattedValue: string;
}

export interface WorkoutShareCard {
  workoutId: string;
  workoutDate: string;
  mainExercises: string[];
  totalVolume: number;
  totalVolumeLabel: string;
  prHighlight: WorkoutPrHighlight | null;
  telegramText: string;
  telegramShareUrl: string;
  imageSvg: string;
}

export interface CreateWorkoutRequest {
  exerciseIds?: string[];
  duration?: number;
  notes?: string;
}

export interface FinishWorkoutRequest {
  duration?: number;
  notes?: string;
}

export interface AddWorkoutExerciseRequest {
  exerciseId: string;
}

export interface ReorderWorkoutExercisesRequest {
  workoutExerciseIds: string[];
}

export interface CreateWorkoutExerciseSetRequest {
  weight: number;
  reps: number;
  rpe: number;
  restTimeSec?: number;
  notes?: string;
}

import { apiClient } from '../../../shared/api/client';
import { ApiSuccessResponse, unwrapAxiosData } from '../../../shared/api/utils';
import {
  AddWorkoutExerciseRequest,
  CreateWorkoutExerciseSetRequest,
  CreateWorkoutRequest,
  Exercise,
  FinishWorkoutRequest,
  ReorderWorkoutExercisesRequest,
  Workout,
  WorkoutExerciseItem,
  WorkoutShareCard,
  WorkoutSet,
} from '../model/types';

export async function createWorkout(payload: CreateWorkoutRequest): Promise<Workout> {
  const response = await apiClient.post<ApiSuccessResponse<Workout> | Workout>('/workouts', payload);
  return unwrapAxiosData(response);
}

export async function listExercises(): Promise<Exercise[]> {
  const response = await apiClient.get<ApiSuccessResponse<Exercise[]> | Exercise[]>('/exercises');
  return unwrapAxiosData(response);
}

export async function listWorkouts(): Promise<Workout[]> {
  const response = await apiClient.get<ApiSuccessResponse<Workout[]> | Workout[]>('/workouts');
  return unwrapAxiosData(response);
}

export async function getWorkout(workoutId: string): Promise<Workout> {
  const response = await apiClient.get<ApiSuccessResponse<Workout> | Workout>(`/workouts/${workoutId}`);
  return unwrapAxiosData(response);
}

export async function getWorkoutShareCard(workoutId: string): Promise<WorkoutShareCard> {
  const response = await apiClient.get<ApiSuccessResponse<WorkoutShareCard> | WorkoutShareCard>(
    `/workouts/${workoutId}/share-card`,
  );
  return unwrapAxiosData(response);
}

export async function finishWorkout(workoutId: string, payload: FinishWorkoutRequest): Promise<Workout> {
  const response = await apiClient.post<ApiSuccessResponse<Workout> | Workout>(
    `/workouts/${workoutId}/finish`,
    payload,
  );
  return unwrapAxiosData(response);
}

export async function addWorkoutExercise(
  workoutId: string,
  payload: AddWorkoutExerciseRequest,
): Promise<WorkoutExerciseItem> {
  const response = await apiClient.post<ApiSuccessResponse<WorkoutExerciseItem> | WorkoutExerciseItem>(
    `/workouts/${workoutId}/exercises`,
    payload,
  );
  return unwrapAxiosData(response);
}

export async function reorderWorkoutExercises(
  workoutId: string,
  payload: ReorderWorkoutExercisesRequest,
): Promise<Workout> {
  const response = await apiClient.patch<ApiSuccessResponse<Workout> | Workout>(
    `/workouts/${workoutId}/exercises/reorder`,
    payload,
  );
  return unwrapAxiosData(response);
}

export async function addWorkoutExerciseSet(
  workoutId: string,
  workoutExerciseId: string,
  payload: CreateWorkoutExerciseSetRequest,
): Promise<WorkoutSet> {
  const response = await apiClient.post<ApiSuccessResponse<WorkoutSet> | WorkoutSet>(
    `/workouts/${workoutId}/exercises/${workoutExerciseId}/sets`,
    payload,
  );
  return unwrapAxiosData(response);
}

export async function deleteWorkoutExerciseSet(
  workoutId: string,
  workoutExerciseId: string,
  setId: string,
): Promise<{ message: string }> {
  const response = await apiClient.delete<ApiSuccessResponse<{ message: string }> | { message: string }>(
    `/workouts/${workoutId}/exercises/${workoutExerciseId}/sets/${setId}`,
  );
  return unwrapAxiosData(response);
}

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  buildExerciseRecommendation,
  toSnapshotFromSet,
  WorkoutSetSnapshot,
} from './utils/exercise-recommendation.util';

@Injectable()
export class RecommendationsService {
  constructor(private readonly prisma: PrismaService) {}

  async forExercise(userId: string, exerciseId: string, targetReps?: number) {
    const recentWorkouts = await this.prisma.workout.findMany({
      where: {
        userId,
        items: { some: { exerciseId } },
      },
      orderBy: { date: 'desc' },
      take: 3,
      include: {
        items: {
          where: { exerciseId },
          include: { sets: true },
        },
      },
    });

    const snapshots = recentWorkouts
      .map((workout) => this.extractWorkoutSnapshot(workout.id, workout.date, workout.items))
      .filter((snapshot): snapshot is WorkoutSetSnapshot => snapshot !== null);

    return buildExerciseRecommendation(snapshots, targetReps);
  }

  private extractWorkoutSnapshot(
    workoutId: string,
    workoutDate: Date,
    items: Array<{ sets: Array<{ weight: number; reps: number; rpe: number }> }>,
  ): WorkoutSetSnapshot | null {
    const workoutSets = items.flatMap((item) => item.sets);
    if (!workoutSets.length) {
      return null;
    }

    const bestSet = workoutSets.reduce((best, current) => {
      const bestScore = best.weight * (1 + best.reps / 30);
      const currentScore = current.weight * (1 + current.reps / 30);
      return currentScore > bestScore ? current : best;
    });

    return toSnapshotFromSet({
      workoutId,
      performedAt: workoutDate,
      weight: bestSet.weight,
      reps: bestSet.reps,
      rpe: bestSet.rpe,
    });
  }
}

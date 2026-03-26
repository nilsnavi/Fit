import { ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  private epley(weight: number, reps: number) {
    return weight * (1 + reps / 30);
  }

  async getExerciseStats(userId: string, exerciseId: string) {
    const sets = await this.prisma.set.findMany({
      where: {
        workoutExercise: {
          exerciseId,
          workout: { userId },
        },
      },
      include: {
        workoutExercise: {
          include: { workout: true, exercise: true },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    const points = sets.map((set) => ({
      date: set.workoutExercise.workout.date,
      weight: set.weight,
      reps: set.reps,
      rpe: set.rpe,
      volume: set.weight * set.reps,
      estimated1RM: Number(this.epley(set.weight, set.reps).toFixed(2)),
      fatigue: Number((set.weight * set.reps * set.rpe).toFixed(2)),
    }));

    const totalVolume = points.reduce((sum, point) => sum + point.volume, 0);
    const totalFatigue = points.reduce((sum, point) => sum + point.fatigue, 0);
    const best1RM = points.reduce((best, point) => Math.max(best, point.estimated1RM), 0);

    return {
      exerciseId,
      totalSets: sets.length,
      totalVolume,
      totalFatigue,
      best1RM,
      points,
    };
  }

  async assertExerciseOwnership(userId: string, exerciseId: string) {
    const exists = await this.prisma.workoutExercise.findFirst({
      where: { exerciseId, workout: { userId } },
    });
    if (!exists) {
      throw new ForbiddenException('Нет доступа к аналитике этого упражнения');
    }
  }
}

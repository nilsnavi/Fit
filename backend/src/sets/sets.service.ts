import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSetDto } from './dto/create-set.dto';
import { CreateWorkoutExerciseSetDto } from './dto/create-workout-exercise-set.dto';

@Injectable()
export class SetsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateSetDto) {
    return this.createInWorkoutExercise(userId, dto.workoutExerciseId, {
      weight: dto.weight,
      reps: dto.reps,
      rpe: dto.rpe,
      restTimeSec: dto.restTimeSec,
      notes: dto.notes,
    });
  }

  async createForWorkoutExercise(
    userId: string,
    workoutId: string,
    workoutExerciseId: string,
    dto: CreateWorkoutExerciseSetDto,
  ) {
    return this.createInWorkoutExercise(userId, workoutExerciseId, dto, workoutId);
  }

  async delete(userId: string, id: string) {
    const set = await this.prisma.set.findUnique({
      where: { id },
      include: { workoutExercise: { include: { workout: true } } },
    });

    if (!set) {
      throw new NotFoundException('Подход не найден');
    }
    if (set.workoutExercise.workout.userId !== userId) {
      throw new ForbiddenException('Доступ запрещен');
    }
    if (set.workoutExercise.workout.status === 'COMPLETED') {
      throw new ConflictException('Нельзя изменять завершенную тренировку');
    }

    await this.prisma.set.delete({ where: { id } });
    return { message: 'Set deleted successfully' };
  }

  async deleteFromWorkoutExercise(
    userId: string,
    workoutId: string,
    workoutExerciseId: string,
    setId: string,
  ) {
    const set = await this.prisma.set.findUnique({
      where: { id: setId },
      include: { workoutExercise: { include: { workout: true } } },
    });
    if (!set) {
      throw new NotFoundException('Подход не найден');
    }
    if (set.workoutExercise.id !== workoutExerciseId || set.workoutExercise.workoutId !== workoutId) {
      throw new NotFoundException('Подход не найден в указанном упражнении тренировки');
    }
    if (set.workoutExercise.workout.userId !== userId) {
      throw new ForbiddenException('Доступ запрещен');
    }
    if (set.workoutExercise.workout.status === 'COMPLETED') {
      throw new ConflictException('Нельзя изменять завершенную тренировку');
    }

    await this.prisma.set.delete({ where: { id: setId } });
    return { message: 'Set deleted successfully' };
  }

  private async createInWorkoutExercise(
    userId: string,
    workoutExerciseId: string,
    dto: CreateWorkoutExerciseSetDto,
    expectedWorkoutId?: string,
  ) {
    const workoutExercise = await this.prisma.workoutExercise.findUnique({
      where: { id: workoutExerciseId },
      include: { workout: true },
    });

    if (!workoutExercise) {
      throw new NotFoundException('Упражнение тренировки не найдено');
    }
    if (expectedWorkoutId && workoutExercise.workoutId !== expectedWorkoutId) {
      throw new NotFoundException('Упражнение тренировки не найдено');
    }
    if (workoutExercise.workout.userId !== userId) {
      throw new ForbiddenException('Доступ запрещен');
    }
    if (workoutExercise.workout.status === 'COMPLETED') {
      throw new ConflictException('Нельзя изменять завершенную тренировку');
    }

    return this.prisma.set.create({
      data: {
        workoutExerciseId,
        weight: dto.weight,
        reps: dto.reps,
        rpe: dto.rpe,
        restTimeSec: dto.restTimeSec,
        notes: dto.notes,
      },
    });
  }
}

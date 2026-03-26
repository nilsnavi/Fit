import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { attachWorkoutAnalytics } from '../workouts/utils/workout-analytics.util';
import { AddWorkoutExerciseDto } from './dto/add-workout-exercise.dto';
import { ReorderWorkoutExercisesDto } from './dto/reorder-workout-exercises.dto';

@Injectable()
export class WorkoutExercisesService {
  constructor(private readonly prisma: PrismaService) {}

  async add(userId: string, workoutId: string, dto: AddWorkoutExerciseDto) {
    const workout = await this.prisma.workout.findUnique({ where: { id: workoutId } });
    if (!workout) {
      throw new NotFoundException('Тренировка не найдена');
    }
    if (workout.userId !== userId) {
      throw new ForbiddenException('Доступ запрещен');
    }
    if (workout.status === 'COMPLETED') {
      throw new ConflictException('Нельзя изменять завершенную тренировку');
    }

    const exercise = await this.prisma.exercise.findFirst({
      where: {
        id: dto.exerciseId,
        OR: [{ isCustom: false }, { userId }],
      },
    });
    if (!exercise) {
      throw new NotFoundException('Упражнение не найдено');
    }

    const lastItem = await this.prisma.workoutExercise.findFirst({
      where: { workoutId },
      orderBy: { order: 'desc' },
      select: { order: true },
    });

    const order = (lastItem?.order ?? -1) + 1;

    return this.prisma.workoutExercise.create({
      data: {
        workoutId,
        exerciseId: dto.exerciseId,
        order,
      },
      include: {
        exercise: true,
        sets: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });
  }

  async reorder(userId: string, workoutId: string, dto: ReorderWorkoutExercisesDto) {
    const workout = await this.prisma.workout.findUnique({ where: { id: workoutId } });
    if (!workout) {
      throw new NotFoundException('Тренировка не найдена');
    }
    if (workout.userId !== userId) {
      throw new ForbiddenException('Доступ запрещен');
    }
    if (workout.status === 'COMPLETED') {
      throw new ConflictException('Нельзя изменять завершенную тренировку');
    }

    const uniqueIds = new Set(dto.workoutExerciseIds);
    if (uniqueIds.size !== dto.workoutExerciseIds.length) {
      throw new ConflictException('В списке есть повторяющиеся элементы');
    }

    const workoutItems = await this.prisma.workoutExercise.findMany({
      where: { workoutId },
      select: { id: true },
    });
    const existingIds = new Set(workoutItems.map((item) => item.id));

    if (existingIds.size !== uniqueIds.size) {
      throw new ConflictException('Список должен содержать все упражнения тренировки');
    }

    const hasUnknownIds = [...uniqueIds].some((id) => !existingIds.has(id));
    if (hasUnknownIds) {
      throw new ConflictException('Список содержит упражнения из другой тренировки');
    }

    await this.prisma.$transaction(
      dto.workoutExerciseIds.map((workoutExerciseId, index) =>
        this.prisma.workoutExercise.update({
          where: { id: workoutExerciseId },
          data: { order: index },
        }),
      ),
    );

    const workoutWithItems = await this.prisma.workout.findUnique({
      where: { id: workoutId },
      include: {
        items: {
          orderBy: { order: 'asc' },
          include: {
            exercise: true,
            sets: {
              orderBy: { createdAt: 'asc' },
            },
          },
        },
      },
    });

    if (!workoutWithItems) {
      throw new NotFoundException('Тренировка не найдена');
    }

    return attachWorkoutAnalytics(workoutWithItems);
  }
}

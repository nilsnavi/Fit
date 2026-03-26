import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { WorkoutsService } from '../workouts/workouts.service';
import { CreateWorkoutTemplateDto } from './dto/create-workout-template.dto';
import { UpdateWorkoutTemplateDto } from './dto/update-workout-template.dto';

@Injectable()
export class WorkoutTemplatesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly workoutsService: WorkoutsService,
  ) {}

  private readonly includeDetails = {
    items: {
      orderBy: { order: 'asc' as const },
      include: { exercise: true },
    },
  };

  async create(userId: string, dto: CreateWorkoutTemplateDto) {
    await this.assertExercisesAccessible(userId, dto.exerciseIds);

    return this.prisma.workoutTemplate.create({
      data: {
        userId,
        name: dto.name,
        description: dto.description,
        items: {
          create: dto.exerciseIds.map((exerciseId, index) => ({
            exerciseId,
            order: index,
          })),
        },
      },
      include: this.includeDetails,
    });
  }

  async list(userId: string) {
    return this.prisma.workoutTemplate.findMany({
      where: { userId },
      include: this.includeDetails,
      orderBy: { updatedAt: 'desc' },
    });
  }

  async getById(userId: string, templateId: string) {
    const template = await this.prisma.workoutTemplate.findUnique({
      where: { id: templateId },
      include: this.includeDetails,
    });
    if (!template) {
      throw new NotFoundException('Шаблон тренировки не найден');
    }
    if (template.userId !== userId) {
      throw new ForbiddenException('Доступ запрещен');
    }
    return template;
  }

  async update(userId: string, templateId: string, dto: UpdateWorkoutTemplateDto) {
    const template = await this.prisma.workoutTemplate.findUnique({
      where: { id: templateId },
      select: { id: true, userId: true },
    });
    if (!template) {
      throw new NotFoundException('Шаблон тренировки не найден');
    }
    if (template.userId !== userId) {
      throw new ForbiddenException('Доступ запрещен');
    }

    if (dto.exerciseIds) {
      await this.assertExercisesAccessible(userId, dto.exerciseIds);
    }

    await this.prisma.$transaction(async (tx) => {
      if (dto.exerciseIds) {
        await tx.workoutTemplateExercise.deleteMany({
          where: { templateId },
        });

        if (dto.exerciseIds.length > 0) {
          await tx.workoutTemplateExercise.createMany({
            data: dto.exerciseIds.map((exerciseId, index) => ({
              templateId,
              exerciseId,
              order: index,
            })),
          });
        }
      }

      const updateData: { name?: string; description?: string; updatedAt?: Date } = {};
      if (dto.name !== undefined) {
        updateData.name = dto.name;
      }
      if (dto.description !== undefined) {
        updateData.description = dto.description;
      }
      if (dto.exerciseIds !== undefined && Object.keys(updateData).length === 0) {
        updateData.updatedAt = new Date();
      }
      if (Object.keys(updateData).length > 0) {
        await tx.workoutTemplate.update({
          where: { id: templateId },
          data: updateData,
        });
      }
    });

    return this.prisma.workoutTemplate.findUniqueOrThrow({
      where: { id: templateId },
      include: this.includeDetails,
    });
  }

  async delete(userId: string, templateId: string) {
    const template = await this.prisma.workoutTemplate.findUnique({
      where: { id: templateId },
      select: { id: true, userId: true },
    });
    if (!template) {
      throw new NotFoundException('Шаблон тренировки не найден');
    }
    if (template.userId !== userId) {
      throw new ForbiddenException('Доступ запрещен');
    }

    await this.prisma.workoutTemplate.delete({
      where: { id: templateId },
    });
    return { message: 'Workout template deleted successfully' };
  }

  async startWorkout(userId: string, templateId: string) {
    return this.workoutsService.createFromTemplate(userId, templateId);
  }

  private async assertExercisesAccessible(userId: string, exerciseIds: string[]) {
    const uniqueIds = [...new Set(exerciseIds)];
    if (uniqueIds.length === 0) {
      return;
    }

    const exercises = await this.prisma.exercise.findMany({
      where: {
        id: { in: uniqueIds },
        OR: [{ isCustom: false }, { userId }],
      },
      select: { id: true },
    });
    if (exercises.length !== uniqueIds.length) {
      throw new NotFoundException('Одно или несколько упражнений недоступны');
    }
  }
}

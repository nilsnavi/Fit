import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PersonalRecordMetric } from '@prisma/client';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { CreateWorkoutDto } from './dto/create-workout.dto';
import { FinishWorkoutDto } from './dto/finish-workout.dto';
import { WorkoutShareCardDto } from './dto/workout-share-card.dto';
import { attachWorkoutAnalytics, calculateEstimatedOneRepMax } from './utils/workout-analytics.util';

@Injectable()
export class WorkoutsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  private readonly detailsInclude = {
    items: {
      orderBy: { order: 'asc' as const },
      include: {
        exercise: true,
        sets: {
          orderBy: { createdAt: 'asc' as const },
        },
      },
    },
  };

  async create(userId: string, dto: CreateWorkoutDto) {
    const exerciseIds = dto.exerciseIds ?? [];
    await this.assertExercisesAccessible(userId, exerciseIds);

    const workout = await this.prisma.workout.create({
      data: {
        userId,
        duration: dto.duration,
        notes: dto.notes,
        items: {
          create: exerciseIds.map((exerciseId, index) => ({
            exerciseId,
            order: index,
          })),
        },
      },
      include: this.detailsInclude,
    });

    return attachWorkoutAnalytics(workout);
  }

  async createFromTemplate(userId: string, templateId: string) {
    const template = await this.prisma.workoutTemplate.findUnique({
      where: { id: templateId },
      include: {
        items: {
          orderBy: { order: 'asc' },
          select: { exerciseId: true, order: true },
        },
      },
    });
    if (!template) {
      throw new NotFoundException('Шаблон тренировки не найден');
    }
    if (template.userId !== userId) {
      throw new ForbiddenException('Доступ запрещен');
    }

    const workout = await this.prisma.workout.create({
      data: {
        userId,
        sourceTemplateId: template.id,
        items: {
          create: template.items.map((item) => ({
            exerciseId: item.exerciseId,
            order: item.order,
          })),
        },
      },
      include: this.detailsInclude,
    });

    return attachWorkoutAnalytics(workout);
  }

  async cloneWorkout(userId: string, sourceWorkoutId: string) {
    const sourceWorkout = await this.prisma.workout.findUnique({
      where: { id: sourceWorkoutId },
      include: this.detailsInclude,
    });
    if (!sourceWorkout) {
      throw new NotFoundException('Тренировка не найдена');
    }
    if (sourceWorkout.userId !== userId) {
      throw new ForbiddenException('Доступ запрещен');
    }

    const clonedWorkout = await this.prisma.workout.create({
      data: {
        userId,
        notes: sourceWorkout.notes,
        sourceWorkoutId: sourceWorkout.id,
        items: {
          create: sourceWorkout.items.map((item) => ({
            exerciseId: item.exerciseId,
            order: item.order,
            sets: {
              create: item.sets.map((set) => ({
                weight: set.weight,
                reps: set.reps,
                rpe: set.rpe,
                restTimeSec: set.restTimeSec,
                notes: set.notes,
              })),
            },
          })),
        },
      },
      include: this.detailsInclude,
    });

    return attachWorkoutAnalytics(clonedWorkout);
  }

  async list(userId: string) {
    const workouts = await this.prisma.workout.findMany({
      where: { userId },
      include: this.detailsInclude,
      orderBy: { date: 'desc' },
    });

    return workouts.map((workout) => attachWorkoutAnalytics(workout));
  }

  async getById(userId: string, id: string) {
    const workout = await this.prisma.workout.findUnique({
      where: { id },
      include: this.detailsInclude,
    });

    if (!workout) {
      throw new NotFoundException('Тренировка не найдена');
    }
    if (workout.userId !== userId) {
      throw new ForbiddenException('Доступ запрещен');
    }
    return attachWorkoutAnalytics(workout);
  }

  async getShareCard(userId: string, id: string): Promise<WorkoutShareCardDto> {
    const workout = await this.prisma.workout.findUnique({
      where: { id },
      include: this.detailsInclude,
    });

    if (!workout) {
      throw new NotFoundException('Тренировка не найдена');
    }
    if (workout.userId !== userId) {
      throw new ForbiddenException('Доступ запрещен');
    }
    if (workout.status !== 'COMPLETED') {
      throw new ConflictException('Поделиться можно только завершенной тренировкой');
    }

    const workoutWithAnalytics = attachWorkoutAnalytics(workout);
    const totalVolume = workoutWithAnalytics.analytics.totalVolume;
    const mainExercises = workout.items
      .map((item) => ({
        exerciseName: item.exercise.name,
        volume: item.sets.reduce((acc, set) => acc + set.weight * set.reps, 0),
      }))
      .filter((item) => item.volume > 0)
      .sort((a, b) => b.volume - a.volume)
      .slice(0, 3)
      .map((item) => item.exerciseName);

    const prRecord = await this.prisma.personalRecord.findFirst({
      where: {
        userId,
        workoutId: id,
      },
      include: {
        exercise: {
          select: { name: true },
        },
      },
      orderBy: [
        { metric: 'desc' },
        { value: 'desc' },
      ],
    });

    const prHighlight = prRecord
      ? {
          exerciseName: prRecord.exercise.name,
          metric: prRecord.metric,
          metricLabel: this.metricLabel(prRecord.metric),
          value: prRecord.value,
          formattedValue: this.formatMetricValue(prRecord.metric, prRecord.value),
        }
      : null;

    const workoutDate = new Date(workout.completedAt ?? workout.date).toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
    const totalVolumeLabel = `${this.formatNumber(totalVolume)} кг`;
    const telegramText = this.buildTelegramText({
      workoutDate,
      mainExercises,
      totalVolumeLabel,
      prHighlight: prHighlight
        ? `${prHighlight.exerciseName}: ${prHighlight.metricLabel} ${prHighlight.formattedValue}`
        : null,
    });
    const imageSvg = this.buildShareCardSvg({
      workoutDate,
      mainExercises,
      totalVolumeLabel,
      prLine: prHighlight
        ? `${prHighlight.metricLabel}: ${prHighlight.exerciseName} ${prHighlight.formattedValue}`
        : 'PR: в этот раз без обновлений',
    });

    return {
      workoutId: workout.id,
      workoutDate,
      mainExercises,
      totalVolume,
      totalVolumeLabel,
      prHighlight,
      telegramText,
      telegramShareUrl: this.buildTelegramShareUrl(telegramText),
      imageSvg,
    };
  }

  async finish(userId: string, id: string, dto: FinishWorkoutDto) {
    const workout = await this.prisma.workout.findUnique({ where: { id } });
    if (!workout) {
      throw new NotFoundException('Тренировка не найдена');
    }
    if (workout.userId !== userId) {
      throw new ForbiddenException('Доступ запрещен');
    }
    if (workout.status === 'COMPLETED') {
      throw new ConflictException('Тренировка уже завершена');
    }

    const updatedWorkout = await this.prisma.workout.update({
      where: { id },
      data: {
        status: 'COMPLETED',
        completedAt: new Date(),
        duration: dto.duration ?? workout.duration,
        notes: dto.notes ?? workout.notes,
      },
      include: this.detailsInclude,
    });

    await this.updatePersonalRecords(userId, updatedWorkout.id);
    await this.updateStreak(userId, updatedWorkout.date);

    return attachWorkoutAnalytics(updatedWorkout);
  }

  async delete(userId: string, id: string) {
    const workout = await this.prisma.workout.findUnique({ where: { id } });
    if (!workout) {
      throw new NotFoundException('Тренировка не найдена');
    }
    if (workout.userId !== userId) {
      throw new ForbiddenException('Доступ запрещен');
    }
    await this.prisma.workout.delete({ where: { id } });
    return { message: 'Workout deleted successfully' };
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

  private async updatePersonalRecords(userId: string, workoutId: string) {
    const sets = await this.prisma.set.findMany({
      where: {
        workoutExercise: {
          workoutId,
        },
      },
      include: {
        workoutExercise: {
          select: { exerciseId: true },
        },
      },
    });

    for (const set of sets) {
      const metrics = [
        { metric: PersonalRecordMetric.MAX_WEIGHT, value: set.weight },
        { metric: PersonalRecordMetric.MAX_REPS, value: set.reps },
        {
          metric: PersonalRecordMetric.BEST_ESTIMATED_1RM,
          value: calculateEstimatedOneRepMax(set.weight, set.reps),
        },
      ];

      for (const candidate of metrics) {
        const existingRecord = await this.prisma.personalRecord.findUnique({
          where: {
            userId_exerciseId_metric: {
              userId,
              exerciseId: set.workoutExercise.exerciseId,
              metric: candidate.metric,
            },
          },
        });

        if (!existingRecord || candidate.value > existingRecord.value) {
          await this.prisma.personalRecord.upsert({
            where: {
              userId_exerciseId_metric: {
                userId,
                exerciseId: set.workoutExercise.exerciseId,
                metric: candidate.metric,
              },
            },
            update: {
              workoutId,
              setId: set.id,
              value: candidate.value,
              achievedAt: set.createdAt,
            },
            create: {
              userId,
              exerciseId: set.workoutExercise.exerciseId,
              workoutId,
              setId: set.id,
              metric: candidate.metric,
              value: candidate.value,
              achievedAt: set.createdAt,
            },
          });
        }
      }
    }
  }

  private async updateStreak(userId: string, workoutDate: Date) {
    const streak = await this.prisma.streak.findUnique({
      where: { userId },
    });

    const workoutDay = this.toUtcDay(workoutDate);
    if (!streak) {
      await this.prisma.streak.create({
        data: {
          userId,
          currentStreak: 1,
          longestStreak: 1,
          lastWorkoutDate: workoutDay,
        },
      });
      return;
    }

    if (!streak.lastWorkoutDate) {
      await this.prisma.streak.update({
        where: { userId },
        data: {
          currentStreak: 1,
          longestStreak: Math.max(streak.longestStreak, 1),
          lastWorkoutDate: workoutDay,
        },
      });
      return;
    }

    const lastWorkoutDay = this.toUtcDay(streak.lastWorkoutDate);
    const dayDiff = this.diffDays(lastWorkoutDay, workoutDay);

    if (dayDiff <= 0) {
      return;
    }

    const nextCurrentStreak = dayDiff === 1 ? streak.currentStreak + 1 : 1;
    await this.prisma.streak.update({
      where: { userId },
      data: {
        currentStreak: nextCurrentStreak,
        longestStreak: Math.max(streak.longestStreak, nextCurrentStreak),
        lastWorkoutDate: workoutDay,
      },
    });
  }

  private toUtcDay(date: Date): Date {
    return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  }

  private diffDays(from: Date, to: Date): number {
    const msPerDay = 24 * 60 * 60 * 1000;
    return Math.floor((to.getTime() - from.getTime()) / msPerDay);
  }

  private metricLabel(metric: PersonalRecordMetric): string {
    switch (metric) {
      case PersonalRecordMetric.MAX_WEIGHT:
        return 'Макс вес';
      case PersonalRecordMetric.MAX_REPS:
        return 'Макс повторения';
      case PersonalRecordMetric.BEST_ESTIMATED_1RM:
        return 'Лучший 1RM';
      default:
        return metric;
    }
  }

  private formatMetricValue(metric: PersonalRecordMetric, value: number): string {
    if (metric === PersonalRecordMetric.MAX_REPS) {
      return `${this.formatNumber(value)} повторений`;
    }
    return `${this.formatNumber(value)} кг`;
  }

  private formatNumber(value: number): string {
    return Number.isInteger(value) ? String(value) : value.toFixed(1);
  }

  private buildTelegramText(params: {
    workoutDate: string;
    mainExercises: string[];
    totalVolumeLabel: string;
    prHighlight: string | null;
  }): string {
    const exercisesLine =
      params.mainExercises.length > 0
        ? params.mainExercises.join(', ')
        : 'Без детализированных упражнений';
    const prLine = params.prHighlight ? `\n🏆 PR: ${params.prHighlight}` : '';

    return `🔥 Завершил тренировку\n📅 ${params.workoutDate}\n💪 Упражнения: ${exercisesLine}\n📦 Объём: ${params.totalVolumeLabel}${prLine}\n#fittracker`;
  }

  private buildTelegramShareUrl(text: string): string {
    const baseUrl = this.configService.get<string>('FRONTEND_URL') || 'http://localhost:5173';
    return `https://t.me/share/url?url=${encodeURIComponent(baseUrl)}&text=${encodeURIComponent(text)}`;
  }

  private escapeSvgText(value: string): string {
    return value
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&apos;');
  }

  private buildShareCardSvg(params: {
    workoutDate: string;
    mainExercises: string[];
    totalVolumeLabel: string;
    prLine: string;
  }): string {
    const width = 1200;
    const height = 630;
    const exercisesText =
      params.mainExercises.length > 0
        ? params.mainExercises.join(' • ')
        : 'Нет данных по упражнениям';

    const title = this.escapeSvgText('FIT TRACKER');
    const date = this.escapeSvgText(`Дата: ${params.workoutDate}`);
    const exercises = this.escapeSvgText(`Упражнения: ${exercisesText}`);
    const volume = this.escapeSvgText(`Общий объём: ${params.totalVolumeLabel}`);
    const pr = this.escapeSvgText(params.prLine);

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#1e1b4b"/>
    </linearGradient>
    <linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#22d3ee"/>
      <stop offset="100%" stop-color="#a78bfa"/>
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#bg)"/>
  <rect x="48" y="48" width="1104" height="534" rx="28" fill="rgba(15,23,42,0.6)" stroke="rgba(148,163,184,0.25)" />
  <rect x="64" y="64" width="320" height="10" rx="5" fill="url(#accent)" />

  <text x="72" y="130" fill="#f8fafc" font-family="Inter, Segoe UI, Arial, sans-serif" font-size="48" font-weight="700">${title}</text>
  <text x="72" y="182" fill="#94a3b8" font-family="Inter, Segoe UI, Arial, sans-serif" font-size="28">${date}</text>

  <text x="72" y="264" fill="#e2e8f0" font-family="Inter, Segoe UI, Arial, sans-serif" font-size="34" font-weight="600">${volume}</text>
  <text x="72" y="322" fill="#e2e8f0" font-family="Inter, Segoe UI, Arial, sans-serif" font-size="26">${exercises}</text>
  <text x="72" y="378" fill="#22d3ee" font-family="Inter, Segoe UI, Arial, sans-serif" font-size="26">${pr}</text>

  <text x="72" y="544" fill="#94a3b8" font-family="Inter, Segoe UI, Arial, sans-serif" font-size="24">#fittracker</text>
</svg>`;
  }
}

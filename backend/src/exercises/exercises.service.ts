import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateExerciseDto } from './dto/create-exercise.dto';

@Injectable()
export class ExercisesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(userId: string, muscleGroup?: string) {
    return this.prisma.exercise.findMany({
      where: {
        OR: [{ isCustom: false }, { userId }],
        ...(muscleGroup ? { muscleGroup } : {}),
      },
      orderBy: [{ isCustom: 'asc' }, { name: 'asc' }],
    });
  }

  async create(userId: string, dto: CreateExerciseDto) {
    return this.prisma.exercise.create({
      data: {
        ...dto,
        isCustom: true,
        userId,
      },
    });
  }
}

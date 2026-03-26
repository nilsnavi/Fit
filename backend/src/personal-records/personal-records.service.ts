import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PersonalRecordsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(userId: string, exerciseId?: string) {
    return this.prisma.personalRecord.findMany({
      where: {
        userId,
        ...(exerciseId ? { exerciseId } : {}),
      },
      orderBy: [{ exerciseId: 'asc' }, { metric: 'asc' }],
    });
  }
}

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateUserSettingsDto } from './dto/update-user-settings.dto';

@Injectable()
export class UserSettingsService {
  constructor(private readonly prisma: PrismaService) {}

  async getOrCreate(userId: string) {
    return this.prisma.userSettings.upsert({
      where: { userId },
      update: {},
      create: { userId },
    });
  }

  async update(userId: string, dto: UpdateUserSettingsDto) {
    return this.prisma.userSettings.upsert({
      where: { userId },
      update: {
        weightUnit: dto.weightUnit,
        restTimerEnabled: dto.restTimerEnabled,
        notificationsEnabled: dto.notificationsEnabled,
      },
      create: {
        userId,
        weightUnit: dto.weightUnit ?? 'kg',
        restTimerEnabled: dto.restTimerEnabled ?? true,
        notificationsEnabled: dto.notificationsEnabled ?? true,
      },
    });
  }
}

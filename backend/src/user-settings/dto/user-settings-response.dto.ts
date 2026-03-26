import { ApiProperty } from '@nestjs/swagger';

export class UserSettingsResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ format: 'uuid' })
  userId!: string;

  @ApiProperty({ enum: ['kg', 'lb'] })
  weightUnit!: string;

  @ApiProperty()
  restTimerEnabled!: boolean;

  @ApiProperty()
  notificationsEnabled!: boolean;

  @ApiProperty({ example: '2026-03-25T11:00:00.000Z' })
  createdAt!: Date;

  @ApiProperty({ example: '2026-03-25T11:00:00.000Z' })
  updatedAt!: Date;
}

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class StreakResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ format: 'uuid' })
  userId!: string;

  @ApiProperty()
  currentStreak!: number;

  @ApiProperty()
  longestStreak!: number;

  @ApiPropertyOptional({ nullable: true, example: '2026-03-25T11:00:00.000Z' })
  lastWorkoutDate!: Date | null;

  @ApiProperty({ example: '2026-03-25T11:00:00.000Z' })
  updatedAt!: Date;
}

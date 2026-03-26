import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SetResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ format: 'uuid' })
  workoutExerciseId!: string;

  @ApiProperty()
  weight!: number;

  @ApiProperty()
  reps!: number;

  @ApiProperty()
  rpe!: number;

  @ApiPropertyOptional({ nullable: true })
  restTimeSec!: number | null;

  @ApiPropertyOptional({ nullable: true })
  notes!: string | null;

  @ApiProperty({ description: 'weight * reps' })
  volume!: number;

  @ApiProperty({ description: 'Estimated 1RM using Epley formula' })
  estimatedOneRepMax!: number;

  @ApiProperty({ description: 'weight * reps * rpe' })
  fatigueScore!: number;

  @ApiProperty({ example: '2026-03-25T11:00:00.000Z' })
  createdAt!: Date;
}

import { ApiProperty } from '@nestjs/swagger';

export class ExerciseStatsPointDto {
  @ApiProperty({ example: '2026-03-25T11:00:00.000Z' })
  date!: Date;

  @ApiProperty()
  weight!: number;

  @ApiProperty()
  reps!: number;

  @ApiProperty()
  rpe!: number;

  @ApiProperty()
  volume!: number;

  @ApiProperty()
  estimated1RM!: number;

  @ApiProperty()
  fatigue!: number;
}

export class ExerciseStatsResponseDto {
  @ApiProperty({ format: 'uuid' })
  exerciseId!: string;

  @ApiProperty()
  totalSets!: number;

  @ApiProperty()
  totalVolume!: number;

  @ApiProperty()
  totalFatigue!: number;

  @ApiProperty()
  best1RM!: number;

  @ApiProperty({ type: [ExerciseStatsPointDto] })
  points!: ExerciseStatsPointDto[];
}

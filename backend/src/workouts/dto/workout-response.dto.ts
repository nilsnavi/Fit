import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ExerciseResponseDto } from '../../exercises/dto/exercise-response.dto';
import { SetResponseDto } from '../../sets/dto/set-response.dto';

export enum WorkoutStatusResponse {
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
}

export class WorkoutExerciseAnalyticsDto {
  @ApiProperty()
  volume!: number;

  @ApiProperty()
  fatigueScore!: number;

  @ApiProperty()
  bestEstimatedOneRepMax!: number;
}

export class WorkoutAnalyticsDto {
  @ApiProperty()
  totalVolume!: number;

  @ApiProperty()
  totalFatigueScore!: number;

  @ApiProperty()
  bestEstimatedOneRepMax!: number;
}

export class WorkoutExerciseItemResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ format: 'uuid' })
  workoutId!: string;

  @ApiProperty({ format: 'uuid' })
  exerciseId!: string;

  @ApiProperty()
  order!: number;

  @ApiProperty({ type: ExerciseResponseDto })
  exercise!: ExerciseResponseDto;

  @ApiProperty({ type: [SetResponseDto] })
  sets!: SetResponseDto[];

  @ApiProperty({ type: WorkoutExerciseAnalyticsDto })
  analytics!: WorkoutExerciseAnalyticsDto;
}

export class WorkoutResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ format: 'uuid' })
  userId!: string;

  @ApiProperty({ example: '2026-03-25T11:00:00.000Z' })
  date!: Date;

  @ApiProperty({ enum: WorkoutStatusResponse, example: WorkoutStatusResponse.IN_PROGRESS })
  status!: WorkoutStatusResponse;

  @ApiProperty({ example: '2026-03-25T11:00:00.000Z' })
  startedAt!: Date;

  @ApiPropertyOptional({ nullable: true, example: '2026-03-25T12:00:00.000Z' })
  completedAt!: Date | null;

  @ApiPropertyOptional({ nullable: true })
  duration!: number | null;

  @ApiPropertyOptional({ nullable: true })
  notes!: string | null;

  @ApiPropertyOptional({ nullable: true, format: 'uuid' })
  sourceTemplateId!: string | null;

  @ApiPropertyOptional({ nullable: true, format: 'uuid' })
  sourceWorkoutId!: string | null;

  @ApiProperty({ example: '2026-03-25T11:00:00.000Z' })
  createdAt!: Date;

  @ApiProperty({ type: [WorkoutExerciseItemResponseDto] })
  items!: WorkoutExerciseItemResponseDto[];

  @ApiProperty({ type: WorkoutAnalyticsDto })
  analytics!: WorkoutAnalyticsDto;
}

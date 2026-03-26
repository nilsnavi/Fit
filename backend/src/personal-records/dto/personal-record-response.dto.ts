import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum PersonalRecordMetricResponse {
  MAX_WEIGHT = 'MAX_WEIGHT',
  MAX_REPS = 'MAX_REPS',
  BEST_ESTIMATED_1RM = 'BEST_ESTIMATED_1RM',
}

export class PersonalRecordResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ format: 'uuid' })
  userId!: string;

  @ApiProperty({ format: 'uuid' })
  exerciseId!: string;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  workoutId!: string | null;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  setId!: string | null;

  @ApiProperty({ enum: PersonalRecordMetricResponse })
  metric!: PersonalRecordMetricResponse;

  @ApiProperty()
  value!: number;

  @ApiProperty({ example: '2026-03-25T11:00:00.000Z' })
  achievedAt!: Date;

  @ApiProperty({ example: '2026-03-25T11:00:00.000Z' })
  updatedAt!: Date;
}

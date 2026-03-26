import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ExerciseResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  muscleGroup!: string;

  @ApiProperty()
  isCustom!: boolean;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  userId!: string | null;

  @ApiProperty({ example: '2026-03-25T11:00:00.000Z' })
  createdAt!: Date;
}

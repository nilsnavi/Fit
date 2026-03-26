import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ExerciseResponseDto } from '../../exercises/dto/exercise-response.dto';

export class WorkoutTemplateExerciseItemResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ format: 'uuid' })
  templateId!: string;

  @ApiProperty({ format: 'uuid' })
  exerciseId!: string;

  @ApiProperty()
  order!: number;

  @ApiProperty({ type: ExerciseResponseDto })
  exercise!: ExerciseResponseDto;
}

export class WorkoutTemplateResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ format: 'uuid' })
  userId!: string;

  @ApiProperty()
  name!: string;

  @ApiPropertyOptional({ nullable: true })
  description!: string | null;

  @ApiProperty({ example: '2026-03-25T11:00:00.000Z' })
  createdAt!: Date;

  @ApiProperty({ example: '2026-03-25T11:00:00.000Z' })
  updatedAt!: Date;

  @ApiProperty({ type: [WorkoutTemplateExerciseItemResponseDto] })
  items!: WorkoutTemplateExerciseItemResponseDto[];
}

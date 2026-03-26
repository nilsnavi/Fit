import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsInt, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateWorkoutDto {
  @ApiPropertyOptional({
    type: [String],
    format: 'uuid',
    description: 'Optional exercise IDs in workout order',
    example: ['2b4a8381-d6e7-4dd0-a5eb-3b2abff4de6a'],
  })
  @IsOptional()
  @IsArray({ message: 'exerciseIds должно быть массивом' })
  @IsUUID('4', { each: true, message: 'Каждый элемент exerciseIds должен быть UUID v4' })
  exerciseIds?: string[];

  @ApiPropertyOptional({
    description: 'Workout duration in minutes',
    example: 60,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Длительность тренировки должна быть целым числом' })
  duration?: number;

  @ApiPropertyOptional({
    description: 'Optional workout notes',
    example: 'Focus on controlled tempo',
  })
  @IsOptional()
  @IsString({ message: 'Заметка должна быть строкой' })
  notes?: string;
}

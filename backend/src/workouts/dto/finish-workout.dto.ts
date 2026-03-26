import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class FinishWorkoutDto {
  @ApiPropertyOptional({
    description: 'Workout duration in minutes',
    example: 60,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Длительность тренировки должна быть целым числом' })
  @Min(0, { message: 'Длительность тренировки не может быть меньше 0' })
  duration?: number;

  @ApiPropertyOptional({
    description: 'Workout notes at finish',
    example: 'Final set reached failure on bench press',
  })
  @IsOptional()
  @IsString({ message: 'Заметка должна быть строкой' })
  notes?: string;
}

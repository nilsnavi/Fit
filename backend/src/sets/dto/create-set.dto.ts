import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsNumber, IsOptional, IsString, IsUUID, Max, MaxLength, Min } from 'class-validator';

export class CreateSetDto {
  @ApiProperty({
    format: 'uuid',
    description: 'Workout exercise item ID',
    example: '2b4a8381-d6e7-4dd0-a5eb-3b2abff4de6a',
  })
  @IsUUID('4', { message: 'workoutExerciseId должен быть UUID v4' })
  workoutExerciseId!: string;

  @ApiProperty({
    description: 'Working weight',
    example: 80,
  })
  @Type(() => Number)
  @IsNumber({}, { message: 'Вес должен быть числом' })
  @Min(0, { message: 'Вес не может быть меньше 0' })
  weight!: number;

  @ApiProperty({
    description: 'Repetitions count',
    example: 8,
  })
  @Type(() => Number)
  @IsInt({ message: 'Количество повторов должно быть целым числом' })
  @Min(1, { message: 'Количество повторов должно быть не меньше 1' })
  reps!: number;

  @ApiProperty({
    description: 'Rate of Perceived Exertion (1-10)',
    example: 8,
    minimum: 1,
    maximum: 10,
  })
  @Type(() => Number)
  @IsInt({ message: 'RPE должен быть целым числом' })
  @Min(1, { message: 'RPE должен быть не меньше 1' })
  @Max(10, { message: 'RPE должен быть не больше 10' })
  rpe!: number;

  @ApiPropertyOptional({
    description: 'Rest time between sets in seconds',
    example: 120,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Время отдыха должно быть целым числом' })
  @Min(0, { message: 'Время отдыха не может быть меньше 0' })
  restTimeSec?: number;

  @ApiPropertyOptional({
    description: 'Optional notes for the set',
    example: 'Last rep was near failure',
  })
  @IsOptional()
  @IsString({ message: 'Заметка должна быть строкой' })
  @MaxLength(500, { message: 'Заметка должна быть не длиннее 500 символов' })
  notes?: string;
}

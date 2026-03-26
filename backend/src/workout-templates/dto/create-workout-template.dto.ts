import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsOptional, IsString, IsUUID, MaxLength, MinLength } from 'class-validator';

export class CreateWorkoutTemplateDto {
  @ApiProperty({
    description: 'Template name',
    example: 'Push Day A',
  })
  @IsString({ message: 'Название шаблона должно быть строкой' })
  @MinLength(2, { message: 'Название шаблона должно содержать минимум 2 символа' })
  @MaxLength(100, { message: 'Название шаблона не должно превышать 100 символов' })
  name!: string;

  @ApiPropertyOptional({
    description: 'Template description',
    example: 'Chest, shoulders and triceps focus',
  })
  @IsOptional()
  @IsString({ message: 'Описание шаблона должно быть строкой' })
  description?: string;

  @ApiProperty({
    type: [String],
    format: 'uuid',
    description: 'Ordered exercise IDs',
    example: ['2b4a8381-d6e7-4dd0-a5eb-3b2abff4de6a'],
  })
  @IsArray({ message: 'exerciseIds должно быть массивом' })
  @IsUUID('4', { each: true, message: 'Каждый элемент exerciseIds должен быть UUID v4' })
  exerciseIds!: string[];
}

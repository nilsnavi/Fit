import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsOptional, IsString, IsUUID, MaxLength, MinLength } from 'class-validator';

export class UpdateWorkoutTemplateDto {
  @ApiPropertyOptional({
    description: 'Template name',
    example: 'Push Day A (updated)',
  })
  @IsOptional()
  @IsString({ message: 'Название шаблона должно быть строкой' })
  @MinLength(2, { message: 'Название шаблона должно содержать минимум 2 символа' })
  @MaxLength(100, { message: 'Название шаблона не должно превышать 100 символов' })
  name?: string;

  @ApiPropertyOptional({
    description: 'Template description',
    example: 'Updated plan with shoulder volume',
  })
  @IsOptional()
  @IsString({ message: 'Описание шаблона должно быть строкой' })
  description?: string;

  @ApiPropertyOptional({
    type: [String],
    format: 'uuid',
    description: 'Ordered exercise IDs. Replaces existing order',
  })
  @IsOptional()
  @IsArray({ message: 'exerciseIds должно быть массивом' })
  @IsUUID('4', { each: true, message: 'Каждый элемент exerciseIds должен быть UUID v4' })
  exerciseIds?: string[];
}

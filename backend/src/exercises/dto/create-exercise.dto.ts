import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class CreateExerciseDto {
  @ApiProperty({
    description: 'Exercise name',
    example: 'Barbell Bench Press',
  })
  @IsString({ message: 'Название упражнения должно быть строкой' })
  name!: string;

  @ApiProperty({
    description: 'Target muscle group',
    example: 'Chest',
  })
  @IsString({ message: 'Группа мышц должна быть строкой' })
  muscleGroup!: string;
}

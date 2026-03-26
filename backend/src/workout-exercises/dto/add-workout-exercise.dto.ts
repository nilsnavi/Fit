import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class AddWorkoutExerciseDto {
  @ApiProperty({
    format: 'uuid',
    description: 'Exercise ID',
    example: '2b4a8381-d6e7-4dd0-a5eb-3b2abff4de6a',
  })
  @IsUUID('4', { message: 'exerciseId должен быть UUID v4' })
  exerciseId!: string;
}

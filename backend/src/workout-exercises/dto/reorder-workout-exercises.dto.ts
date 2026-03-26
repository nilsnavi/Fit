import { ApiProperty } from '@nestjs/swagger';
import { ArrayMinSize, IsArray, IsUUID } from 'class-validator';

export class ReorderWorkoutExercisesDto {
  @ApiProperty({
    type: [String],
    format: 'uuid',
    description: 'Workout exercise item IDs in new order',
    example: [
      '2b4a8381-d6e7-4dd0-a5eb-3b2abff4de6a',
      'b9f6b44f-51f3-47fd-b37f-4ce77ee4d9f0',
    ],
  })
  @IsArray({ message: 'workoutExerciseIds должно быть массивом' })
  @ArrayMinSize(1, { message: 'workoutExerciseIds должно содержать хотя бы один элемент' })
  @IsUUID('4', { each: true, message: 'Каждый элемент workoutExerciseIds должен быть UUID v4' })
  workoutExerciseIds!: string[];
}

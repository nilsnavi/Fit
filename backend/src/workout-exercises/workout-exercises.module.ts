import { Module } from '@nestjs/common';
import { SetsModule } from '../sets/sets.module';
import { WorkoutExercisesController } from './workout-exercises.controller';
import { WorkoutExercisesService } from './workout-exercises.service';

@Module({
  imports: [SetsModule],
  controllers: [WorkoutExercisesController],
  providers: [WorkoutExercisesService],
})
export class WorkoutExercisesModule {}

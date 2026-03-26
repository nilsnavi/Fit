import { Body, Controller, Delete, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { OperationResultDto } from '../common/dto/operation-result.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import {
  ApiDefaultErrorResponses,
  ApiSuccessResponse,
} from '../common/swagger/api-response.decorators';
import { CreateWorkoutExerciseSetDto } from '../sets/dto/create-workout-exercise-set.dto';
import { SetResponseDto } from '../sets/dto/set-response.dto';
import { SetsService } from '../sets/sets.service';
import { WorkoutResponseDto, WorkoutExerciseItemResponseDto } from '../workouts/dto/workout-response.dto';
import { AddWorkoutExerciseDto } from './dto/add-workout-exercise.dto';
import { ReorderWorkoutExercisesDto } from './dto/reorder-workout-exercises.dto';
import { WorkoutExercisesService } from './workout-exercises.service';

@ApiTags('Workout Exercises')
@ApiBearerAuth('access-token')
@ApiDefaultErrorResponses()
@Controller('workouts/:workoutId/exercises')
@UseGuards(JwtAuthGuard)
export class WorkoutExercisesController {
  constructor(
    private readonly workoutExercisesService: WorkoutExercisesService,
    private readonly setsService: SetsService,
  ) {}

  @ApiOperation({ summary: 'Add exercise to workout' })
  @ApiParam({
    name: 'workoutId',
    description: 'Workout ID',
    format: 'uuid',
  })
  @ApiSuccessResponse(WorkoutExerciseItemResponseDto)
  @Post()
  add(
    @CurrentUser() user: { id: string },
    @Param('workoutId') workoutId: string,
    @Body() dto: AddWorkoutExerciseDto,
  ) {
    return this.workoutExercisesService.add(user.id, workoutId, dto);
  }

  @ApiOperation({ summary: 'Reorder workout exercises' })
  @ApiParam({
    name: 'workoutId',
    description: 'Workout ID',
    format: 'uuid',
  })
  @ApiSuccessResponse(WorkoutResponseDto)
  @Patch('reorder')
  reorder(
    @CurrentUser() user: { id: string },
    @Param('workoutId') workoutId: string,
    @Body() dto: ReorderWorkoutExercisesDto,
  ) {
    return this.workoutExercisesService.reorder(user.id, workoutId, dto);
  }

  @ApiOperation({ summary: 'Create set in workout exercise' })
  @ApiParam({
    name: 'workoutId',
    description: 'Workout ID',
    format: 'uuid',
  })
  @ApiParam({
    name: 'workoutExerciseId',
    description: 'Workout exercise ID',
    format: 'uuid',
  })
  @ApiSuccessResponse(SetResponseDto)
  @Post(':workoutExerciseId/sets')
  createSet(
    @CurrentUser() user: { id: string },
    @Param('workoutId') workoutId: string,
    @Param('workoutExerciseId') workoutExerciseId: string,
    @Body() dto: CreateWorkoutExerciseSetDto,
  ) {
    return this.setsService.createForWorkoutExercise(user.id, workoutId, workoutExerciseId, dto);
  }

  @ApiOperation({ summary: 'Delete set from workout exercise' })
  @ApiParam({
    name: 'workoutId',
    description: 'Workout ID',
    format: 'uuid',
  })
  @ApiParam({
    name: 'workoutExerciseId',
    description: 'Workout exercise ID',
    format: 'uuid',
  })
  @ApiParam({
    name: 'setId',
    description: 'Set ID',
    format: 'uuid',
  })
  @ApiSuccessResponse(OperationResultDto)
  @Delete(':workoutExerciseId/sets/:setId')
  deleteSet(
    @CurrentUser() user: { id: string },
    @Param('workoutId') workoutId: string,
    @Param('workoutExerciseId') workoutExerciseId: string,
    @Param('setId') setId: string,
  ) {
    return this.setsService.deleteFromWorkoutExercise(user.id, workoutId, workoutExerciseId, setId);
  }
}

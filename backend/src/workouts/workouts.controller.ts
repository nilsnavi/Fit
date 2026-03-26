import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { OperationResultDto } from '../common/dto/operation-result.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import {
  ApiDefaultErrorResponses,
  ApiSuccessResponse,
} from '../common/swagger/api-response.decorators';
import { CreateWorkoutDto } from './dto/create-workout.dto';
import { FinishWorkoutDto } from './dto/finish-workout.dto';
import { WorkoutResponseDto } from './dto/workout-response.dto';
import { WorkoutShareCardDto } from './dto/workout-share-card.dto';
import { WorkoutsService } from './workouts.service';

@ApiTags('Workouts')
@ApiBearerAuth('access-token')
@ApiDefaultErrorResponses()
@Controller('workouts')
@UseGuards(JwtAuthGuard)
export class WorkoutsController {
  constructor(private readonly workoutsService: WorkoutsService) {}

  @ApiOperation({ summary: 'Create workout with selected exercises' })
  @ApiSuccessResponse(WorkoutResponseDto)
  @Post()
  create(@CurrentUser() user: { id: string }, @Body() dto: CreateWorkoutDto) {
    return this.workoutsService.create(user.id, dto);
  }

  @ApiOperation({ summary: 'Get current user workouts' })
  @ApiSuccessResponse(WorkoutResponseDto, { isArray: true })
  @Get()
  list(@CurrentUser() user: { id: string }) {
    return this.workoutsService.list(user.id);
  }

  @ApiOperation({ summary: 'Get workout by id' })
  @ApiParam({
    name: 'id',
    description: 'Workout ID',
    format: 'uuid',
  })
  @ApiSuccessResponse(WorkoutResponseDto)
  @Get(':id')
  getById(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    return this.workoutsService.getById(user.id, id);
  }

  @ApiOperation({ summary: 'Build share card payload for completed workout' })
  @ApiParam({
    name: 'id',
    description: 'Workout ID',
    format: 'uuid',
  })
  @ApiSuccessResponse(WorkoutShareCardDto)
  @Get(':id/share-card')
  getShareCard(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    return this.workoutsService.getShareCard(user.id, id);
  }

  @ApiOperation({ summary: 'Finish workout' })
  @ApiParam({
    name: 'id',
    description: 'Workout ID',
    format: 'uuid',
  })
  @ApiSuccessResponse(WorkoutResponseDto)
  @Post(':id/finish')
  finish(
    @CurrentUser() user: { id: string },
    @Param('id') id: string,
    @Body() dto: FinishWorkoutDto,
  ) {
    return this.workoutsService.finish(user.id, id, dto);
  }

  @ApiOperation({ summary: 'Clone past workout' })
  @ApiParam({
    name: 'id',
    description: 'Workout ID',
    format: 'uuid',
  })
  @ApiSuccessResponse(WorkoutResponseDto)
  @Post(':id/clone')
  clone(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    return this.workoutsService.cloneWorkout(user.id, id);
  }

  @ApiOperation({ summary: 'Delete workout by id' })
  @ApiParam({
    name: 'id',
    description: 'Workout ID',
    format: 'uuid',
  })
  @ApiSuccessResponse(OperationResultDto)
  @Delete(':id')
  delete(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    return this.workoutsService.delete(user.id, id);
  }
}

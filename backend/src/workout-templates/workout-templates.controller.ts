import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { OperationResultDto } from '../common/dto/operation-result.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import {
  ApiDefaultErrorResponses,
  ApiSuccessResponse,
} from '../common/swagger/api-response.decorators';
import { WorkoutResponseDto } from '../workouts/dto/workout-response.dto';
import { CreateWorkoutTemplateDto } from './dto/create-workout-template.dto';
import { UpdateWorkoutTemplateDto } from './dto/update-workout-template.dto';
import { WorkoutTemplateResponseDto } from './dto/workout-template-response.dto';
import { WorkoutTemplatesService } from './workout-templates.service';

@ApiTags('Workout Templates')
@ApiBearerAuth('access-token')
@ApiDefaultErrorResponses()
@Controller('workout-templates')
@UseGuards(JwtAuthGuard)
export class WorkoutTemplatesController {
  constructor(private readonly workoutTemplatesService: WorkoutTemplatesService) {}

  @ApiOperation({ summary: 'Create workout template with ordered exercises' })
  @ApiSuccessResponse(WorkoutTemplateResponseDto)
  @Post()
  create(@CurrentUser() user: { id: string }, @Body() dto: CreateWorkoutTemplateDto) {
    return this.workoutTemplatesService.create(user.id, dto);
  }

  @ApiOperation({ summary: 'Get current user workout templates' })
  @ApiSuccessResponse(WorkoutTemplateResponseDto, { isArray: true })
  @Get()
  list(@CurrentUser() user: { id: string }) {
    return this.workoutTemplatesService.list(user.id);
  }

  @ApiOperation({ summary: 'Get workout template by id' })
  @ApiParam({
    name: 'id',
    description: 'Workout template ID',
    format: 'uuid',
  })
  @ApiSuccessResponse(WorkoutTemplateResponseDto)
  @Get(':id')
  getById(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    return this.workoutTemplatesService.getById(user.id, id);
  }

  @ApiOperation({ summary: 'Update workout template' })
  @ApiParam({
    name: 'id',
    description: 'Workout template ID',
    format: 'uuid',
  })
  @ApiSuccessResponse(WorkoutTemplateResponseDto)
  @Patch(':id')
  update(
    @CurrentUser() user: { id: string },
    @Param('id') id: string,
    @Body() dto: UpdateWorkoutTemplateDto,
  ) {
    return this.workoutTemplatesService.update(user.id, id, dto);
  }

  @ApiOperation({ summary: 'Delete workout template' })
  @ApiParam({
    name: 'id',
    description: 'Workout template ID',
    format: 'uuid',
  })
  @ApiSuccessResponse(OperationResultDto)
  @Delete(':id')
  delete(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    return this.workoutTemplatesService.delete(user.id, id);
  }

  @ApiOperation({ summary: 'Start workout from template' })
  @ApiParam({
    name: 'id',
    description: 'Workout template ID',
    format: 'uuid',
  })
  @ApiSuccessResponse(WorkoutResponseDto)
  @Post(':id/start')
  start(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    return this.workoutTemplatesService.startWorkout(user.id, id);
  }
}

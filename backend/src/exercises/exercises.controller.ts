import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import {
  ApiDefaultErrorResponses,
  ApiSuccessResponse,
} from '../common/swagger/api-response.decorators';
import { CreateExerciseDto } from './dto/create-exercise.dto';
import { ExerciseResponseDto } from './dto/exercise-response.dto';
import { ExercisesService } from './exercises.service';

@ApiTags('Exercises')
@ApiBearerAuth('access-token')
@ApiDefaultErrorResponses()
@Controller('exercises')
@UseGuards(JwtAuthGuard)
export class ExercisesController {
  constructor(private readonly exercisesService: ExercisesService) {}

  @ApiOperation({ summary: 'Get exercises (global + custom)' })
  @ApiQuery({
    name: 'muscleGroup',
    required: false,
    description: 'Filter by muscle group',
    example: 'Chest',
  })
  @ApiSuccessResponse(ExerciseResponseDto, { isArray: true })
  @Get()
  list(@CurrentUser() user: { id: string }, @Query('muscleGroup') muscleGroup?: string) {
    return this.exercisesService.list(user.id, muscleGroup);
  }

  @ApiOperation({ summary: 'Create custom exercise' })
  @ApiSuccessResponse(ExerciseResponseDto)
  @Post()
  create(@CurrentUser() user: { id: string }, @Body() dto: CreateExerciseDto) {
    return this.exercisesService.create(user.id, dto);
  }
}

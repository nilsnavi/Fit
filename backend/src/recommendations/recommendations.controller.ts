import { Controller, Get, Param, ParseIntPipe, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import {
  ApiDefaultErrorResponses,
  ApiSuccessResponse,
} from '../common/swagger/api-response.decorators';
import { RecommendationResponseDto } from './dto/recommendation-response.dto';
import { RecommendationsService } from './recommendations.service';

@ApiTags('Recommendations')
@ApiBearerAuth('access-token')
@ApiDefaultErrorResponses()
@Controller('recommendations')
@UseGuards(JwtAuthGuard)
export class RecommendationsController {
  constructor(private readonly recommendationsService: RecommendationsService) {}

  @ApiOperation({ summary: 'Get next weight recommendation for exercise' })
  @ApiParam({
    name: 'exerciseId',
    description: 'Exercise ID',
    format: 'uuid',
  })
  @ApiQuery({
    name: 'targetReps',
    required: false,
    description: 'Целевое количество повторений для следующей тренировки',
    example: 8,
  })
  @ApiSuccessResponse(RecommendationResponseDto)
  @Get(['exercise/:exerciseId', 'exercise/:exerciseId/next'])
  forExercise(
    @CurrentUser() user: { id: string },
    @Param('exerciseId') exerciseId: string,
    @Query('targetReps', new ParseIntPipe({ optional: true })) targetReps?: number,
  ) {
    return this.recommendationsService.forExercise(user.id, exerciseId, targetReps);
  }
}

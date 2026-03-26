import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import {
  ApiDefaultErrorResponses,
  ApiSuccessResponse,
} from '../common/swagger/api-response.decorators';
import { ExerciseStatsResponseDto } from './dto/exercise-stats-response.dto';
import { AnalyticsService } from './analytics.service';

@ApiTags('Analytics')
@ApiBearerAuth('access-token')
@ApiDefaultErrorResponses()
@Controller('analytics')
@UseGuards(JwtAuthGuard)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @ApiOperation({ summary: 'Get exercise analytics stats' })
  @ApiParam({
    name: 'exerciseId',
    description: 'Exercise ID',
    format: 'uuid',
  })
  @ApiSuccessResponse(ExerciseStatsResponseDto)
  @Get('exercise/:exerciseId')
  async getExerciseStats(@CurrentUser() user: { id: string }, @Param('exerciseId') exerciseId: string) {
    await this.analyticsService.assertExerciseOwnership(user.id, exerciseId);
    return this.analyticsService.getExerciseStats(user.id, exerciseId);
  }
}

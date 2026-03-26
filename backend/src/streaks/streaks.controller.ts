import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import {
  ApiDefaultErrorResponses,
  ApiSuccessResponse,
} from '../common/swagger/api-response.decorators';
import { StreakResponseDto } from './dto/streak-response.dto';
import { StreaksService } from './streaks.service';

@ApiTags('Streaks')
@ApiBearerAuth('access-token')
@ApiDefaultErrorResponses()
@Controller('streaks')
@UseGuards(JwtAuthGuard)
export class StreaksController {
  constructor(private readonly streaksService: StreaksService) {}

  @ApiOperation({ summary: 'Get current user workout streak' })
  @ApiSuccessResponse(StreakResponseDto)
  @Get('me')
  me(@CurrentUser() user: { id: string }) {
    return this.streaksService.getOrCreate(user.id);
  }
}

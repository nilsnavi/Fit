import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import {
  ApiDefaultErrorResponses,
  ApiSuccessResponse,
} from '../common/swagger/api-response.decorators';
import { PersonalRecordResponseDto } from './dto/personal-record-response.dto';
import { PersonalRecordsService } from './personal-records.service';

@ApiTags('Personal Records')
@ApiBearerAuth('access-token')
@ApiDefaultErrorResponses()
@Controller('personal-records')
@UseGuards(JwtAuthGuard)
export class PersonalRecordsController {
  constructor(private readonly personalRecordsService: PersonalRecordsService) {}

  @ApiOperation({ summary: 'List personal records for current user' })
  @ApiQuery({
    name: 'exerciseId',
    required: false,
    description: 'Filter by exercise id',
  })
  @ApiSuccessResponse(PersonalRecordResponseDto, { isArray: true })
  @Get()
  list(@CurrentUser() user: { id: string }, @Query('exerciseId') exerciseId?: string) {
    return this.personalRecordsService.list(user.id, exerciseId);
  }
}

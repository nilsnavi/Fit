import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import {
  ApiDefaultErrorResponses,
  ApiSuccessResponse,
} from '../common/swagger/api-response.decorators';
import { UpdateUserSettingsDto } from './dto/update-user-settings.dto';
import { UserSettingsResponseDto } from './dto/user-settings-response.dto';
import { UserSettingsService } from './user-settings.service';

@ApiTags('User Settings')
@ApiBearerAuth('access-token')
@ApiDefaultErrorResponses()
@Controller('user-settings')
@UseGuards(JwtAuthGuard)
export class UserSettingsController {
  constructor(private readonly userSettingsService: UserSettingsService) {}

  @ApiOperation({ summary: 'Get current user settings' })
  @ApiSuccessResponse(UserSettingsResponseDto)
  @Get()
  get(@CurrentUser() user: { id: string }) {
    return this.userSettingsService.getOrCreate(user.id);
  }

  @ApiOperation({ summary: 'Update current user settings' })
  @ApiSuccessResponse(UserSettingsResponseDto)
  @Put()
  update(@CurrentUser() user: { id: string }, @Body() dto: UpdateUserSettingsDto) {
    return this.userSettingsService.update(user.id, dto);
  }
}

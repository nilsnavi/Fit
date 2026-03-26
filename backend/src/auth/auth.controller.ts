import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { AuthUser } from '../common/interfaces/auth-user.interface';
import {
  ApiDefaultErrorResponses,
  ApiSuccessResponse,
  ApiValidationErrorResponse,
} from '../common/swagger/api-response.decorators';
import { AuthService } from './auth.service';
import { TelegramAuthResponseDto } from './dto/telegram-auth-response.dto';
import { TelegramAuthDto } from './dto/telegram-auth.dto';
import { UserResponseDto } from './dto/user-response.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiOperation({ summary: 'Authenticate user with Telegram WebApp initData' })
  @ApiSuccessResponse(TelegramAuthResponseDto)
  @ApiValidationErrorResponse()
  @Public()
  @Post('telegram')
  telegram(@Body() dto: TelegramAuthDto) {
    return this.authService.telegramLogin(dto.initData);
  }

  @ApiOperation({ summary: 'Get current authenticated user profile' })
  @ApiBearerAuth('access-token')
  @ApiSuccessResponse(UserResponseDto)
  @ApiDefaultErrorResponses()
  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@CurrentUser() user: AuthUser) {
    return this.authService.me(user);
  }
}

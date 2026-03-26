import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsIn, IsOptional } from 'class-validator';

export class UpdateUserSettingsDto {
  @ApiPropertyOptional({
    description: 'Preferred weight unit',
    enum: ['kg', 'lb'],
    example: 'kg',
  })
  @IsOptional()
  @IsIn(['kg', 'lb'], { message: 'weightUnit должно быть одним из значений: kg, lb' })
  weightUnit?: string;

  @ApiPropertyOptional({
    description: 'Enable rest timer suggestions',
    example: true,
  })
  @IsOptional()
  @IsBoolean({ message: 'restTimerEnabled должно быть boolean' })
  restTimerEnabled?: boolean;

  @ApiPropertyOptional({
    description: 'Enable notifications',
    example: true,
  })
  @IsOptional()
  @IsBoolean({ message: 'notificationsEnabled должно быть boolean' })
  notificationsEnabled?: boolean;
}

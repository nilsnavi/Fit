import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ApiFieldErrorDto {
  @ApiProperty({ example: 'initData' })
  field!: string;

  @ApiProperty({
    type: [String],
    example: ['initData should not be empty'],
  })
  errors!: string[];
}

export class ApiErrorBodyDto {
  @ApiProperty({ example: 400 })
  statusCode!: number;

  @ApiProperty({ example: 'Request validation failed' })
  message!: string;

  @ApiPropertyOptional({
    type: [ApiFieldErrorDto],
  })
  errors?: ApiFieldErrorDto[];
}

export class ApiErrorResponseDto {
  @ApiProperty({ example: false })
  success!: false;

  @ApiProperty({ type: ApiErrorBodyDto })
  error!: ApiErrorBodyDto;

  @ApiProperty({ example: '2026-03-25T11:00:00.000Z' })
  timestamp!: string;

  @ApiProperty({ example: '/auth/telegram' })
  path!: string;
}

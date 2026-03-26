import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class TelegramAuthDto {
  @ApiProperty({
    description: 'Raw Telegram WebApp initData string',
    example:
      'query_id=AAHdF6IQAAAAAN0XohDhrOrc&user=%7B%22id%22%3A123%2C%22first_name%22%3A%22John%22%7D&auth_date=1710000000&hash=abcdef...',
  })
  @IsNotEmpty({ message: 'Поле initData обязательно' })
  @IsString({ message: 'Поле initData должно быть строкой' })
  initData!: string;
}

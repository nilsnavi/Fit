import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UserResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty()
  telegramId!: string;

  @ApiPropertyOptional()
  username!: string | null;

  @ApiPropertyOptional()
  firstName!: string | null;

  @ApiPropertyOptional()
  lastName!: string | null;

  @ApiPropertyOptional()
  photoUrl!: string | null;

  @ApiProperty({ example: '2026-03-25T11:00:00.000Z' })
  createdAt!: Date;
}

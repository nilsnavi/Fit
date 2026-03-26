import { ApiProperty } from '@nestjs/swagger';

export class ApiSuccessEnvelopeDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ example: '2026-03-25T11:00:00.000Z' })
  timestamp!: string;

  @ApiProperty({ example: '/auth/me' })
  path!: string;

  @ApiProperty({
    description: 'Payload depends on endpoint',
    type: 'object',
  })
  data!: unknown;
}

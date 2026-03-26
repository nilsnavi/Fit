import { ApiProperty } from '@nestjs/swagger';

export class OperationResultDto {
  @ApiProperty({ example: 'Workout deleted successfully' })
  message!: string;
}

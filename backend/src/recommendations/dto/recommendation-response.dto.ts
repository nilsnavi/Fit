import { ApiProperty } from '@nestjs/swagger';

export class RecommendationResponseDto {
  @ApiProperty({ nullable: true, example: 82.5 })
  suggestedNextWeight!: number | null;

  @ApiProperty({ enum: ['increase', 'decrease', 'keep', 'plateau'], example: 'keep' })
  recommendationType!: 'increase' | 'decrease' | 'keep' | 'plateau';

  @ApiProperty()
  explanation!: string;
}
